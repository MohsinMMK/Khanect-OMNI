package agent

import lksdk "github.com/livekit/server-sdk-go/v2"

// audioPublisher writes TTS audio back to a LiveKit room as a published audio track.
// The CGO implementation creates a PCMLocalTrack with Opus encoding.
// The non-CGO compilation safeguard returns explicit errors (CGO is required for audio).
type audioPublisher interface {
	// WritePCM writes signed 16-bit little-endian PCM samples to the track.
	WritePCM(pcm []byte) error
	// Close stops the track and releases resources.
	Close() error
}

// publisherTTSHandler implements TTSStreamHandler and writes TTS audio to an audioPublisher.
type publisherTTSHandler struct {
	pub audioPublisher
}

func (h *publisherTTSHandler) OnAudioChunk(chunk []byte) {
	if h.pub == nil {
		return
	}
	// TTS returns WAV-encoded audio. Extract the raw PCM and publish.
	pcm := extractPCMFromWAV(chunk)
	if len(pcm) > 0 {
		_ = h.pub.WritePCM(pcm)
	}
}

func (h *publisherTTSHandler) OnComplete() {}

func (h *publisherTTSHandler) OnError(_ error) {}

// createAndPublishTrack creates an audio publisher, publishes the track to the room,
// and returns the publisher. The implementation is provided by build-tag-guarded files.
func createAndPublishTrack(room *lksdk.Room, sampleRate int) (audioPublisher, error) {
	return newAudioPublisher(room, sampleRate)
}
