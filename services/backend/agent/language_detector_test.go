package agent

import (
	"testing"
)

// TestLanguageDetector_New tests the constructor
func TestLanguageDetector_New(t *testing.T) {
	tests := []struct {
		name      string
		threshold float64
		wantErr   bool
	}{
		{
			name:      "valid_threshold_high",
			threshold: 0.9,
			wantErr:   false,
		},
		{
			name:      "valid_threshold_low",
			threshold: 0.1,
			wantErr:   false,
		},
		{
			name:      "valid_threshold_default",
			threshold: 0.7,
			wantErr:   false,
		},
		{
			name:      "use_default_zero",
			threshold: 0.0,
			wantErr:   false, // Uses default 0.7
		},
		{
			name:      "invalid_threshold_negative",
			threshold: -0.1,
			wantErr:   true,
		},
		{
			name:      "invalid_threshold_over_one",
			threshold: 1.1,
			wantErr:   true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ld, err := NewLanguageDetector(tt.threshold)
			if (err != nil) != tt.wantErr {
				t.Errorf("NewLanguageDetector() error = %v, wantErr %v", err, tt.wantErr)
				return
			}
			if !tt.wantErr && ld == nil {
				t.Error("expected LanguageDetector, got nil")
			}
			if !tt.wantErr && tt.threshold == 0 {
				// Verify default threshold was applied
				if ld.GetConfidenceThreshold() != defaultConfidenceThreshold {
					t.Errorf("expected default threshold %f, got %f", defaultConfidenceThreshold, ld.GetConfidenceThreshold())
				}
			}
		})
	}
}

// TestDefaultLanguageDetector tests the default constructor
func TestDefaultLanguageDetector(t *testing.T) {
	ld := DefaultLanguageDetector()
	if ld == nil {
		t.Fatal("expected LanguageDetector, got nil")
	}
	if ld.GetConfidenceThreshold() != defaultConfidenceThreshold {
		t.Errorf("expected threshold %f, got %f", defaultConfidenceThreshold, ld.GetConfidenceThreshold())
	}
}

// TestLanguageDetector_FromSTTResult tests language detection from STT results
func TestLanguageDetector_FromSTTResult(t *testing.T) {
	ld, _ := NewLanguageDetector(0.7)

	tests := []struct {
		name             string
		result           STTResult
		expectedCode     string
		expectedReliable bool
	}{
		{
			name: "high_confidence_reliable",
			result: STTResult{
				Language:   "en-IN",
				Confidence: 0.85,
			},
			expectedCode:     "en-IN",
			expectedReliable: true,
		},
		{
			name: "low_confidence_not_reliable",
			result: STTResult{
				Language:   "hi-IN",
				Confidence: 0.5,
			},
			expectedCode:     "hi-IN",
			expectedReliable: false,
		},
		{
			name: "exact_threshold_boundary",
			result: STTResult{
				Language:   "te-IN",
				Confidence: 0.7,
			},
			expectedCode:     "te-IN",
			expectedReliable: true, // Exactly at threshold is reliable
		},
		{
			name: "just_below_threshold",
			result: STTResult{
				Language:   "ta-IN",
				Confidence: 0.699,
			},
			expectedCode:     "ta-IN",
			expectedReliable: false,
		},
		{
			name: "short_language_code",
			result: STTResult{
				Language:   "en",
				Confidence: 0.9,
			},
			expectedCode:     "en-IN",
			expectedReliable: true,
		},
		{
			name: "empty_language_defaults",
			result: STTResult{
				Language:   "",
				Confidence: 0.9,
			},
			expectedCode:     "en-IN",
			expectedReliable: true,
		},
		{
			name: "unsupported_language_normalized",
			result: STTResult{
				Language:   "fr-FR",
				Confidence: 0.9,
			},
			expectedCode:     "en-IN",
			expectedReliable: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			detected := ld.FromSTTResult(tt.result)

			if detected.Code != tt.expectedCode {
				t.Errorf("expected code %s, got %s", tt.expectedCode, detected.Code)
			}
			if detected.IsReliable != tt.expectedReliable {
				t.Errorf("expected IsReliable %v, got %v", tt.expectedReliable, detected.IsReliable)
			}
			if detected.Confidence != tt.result.Confidence {
				t.Errorf("expected confidence %f, got %f", tt.result.Confidence, detected.Confidence)
			}
		})
	}
}

// TestLanguageDetector_FromSTTResult_NilDetector tests with nil detector
func TestLanguageDetector_FromSTTResult_NilDetector(t *testing.T) {
	var ld *LanguageDetector = nil

	result := STTResult{
		Language:   "en-IN",
		Confidence: 0.9,
	}

	detected := ld.FromSTTResult(result)

	if detected.Code != "en-IN" {
		t.Errorf("expected default code en-IN, got %s", detected.Code)
	}
	if detected.IsReliable {
		t.Error("expected IsReliable to be false for nil detector")
	}
}

// TestLanguageDetector_IsSupported tests language support checking
func TestLanguageDetector_IsSupported(t *testing.T) {
	ld := DefaultLanguageDetector()

	tests := []struct {
		code     string
		expected bool
	}{
		{"en-IN", true},
		{"hi-IN", true},
		{"te-IN", true},
		{"ta-IN", true},
		{"kn-IN", true},
		{"ur-IN", true},
		{"en", true},     // Short code should be normalized
		{"hi", true},     // Short code should be normalized
		{"EN-IN", true},  // Case insensitive
		{"en-in", true},  // Case insensitive
		{"fr-FR", false}, // Unsupported
		{"de-DE", false}, // Unsupported
		{"", false},      // Empty
		{"invalid", false},
	}

	for _, tt := range tests {
		t.Run(tt.code, func(t *testing.T) {
			supported := ld.IsSupported(tt.code)
			if supported != tt.expected {
				t.Errorf("IsSupported(%q) = %v, expected %v", tt.code, supported, tt.expected)
			}
		})
	}
}

// TestLanguageDetector_NormalizeLanguageCode tests language code normalization
func TestLanguageDetector_NormalizeLanguageCode(t *testing.T) {
	ld := DefaultLanguageDetector()

	tests := []struct {
		input    string
		expected string
	}{
		{"en-IN", "en-IN"},
		{"hi-IN", "hi-IN"},
		{"en", "en-IN"},
		{"hi", "hi-IN"},
		{"EN-IN", "en-IN"},
		{"english", "en-IN"},
		{"hindi", "hi-IN"},
		{"telugu", "te-IN"},
		{"  en-IN  ", "en-IN"}, // Trimming
		{"en-US", "en-IN"},     // US English maps to Indian English
		{"", ""},
		{"invalid", ""},
		{"xyz-AB", ""},
	}

	for _, tt := range tests {
		t.Run(tt.input, func(t *testing.T) {
			normalized := ld.NormalizeLanguageCode(tt.input)
			if normalized != tt.expected {
				t.Errorf("NormalizeLanguageCode(%q) = %q, expected %q", tt.input, normalized, tt.expected)
			}
		})
	}
}

// TestLanguageDetector_ToTTSLanguage tests TTS language mapping
func TestLanguageDetector_ToTTSLanguage(t *testing.T) {
	ld := DefaultLanguageDetector()

	tests := []struct {
		name     string
		detected DetectedLanguage
		expected TTSLanguage
	}{
		{
			name:     "english_supported",
			detected: DetectedLanguage{Code: "en-IN", Confidence: 0.9},
			expected: TTSLanguageEnglish,
		},
		{
			name:     "hindi_supported",
			detected: DetectedLanguage{Code: "hi-IN", Confidence: 0.9},
			expected: TTSLanguageHindi,
		},
		{
			name:     "telugu_supported",
			detected: DetectedLanguage{Code: "te-IN", Confidence: 0.9},
			expected: TTSLanguageTelugu,
		},
		{
			name:     "unsupported_fallback",
			detected: DetectedLanguage{Code: "fr-FR", Confidence: 0.9},
			expected: TTSLanguageEnglish,
		},
		{
			name:     "low_confidence_but_supported",
			detected: DetectedLanguage{Code: "hi-IN", Confidence: 0.3},
			expected: TTSLanguageHindi, // Still maps even if not reliable
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			ttsLang := ld.ToTTSLanguage(tt.detected)
			if ttsLang != tt.expected {
				t.Errorf("ToTTSLanguage() = %s, expected %s", ttsLang, tt.expected)
			}
		})
	}
}

// TestLanguageDetector_GetLanguageName tests language name lookup
func TestLanguageDetector_GetLanguageName(t *testing.T) {
	ld := DefaultLanguageDetector()

	tests := []struct {
		code     string
		expected string
	}{
		{"en-IN", "English"},
		{"hi-IN", "Hindi"},
		{"te-IN", "Telugu"},
		{"en", "English"},      // Short code
		{"english", "English"}, // Alias
		{"", "Unknown"},
		{"invalid", "Unknown"},
		{"fr-FR", "Unknown"},
	}

	for _, tt := range tests {
		t.Run(tt.code, func(t *testing.T) {
			name := ld.GetLanguageName(tt.code)
			if name != tt.expected {
				t.Errorf("GetLanguageName(%q) = %q, expected %q", tt.code, name, tt.expected)
			}
		})
	}
}

// TestLanguageDetector_SetConfidenceThreshold tests threshold updates
func TestLanguageDetector_SetConfidenceThreshold(t *testing.T) {
	ld := DefaultLanguageDetector()

	// Test valid threshold
	err := ld.SetConfidenceThreshold(0.85)
	if err != nil {
		t.Errorf("unexpected error: %v", err)
	}
	if ld.GetConfidenceThreshold() != 0.85 {
		t.Errorf("expected threshold 0.85, got %f", ld.GetConfidenceThreshold())
	}

	// Test invalid thresholds
	err = ld.SetConfidenceThreshold(1.5)
	if err != ErrInvalidThreshold {
		t.Errorf("expected ErrInvalidThreshold, got %v", err)
	}

	err = ld.SetConfidenceThreshold(-0.5)
	if err != ErrInvalidThreshold {
		t.Errorf("expected ErrInvalidThreshold, got %v", err)
	}
}

// TestLanguageDetector_SetConfidenceThreshold_Nil tests with nil detector
func TestLanguageDetector_SetConfidenceThreshold_Nil(t *testing.T) {
	var ld *LanguageDetector = nil

	// Should not panic
	err := ld.SetConfidenceThreshold(0.8)
	if err != ErrInvalidThreshold {
		t.Errorf("expected ErrInvalidThreshold for nil detector, got %v", err)
	}
}

// TestLanguageDetector_GetConfidenceThreshold_Nil tests with nil detector
func TestLanguageDetector_GetConfidenceThreshold_Nil(t *testing.T) {
	var ld *LanguageDetector = nil

	// Should return default
	threshold := ld.GetConfidenceThreshold()
	if threshold != defaultConfidenceThreshold {
		t.Errorf("expected default threshold %f, got %f", defaultConfidenceThreshold, threshold)
	}
}

// TestGetAllSupportedLanguages tests getting all supported languages
func TestGetAllSupportedLanguages(t *testing.T) {
	langs := GetAllSupportedLanguages()

	// Check that expected languages are present
	expectedLangs := []string{"en-IN", "hi-IN", "te-IN", "ta-IN", "kn-IN", "ur-IN"}
	for _, lang := range expectedLangs {
		if _, ok := langs[lang]; !ok {
			t.Errorf("expected %s to be in supported languages", lang)
		}
	}

	// Verify it's a copy (modifying returned map shouldn't affect original)
	langs["xx-XX"] = "Test"
	langs2 := GetAllSupportedLanguages()
	if _, ok := langs2["xx-XX"]; ok {
		t.Error("modifying returned map should not affect original")
	}
}

// TestGetPriorityLanguages tests priority language lists
func TestGetPriorityLanguages(t *testing.T) {
	p0, p1 := GetPriorityLanguages()

	// P0 should be English, Hindi, Telugu
	expectedP0 := []string{"en-IN", "hi-IN", "te-IN"}
	if len(p0) != len(expectedP0) {
		t.Errorf("expected %d P0 languages, got %d", len(expectedP0), len(p0))
	}
	for i, lang := range expectedP0 {
		if i >= len(p0) || p0[i] != lang {
			t.Errorf("expected P0[%d] = %s, got %s", i, lang, p0[i])
		}
	}

	// P1 should be Urdu, Tamil, Kannada
	expectedP1 := []string{"ur-IN", "ta-IN", "kn-IN"}
	if len(p1) != len(expectedP1) {
		t.Errorf("expected %d P1 languages, got %d", len(expectedP1), len(p1))
	}
	for i, lang := range expectedP1 {
		if i >= len(p1) || p1[i] != lang {
			t.Errorf("expected P1[%d] = %s, got %s", i, lang, p1[i])
		}
	}
}

// TestLanguageDetector_ValidateLanguageCode tests language code validation
func TestLanguageDetector_ValidateLanguageCode(t *testing.T) {
	ld := DefaultLanguageDetector()

	tests := []struct {
		name      string
		code      string
		wantErr   bool
		expected  string
	}{
		{
			name:     "valid_code",
			code:     "en-IN",
			wantErr:  false,
			expected: "en-IN",
		},
		{
			name:     "valid_short_code",
			code:     "en",
			wantErr:  false,
			expected: "en-IN",
		},
		{
			name:    "unsupported_code",
			code:    "fr-FR",
			wantErr: true,
		},
		{
			name:    "empty_code",
			code:    "",
			wantErr: true,
		},
		{
			name:    "invalid_code",
			code:    "xyz",
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			normalized, err := ld.ValidateLanguageCode(tt.code)
			if (err != nil) != tt.wantErr {
				t.Errorf("ValidateLanguageCode() error = %v, wantErr %v", err, tt.wantErr)
				return
			}
			if !tt.wantErr && normalized != tt.expected {
				t.Errorf("expected %s, got %s", tt.expected, normalized)
			}
		})
	}
}

// TestLanguageDetector_ProcessLanguageDetection tests the processing function
func TestLanguageDetector_ProcessLanguageDetection(t *testing.T) {
	ld, _ := NewLanguageDetector(0.75)

	result := STTResult{
		Language:   "hi-IN",
		Confidence: 0.8,
	}

	detection := ld.ProcessLanguageDetection(result)

	if detection.LanguageCode != "hi-IN" {
		t.Errorf("expected LanguageCode hi-IN, got %s", detection.LanguageCode)
	}
	if detection.Confidence != 0.8 {
		t.Errorf("expected Confidence 0.8, got %f", detection.Confidence)
	}
	if !detection.IsReliable {
		t.Error("expected IsReliable to be true (0.8 >= 0.75)")
	}
}

// TestTTSLanguage_Constants tests TTS language constants
func TestTTSLanguage_Constants(t *testing.T) {
	tests := []struct {
		lang     TTSLanguage
		expected string
	}{
		{TTSLanguageEnglish, "en-IN"},
		{TTSLanguageHindi, "hi-IN"},
		{TTSLanguageTelugu, "te-IN"},
		{TTSLanguageUrdu, "ur-IN"},
		{TTSLanguageTamil, "ta-IN"},
		{TTSLanguageKannada, "kn-IN"},
	}

	for _, tt := range tests {
		if string(tt.lang) != tt.expected {
			t.Errorf("expected %s, got %s", tt.expected, tt.lang)
		}
	}
}

// TestDetectedLanguage_Struct tests the DetectedLanguage struct
func TestDetectedLanguage_Struct(t *testing.T) {
	dl := DetectedLanguage{
		Code:       "en-IN",
		Confidence: 0.95,
		IsReliable: true,
	}

	if dl.Code != "en-IN" {
		t.Errorf("expected Code en-IN, got %s", dl.Code)
	}
	if dl.Confidence != 0.95 {
		t.Errorf("expected Confidence 0.95, got %f", dl.Confidence)
	}
	if !dl.IsReliable {
		t.Error("expected IsReliable to be true")
	}
}
