package agent

import (
	"errors"
	"fmt"
	"strings"
)

// DetectedLanguage represents a language detection result with confidence scoring.
type DetectedLanguage struct {
	Code       string  `json:"code"`        // BCP-47 code: "en-IN", "hi-IN", etc.
	Confidence float64 `json:"confidence"`  // 0.0 - 1.0
	IsReliable bool    `json:"is_reliable"` // Confidence >= threshold
}

// TTSLanguage represents the language codes supported by Sarvam TTS.
type TTSLanguage string

// Supported TTS languages (from Sarvam TTS API)
const (
	TTSLanguageEnglish     TTSLanguage = "en-IN"
	TTSLanguageHindi       TTSLanguage = "hi-IN"
	TTSLanguageTelugu      TTSLanguage = "te-IN"
	TTSLanguageUrdu        TTSLanguage = "ur-IN"
	TTSLanguageTamil       TTSLanguage = "ta-IN"
	TTSLanguageKannada     TTSLanguage = "kn-IN"
	TTSLanguageMalayalam   TTSLanguage = "ml-IN"
	TTSLanguageMarathi     TTSLanguage = "mr-IN"
	TTSLanguageGujarati    TTSLanguage = "gu-IN"
	TTSLanguagePunjabi     TTSLanguage = "pa-IN"
	TTSLanguageBengali     TTSLanguage = "bn-IN"
)

// LanguageDetector handles language detection with confidence threshold.
type LanguageDetector struct {
	confidenceThreshold float64
}

// Default threshold from AGENT-03: 0.7 confidence for reliable detection
const defaultConfidenceThreshold = 0.7

// Language code normalization map
var languageAliases = map[string]string{
	"en":        "en-IN",
	"hi":        "hi-IN",
	"te":        "te-IN",
	"ur":        "ur-IN",
	"ta":        "ta-IN",
	"kn":        "kn-IN",
	"ml":        "ml-IN",
	"mr":        "mr-IN",
	"gu":        "gu-IN",
	"pa":        "pa-IN",
	"bn":        "bn-IN",
	"english":   "en-IN",
	"hindi":     "hi-IN",
	"telugu":    "te-IN",
	"urdu":      "ur-IN",
	"tamil":     "ta-IN",
	"kannada":   "kn-IN",
	"malayalam": "ml-IN",
	"marathi":   "mr-IN",
	"gujarati":  "gu-IN",
	"punjabi":   "pa-IN",
	"bengali":   "bn-IN",
}

// Extended supported languages map (beyond what's in SupportedSTTLanguages)
var extendedSupportedLanguages = map[string]string{
	"en-IN": "English",
	"hi-IN": "Hindi",
	"te-IN": "Telugu",
	"ur-IN": "Urdu",
	"ta-IN": "Tamil",
	"kn-IN": "Kannada",
	"ml-IN": "Malayalam",
	"mr-IN": "Marathi",
	"gu-IN": "Gujarati",
	"pa-IN": "Punjabi",
	"bn-IN": "Bengali",
}

// Common errors
var (
	ErrInvalidThreshold    = errors.New("confidence threshold must be between 0 and 1")
	ErrEmptyResult         = errors.New("empty STT result")
	ErrUnsupportedLanguage = errors.New("unsupported language code")
)

// NewLanguageDetector creates a new LanguageDetector with the specified confidence threshold.
//
// Parameters:
//   - threshold: Confidence threshold between 0.0 and 1.0. Default is 0.7.
//
// Returns a LanguageDetector or an error if the threshold is invalid.
func NewLanguageDetector(threshold float64) (*LanguageDetector, error) {
	if threshold < 0 || threshold > 1 {
		return nil, ErrInvalidThreshold
	}

	// Use default if threshold is 0
	if threshold == 0 {
		threshold = defaultConfidenceThreshold
	}

	return &LanguageDetector{
		confidenceThreshold: threshold,
	}, nil
}

// DefaultLanguageDetector creates a LanguageDetector with the default threshold (0.7).
func DefaultLanguageDetector() *LanguageDetector {
	return &LanguageDetector{
		confidenceThreshold: defaultConfidenceThreshold,
	}
}

// FromSTTResult extracts language information from an STT result.
//
// Parameters:
//   - result: STTResult from Sarvam STT API
//
// Returns a DetectedLanguage with IsReliable set based on the confidence threshold.
func (ld *LanguageDetector) FromSTTResult(result STTResult) DetectedLanguage {
	if ld == nil {
		return DetectedLanguage{
			Code:       "en-IN",
			Confidence: 0,
			IsReliable: false,
		}
	}

	// Normalize the language code
	code := ld.NormalizeLanguageCode(result.Language)
	if code == "" {
		code = "en-IN" // Default fallback
	}

	return DetectedLanguage{
		Code:       code,
		Confidence: result.Confidence,
		IsReliable: result.Confidence >= ld.confidenceThreshold,
	}
}

// IsSupported checks if the given language code is supported.
// Accepts both full BCP-47 codes (en-IN) and short codes (en).
//
// Parameters:
//   - languageCode: Language code to check
//
// Returns true if the language is supported.
func (ld *LanguageDetector) IsSupported(languageCode string) bool {
	if languageCode == "" {
		return false
	}

	// Normalize first
	normalized := ld.NormalizeLanguageCode(languageCode)
	if normalized == "" {
		return false
	}

	// Check against SupportedSTTLanguages from stt_client.go
	for _, lang := range SupportedSTTLanguages {
		if lang == normalized {
			return true
		}
	}

	return false
}

// NormalizeLanguageCode normalizes a language code to BCP-47 format.
// Handles short codes ("en" -> "en-IN") and case variations.
// This enhances the existing NormalizeLanguageCode from stt_client.go with more aliases.
//
// Parameters:
//   - languageCode: Input language code
//
// Returns normalized code or empty string if not recognized.
func (ld *LanguageDetector) NormalizeLanguageCode(languageCode string) string {
	if languageCode == "" {
		return ""
	}

	// First try the existing NormalizeLanguageCode from stt_client.go
	// which handles basic normalization
	normalized := NormalizeLanguageCode(languageCode)
	if normalized != languageCode {
		return normalized
	}

	// Convert to lowercase for comparison
	lowerCode := strings.ToLower(strings.TrimSpace(languageCode))

	// Check aliases
	if normalized, exists := languageAliases[lowerCode]; exists {
		return normalized
	}

	// Try to extract base language from BCP-47 (e.g., "en-US" -> "en")
	parts := strings.Split(lowerCode, "-")
	if len(parts) > 0 {
		baseLang := parts[0]
		if normalized, exists := languageAliases[baseLang]; exists {
			return normalized
		}
	}

	// If we got here, return the normalized code from stt_client.go
	return normalized
}

// ToTTSLanguage maps a detected language to a TTS language.
// Falls back to English (en-IN) if the detected language is not supported.
//
// Parameters:
//   - detected: DetectedLanguage from language detection
//
// Returns the appropriate TTSLanguage.
func (ld *LanguageDetector) ToTTSLanguage(detected DetectedLanguage) TTSLanguage {
	if !ld.IsSupported(detected.Code) {
		return TTSLanguageEnglish // Fallback to English
	}

	ttsLang := TTSLanguage(detected.Code)

	// Validate it's a known TTS language
	switch ttsLang {
	case TTSLanguageEnglish, TTSLanguageHindi, TTSLanguageTelugu,
		TTSLanguageUrdu, TTSLanguageTamil, TTSLanguageKannada,
		TTSLanguageMalayalam, TTSLanguageMarathi, TTSLanguageGujarati,
		TTSLanguagePunjabi, TTSLanguageBengali:
		return ttsLang
	default:
		return TTSLanguageEnglish
	}
}

// GetLanguageName returns the human-readable name for a language code.
//
// Parameters:
//   - code: Language code (BCP-47 or short form)
//
// Returns the language name or "Unknown" if not recognized.
func (ld *LanguageDetector) GetLanguageName(code string) string {
	normalized := ld.NormalizeLanguageCode(code)
	if normalized == "" {
		return "Unknown"
	}

	if name, exists := extendedSupportedLanguages[normalized]; exists {
		return name
	}

	return "Unknown"
}

// GetConfidenceThreshold returns the current confidence threshold.
func (ld *LanguageDetector) GetConfidenceThreshold() float64 {
	if ld == nil {
		return defaultConfidenceThreshold
	}
	return ld.confidenceThreshold
}

// SetConfidenceThreshold updates the confidence threshold.
//
// Parameters:
//   - threshold: New threshold between 0.0 and 1.0
//
// Returns an error if the threshold is invalid.
func (ld *LanguageDetector) SetConfidenceThreshold(threshold float64) error {
	if threshold < 0 || threshold > 1 {
		return ErrInvalidThreshold
	}
	if ld != nil {
		ld.confidenceThreshold = threshold
	}
	return nil
}

// GetAllSupportedLanguages returns a map of all supported language codes to their names.
func GetAllSupportedLanguages() map[string]string {
	// Return a copy to prevent modification of the original
	result := make(map[string]string, len(extendedSupportedLanguages))
	for k, v := range extendedSupportedLanguages {
		result[k] = v
	}
	return result
}

// GetPriorityLanguages returns the P0 and P1 languages for the hospital context.
// P0: English, Hindi, Telugu (immediate requirement)
// P1: Urdu, Tamil, Kannada (next priority)
func GetPriorityLanguages() (p0 []string, p1 []string) {
	p0 = []string{"en-IN", "hi-IN", "te-IN"}
	p1 = []string{"ur-IN", "ta-IN", "kn-IN"}
	return p0, p1
}

// ValidateLanguageCode validates and normalizes a language code.
// Returns the normalized code and an error if unsupported.
//
// Parameters:
//   - languageCode: Input language code
//
// Returns the normalized BCP-47 code or an error.
func (ld *LanguageDetector) ValidateLanguageCode(languageCode string) (string, error) {
	normalized := ld.NormalizeLanguageCode(languageCode)
	if normalized == "" {
		return "", fmt.Errorf("%w: %s", ErrUnsupportedLanguage, languageCode)
	}
	return normalized, nil
}

// ProcessLanguageDetection processes language detection with confidence threshold.
// This is a convenience function that wraps ProcessLanguageDetection from stt_client.go
// with the detector's threshold.
func (ld *LanguageDetector) ProcessLanguageDetection(result STTResult) LanguageDetectionResult {
	return ProcessLanguageDetection(result, ld.confidenceThreshold)
}
