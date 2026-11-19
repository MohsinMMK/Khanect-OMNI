package auth

import "testing"

func TestTrustedIdentityIDs(t *testing.T) {
	tests := []struct {
		name           string
		metadata       map[string]any
		patient, staff string
	}{
		{"administrator bindings", map[string]any{"patient_id": "patient-owned", "staff_id": "staff-owned"}, "patient-owned", "staff-owned"},
		{"missing bindings", nil, "", "authenticated-user"},
		{"invalid types", map[string]any{"patient_id": 123, "staff_id": true}, "", "authenticated-user"},
		{"empty staff binding", map[string]any{"patient_id": "patient-owned", "staff_id": ""}, "patient-owned", "authenticated-user"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			patient, staff := trustedIdentityIDs("authenticated-user", tt.metadata)
			if patient != tt.patient || staff != tt.staff {
				t.Fatalf("identities = (%q, %q), want (%q, %q)", patient, staff, tt.patient, tt.staff)
			}
		})
	}
}
