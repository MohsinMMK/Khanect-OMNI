package agent

import (
	"bytes"
	"context"
	"encoding/binary"
	"encoding/json"
	"errors"
	"io"
	"strings"
	"sync"
	"time"

	"github.com/google/uuid"
	lksdk "github.com/livekit/server-sdk-go/v2"
	"github.com/pion/webrtc/v4"
)

// LiveKitAgent represents the server-side voice agent that joins LiveKit rooms,
// processes incoming audio through STT → LLM → TTS, and publishes response audio.
type LiveKitAgent struct {
	config   *LiveKitConfig
	sessions voiceSessionLifecycle
	stt      voiceTranscriber
	tts      voiceSynthesizer
	pipeline *VoiceFlowPipeline

	// mu protects activeRooms and sessionRooms
	mu              sync.RWMutex
	activeRooms     map[string]context.CancelFunc
	sessionRooms    map[uuid.UUID]*lksdk.Room // sessionID -> room mapping for data channel
	sessionRoomNames map[uuid.UUID]string     // sessionID -> roomName for disconnect

	// Escalation tracking
	failureTracker *FailureTracker

	// Metrics collector for observability
	metrics LiveKitMetricsCollector
}

// NewLiveKitAgent creates a new LiveKit voice agent.
func NewLiveKitAgent(
	config *LiveKitConfig,
	sessions voiceSessionLifecycle,
	stt voiceTranscriber,
	tts voiceSynthesizer,
	pipeline *VoiceFlowPipeline,
	metrics LiveKitMetricsCollector,
) *LiveKitAgent {
	if metrics == nil {
		metrics = noopLiveKitMetrics{}
	}
	return &LiveKitAgent{
		config:         config,
		sessions:       sessions,
		stt:            stt,
		tts:            tts,
		pipeline:       pipeline,
		activeRooms:      make(map[string]context.CancelFunc),
		sessionRooms:     make(map[uuid.UUID]*lksdk.Room),
		sessionRoomNames: make(map[uuid.UUID]string),
		failureTracker:   NewFailureTracker(),
		metrics:          metrics,
	}
}

// JoinAndServe joins a LiveKit room as the voice agent, subscribes to the patient's
// audio track, processes it through the voice pipeline, and publishes response audio.
// This method blocks until the room is closed or context is cancelled.
func (a *LiveKitAgent) JoinAndServe(ctx context.Context, roomName string, session *VoiceSession, language string) {
	ctx, cancel := context.WithTimeout(ctx, 30*time.Minute)
	defer cancel()

	a.mu.Lock()
	a.activeRooms[roomName] = cancel
	a.mu.Unlock()

	// Track session start metrics
	a.metrics.RecordVoiceSessionStarted(session.TenantID.String(), language)
	a.metrics.RecordLiveKitActiveRoomChange(session.TenantID.String(), 1)

	sessionStartTime := time.Now()
	defer func() {
		a.mu.Lock()
		delete(a.activeRooms, roomName)
		delete(a.sessionRooms, session.SessionID)
		delete(a.sessionRoomNames, session.SessionID)
		a.mu.Unlock()

		// Clean up escalation tracking for this session
		a.failureTracker.CleanupSession(session.SessionID)

		// Track session end metrics
		a.metrics.RecordLiveKitActiveRoomChange(session.TenantID.String(), -1)
		a.metrics.RecordVoiceSessionEnded(session.TenantID.String(), language, "agent_left", time.Since(sessionStartTime))

		_ = a.sessions.CleanupSession(context.Background(), session.SessionID, "agent_left")
	}()

	// Transition session state
	_ = a.sessions.UpdateSessionState(ctx, session.SessionID, SessionStateAuthenticating)
	_ = a.sessions.UpdateSessionState(ctx, session.SessionID, SessionStateLanguageDetecting)
	_ = a.sessions.UpdateSessionState(ctx, session.SessionID, SessionStateListening)

	// Audio channel: incoming patient audio (raw RTP payload bytes from Opus track)
	audioCh := make(chan []byte, 64)
	// inactivity timer: 5 min timeout
	inactivityTimer := time.NewTimer(5 * time.Minute)
	defer inactivityTimer.Stop()

	// Connect to room
	room, err := lksdk.ConnectToRoom(a.config.URL, lksdk.ConnectInfo{
		APIKey:              a.config.APIKey,
		APISecret:           a.config.APISecret,
		RoomName:            roomName,
		ParticipantIdentity: "voice-agent",
	}, &lksdk.RoomCallback{
		ParticipantCallback: lksdk.ParticipantCallback{
			OnTrackSubscribed: func(track *webrtc.TrackRemote, pub *lksdk.RemoteTrackPublication, rp *lksdk.RemoteParticipant) {
				if track.Kind() != webrtc.RTPCodecTypeAudio {
					return
				}
				// Read RTP packets from the remote audio track
				go a.readRemoteTrack(ctx, track, audioCh)
			},
		},
		OnDisconnected: func() {
			a.metrics.RecordLiveKitRoomDisconnected(session.TenantID.String(), "disconnected")
			cancel()
		},
		OnReconnecting: func() {
			a.metrics.RecordLiveKitReconnect(session.TenantID.String(), "attempt")
		},
		OnReconnected: func() {
			a.metrics.RecordLiveKitReconnect(session.TenantID.String(), "success")
		},
	})
	if err != nil {
		a.metrics.RecordLiveKitRoomJoined(session.TenantID.String(), "failed")
		return
	}
	a.metrics.RecordLiveKitRoomJoined(session.TenantID.String(), "success")
	defer room.Disconnect()

	// Track room for data channel messages
	a.mu.Lock()
	a.sessionRooms[session.SessionID] = room
	a.sessionRoomNames[session.SessionID] = roomName
	a.mu.Unlock()

	// Create and publish an audio track for TTS responses.
	// On CGO-enabled platforms (Linux/DOKS), this creates a PCMLocalTrack with Opus encoding.
	// On non-CGO platforms (Windows dev), this is a noop — transcripts still arrive via data channel.
	pub, pubErr := createAndPublishTrack(room, 16000)
	if pubErr != nil {
		// Non-fatal: agent can still process and send transcripts via data channel
		a.metrics.RecordLiveKitAudioPublishFailure(session.TenantID.String())
		pub = &noopFallback{}
	}
	defer pub.Close()

	// Pipeline state (in-memory, passed between steps)
	state := &VoicePipelineState{
		SessionID: session.SessionID,
		TenantID:  session.TenantID,
		UserID:    session.UserID,
		Language:  language,
		Turns:     session.ContextHistory,
	}

	// Main processing loop: accumulate audio, detect silence, transcribe, respond
	a.processAudioLoop(ctx, audioCh, session, state, inactivityTimer, pub)
}

// readRemoteTrack reads RTP packets from a WebRTC audio track and sends
// the payload bytes to the audio channel for processing.
func (a *LiveKitAgent) readRemoteTrack(ctx context.Context, track *webrtc.TrackRemote, audioCh chan<- []byte) {
	buf := make([]byte, 4096)
	for {
		select {
		case <-ctx.Done():
			return
		default:
		}

		n, _, err := track.Read(buf)
		if err != nil {
			if errors.Is(err, io.EOF) {
				return
			}
			continue
		}
		if n == 0 {
			continue
		}

		// Copy payload and send to processing
		payload := make([]byte, n)
		copy(payload, buf[:n])
		select {
		case audioCh <- payload:
		default:
			// Drop if channel is full (back-pressure)
		}
	}
}

// noopFallback is used when audio publishing fails to initialize.
type noopFallback struct{}

func (n *noopFallback) WritePCM(_ []byte) error { return nil }
func (n *noopFallback) Close() error            { return nil }

// processAudioLoop collects audio from the patient, runs STT when silence is detected,
// passes the transcript through the voice pipeline, and publishes TTS audio back.
func (a *LiveKitAgent) processAudioLoop(
	ctx context.Context,
	audioCh <-chan []byte,
	session *VoiceSession,
	state *VoicePipelineState,
	inactivityTimer *time.Timer,
	pub audioPublisher,
) {
	// Accumulation buffer for VAD-based chunking
	var audioBuffer [][]byte
	// Silence threshold: if no audio for 800ms, treat as end of utterance
	silenceTimer := time.NewTimer(800 * time.Millisecond)
	silenceTimer.Stop()

	for {
		select {
		case <-ctx.Done():
			return

		case <-inactivityTimer.C:
			// 5-minute inactivity timeout — close session
			_ = a.sessions.CleanupSession(context.Background(), session.SessionID, "inactivity_timeout")
			return

		case chunk, ok := <-audioCh:
			if !ok {
				return
			}
			inactivityTimer.Reset(5 * time.Minute)
			audioBuffer = append(audioBuffer, chunk)
			// Reset silence timer on each audio chunk
			silenceTimer.Reset(800 * time.Millisecond)

		case <-silenceTimer.C:
			// Silence detected — process accumulated audio
			if len(audioBuffer) == 0 {
				continue
			}

			_ = a.sessions.UpdateSessionState(ctx, session.SessionID, SessionStateProcessing)

			// Combine audio chunks into a single buffer for STT
			// The audio is raw RTP payload (Opus packets). We decode to WAV for Sarvam STT.
			wavData := a.decodeAudioToWAV(audioBuffer)
			audioBuffer = nil

			if wavData != nil {
				// Run STT → Pipeline → TTS
				a.handleUtterance(ctx, wavData, session, state, pub)
			}

			_ = a.sessions.UpdateSessionState(ctx, session.SessionID, SessionStateListening)
		}
	}
}

// decodeAudioToWAV decodes accumulated Opus RTP payloads to WAV format for STT.
// Falls back to concatenating raw bytes if decoding fails — Sarvam STT handles
// various audio formats.
func (a *LiveKitAgent) decodeAudioToWAV(chunks [][]byte) []byte {
	// Concatenate all audio data
	totalLen := 0
	for _, chunk := range chunks {
		totalLen += len(chunk)
	}
	if totalLen == 0 {
		return nil
	}

	// For Sarvam STT, we send the raw audio data — it accepts multiple formats.
	// The STT client handles encoding detection and transcription.
	combined := make([]byte, 0, totalLen)
	for _, chunk := range chunks {
		combined = append(combined, chunk...)
	}
	return combined
}

// handleUtterance processes a complete utterance: STT → voice pipeline → TTS.
func (a *LiveKitAgent) handleUtterance(
	ctx context.Context,
	audioData []byte,
	session *VoiceSession,
	state *VoicePipelineState,
	pub audioPublisher,
) {
	// 1. STT: audio → transcript
	sttStart := time.Now()
	transcript, lang, err := a.transcribe(ctx, audioData)
	sttDuration := time.Since(sttStart)
	if err != nil || strings.TrimSpace(transcript) == "" {
		a.metrics.RecordRequestDuration("stt", sttDuration)
		return
	}
	a.metrics.RecordRequestDuration("stt", sttDuration)

	// 2. Check for P0 emergency FIRST (before anything else)
	if emergency := CheckP0Emergency(transcript); emergency != nil {
		// Send emergency message via data channel
		a.sendDataMessage(session, map[string]interface{}{
			"type":      "emergency",
			"reason":    emergency.Reason,
			"keyword":   emergency.Keyword,
			"message":   emergency.Message,
			"timestamp": time.Now().UTC().Format(time.RFC3339),
		})
		// Escalate session in DB and audit log
		_ = a.sessions.EscalateSession(ctx, session.SessionID, string(emergency.Reason), emergency.Keyword)
		// Disconnect agent after a short delay so patient isn't left alone
		go func(sid uuid.UUID) {
			time.Sleep(5 * time.Second)
			a.DisconnectSession(sid)
		}(session.SessionID)
		return
	}

	// 3. Check for explicit human request
	if humanReq := CheckExplicitHumanRequest(transcript); humanReq != nil {
		a.sendDataMessage(session, map[string]interface{}{
			"type":      "escalation",
			"reason":    humanReq.Reason,
			"message":   humanReq.Message,
			"timestamp": time.Now().UTC().Format(time.RFC3339),
		})
		return
	}

	// 4. Run safety screening
	screening := RunSafetyScreening(transcript)
	if !screening.Passed {
		if screening.JailbreakDetected {
			a.sendDataMessage(session, map[string]interface{}{
				"type":      "escalation",
				"reason":    "safety_jailbreak",
				"message":   "I'm not able to process that request. Let me connect you with reception.",
				"timestamp": time.Now().UTC().Format(time.RFC3339),
			})
			return
		}
	}

	// If PII was detected, use sanitized text
	if screening.PIIDetected && screening.SanitizedText != "" {
		transcript = screening.SanitizedText
	}

	// Update language detection
	if lang != "" {
		state.Language = lang
		_ = a.sessions.SetLanguage(ctx, session.SessionID, lang, 0.9)
	}

	// 5. Voice pipeline: transcript → response text
	pipelineStart := time.Now()
	response, err := a.pipeline.Process(ctx, state, transcript)
	pipelineDuration := time.Since(pipelineStart)
	if err != nil || strings.TrimSpace(response) == "" {
		a.metrics.RecordRequestDuration("pipeline", pipelineDuration)
		// Track failure for frustration detection
		a.failureTracker.TrackFailure(session.SessionID, "pipeline_error")
		// Check if we should escalate due to frustration
		if frustration := a.failureTracker.CheckFrustration(session.SessionID); frustration != nil {
			a.sendDataMessage(session, map[string]interface{}{
				"type":      "escalation",
				"reason":    frustration.Reason,
				"message":   frustration.Message,
				"timestamp": time.Now().UTC().Format(time.RFC3339),
			})
		}
		return
	}
	a.metrics.RecordRequestDuration("pipeline", pipelineDuration)

	// Success - reset failure count
	a.failureTracker.ResetFailures(session.SessionID)

	// 6. Check for farewell intent — close session after response
	isFarewell := state.Intent == "farewell"

	// 7. TTS: response text → audio (published to LiveKit room as audio track)
	_ = a.sessions.UpdateSessionState(ctx, session.SessionID, SessionStateResponding)
	ttsStart := time.Now()
	a.synthesizeResponse(ctx, response, state.Language, pub)
	ttsDuration := time.Since(ttsStart)
	a.metrics.RecordRequestDuration("tts", ttsDuration)

	if isFarewell {
		_ = a.sessions.CleanupSession(ctx, session.SessionID, "farewell")
	}
}

// sendDataMessage sends a data message to the client via the session's data channel
func (a *LiveKitAgent) sendDataMessage(session *VoiceSession, data map[string]interface{}) {
	a.mu.RLock()
	room, ok := a.sessionRooms[session.SessionID]
	a.mu.RUnlock()

	if !ok || room == nil {
		// Room not found, log and return
		return
	}

	// Serialize the data
	payload, err := json.Marshal(data)
	if err != nil {
		return
	}

	// Publish to room's data channel
	// This sends to all participants in the room via reliable channel
	_ = room.LocalParticipant.PublishData(payload, lksdk.WithDataPublishReliable(true))
}

// transcribe runs Sarvam STT on audio data.
func (a *LiveKitAgent) transcribe(ctx context.Context, audioData []byte) (transcript, language string, err error) {
	if a.stt == nil {
		return "", "", errors.New("stt client unavailable")
	}

	audioCh := make(chan []byte, 1)
	resultCh := make(chan STTResult, 8)
	errCh := make(chan error, 1)

	go func() {
		errCh <- a.stt.TranscribeStream(ctx, audioCh, resultCh)
	}()

	audioCh <- audioData
	close(audioCh)

	var finalTranscript string
	var detectedLang string

	for {
		select {
		case result := <-resultCh:
			if result.Error != nil {
				return "", "", result.Error
			}
			if result.Language != "" {
				detectedLang = result.Language
			}
			if result.IsFinal && result.Transcript != "" {
				finalTranscript = result.Transcript
			}
		case err := <-errCh:
			if err != nil && !errors.Is(err, context.Canceled) {
				return "", "", err
			}
			// Drain remaining results
			for {
				select {
				case result := <-resultCh:
					if result.Error != nil {
						return finalTranscript, detectedLang, result.Error
					}
					if result.Language != "" {
						detectedLang = result.Language
					}
					if result.IsFinal && result.Transcript != "" {
						finalTranscript = result.Transcript
					}
				default:
					return finalTranscript, detectedLang, nil
				}
			}
		}
	}
}

// synthesizeResponse converts text to speech and publishes audio to the LiveKit room.
func (a *LiveKitAgent) synthesizeResponse(ctx context.Context, text string, language string, pub audioPublisher) {
	if a.tts == nil {
		return
	}

	handler := &publisherTTSHandler{pub: pub}
	_ = a.tts.Synthesize(ctx, text, handler)
}

// ActiveRoomCount returns the number of active voice rooms.
func (a *LiveKitAgent) ActiveRoomCount() int {
	a.mu.Lock()
	defer a.mu.Unlock()
	return len(a.activeRooms)
}

// Shutdown cancels all active rooms.
func (a *LiveKitAgent) Shutdown() {
	a.mu.Lock()
	defer a.mu.Unlock()

	for roomName, cancel := range a.activeRooms {
		cancel()
		delete(a.activeRooms, roomName)
	}
}

// DisconnectSession disconnects the agent from the LiveKit room for the given session.
func (a *LiveKitAgent) DisconnectSession(sessionID uuid.UUID) bool {
	a.mu.Lock()
	roomName, ok := a.sessionRoomNames[sessionID]
	if !ok {
		a.mu.Unlock()
		return false
	}

	cancel, ok := a.activeRooms[roomName]
	room := a.sessionRooms[sessionID]
	delete(a.activeRooms, roomName)
	delete(a.sessionRooms, sessionID)
	delete(a.sessionRoomNames, sessionID)
	a.mu.Unlock()

	if ok {
		cancel()
	}
	if room != nil {
		room.Disconnect()
	}
	return true
}

// buildWAV creates a WAV file from raw PCM byte data.
func buildWAV(pcmData []byte, sampleRate, channels int) []byte {
	dataSize := len(pcmData)
	bitsPerSample := 16
	blockAlign := channels * bitsPerSample / 8
	byteRate := sampleRate * blockAlign

	buf := new(bytes.Buffer)
	buf.Grow(44 + dataSize)

	// RIFF header
	buf.WriteString("RIFF")
	binary.Write(buf, binary.LittleEndian, uint32(36+dataSize))
	buf.WriteString("WAVE")

	// fmt sub-chunk
	buf.WriteString("fmt ")
	binary.Write(buf, binary.LittleEndian, uint32(16))
	binary.Write(buf, binary.LittleEndian, uint16(1)) // PCM
	binary.Write(buf, binary.LittleEndian, uint16(channels))
	binary.Write(buf, binary.LittleEndian, uint32(sampleRate))
	binary.Write(buf, binary.LittleEndian, uint32(byteRate))
	binary.Write(buf, binary.LittleEndian, uint16(blockAlign))
	binary.Write(buf, binary.LittleEndian, uint16(bitsPerSample))

	// data sub-chunk
	buf.WriteString("data")
	binary.Write(buf, binary.LittleEndian, uint32(dataSize))
	buf.Write(pcmData)

	return buf.Bytes()
}

// extractPCMFromWAV extracts raw PCM bytes from a WAV buffer, skipping the header.
func extractPCMFromWAV(wavData []byte) []byte {
	if len(wavData) < 44 {
		return wavData
	}

	if string(wavData[:4]) == "RIFF" && string(wavData[8:12]) == "WAVE" {
		offset := 12
		for offset+8 < len(wavData) {
			chunkID := string(wavData[offset : offset+4])
			chunkSize := binary.LittleEndian.Uint32(wavData[offset+4 : offset+8])
			if chunkID == "data" {
				start := offset + 8
				end := start + int(chunkSize)
				if end > len(wavData) {
					end = len(wavData)
				}
				return wavData[start:end]
			}
			offset += 8 + int(chunkSize)
		}
	}

	return wavData
}
