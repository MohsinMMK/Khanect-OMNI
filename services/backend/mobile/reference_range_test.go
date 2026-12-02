package mobile

import (
	"strconv"
	"testing"
)

func TestParseReferenceRange(t *testing.T) {
	tests := []struct {
		name     string
		input    string
		wantMin  *float64
		wantMax  *float64
		wantUnit string
		wantNil  bool
	}{
		{
			name:     "range_with_dash_and_unit",
			input:    "70-110 mg/dL",
			wantMin:  ptrFloat64(70),
			wantMax:  ptrFloat64(110),
			wantUnit: "mg/dl",
		},
		{
			name:     "range_with_en_dash_and_unit",
			input:    "70–110 mg/dL",
			wantMin:  ptrFloat64(70),
			wantMax:  ptrFloat64(110),
			wantUnit: "mg/dl",
		},
		{
			name:     "range_with_em_dash_and_unit",
			input:    "70—110 mg/dL",
			wantMin:  ptrFloat64(70),
			wantMax:  ptrFloat64(110),
			wantUnit: "mg/dl",
		},
		{
			name:     "range_no_unit",
			input:    "10-20",
			wantMin:  ptrFloat64(10),
			wantMax:  ptrFloat64(20),
			wantUnit: "",
		},
		{
			name:     "greater_than",
			input:    "> 40",
			wantMin:  ptrFloat64(40),
			wantMax:  nil,
			wantUnit: "",
		},
		{
			name:     "greater_than_equal",
			input:    ">=40 mg/dL",
			wantMin:  ptrFloat64(40),
			wantMax:  nil,
			wantUnit: "mg/dl",
		},
		{
			name:     "less_than",
			input:    "< 150",
			wantMin:  nil,
			wantMax:  ptrFloat64(150),
			wantUnit: "",
		},
		{
			name:     "less_than_equal",
			input:    "<=150 U/L",
			wantMin:  nil,
			wantMax:  ptrFloat64(150),
			wantUnit: "u/l",
		},
		{
			name:     "decimal_range",
			input:    "3.5-5.0 g/dL",
			wantMin:  ptrFloat64(3.5),
			wantMax:  ptrFloat64(5.0),
			wantUnit: "g/dl",
		},
		{
			name:    "empty_string",
			input:   "",
			wantNil: true,
		},
		{
			name:    "gibberish",
			input:   "normal range",
			wantNil: true,
		},
		{
			name:    "whitespace_only",
			input:   "   ",
			wantNil: true,
		},
		{
			name:    "unit_only_no_numbers",
			input:   "mg/dL",
			wantNil: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := parseReferenceRange(tt.input)
			if tt.wantNil {
				if got != nil {
					t.Fatalf("parseReferenceRange(%q) = %+v, want nil", tt.input, got)
				}
				return
			}
			if got == nil {
				t.Fatalf("parseReferenceRange(%q) = nil, want non-nil", tt.input)
			}
			if !floatPtrEqual(got.Min, tt.wantMin) {
				t.Errorf("Min = %v, want %v", floatPtrStr(got.Min), floatPtrStr(tt.wantMin))
			}
			if !floatPtrEqual(got.Max, tt.wantMax) {
				t.Errorf("Max = %v, want %v", floatPtrStr(got.Max), floatPtrStr(tt.wantMax))
			}
			if got.Unit != tt.wantUnit {
				t.Errorf("Unit = %q, want %q", got.Unit, tt.wantUnit)
			}
		})
	}
}

func ptrFloat64(v float64) *float64 {
	return &v
}

func floatPtrEqual(a, b *float64) bool {
	if a == nil && b == nil {
		return true
	}
	if a == nil || b == nil {
		return false
	}
	return *a == *b
}

func floatPtrStr(p *float64) string {
	if p == nil {
		return "nil"
	}
	return formatFloat(*p)
}

func formatFloat(f float64) string {
	if f == float64(int64(f)) {
		return strconv.FormatInt(int64(f), 10)
	}
	return strconv.FormatFloat(f, 'f', -1, 64)
}
