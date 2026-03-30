package audio

import (
	"errors"
	"fmt"
)

// Encoder provides PCM to Opus encoding functionality.
//
// NOTE: This is currently a stub implementation.
// The pion/opus library used for decoding is a pure Go decoder only.
// For Opus encoding, one of these options is needed:
//   1. Use github.com/hraban/opus (requires CGO + libopus)
//   2. Use gopus (requires CGO + libopus)
//   3. Implement server-side encoding using a separate service
//   4. Have mobile clients send pre-encoded Opus and only decode server-side
//
// For the current architecture, the primary use case is decoding mobile Opus
// to WAV for Sarvam STT. Encoding (WAV to Opus for mobile) is handled
// by the TTS response format negotiation or can be done client-side.
type Encoder struct {
	sampleRate int
	channels   int
	bitRate    int
}

// Common errors
var (
	ErrEncodingNotImplemented = errors.New("opus encoding not implemented - pion/opus is decode-only")
	ErrUnsupportedBitRate     = errors.New("unsupported bit rate")
	ErrInvalidPCMData         = errors.New("invalid PCM data")
	ErrNilEncoder             = errors.New("encoder is nil")
	ErrInvalidFrameSize       = errors.New("invalid frame size")
)

// Default bit rate for Opus encoding (24 kbps)
const DefaultBitRate = 24000

// Valid sample rates for Opus
var validOpusSampleRates = []int{8000, 12000, 16000, 24000, 48000}

// NewEncoder creates a new Opus encoder configuration.
//
// NOTE: This returns a stub encoder. Actual encoding requires a CGO-based
// Opus library or external service. For the current use case (mobile Opus
// to server WAV), only decoding is needed.
//
// Parameters:
//   - sampleRate: Sample rate in Hz. Must be one of: 8000, 12000, 16000, 24000, 48000
//   - channels: Number of channels. Must be 1 (mono) or 2 (stereo)
//   - bitRate: Target bit rate in bits per second. Default is 24000 (24 kbps)
//
// Returns a configured Encoder or an error if parameters are invalid.
func NewEncoder(sampleRate, channels, bitRate int) (*Encoder, error) {
	// Validate sample rate
	valid := false
	for _, sr := range validOpusSampleRates {
		if sampleRate == sr {
			valid = true
			break
		}
	}
	if !valid {
		return nil, fmt.Errorf("%w: %d (must be one of %v)", ErrUnsupportedSampleRate, sampleRate, validOpusSampleRates)
	}

	// Validate channels
	if channels != 1 && channels != 2 {
		return nil, fmt.Errorf("%w: %d (must be 1 or 2)", ErrUnsupportedChannels, channels)
	}

	// Use default bit rate if not specified
	if bitRate <= 0 {
		bitRate = DefaultBitRate
	}

	// Validate bit rate (Opus supports 6-510 kbps)
	if bitRate < 6000 || bitRate > 510000 {
		return nil, fmt.Errorf("%w: %d (must be between 6000 and 510000)", ErrUnsupportedBitRate, bitRate)
	}

	return &Encoder{
		sampleRate: sampleRate,
		channels:   channels,
		bitRate:    bitRate,
	}, nil
}

// Encode encodes PCM S16LE samples to Opus format.
//
// NOTE: This is a compilation safeguard that returns ErrEncodingNotImplemented.
// Production deployments require CGO for Opus encoding. This function ensures
// builds without CGO fail fast rather than producing silent encoding failures.
//
// Parameters:
//   - pcm: Raw PCM samples as int16 array (S16LE format)
//
// Returns an error indicating encoding is not implemented.
func (e *Encoder) Encode(pcm []int16) ([]byte, error) {
	if e == nil {
		return nil, ErrNilEncoder
	}

	if len(pcm) == 0 {
		return nil, ErrInvalidPCMData
	}

	return nil, ErrEncodingNotImplemented
}

// EncodeFromWAV extracts PCM from a WAV file and encodes it to Opus.
//
// NOTE: This is a compilation safeguard that returns ErrEncodingNotImplemented.
// Production deployments require CGO for Opus encoding.
//
// Parameters:
//   - wav: Complete WAV file data
//
// Returns an error indicating encoding is not implemented.
func (e *Encoder) EncodeFromWAV(wav []byte) ([]byte, error) {
	if e == nil {
		return nil, ErrNilEncoder
	}

	return nil, ErrEncodingNotImplemented
}

// EncodeMultiple encodes multiple PCM frames to Opus packets.
//
// NOTE: This is a compilation safeguard that returns ErrEncodingNotImplemented.
// Production deployments require CGO for Opus encoding.
//
// Parameters:
//   - pcmFrames: Slice of PCM frames, where each frame is a slice of int16 samples
//
// Returns an error indicating encoding is not implemented.
func (e *Encoder) EncodeMultiple(pcmFrames [][]int16) ([][]byte, error) {
	if e == nil {
		return nil, ErrNilEncoder
	}

	return nil, ErrEncodingNotImplemented
}

// EncodeWAVToPackets encodes a complete WAV file into multiple Opus packets.
//
// NOTE: This is a compilation safeguard that returns ErrEncodingNotImplemented.
// Production deployments require CGO for Opus encoding.
//
// Parameters:
//   - wav: Complete WAV file data
//   - frameDurationMs: Duration of each frame in milliseconds
//
// Returns an error indicating encoding is not implemented.
func (e *Encoder) EncodeWAVToPackets(wav []byte, frameDurationMs int) ([][]byte, error) {
	if e == nil {
		return nil, ErrNilEncoder
	}

	return nil, ErrEncodingNotImplemented
}

// Close releases the encoder resources.
// For the stub implementation, this is a no-op.
func (e *Encoder) Close() error {
	return nil
}

// SampleRate returns the configured sample rate.
func (e *Encoder) SampleRate() int {
	if e == nil {
		return 0
	}
	return e.sampleRate
}

// Channels returns the configured number of channels.
func (e *Encoder) Channels() int {
	if e == nil {
		return 0
	}
	return e.channels
}

// BitRate returns the configured bit rate.
func (e *Encoder) BitRate() int {
	if e == nil {
		return 0
	}
	return e.bitRate
}

// IsAvailable returns whether actual Opus encoding is available.
// For this stub implementation, always returns false.
func (e *Encoder) IsAvailable() bool {
	return false
}
