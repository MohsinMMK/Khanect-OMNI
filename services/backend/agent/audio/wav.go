// Package audio provides audio encoding and decoding utilities for Opus and WAV formats.
package audio

import (
	"errors"
	"fmt"
)

// WAVHeader represents a standard 44-byte WAV file header.
type WAVHeader struct {
	RIFFID        [4]byte // "RIFF"
	FileSize      uint32  // File size - 8
	WAVEID        [4]byte // "WAVE"
	FMTID         [4]byte // "fmt "
	FMTSize       uint32  // 16 for PCM
	AudioFormat   uint16  // 1 for PCM
	NumChannels   uint16  // 1 or 2
	SampleRate    uint32  // 8000, 16000, etc.
	ByteRate      uint32  // SampleRate * NumChannels * BitsPerSample/8
	BlockAlign    uint16  // NumChannels * BitsPerSample/8
	BitsPerSample uint16  // 16
	DataID        [4]byte // "data"
	DataSize      uint32  // Size of PCM data
}

const (
	wavHeaderSize = 44
	pcmFormat     = 1
	pcmBits       = 16
)

var (
	riffID = [4]byte{'R', 'I', 'F', 'F'}
	waveID = [4]byte{'W', 'A', 'V', 'E'}
	fmtID  = [4]byte{'f', 'm', 't', ' '}
	dataID = [4]byte{'d', 'a', 't', 'a'}
)

// Common errors
var (
	ErrInvalidWAVHeader   = errors.New("invalid WAV header")
	ErrUnsupportedFormat  = errors.New("unsupported audio format")
	ErrInvalidDataSize    = errors.New("invalid data size")
	ErrInsufficientData   = errors.New("insufficient data for WAV header")
)

// PCMToWAV converts raw PCM int16 samples to a complete WAV file byte slice.
// Parameters:
//   - pcm: Raw PCM samples as int16 array
//   - sampleRate: Sample rate in Hz (e.g., 8000, 16000, 48000)
//   - channels: Number of channels (1 for mono, 2 for stereo)
//
// Returns a byte slice containing the complete WAV file.
func PCMToWAV(pcm []int16, sampleRate, channels int) []byte {
	dataSize := len(pcm) * 2 // 16-bit = 2 bytes per sample
	fileSize := uint32(wavHeaderSize - 8 + dataSize)

	wav := make([]byte, wavHeaderSize+dataSize)

	// RIFF header
	copy(wav[0:4], riffID[:])
	writeUint32(wav[4:8], fileSize)
	copy(wav[8:12], waveID[:])

	// fmt chunk
	copy(wav[12:16], fmtID[:])
	writeUint32(wav[16:20], 16) // Subchunk size for PCM
	writeUint16(wav[20:22], pcmFormat)
	writeUint16(wav[22:24], uint16(channels))
	writeUint32(wav[24:28], uint32(sampleRate))
	writeUint32(wav[28:32], uint32(sampleRate*channels*2)) // Byte rate
	writeUint16(wav[32:34], uint16(channels*2))            // Block align
	writeUint16(wav[34:36], pcmBits)                       // Bits per sample

	// data chunk
	copy(wav[36:40], dataID[:])
	writeUint32(wav[40:44], uint32(dataSize))

	// PCM data (little-endian)
	for i, sample := range pcm {
		wav[44+i*2] = byte(sample)
		wav[44+i*2+1] = byte(sample >> 8)
	}

	return wav
}

// WAVToPCM extracts PCM samples from a WAV file byte slice.
// Returns the PCM samples, sample rate, number of channels, and any error.
func WAVToPCM(wav []byte) ([]int16, int, int, error) {
	header, err := ParseWAVHeader(wav)
	if err != nil {
		return nil, 0, 0, err
	}

	// Calculate expected PCM data size
	expectedDataSize := int(header.DataSize)
	actualDataSize := len(wav) - wavHeaderSize

	if actualDataSize < expectedDataSize {
		return nil, 0, 0, fmt.Errorf("%w: expected %d bytes, got %d", ErrInvalidDataSize, expectedDataSize, actualDataSize)
	}

	// Convert bytes to int16 samples
	numSamples := expectedDataSize / 2
	pcm := make([]int16, numSamples)

	dataOffset := wavHeaderSize
	for i := 0; i < numSamples; i++ {
		pcm[i] = int16(wav[dataOffset+i*2]) | int16(wav[dataOffset+i*2+1])<<8
	}

	return pcm, int(header.SampleRate), int(header.NumChannels), nil
}

// ParseWAVHeader parses and validates a WAV file header.
// Returns the populated WAVHeader struct or an error if the header is invalid.
func ParseWAVHeader(wav []byte) (*WAVHeader, error) {
	if len(wav) < wavHeaderSize {
		return nil, fmt.Errorf("%w: need at least %d bytes, got %d", ErrInsufficientData, wavHeaderSize, len(wav))
	}

	header := &WAVHeader{}

	// Parse RIFF header
	copy(header.RIFFID[:], wav[0:4])
	if header.RIFFID != riffID {
		return nil, fmt.Errorf("%w: expected RIFF, got %s", ErrInvalidWAVHeader, string(header.RIFFID[:]))
	}

	header.FileSize = readUint32(wav[4:8])

	// Parse WAVE ID
	copy(header.WAVEID[:], wav[8:12])
	if header.WAVEID != waveID {
		return nil, fmt.Errorf("%w: expected WAVE, got %s", ErrInvalidWAVHeader, string(header.WAVEID[:]))
	}

	// Parse fmt chunk
	copy(header.FMTID[:], wav[12:16])
	if header.FMTID != fmtID {
		return nil, fmt.Errorf("%w: expected fmt , got %s", ErrInvalidWAVHeader, string(header.FMTID[:]))
	}

	header.FMTSize = readUint32(wav[16:20])
	header.AudioFormat = readUint16(wav[20:22])

	if header.AudioFormat != pcmFormat {
		return nil, fmt.Errorf("%w: expected PCM format (1), got %d", ErrUnsupportedFormat, header.AudioFormat)
	}

	header.NumChannels = readUint16(wav[22:24])
	if header.NumChannels != 1 && header.NumChannels != 2 {
		return nil, fmt.Errorf("%w: expected 1 or 2 channels, got %d", ErrUnsupportedFormat, header.NumChannels)
	}

	header.SampleRate = readUint32(wav[24:28])
	header.ByteRate = readUint32(wav[28:32])
	header.BlockAlign = readUint16(wav[32:34])
	header.BitsPerSample = readUint16(wav[34:36])

	if header.BitsPerSample != pcmBits {
		return nil, fmt.Errorf("%w: expected 16-bit samples, got %d", ErrUnsupportedFormat, header.BitsPerSample)
	}

	// Parse data chunk
	copy(header.DataID[:], wav[36:40])
	if header.DataID != dataID {
		return nil, fmt.Errorf("%w: expected data, got %s", ErrInvalidWAVHeader, string(header.DataID[:]))
	}

	header.DataSize = readUint32(wav[40:44])

	return header, nil
}

// GetWAVInfo returns key information about a WAV file without returning all samples.
// Useful for validation and getting metadata without processing the audio data.
func GetWAVInfo(wav []byte) (sampleRate int, channels int, durationMs int, err error) {
	header, err := ParseWAVHeader(wav)
	if err != nil {
		return 0, 0, 0, err
	}

	// Calculate duration: (samples / sampleRate) * 1000 = ms
	numSamples := header.DataSize / uint32(header.NumChannels) / 2 // 2 bytes per sample
	durationMs = int(numSamples * 1000 / header.SampleRate)

	return int(header.SampleRate), int(header.NumChannels), durationMs, nil
}

// Helper functions for little-endian byte order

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

func readUint16(b []byte) uint16 {
	return uint16(b[0]) | uint16(b[1])<<8
}

func readUint32(b []byte) uint32 {
	return uint32(b[0]) | uint32(b[1])<<8 | uint32(b[2])<<16 | uint32(b[3])<<24
}

// ValidateWAV validates that the given bytes represent a valid WAV file.
// Returns nil if valid, or an error describing the issue.
func ValidateWAV(wav []byte) error {
	_, err := ParseWAVHeader(wav)
	return err
}

// CreateWAVHeader creates a WAV header byte slice without audio data.
// Useful for streaming scenarios where header is sent separately.
func CreateWAVHeader(sampleRate, channels, dataSize int) []byte {
	fileSize := uint32(wavHeaderSize - 8 + dataSize)
	header := make([]byte, wavHeaderSize)

	// RIFF header
	copy(header[0:4], riffID[:])
	writeUint32(header[4:8], fileSize)
	copy(header[8:12], waveID[:])

	// fmt chunk
	copy(header[12:16], fmtID[:])
	writeUint32(header[16:20], 16) // Subchunk size for PCM
	writeUint16(header[20:22], pcmFormat)
	writeUint16(header[22:24], uint16(channels))
	writeUint32(header[24:28], uint32(sampleRate))
	writeUint32(header[28:32], uint32(sampleRate*channels*2)) // Byte rate
	writeUint16(header[32:34], uint16(channels*2))            // Block align
	writeUint16(header[34:36], pcmBits)                       // Bits per sample

	// data chunk
	copy(header[36:40], dataID[:])
	writeUint32(header[40:44], uint32(dataSize))

	return header
}
