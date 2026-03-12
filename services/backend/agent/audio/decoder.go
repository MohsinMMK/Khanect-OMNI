package audio

import (
	"context"
	"errors"
	"fmt"

	"github.com/pion/opus"
)

// Decoder wraps pion/opus for Opus to PCM decoding.
type Decoder struct {
	sampleRate int
	channels   int
	opusDec    opus.Decoder
}

// Common errors
var (
	ErrUnsupportedSampleRate = errors.New("unsupported sample rate")
	ErrUnsupportedChannels   = errors.New("unsupported channel count")
	ErrNilDecoder            = errors.New("decoder is nil")
	ErrDecodeFailed          = errors.New("opus decode failed")
	ErrInvalidOpusData       = errors.New("invalid opus data")
)

// Valid sample rates for Opus decoder
var validSampleRates = []int{8000, 12000, 16000, 24000, 48000}

// NewDecoder creates a new Opus decoder with the specified sample rate and channel count.
//
// Parameters:
//   - sampleRate: Sample rate in Hz. Must be one of: 8000, 12000, 16000, 24000, 48000
//   - channels: Number of channels. Must be 1 (mono) or 2 (stereo)
//
// Returns a configured Decoder or an error if parameters are invalid.
func NewDecoder(sampleRate, channels int) (*Decoder, error) {
	// Validate sample rate
	valid := false
	for _, sr := range validSampleRates {
		if sampleRate == sr {
			valid = true
			break
		}
	}
	if !valid {
		return nil, fmt.Errorf("%w: %d (must be one of %v)", ErrUnsupportedSampleRate, sampleRate, validSampleRates)
	}

	// Validate channels
	if channels != 1 && channels != 2 {
		return nil, fmt.Errorf("%w: %d (must be 1 or 2)", ErrUnsupportedChannels, channels)
	}

	// Create the opus decoder - new API returns value not pointer
	opusDec := opus.NewDecoder()

	return &Decoder{
		sampleRate: sampleRate,
		channels:   channels,
		opusDec:    opusDec,
	}, nil
}

// Decode decodes Opus data to PCM S16LE (signed 16-bit little-endian) samples.
//
// Parameters:
//   - opusData: Raw Opus packet data
//
// Returns int16 PCM samples. The frame size is 20ms at the configured sample rate.
// Returns an error if decoding fails.
func (d *Decoder) Decode(opusData []byte) ([]int16, error) {
	if d == nil {
		return nil, ErrNilDecoder
	}

	if len(opusData) == 0 {
		return nil, ErrInvalidOpusData
	}

	// Frame size for 20ms at the given sample rate
	frameSize := d.sampleRate / 50 // 20ms = 1/50th of a second

	// Allocate output buffer for S16LE PCM (2 bytes per sample)
	// Maximum output size: frameSize * channels * 2 bytes
	outBuf := make([]byte, frameSize*d.channels*2)

	// Decode Opus to PCM - new API returns (bandwidth, isStereo, error)
	_, _, err := d.opusDec.Decode(opusData, outBuf)
	if err != nil {
		return nil, fmt.Errorf("%w: %v", ErrDecodeFailed, err)
	}

	// Convert bytes to int16 samples
	pcm := make([]int16, len(outBuf)/2)
	for i := 0; i < len(pcm); i++ {
		pcm[i] = int16(outBuf[i*2]) | int16(outBuf[i*2+1])<<8
	}

	return pcm, nil
}

// DecodeToWAV decodes Opus data and wraps the result in a WAV container.
//
// Parameters:
//   - opusData: Raw Opus packet data
//
// Returns a complete WAV file as a byte slice, or an error if decoding fails.
func (d *Decoder) DecodeToWAV(opusData []byte) ([]byte, error) {
	pcm, err := d.Decode(opusData)
	if err != nil {
		return nil, err
	}

	return PCMToWAV(pcm, d.sampleRate, d.channels), nil
}

// DecodeStream continuously reads Opus data from a channel, decodes it, and writes WAV data to an output channel.
//
// Parameters:
//   - opusCh: Channel receiving Opus data chunks
//   - wavCh: Channel to send decoded WAV data chunks
//
// This function blocks until opusCh is closed or ctx is cancelled.
// Returns an error if the decoder encounters a fatal error.
func (d *Decoder) DecodeStream(ctx context.Context, opusCh <-chan []byte, wavCh chan<- []byte) error {
	if d == nil {
		return ErrNilDecoder
	}

	for {
		select {
		case <-ctx.Done():
			return ctx.Err()

		case opusData, ok := <-opusCh:
			if !ok {
				// Channel closed, exit cleanly
				return nil
			}

			if len(opusData) == 0 {
				// Skip empty chunks
				continue
			}

			// Decode to WAV
			wav, err := d.DecodeToWAV(opusData)
			if err != nil {
				// Log error but continue processing
				// In production, you might want to handle specific errors differently
				continue
			}

			// Send to output channel
			select {
			case wavCh <- wav:
			case <-ctx.Done():
				return ctx.Err()
			}
		}
	}
}

// DecodeMultiple decodes multiple Opus packets and returns concatenated PCM samples.
//
// Parameters:
//   - opusPackets: Slice of Opus packet data
//
// Returns concatenated int16 PCM samples from all packets.
func (d *Decoder) DecodeMultiple(opusPackets [][]byte) ([]int16, error) {
	if d == nil {
		return nil, ErrNilDecoder
	}

	var allPCM []int16

	for i, packet := range opusPackets {
		if len(packet) == 0 {
			continue
		}

		pcm, err := d.Decode(packet)
		if err != nil {
			return nil, fmt.Errorf("failed to decode packet %d: %w", i, err)
		}

		allPCM = append(allPCM, pcm...)
	}

	return allPCM, nil
}

// DecodeMultipleToWAV decodes multiple Opus packets and returns a single WAV file.
//
// Parameters:
//   - opusPackets: Slice of Opus packet data
//
// Returns a complete WAV file containing all decoded audio.
func (d *Decoder) DecodeMultipleToWAV(opusPackets [][]byte) ([]byte, error) {
	pcm, err := d.DecodeMultiple(opusPackets)
	if err != nil {
		return nil, err
	}

	return PCMToWAV(pcm, d.sampleRate, d.channels), nil
}

// Close releases the decoder resources.
// After calling Close, the decoder should not be used.
func (d *Decoder) Close() error {
	if d == nil {
		return nil
	}

	// The pion/opus decoder doesn't have an explicit Close method,
	// but we zero out the decoder to prevent further use
	d.opusDec = opus.Decoder{}
	return nil
}

// SampleRate returns the configured sample rate.
func (d *Decoder) SampleRate() int {
	if d == nil {
		return 0
	}
	return d.sampleRate
}

// Channels returns the configured number of channels.
func (d *Decoder) Channels() int {
	if d == nil {
		return 0
	}
	return d.channels
}
