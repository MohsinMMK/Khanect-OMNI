//go:build !livekit_audio

package agent

import lksdk "github.com/livekit/server-sdk-go/v2"

// noopAudioPublisher is used when CGO is unavailable (e.g., Windows dev, cross-compiled builds).
// TTS audio is silently dropped — the client still receives transcripts via the data channel.
type noopAudioPublisher struct{}

func newAudioPublisher(_ *lksdk.Room, _ int) (audioPublisher, error) {
	return &noopAudioPublisher{}, nil
}

func (p *noopAudioPublisher) WritePCM(_ []byte) error { return nil }
func (p *noopAudioPublisher) Close() error            { return nil }
