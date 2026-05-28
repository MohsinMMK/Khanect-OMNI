//go:build livekit_audio && cgo

package agent

import (
	"encoding/binary"

	lkmedia "github.com/livekit/media-sdk"
	lksdk "github.com/livekit/server-sdk-go/v2"
	"github.com/livekit/server-sdk-go/v2/pkg/media"
)

// liveKitAudioPublisher publishes PCM audio to a LiveKit room via a PCMLocalTrack.
// Requires CGO for Opus encoding (gopkg.in/hraban/opus.v2).
type liveKitAudioPublisher struct {
	track *media.PCMLocalTrack
}

// newAudioPublisher creates a PCMLocalTrack, publishes it to the room, and returns the publisher.
func newAudioPublisher(room *lksdk.Room, sampleRate int) (audioPublisher, error) {
	track, err := media.NewPCMLocalTrack(sampleRate, 1, nil)
	if err != nil {
		return nil, err
	}

	_, err = room.LocalParticipant.PublishTrack(track, &lksdk.TrackPublicationOptions{
		Name:   "agent-voice",
		Source: lksdk.SourceMicrophone,
	})
	if err != nil {
		_ = track.Close()
		return nil, err
	}

	return &liveKitAudioPublisher{track: track}, nil
}

// WritePCM converts raw S16LE bytes to int16 samples and writes them to the track.
func (p *liveKitAudioPublisher) WritePCM(pcm []byte) error {
	if len(pcm) < 2 {
		return nil
	}

	// Convert S16LE bytes to int16 samples
	numSamples := len(pcm) / 2
	samples := make(lkmedia.PCM16Sample, numSamples)
	for i := 0; i < numSamples; i++ {
		samples[i] = int16(binary.LittleEndian.Uint16(pcm[i*2:]))
	}

	return p.track.WriteSample(samples)
}

func (p *liveKitAudioPublisher) Close() error {
	return p.track.Close()
}
