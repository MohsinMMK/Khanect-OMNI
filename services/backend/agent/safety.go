package agent

import (
	"fmt"
	"regexp"
	"strings"
)

type piiPattern struct {
	re          *regexp.Regexp
	replacement string
}

var piiPatterns = []piiPattern{
	{re: regexp.MustCompile(`\b\d{14}\b`), replacement: "[ABHA REDACTED]"},
	{re: regexp.MustCompile(`\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b`), replacement: "[AADHAAR REDACTED]"},
	{re: regexp.MustCompile(`\+91[\s-]?\d{10}`), replacement: "[PHONE REDACTED]"},
	{re: regexp.MustCompile(`\b0?\d{10}\b`), replacement: "[PHONE REDACTED]"},
	{re: regexp.MustCompile(`\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b`), replacement: "[EMAIL REDACTED]"},
	{re: regexp.MustCompile(`\b[A-Z]{5}[0-9]{4}[A-Z]\b`), replacement: "[PAN REDACTED]"},
	{re: regexp.MustCompile(`\b[A-Z][0-9]{7}\b`), replacement: "[PASSPORT REDACTED]"},
	{re: regexp.MustCompile(`\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b`), replacement: "[CARD REDACTED]"},
	{re: regexp.MustCompile(`\b[A-Za-z0-9._-]+@[A-Za-z]+\b`), replacement: "[UPI REDACTED]"},
}

var mrnPatterns = []piiPattern{
	{re: regexp.MustCompile(`(?i)\bMRN[\s\-:]?\d{6,10}\b`), replacement: "[MRN REDACTED]"},
	{re: regexp.MustCompile(`(?i)\bPAT[I]?[\s\-:]?\d{6,10}\b`), replacement: "[PATIENT_ID REDACTED]"},
}

var sensitiveKeywords = []string{
	"password", "secret", "api_key", "token", "credential",
	"ssn", "social security", "dob", "date of birth",
}

var blockedPatterns = []*regexp.Regexp{
	regexp.MustCompile(`(?i)(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER)\b.*\b(FROM|INTO|TABLE)\b)`),
	regexp.MustCompile(`(?is)<script.*?>.*?</script>`),
	regexp.MustCompile("(?i)[;&|`]\\s*\\b(rm|chmod|chown|sudo|curl|wget)\\b"),
}

func RedactPII(text string) string {
	if text == "" {
		return text
	}

	redacted := text
	for _, pattern := range piiPatterns {
		redacted = pattern.re.ReplaceAllString(redacted, pattern.replacement)
	}
	for _, pattern := range mrnPatterns {
		redacted = pattern.re.ReplaceAllString(redacted, pattern.replacement)
	}
	return redacted
}

func ContainsPII(text string) bool {
	if text == "" {
		return false
	}

	for _, pattern := range piiPatterns {
		if pattern.re.MatchString(text) {
			return true
		}
	}
	for _, pattern := range mrnPatterns {
		if pattern.re.MatchString(text) {
			return true
		}
	}
	return false
}

func DetectSensitiveContent(text string) SafetyCheckResponse {
	response := SafetyCheckResponse{
		OriginalLength:    len(text),
		SensitiveKeywords: []string{},
		Warnings:          []string{},
	}

	if text == "" {
		return response
	}

	response.HasPII = ContainsPII(text)
	if response.HasPII {
		response.Warnings = append(response.Warnings, "Text contains PII - will be redacted in logs")
	}

	lower := strings.ToLower(text)
	for _, keyword := range sensitiveKeywords {
		if strings.Contains(lower, keyword) {
			response.SensitiveKeywords = append(response.SensitiveKeywords, keyword)
			response.Warnings = append(response.Warnings, fmt.Sprintf("Sensitive keyword detected: %s", keyword))
		}
	}

	for _, pattern := range blockedPatterns {
		if pattern.MatchString(text) {
			response.HasBlockedContent = true
			response.Warnings = append(response.Warnings, "Potentially malicious content detected")
			break
		}
	}

	if response.HasPII {
		redacted := RedactPII(text)
		response.Redacted = &redacted
	}

	return response
}

func SanitizeInput(text string) (string, error) {
	for _, pattern := range blockedPatterns {
		if pattern.MatchString(text) {
			return "", fmt.Errorf("input contains potentially malicious content")
		}
	}

	text = strings.ReplaceAll(text, "\x00", "")
	builder := strings.Builder{}
	for _, r := range text {
		if r == '\n' || r == '\t' || r >= 32 {
			builder.WriteRune(r)
		}
	}
	return strings.TrimSpace(builder.String()), nil
}
