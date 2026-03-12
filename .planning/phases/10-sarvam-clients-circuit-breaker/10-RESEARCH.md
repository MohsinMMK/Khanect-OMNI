# Phase 10: Sarvam Clients and Circuit Breaker - Research

**Research Date:** 2026-03-12  
**Researcher:** GSD Phase Researcher  
**Status:** Complete - Ready for Planning

---

## 1. User Constraints (from CONTEXT.md)

### Audio Flow Architecture
```
Mobile App (Opus) → WebSocket → Server (opus→WAV conversion) → Sarvam STT
Sarvam TTS → WAV → Server → WebSocket → Mobile App
```

### Key Constraints
- **Compression on mobile:** Mobile sends Opus (compressed), server converts to WAV for Sarvam
- **Streaming only formats:** Sarvam WebSocket APIs only support WAV and raw PCM (`pcm_s16le`, `pcm_l16`, `pcm_raw`)
- **Sample rate requirements:** 16kHz recommended for best results, 8kHz supported for telephony
- **Language support:** 10+ Indian languages plus English (saaras:v3)
- **P0 Languages:** English, Hindi, Telugu
- **P1/P2 Languages:** Urdu, Tamil, Kannada
- **Multi-tenant isolation:** Circuit breakers must be per-tenant aware
- **Mock mode required:** All clients must support `AI_PROVIDER_MODE=mock` for testing

---

## 2. Phase Requirements (AGENT-03, AGENT-04, AGENT-09)

### AGENT-03: Sarvam STT Client
| Aspect | Specification |
|--------|---------------|
| Model | `saaras:v3` (recommended), `saarika:v2.5` (legacy) |
| Modes | `transcribe`, `translate`, `verbatim`, `translit`, `codemix` |
| Audio Input | WAV/PCM (server-side conversion from Opus) |
| Language Detection | Auto-detection with 0.7 confidence threshold |
| WebSocket URL | `wss://api.sarvam.ai/speech-to-text-translate/ws` |
| Auth Header | `Api-Subscription-Key` |

### AGENT-04: Sarvam TTS Client
| Aspect | Specification |
|--------|---------------|
| Model | `bulbul:v3` |
| WebSocket URL | `wss://api.sarvam.ai/text-to-speech/ws` |
| Auth Header | `api-subscription-key` |
| Output Format | WAV/PCM (configurable) |
| Configurable | speaker, pace, temperature |
| Sample Rates | 8000, 16000, 22050, 24000 Hz |

### AGENT-09: Circuit Breaker and Resilience
| Aspect | Specification |
|--------|---------------|
| Library | `github.com/sony/gobreaker` |
| Separate Breakers | STT, TTS (isolated failure domains) |
| Default Threshold | 5 failures in 60 seconds |
| Fallback | Mock mode when circuits open |
| Metrics | State changes, failure counts |

---

## 3. Standard Stack

### Backend Dependencies
```go
// Circuit breaker
github.com/sony/gobreaker v1.0.0

// Audio decoding (Opus → PCM)
github.com/pion/opus v0.0.0-20230925161017-3ddb6d6d4d2d

// WebSocket (already in project)
github.com/gorilla/websocket v1.5.3

// WAV file handling (standard library + custom)
encoding/binary
bytes
```

### Mobile Dependencies
```json
{
  "expo-av": "~15.0.2",
  "react-native": "0.83.2"
}
```

---

## 4. Architecture Patterns

### Circuit Breaker State Machine
```
┌──────────┐    5 failures     ┌──────────┐     timeout      ┌──────────────┐
│  CLOSED  │ ────────────────► │   OPEN   │ ───────────────► │  HALF-OPEN   │
│ (normal) │    in 60s         │ (fails   │   (60s default)  │ (test req)   │
└──────────┘                   │  fast)   │                  └──────────────┘
     ▲                         └──────────┘                         │
     │                                                               │
     │                          success                              │
     └───────────────────────────────────────────────────────────────┘
                                  failure ───────► back to OPEN
```

### Audio Processing Pipeline
```
┌─────────────────────────────────────────────────────────────────────┐
│                         MOBILE (React Native)                       │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────────┐  │
│  │  Microphone │───►│ Opus Encode │───►│  WebSocket (binary)     │  │
│  │  (expo-av)  │    │ (hardware)  │    │  audio chunks           │  │
│  └─────────────┘    └─────────────┘    └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         SERVER (Go)                                 │
│  ┌─────────────────┐    ┌───────────────┐    ┌────────────────────┐ │
│  │ WebSocket Rx    │───►│ Opus → PCM    │───►│ Sarvam STT API     │ │
│  │ (gorilla/ws)    │    │ (pion/opus)   │    │ (WebSocket)        │ │
│  └─────────────────┘    └───────────────┘    └────────────────────┘ │
│                                                                     │
│  ┌─────────────────┐    ┌───────────────┐    ┌────────────────────┐ │
│  │ WebSocket Tx    │◄───│ PCM → WAV     │◄───│ Sarvam TTS API     │ │
│  │ (gorilla/ws)    │    │ (custom)      │    │ (WebSocket)        │ │
│  └─────────────────┘    └───────────────┘    └────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

### Circuit Breaker Integration Pattern
```go
// Separate breakers for each service
type CircuitBreakers struct {
    STT *gobreaker.CircuitBreaker[[]byte]
    TTS *gobreaker.CircuitBreaker[[]byte]
}

// Usage with fallback
func (c *STTClient) Transcribe(ctx context.Context, audio []byte) (string, error) {
    result, err := c.breaker.Execute(func() (string, error) {
        return c.doTranscribe(ctx, audio)
    })
    
    if err == gobreaker.ErrOpenState {
        // Circuit open - use mock fallback
        return c.mockTranscribe(audio)
    }
    return result, err
}
```

---

## 5. Don't Hand-Roll

### Use Existing Libraries

| Component | Library | Why |
|-----------|---------|-----|
| Circuit Breaker | `sony/gobreaker` | Production-tested at Sony, simple API, proper state machine |
| Opus Decoding | `pion/opus` | Pure Go (no CGO), WebRTC-tested, maintained by Pion team |
| WebSocket | `gorilla/websocket` | Already in project, industry standard for Go |
| WAV Headers | Custom (small) | Simple format, avoid extra dependency |

### Don't Build Custom
- ❌ Custom circuit breaker logic
- ❌ Custom Opus decoder (complex DSP)
- ❌ Custom WebSocket client (use gorilla)
- ❌ Custom retry/backoff (use gobreaker's built-in)

---

## 6. Common Pitfalls

### Sarvam API Pitfalls

| Pitfall | Mitigation |
|---------|------------|
| Wrong audio format | **Streaming only supports WAV/PCM** - convert Opus server-side |
| Mismatched sample rates | Must set `sample_rate` in **both** connection AND transcribe calls |
| 8kHz without explicit setting | Always specify `sample_rate=8000` when using 8kHz audio |
| Base64 encoding overhead | Use binary WebSocket messages where possible |
| Not handling VAD signals | Listen for `speech_start`, `speech_end`, `transcript` message types |
| Language code case sensitivity | Use BCP-47 format: `en-IN`, `hi-IN`, `te-IN` |

### Circuit Breaker Pitfalls

| Pitfall | Mitigation |
|---------|------------|
| Shared breaker for different services | **Use separate breakers** for STT vs TTS (different failure domains) |
| No fallback when open | Always implement mock mode fallback |
| Ignoring state change events | Use `OnStateChange` callback for metrics/logging |
| Too aggressive thresholds | Start with 5 failures/60s, tune based on metrics |
| Not distinguishing errors | Use `IsSuccessful` callback to ignore 4xx vs 5xx |

### Audio Processing Pitfalls

| Pitfall | Mitigation |
|---------|------------|
| Memory leaks in Opus decoder | Reuse decoder instances, properly close |
| WAV header issues | Generate proper WAV headers with correct chunk sizes |
| Byte order (endianness) | PCM is little-endian (S16LE) |
| Blocking WebSocket writes | Use write deadlines and goroutines |
| Not handling disconnects | Implement reconnection with backoff |

### Mobile Audio Pitfalls

| Pitfall | Mitigation |
|---------|------------|
| expo-av deprecated | Consider `expo-audio` for new implementations |
| Recording while app backgrounded | Configure `UIBackgroundModes: ["audio"]` in app.json |
| WebM duration issues on Chrome | Known issue, handle on server |
| Opus encoding on mobile | Use hardware-accelerated codec when available |

---

## 7. Code Examples

### 7.1 Circuit Breaker Configuration

```go
package agent

import (
    "time"
    "github.com/sony/gobreaker"
)

// CircuitBreakerConfig holds configuration for circuit breakers
type CircuitBreakerConfig struct {
    MaxRequests   uint32
    Interval      time.Duration
    Timeout       time.Duration
    FailureThreshold uint32
}

// DefaultCircuitBreakerConfig returns sensible defaults
func DefaultCircuitBreakerConfig() CircuitBreakerConfig {
    return CircuitBreakerConfig{
        MaxRequests:      3,                    // Max requests in half-open state
        Interval:         60 * time.Second,     // Clear counts every 60s
        Timeout:          30 * time.Second,     // Open state duration
        FailureThreshold: 5,                    // Trip after 5 failures
    }
}

// NewSTTCircuitBreaker creates a circuit breaker for STT service
func NewSTTCircuitBreaker(cfg CircuitBreakerConfig, onStateChange func(string, gobreaker.State, gobreaker.State)) *gobreaker.CircuitBreaker[[]byte] {
    settings := gobreaker.Settings{
        Name:        "sarvam-stt",
        MaxRequests: cfg.MaxRequests,
        Interval:    cfg.Interval,
        Timeout:     cfg.Timeout,
        ReadyToTrip: func(counts gobreaker.Counts) bool {
            return counts.ConsecutiveFailures >= cfg.FailureThreshold
        },
        OnStateChange: onStateChange,
        IsSuccessful: func(err error) bool {
            // Don't count 4xx errors as failures (client issues)
            if err == nil {
                return true
            }
            // Check if it's a client error (4xx)
            // Implementation depends on error type
            return false
        },
    }
    return gobreaker.NewCircuitBreaker[[]byte](settings)
}
```

### 7.2 Sarvam STT Client

```go
package agent

import (
    "context"
    "encoding/base64"
    "encoding/json"
    "fmt"
    "net/http"
    "time"
    
    "github.com/gorilla/websocket"
    "github.com/sony/gobreaker"
)

// STTClient handles Sarvam STT WebSocket communication
type STTClient struct {
    apiKey    string
    breaker   *gobreaker.CircuitBreaker[string]
    dialer    *websocket.Dialer
    baseURL   string
    mockMode  bool
}

// STTConfig holds configuration for STT client
type STTConfig struct {
    APIKey            string
    Model             string // "saaras:v3"
    Mode              string // "transcribe", "translate", "verbatim", "translit", "codemix"
    LanguageCode      string // "en-IN", "hi-IN", etc.
    SampleRate        int    // 8000 or 16000
    HighVADSensitivity bool
    MockMode          bool
}

// NewSTTClient creates a new STT client
func NewSTTClient(cfg STTConfig, breaker *gobreaker.CircuitBreaker[string]) *STTClient {
    return &STTClient{
        apiKey:   cfg.APIKey,
        breaker:  breaker,
        mockMode: cfg.MockMode,
        dialer: &websocket.Dialer{
            HandshakeTimeout: 10 * time.Second,
            ReadBufferSize:   32 * 1024,
            WriteBufferSize:  32 * 1024,
        },
        baseURL: "wss://api.sarvam.ai/speech-to-text-translate/ws",
    }
}

// TranscribeStream handles real-time transcription
func (c *STTClient) TranscribeStream(ctx context.Context, config STTConfig, audioCh <-chan []byte, resultCh chan<- STTResult) error {
    if c.mockMode {
        return c.mockTranscribeStream(ctx, audioCh, resultCh)
    }
    
    // Use circuit breaker
    _, err := c.breaker.Execute(func() (string, error) {
        return "", c.doTranscribeStream(ctx, config, audioCh, resultCh)
    })
    
    return err
}

// doTranscribeStream implements the actual WebSocket streaming
func (c *STTClient) doTranscribeStream(ctx context.Context, config STTConfig, audioCh <-chan []byte, resultCh chan<- STTResult) error {
    // Build connection URL with query params
    wsURL := fmt.Sprintf("%s?model=%s&mode=%s&language_code=%s&sample_rate=%d&high_vad_sensitivity=%t",
        c.baseURL,
        config.Model,
        config.Mode,
        config.LanguageCode,
        config.SampleRate,
        config.HighVADSensitivity,
    )
    
    headers := http.Header{
        "Api-Subscription-Key": []string{c.apiKey},
    }
    
    conn, resp, err := c.dialer.DialContext(ctx, wsURL, headers)
    if err != nil {
        return fmt.Errorf("dial WebSocket: %w", err)
    }
    defer conn.Close()
    
    if resp.StatusCode != http.StatusSwitchingProtocols {
        return fmt.Errorf("unexpected status: %d", resp.StatusCode)
    }
    
    // Goroutine to read results
    go func() {
        for {
            select {
            case <-ctx.Done():
                return
            default:
            }
            
            _, message, err := conn.ReadMessage()
            if err != nil {
                resultCh <- STTResult{Error: err}
                return
            }
            
            var result STTResult
            if err := json.Unmarshal(message, &result); err != nil {
                // Handle non-JSON messages (VAD signals)
                continue
            }
            
            select {
            case resultCh <- result:
            case <-ctx.Done():
                return
            }
        }
    }()
    
    // Send audio chunks
    for audio := range audioCh {
        // Convert to base64 as required by Sarvam
        encoded := base64.StdEncoding.EncodeToString(audio)
        
        msg := map[string]interface{}{
            "audio":       encoded,
            "encoding":    "audio/wav", // or pcm_s16le
            "sample_rate": config.SampleRate,
        }
        
        if err := conn.WriteJSON(msg); err != nil {
            return fmt.Errorf("write audio: %w", err)
        }
    }
    
    return nil
}

// STTResult represents a transcription result
type STTResult struct {
    Text       string  `json:"text,omitempty"`
    Language   string  `json:"language,omitempty"`
    Confidence float64 `json:"confidence,omitempty"`
    IsFinal    bool    `json:"is_final,omitempty"`
    Error      error   `json:"-"`
}
```

### 7.3 Opus to PCM Conversion

```go
package audio

import (
    "fmt"
    
    "github.com/pion/opus"
)

// Decoder wraps pion/opus for our use case
type Decoder struct {
    opusDecoder opus.Decoder
    sampleRate  int
    channels    int
}

// NewDecoder creates a new Opus decoder
func NewDecoder(sampleRate, channels int) (*Decoder, error) {
    if sampleRate != 8000 && sampleRate != 12000 && sampleRate != 16000 && 
       sampleRate != 24000 && sampleRate != 48000 {
        return nil, fmt.Errorf("unsupported sample rate: %d", sampleRate)
    }
    
    if channels != 1 && channels != 2 {
        return nil, fmt.Errorf("unsupported channel count: %d", channels)
    }
    
    d := &Decoder{
        sampleRate: sampleRate,
        channels:   channels,
    }
    
    return d, nil
}

// Decode decodes Opus data to PCM S16LE
func (d *Decoder) Decode(opusData []byte) ([]int16, error) {
    // Frame size: 20ms at the given sample rate
    frameSize := d.sampleRate / 50 // 20ms = 1/50th of a second
    
    pcm := make([]int16, frameSize*d.channels)
    
    n, err := d.opusDecoder.Decode(opusData, pcm)
    if err != nil {
        return nil, fmt.Errorf("decode opus: %w", err)
    }
    
    return pcm[:n*d.channels], nil
}

// DecodeToWAV decodes Opus data and wraps in WAV format
func (d *Decoder) DecodeToWAV(opusData []byte) ([]byte, error) {
    pcm, err := d.Decode(opusData)
    if err != nil {
        return nil, err
    }
    
    return PCMToWAV(pcm, d.sampleRate, d.channels), nil
}

// PCMToWAV wraps raw PCM data in a WAV container
func PCMToWAV(pcm []int16, sampleRate, channels int) []byte {
    dataSize := len(pcm) * 2 // 16-bit = 2 bytes per sample
    
    wav := make([]byte, 44+dataSize)
    
    // RIFF header
    copy(wav[0:4], "RIFF")
    writeUint32(wav[4:8], uint32(36+dataSize)) // File size - 8
    copy(wav[8:12], "WAVE")
    
    // fmt chunk
    copy(wav[12:16], "fmt ")
    writeUint32(wav[16:20], 16)          // Subchunk size
    writeUint16(wav[20:22], 1)           // Audio format (PCM)
    writeUint16(wav[22:24], uint16(channels))
    writeUint32(wav[24:28], uint32(sampleRate))
    writeUint32(wav[28:32], uint32(sampleRate*channels*2)) // Byte rate
    writeUint16(wav[32:34], uint16(channels*2))           // Block align
    writeUint16(wav[34:36], 16)          // Bits per sample
    
    // data chunk
    copy(wav[36:40], "data")
    writeUint32(wav[40:44], uint32(dataSize))
    
    // PCM data (little-endian)
    for i, sample := range pcm {
        wav[44+i*2] = byte(sample)
        wav[44+i*2+1] = byte(sample >> 8)
    }
    
    return wav
}

func writeUint16(b []byte, v uint16) {
    b[0] = byte(v)
    b[1] = byte(v >> 8)
}

func writeUint32(b []byte, v uint32) {
    b[0] = byte(v)
    b[1] = byte(v >> 8)
    b[2] = byte(v >> 16)
    b[3] = byte(v >> 24)
}
```

### 7.4 Mobile Audio Recording (React Native)

```typescript
// apps/mobile-patient/src/lib/audio/recorder.ts
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

export interface RecordingConfig {
  sampleRate?: number;
  channels?: 1 | 2;
  bitDepth?: 16;
  compression?: 'opus' | 'aac' | 'pcm';
  bitRate?: number;
}

export class AudioRecorder {
  private recording: Audio.Recording | null = null;
  private onAudioChunk?: (chunk: Uint8Array) => void;
  private isRecording = false;

  async initialize(config: RecordingConfig = {}): Promise<void> {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Microphone permission denied');
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });
  }

  async start(
    onChunk: (chunk: Uint8Array) => void,
    config: RecordingConfig = {}
  ): Promise<void> {
    this.onAudioChunk = onChunk;
    
    // Custom recording options for Opus compression
    const recordingOptions: Audio.RecordingOptions = {
      android: {
        extension: '.webm', // WebM container with Opus
        outputFormat: Audio.AndroidOutputFormat.WEBM,
        audioEncoder: Audio.AndroidAudioEncoder.OPUS,
        sampleRate: config.sampleRate || 16000,
        numberOfChannels: config.channels || 1,
        bitRate: config.bitRate || 24000,
      },
      ios: {
        extension: '.opus',
        audioQuality: Audio.IOSAudioQuality.HIGH,
        sampleRate: config.sampleRate || 16000,
        numberOfChannels: config.channels || 1,
        bitRate: config.bitRate || 24000,
        bitDepth: config.bitDepth || 16,
        linearPCMBitDepth: 16,
        linearPCMIsBigEndian: false,
        linearPCMIsFloat: false,
      },
      web: {
        mimeType: 'audio/webm;codecs=opus',
        bitsPerSecond: config.bitRate || 24000,
      },
    };

    const { recording } = await Audio.Recording.createAsync(recordingOptions);
    this.recording = recording;
    this.isRecording = true;

    // Start monitoring for chunks (implementation depends on expo-av capabilities)
    this.monitorRecording();
  }

  private async monitorRecording(): Promise<void> {
    // Note: Real-time chunk extraction from expo-av requires
    // reading the file periodically or using native modules
    // This is a simplified example
    
    while (this.isRecording) {
      await new Promise(resolve => setTimeout(resolve, 100));
      
      if (this.recording && this.onAudioChunk) {
        const status = await this.recording.getStatusAsync();
        
        if (status.isRecording) {
          // In practice, you'd read from the recording URI
          // This requires custom native module for real-time streaming
        }
      }
    }
  }

  async stop(): Promise<string | null> {
    this.isRecording = false;
    
    if (!this.recording) {
      return null;
    }

    await this.recording.stopAndUnloadAsync();
    const uri = this.recording.getURI();
    
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
    });

    this.recording = null;
    return uri;
  }
}

// Helper to read audio file in chunks for WebSocket streaming
export async function* readAudioChunks(
  uri: string,
  chunkSize: number = 4096
): AsyncGenerator<Uint8Array> {
  const fileInfo = await FileSystem.getInfoAsync(uri);
  
  if (!fileInfo.exists) {
    throw new Error('Audio file not found');
  }

  let position = 0;
  const fileSize = fileInfo.size;

  while (position < fileSize) {
    const chunk = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
      position,
      length: Math.min(chunkSize, fileSize - position),
    });

    const bytes = Uint8Array.from(atob(chunk), c => c.charCodeAt(0));
    yield bytes;
    
    position += chunkSize;
  }
}
```

### 7.5 Mock Mode Implementation

```go
package agent

import (
    "context"
    "strings"
    "time"
)

// MockSTTClient implements STTClient interface for testing
type MockSTTClient struct {
    responses map[string]string
}

// NewMockSTTClient creates a mock STT client with predefined responses
func NewMockSTTClient() *MockSTTClient {
    return &MockSTTClient{
        responses: map[string]string{
            "hello":         "Hello! How can I help you today?",
            "appointment":   "I'd be happy to help you book an appointment.",
            "doctor":        "Which doctor would you like to see?",
            "pain":          "I'm sorry to hear you're in pain. Can you tell me more?",
            "emergency":     "This sounds like an emergency. Please call 112 or go to the nearest hospital.",
            "hindi":         "Namaste! Main aapki kaise madad kar sakta hoon?",
            "telugu":        "Namaste! Nenu meeku ela sahayam cheyagalanu?",
        },
    }
}

// TranscribeStream implements mock transcription
func (m *MockSTTClient) TranscribeStream(ctx context.Context, config STTConfig, audioCh <-chan []byte, resultCh chan<- STTResult) error {
    // Simulate processing delay
    time.Sleep(500 * time.Millisecond)
    
    // Generate mock result based on audio length
    // In real implementation, this would analyze actual audio
    result := STTResult{
        Text:       "Hello, I need to book an appointment",
        Language:   config.LanguageCode,
        Confidence: 0.95,
        IsFinal:    true,
    }
    
    select {
    case resultCh <- result:
    case <-ctx.Done():
        return ctx.Err()
    }
    
    return nil
}

// lookupResponse finds a mock response based on keyword matching
func (m *MockSTTClient) lookupResponse(input string) string {
    input = strings.ToLower(input)
    
    for keyword, response := range m.responses {
        if strings.Contains(input, keyword) {
            return response
        }
    }
    
    return "I'm not sure I understood. Could you please repeat that?"
}
```

---

## 8. Validation Architecture

### Test Strategy

| Component | Test Type | Coverage |
|-----------|-----------|----------|
| Circuit Breaker | Unit | State transitions, threshold behavior, fallback |
| STT Client | Unit + Integration | Connection, streaming, error handling, mock mode |
| TTS Client | Unit + Integration | Connection, streaming, error handling, mock mode |
| Opus Decoder | Unit | Decode accuracy, error handling |
| Audio Pipeline | Integration | End-to-end Opus → WAV → STT |
| Mobile Recorder | Manual + E2E | Recording quality, chunk streaming |

### Circuit Breaker Test Example

```go
func TestCircuitBreaker_Transitions(t *testing.T) {
    cfg := DefaultCircuitBreakerConfig()
    cfg.FailureThreshold = 3
    cfg.Timeout = 100 * time.Millisecond
    
    var stateChanges []string
    cb := NewSTTCircuitBreaker(cfg, func(name string, from, to gobreaker.State) {
        stateChanges = append(stateChanges, fmt.Sprintf("%s: %s -> %s", name, from, to))
    })
    
    // Trigger failures to open circuit
    for i := 0; i < 3; i++ {
        cb.Execute(func() (string, error) {
            return "", errors.New("simulated failure")
        })
    }
    
    // Verify circuit is open
    _, err := cb.Execute(func() (string, error) {
        return "success", nil
    })
    
    if err != gobreaker.ErrOpenState {
        t.Errorf("expected open state error, got: %v", err)
    }
    
    // Wait for timeout and verify half-open
    time.Sleep(150 * time.Millisecond)
    
    // Successful request should close circuit
    _, err = cb.Execute(func() (string, error) {
        return "success", nil
    })
    
    if err != nil {
        t.Errorf("expected success after recovery, got: %v", err)
    }
}
```

### Sarvam API Test Example

```go
func TestSTTClient_MockMode(t *testing.T) {
    client := NewMockSTTClient()
    
    ctx := context.Background()
    config := STTConfig{
        LanguageCode: "en-IN",
        MockMode:     true,
    }
    
    audioCh := make(chan []byte, 1)
    resultCh := make(chan STTResult, 1)
    
    // Send empty audio
    audioCh <- []byte{}
    close(audioCh)
    
    err := client.TranscribeStream(ctx, config, audioCh, resultCh)
    if err != nil {
        t.Fatalf("unexpected error: %v", err)
    }
    
    result := <-resultCh
    if result.Error != nil {
        t.Errorf("unexpected result error: %v", result.Error)
    }
    
    if result.Text == "" {
        t.Error("expected non-empty transcription")
    }
}
```

---

## 9. Sources with Confidence Levels

### High Confidence (Official Documentation)

| Source | URL | Relevance |
|--------|-----|-----------|
| Sarvam STT Streaming API | https://docs.sarvam.ai/api-reference-docs/api-guides-tutorials/speech-to-text/streaming-api | **PRIMARY** - Official API docs |
| Sarvam API Changelog | https://docs.sarvam.ai/api-reference-docs/changelog | Current feature set |
| Sony Gobreaker README | https://github.com/sony/gobreaker | Official circuit breaker docs |
| Pion Opus Package | https://pkg.go.dev/github.com/pion/opus | Go API reference |
| Gorilla WebSocket | https://github.com/gorilla/websocket | Industry standard |
| LiveKit Sarvam Plugin | https://docs.livekit.io/reference/python/livekit/plugins/sarvam/ | Production usage examples |
| Pipecat Sarvam Service | https://reference-server.pipecat.ai/en/stable/api/pipecat.services.sarvam.tts.html | Integration patterns |

### Medium Confidence (Community/Examples)

| Source | URL | Relevance |
|--------|-----|-----------|
| Sarvam Go SDK (unofficial) | https://pkg.go.dev/github.com/Shreehari-Acharya/sarvamai-go | Go client patterns |
| Expo AV Documentation | https://docs.expo.dev/versions/v54.0.0/sdk/audio-av/ | Mobile audio API |
| Gorilla WebSocket Binary | CSDN blog on binary messages | Binary message handling |

### Implementation Notes

1. **Sarvam API Authentication:** Uses `Api-Subscription-Key` header (confirmed in docs)
2. **WebSocket Streaming:** Binary audio data must be base64-encoded in JSON messages (per Python SDK)
3. **pion/opus:** Pure Go implementation, no CGO required (validated)
4. **sony/gobreaker:** Generic type support (v1.0+), proper for Go 1.18+
5. **Expo AV:** Consider migration to `expo-audio` for new code (deprecation notice)

---

## 10. Implementation Checklist

### Backend Tasks
- [ ] Add `github.com/sony/gobreaker` to go.mod
- [ ] Add `github.com/pion/opus` to go.mod
- [ ] Create `circuit_breaker.go` with STT/TTS breakers
- [ ] Create `stt_client.go` with WebSocket streaming
- [ ] Create `tts_client.go` with WebSocket streaming
- [ ] Create `audio/encoder.go` with Opus→WAV conversion
- [ ] Create `language_detector.go` for confidence threshold handling
- [ ] Implement mock modes for all clients
- [ ] Add environment variable configuration (`AI_PROVIDER_MODE`, `SARVAM_API_KEY`)
- [ ] Write unit tests for circuit breaker
- [ ] Write integration tests for STT/TTS clients

### Mobile Tasks
- [ ] Create `lib/audio/recorder.ts` with Opus recording
- [ ] Create `lib/audio/player.ts` for WAV playback
- [ ] Create `lib/audio/buffer.ts` for jitter handling
- [ ] Create `hooks/useAudioStream.ts` for WebSocket audio streaming
- [ ] Create `config/audio.ts` with audio settings
- [ ] Add microphone permissions to app.json
- [ ] Test Opus recording quality on device

---

*Research complete. Ready for planning phase.*
