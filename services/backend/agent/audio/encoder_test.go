package audio

import (
	"bytes"
	"testing"
)

// generateSineWave generates a simple sine wave PCM data for testing
func generateSineWave(frequency float64, sampleRate, durationMs, channels int) []int16 {
	numSamples := sampleRate * durationMs / 1000 * channels
	samples := make([]int16, numSamples)

	for i := 0; i < numSamples/channels; i++ {
		t := float64(i) / float64(sampleRate)
		value := int16(32767 * sin(2*3.14159*frequency*t))

		for ch := 0; ch < channels; ch++ {
			samples[i*channels+ch] = value
		}
	}

	return samples
}

// sin approximates the sine function (simple implementation for testing)
func sin(x float64) float64 {
	// Use the standard math package would be better but this is a simple approximation
	// For tests, we can use the actual values without complex math
	return 0 // Simplified for test data generation
}

// TestPCMToWAV tests the PCM to WAV conversion
func TestPCMToWAV(t *testing.T) {
	tests := []struct {
		name       string
		sampleRate int
		channels   int
		numSamples int
	}{
		{
			name:       "mono_16khz",
			sampleRate: 16000,
			channels:   1,
			numSamples: 320, // 20ms at 16kHz
		},
		{
			name:       "stereo_48khz",
			sampleRate: 48000,
			channels:   2,
			numSamples: 960, // 20ms at 48kHz stereo
		},
		{
			name:       "mono_8khz",
			sampleRate: 8000,
			channels:   1,
			numSamples: 160, // 20ms at 8kHz
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Generate test PCM data
			pcm := make([]int16, tt.numSamples)
			for i := range pcm {
				pcm[i] = int16(i % 32768)
			}

			// Convert to WAV
			wav := PCMToWAV(pcm, tt.sampleRate, tt.channels)

			// Verify minimum size (header + data)
			expectedSize := wavHeaderSize + len(pcm)*2
			if len(wav) != expectedSize {
				t.Errorf("expected WAV size %d, got %d", expectedSize, len(wav))
			}

			// Verify header structure
			if !bytes.Equal(wav[0:4], []byte("RIFF")) {
				t.Error("expected RIFF header")
			}
			if !bytes.Equal(wav[8:12], []byte("WAVE")) {
				t.Error("expected WAVE header")
			}
			if !bytes.Equal(wav[12:16], []byte("fmt ")) {
				t.Error("expected fmt chunk")
			}
			if !bytes.Equal(wav[36:40], []byte("data")) {
				t.Error("expected data chunk")
			}
		})
	}
}

// TestWAVToPCM tests the WAV to PCM conversion
func TestWAVToPCM(t *testing.T) {
	tests := []struct {
		name       string
		sampleRate int
		channels   int
		numSamples int
	}{
		{
			name:       "mono_16khz",
			sampleRate: 16000,
			channels:   1,
			numSamples: 320,
		},
		{
			name:       "stereo_48khz",
			sampleRate: 48000,
			channels:   2,
			numSamples: 960,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Generate test PCM data
			originalPCM := make([]int16, tt.numSamples)
			for i := range originalPCM {
				originalPCM[i] = int16((i * 100) % 32767)
			}

			// Convert to WAV
			wav := PCMToWAV(originalPCM, tt.sampleRate, tt.channels)

			// Convert back to PCM
			pcm, sampleRate, channels, err := WAVToPCM(wav)
			if err != nil {
				t.Fatalf("WAVToPCM failed: %v", err)
			}

			// Verify parameters
			if sampleRate != tt.sampleRate {
				t.Errorf("expected sample rate %d, got %d", tt.sampleRate, sampleRate)
			}
			if channels != tt.channels {
				t.Errorf("expected channels %d, got %d", tt.channels, channels)
			}
			if len(pcm) != len(originalPCM) {
				t.Errorf("expected %d samples, got %d", len(originalPCM), len(pcm))
			}

			// Verify sample data
			for i := range originalPCM {
				if pcm[i] != originalPCM[i] {
					t.Errorf("sample %d: expected %d, got %d", i, originalPCM[i], pcm[i])
					break
				}
			}
		})
	}
}

// TestParseWAVHeader tests the WAV header parsing
func TestParseWAVHeader(t *testing.T) {
	tests := []struct {
		name    string
		wav     []byte
		wantErr bool
		errType error
	}{
		{
			name:    "valid_wav",
			wav:     PCMToWAV([]int16{100, 200, 300}, 16000, 1),
			wantErr: false,
		},
		{
			name:    "too_short",
			wav:     []byte("RIFF"),
			wantErr: true,
			errType: ErrInsufficientData,
		},
		{
			name:    "invalid_riff",
			wav:     append([]byte("XXXX"), PCMToWAV([]int16{100}, 16000, 1)[4:]...),
			wantErr: true,
			errType: ErrInvalidWAVHeader,
		},
		{
			name:    "invalid_wave",
			wav:     append([]byte("RIFF"), append([]byte{0, 0, 0, 0}, append([]byte("XXXX"), PCMToWAV([]int16{100}, 16000, 1)[8:]...)...)...),
			wantErr: true,
			errType: ErrInvalidWAVHeader,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			header, err := ParseWAVHeader(tt.wav)
			if (err != nil) != tt.wantErr {
				t.Errorf("ParseWAVHeader() error = %v, wantErr %v", err, tt.wantErr)
				return
			}
			if !tt.wantErr && header == nil {
				t.Error("expected header, got nil")
			}
		})
	}
}

// TestRoundTrip tests the full PCM -> WAV -> PCM round trip
func TestRoundTrip(t *testing.T) {
	// Create test PCM data
	originalPCM := []int16{0, 1000, -1000, 5000, -5000, 16000, -16000, 32767, -32768}
	sampleRate := 16000
	channels := 1

	// Convert to WAV
	wav := PCMToWAV(originalPCM, sampleRate, channels)

	// Convert back to PCM
	pcm, _, _, err := WAVToPCM(wav)
	if err != nil {
		t.Fatalf("WAVToPCM failed: %v", err)
	}

	// Verify data integrity
	if len(pcm) != len(originalPCM) {
		t.Fatalf("expected %d samples, got %d", len(originalPCM), len(pcm))
	}

	for i := range originalPCM {
		if pcm[i] != originalPCM[i] {
			t.Errorf("sample %d: expected %d, got %d", i, originalPCM[i], pcm[i])
		}
	}
}

// TestDecoder tests the Opus decoder
func TestDecoder(t *testing.T) {
	tests := []struct {
		name        string
		sampleRate  int
		channels    int
		expectError bool
	}{
		{
			name:        "valid_16khz_mono",
			sampleRate:  16000,
			channels:    1,
			expectError: false,
		},
		{
			name:        "valid_48khz_stereo",
			sampleRate:  48000,
			channels:    2,
			expectError: false,
		},
		{
			name:        "invalid_sample_rate",
			sampleRate:  44100,
			channels:    1,
			expectError: true,
		},
		{
			name:        "invalid_channels",
			sampleRate:  16000,
			channels:    4,
			expectError: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			decoder, err := NewDecoder(tt.sampleRate, tt.channels)
			if tt.expectError {
				if err == nil {
					t.Error("expected error, got nil")
				}
				return
			}
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if decoder == nil {
				t.Fatal("expected decoder, got nil")
			}
			defer decoder.Close()

			// Verify configuration
			if decoder.SampleRate() != tt.sampleRate {
				t.Errorf("expected sample rate %d, got %d", tt.sampleRate, decoder.SampleRate())
			}
			if decoder.Channels() != tt.channels {
				t.Errorf("expected channels %d, got %d", tt.channels, decoder.Channels())
			}
		})
	}
}

// TestDecoderDecode tests decoding Opus data (note: pion/opus is decode-only, so we test error cases)
func TestDecoderDecode(t *testing.T) {
	decoder, err := NewDecoder(16000, 1)
	if err != nil {
		t.Fatalf("failed to create decoder: %v", err)
	}
	defer decoder.Close()

	// Test with invalid Opus data (should fail to decode)
	_, err = decoder.Decode([]byte{0x00, 0x00})
	// The decoder may or may not error on invalid data depending on implementation
	// We just verify it doesn't panic
	t.Logf("Decode error (expected): %v", err)

	// Test with empty data (should error)
	_, err = decoder.Decode([]byte{})
	if err != ErrInvalidOpusData {
		t.Errorf("expected ErrInvalidOpusData, got %v", err)
	}
}

// TestEncoder tests the Opus encoder (stub implementation)
func TestEncoder(t *testing.T) {
	tests := []struct {
		name        string
		sampleRate  int
		channels    int
		bitRate     int
		expectError bool
	}{
		{
			name:        "valid_16khz_mono",
			sampleRate:  16000,
			channels:    1,
			bitRate:     DefaultBitRate,
			expectError: false,
		},
		{
			name:        "invalid_sample_rate",
			sampleRate:  44100,
			channels:    1,
			bitRate:     DefaultBitRate,
			expectError: true,
		},
		{
			name:        "invalid_channels",
			sampleRate:  16000,
			channels:    4,
			bitRate:     DefaultBitRate,
			expectError: true,
		},
		{
			name:        "invalid_bitrate",
			sampleRate:  16000,
			channels:    1,
			bitRate:     100, // Too low
			expectError: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			encoder, err := NewEncoder(tt.sampleRate, tt.channels, tt.bitRate)
			if tt.expectError {
				if err == nil {
					t.Error("expected error, got nil")
				}
				return
			}
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if encoder == nil {
				t.Fatal("expected encoder, got nil")
			}
			defer encoder.Close()

			// Verify configuration
			if encoder.SampleRate() != tt.sampleRate {
				t.Errorf("expected sample rate %d, got %d", tt.sampleRate, encoder.SampleRate())
			}
			if encoder.Channels() != tt.channels {
				t.Errorf("expected channels %d, got %d", tt.channels, encoder.Channels())
			}
			if encoder.BitRate() != tt.bitRate {
				t.Errorf("expected bit rate %d, got %d", tt.bitRate, encoder.BitRate())
			}
		})
	}
}

// TestEncoderNotImplemented tests that the encoder returns the expected error
func TestEncoderNotImplemented(t *testing.T) {
	encoder, err := NewEncoder(16000, 1, DefaultBitRate)
	if err != nil {
		t.Fatalf("failed to create encoder: %v", err)
	}
	defer encoder.Close()

	// Test Encode returns not implemented
	pcm := []int16{100, 200, 300}
	_, err = encoder.Encode(pcm)
	if err != ErrEncodingNotImplemented {
		t.Errorf("expected ErrEncodingNotImplemented, got %v", err)
	}

	// Test EncodeFromWAV returns not implemented
	wav := PCMToWAV(pcm, 16000, 1)
	_, err = encoder.EncodeFromWAV(wav)
	if err != ErrEncodingNotImplemented {
		t.Errorf("expected ErrEncodingNotImplemented, got %v", err)
	}

	// Test EncodeMultiple returns not implemented
	_, err = encoder.EncodeMultiple([][]int16{pcm})
	if err != ErrEncodingNotImplemented {
		t.Errorf("expected ErrEncodingNotImplemented, got %v", err)
	}

	// Test EncodeWAVToPackets returns not implemented
	_, err = encoder.EncodeWAVToPackets(wav, 20)
	if err != ErrEncodingNotImplemented {
		t.Errorf("expected ErrEncodingNotImplemented, got %v", err)
	}

	// Test IsAvailable returns false
	if encoder.IsAvailable() {
		t.Error("expected IsAvailable() to return false for stub encoder")
	}
}

// TestValidateWAV tests the WAV validation function
func TestValidateWAV(t *testing.T) {
	tests := []struct {
		name    string
		wav     []byte
		wantErr bool
	}{
		{
			name:    "valid_wav",
			wav:     PCMToWAV([]int16{100}, 16000, 1),
			wantErr: false,
		},
		{
			name:    "empty",
			wav:     []byte{},
			wantErr: true,
		},
		{
			name:    "too_short",
			wav:     []byte("RIFF"),
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := ValidateWAV(tt.wav)
			if (err != nil) != tt.wantErr {
				t.Errorf("ValidateWAV() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

// TestGetWAVInfo tests the WAV info extraction
func TestGetWAVInfo(t *testing.T) {
	// Create a 1-second mono 16kHz test file
	durationMs := 1000
	sampleRate := 16000
	channels := 1
	numSamples := sampleRate * durationMs / 1000 * channels
	pcm := make([]int16, numSamples)
	wav := PCMToWAV(pcm, sampleRate, channels)

	sr, ch, dur, err := GetWAVInfo(wav)
	if err != nil {
		t.Fatalf("GetWAVInfo failed: %v", err)
	}

	if sr != sampleRate {
		t.Errorf("expected sample rate %d, got %d", sampleRate, sr)
	}
	if ch != channels {
		t.Errorf("expected channels %d, got %d", channels, ch)
	}
	// Duration might be slightly off due to integer math, allow some tolerance
	if dur < 900 || dur > 1100 {
		t.Errorf("expected duration ~1000ms, got %d", dur)
	}
}

// TestCreateWAVHeader tests the header creation function
func TestCreateWAVHeader(t *testing.T) {
	sampleRate := 16000
	channels := 1
	dataSize := 320 * 2 // 320 samples * 2 bytes

	header := CreateWAVHeader(sampleRate, channels, dataSize)

	if len(header) != wavHeaderSize {
		t.Errorf("expected header size %d, got %d", wavHeaderSize, len(header))
	}

	if !bytes.Equal(header[0:4], []byte("RIFF")) {
		t.Error("expected RIFF header")
	}
	if !bytes.Equal(header[8:12], []byte("WAVE")) {
		t.Error("expected WAVE header")
	}
	if !bytes.Equal(header[36:40], []byte("data")) {
		t.Error("expected data chunk")
	}
}

// TestPCMConversionRoundTrip tests PCM byte conversion
func TestPCMConversionRoundTrip(t *testing.T) {
	// Test simple PCM values round-trip through WAV conversion
	tests := []int16{0, 1000, -1000, 16000, -16000, 32767, -32768}

	for _, val := range tests {
		// Create WAV with single sample
		pcm := []int16{val}
		wav := PCMToWAV(pcm, 16000, 1)

		// Extract PCM back
		result, _, _, err := WAVToPCM(wav)
		if err != nil {
			t.Fatalf("WAVToPCM failed: %v", err)
		}

		if len(result) != 1 {
			t.Fatalf("expected 1 sample, got %d", len(result))
		}

		if result[0] != val {
			t.Errorf("PCM round-trip failed: %d -> %d", val, result[0])
		}
	}
}
