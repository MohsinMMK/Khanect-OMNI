package mobile

import (
	"regexp"
	"strconv"
	"strings"
)

// ParsedRange represents a structured reference range extracted from free-text.
type ParsedRange struct {
	Min  *float64 `json:"min,omitempty"`
	Max  *float64 `json:"max,omitempty"`
	Unit string   `json:"unit,omitempty"`
}

// parseReferenceRange parses common free-text reference range formats into structured values.
// Supports: "70–110 mg/dL", "> 40", "< 150", "10-20", etc.
func parseReferenceRange(text string) *ParsedRange {
	if text == "" {
		return nil
	}
	t := strings.ToLower(strings.TrimSpace(text))

	// Pattern: "70–110 mg/dL" or "70-110 mg/dL" or "10-20" (numeric range)
	reRange := regexp.MustCompile(`^(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)\s*(.*)$`)
	if m := reRange.FindStringSubmatch(t); m != nil {
		min, _ := strconv.ParseFloat(m[1], 64)
		max, _ := strconv.ParseFloat(m[2], 64)
		return &ParsedRange{Min: &min, Max: &max, Unit: strings.TrimSpace(m[3])}
	}

	// Pattern: "> 40" or ">=40"
	reGT := regexp.MustCompile(`^>=?\s*(\d+(?:\.\d+)?)\s*(.*)$`)
	if m := reGT.FindStringSubmatch(t); m != nil {
		min, _ := strconv.ParseFloat(m[1], 64)
		return &ParsedRange{Min: &min, Unit: strings.TrimSpace(m[2])}
	}

	// Pattern: "< 150" or "<=150"
	reLT := regexp.MustCompile(`^<=?\s*(\d+(?:\.\d+)?)\s*(.*)$`)
	if m := reLT.FindStringSubmatch(t); m != nil {
		max, _ := strconv.ParseFloat(m[1], 64)
		return &ParsedRange{Max: &max, Unit: strings.TrimSpace(m[2])}
	}

	return nil
}
