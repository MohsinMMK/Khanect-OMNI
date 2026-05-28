//go:build !livekit_audio || !cgo

package agent

import (
	"errors"

	lksdk "github.com/livekit/server-sdk-go/v2"
)

// cgoUnavailablePublisher is a compilation safeguard that returns explicit errors
// when audio publishing is requested but CGO is not available. Production LiveKit
// deployments require CGO for Opus encoding. This file ensures builds without CGO
// fail fast rather than silently dropping audio data.
type cgoUnavailablePublisher struct{}

func newAudioPublisher(_ *lksdk.Room, _ int) (audioPublisher, error) {
	return nil, errors.New("audio publishing requires CGO enabled")
}

func (p *cgoUnavailablePublisher) WritePCM(_ []byte) error {
	return errors.New("audio publisher not initialized: CGO is required")
}

func (p *cgoUnavailablePublisher) Close() error {
	// Safe to call on uninitialized publisher
	return nil
}
