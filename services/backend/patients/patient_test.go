// Package patients provides tests for patient domain.
package patients

import (
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestPatient_Validate(t *testing.T) {
	tests := []struct {
		name    string
		patient Patient
		wantErr bool
	}{
		{
			name: "Valid patient",
			patient: Patient{
				FirstName: "John",
				LastName:  "Doe",
				Phone:     "+911234567890",
				Gender:    "male",
			},
			wantErr: false,
		},
		{
			name: "Missing first name",
			patient: Patient{
				LastName: "Doe",
				Phone:    "+911234567890",
				Gender:   "male",
			},
			wantErr: true,
		},
		{
			name: "Missing last name",
			patient: Patient{
				FirstName: "John",
				Phone:     "+911234567890",
				Gender:    "male",
			},
			wantErr: true,
		},
		{
			name: "Missing phone",
			patient: Patient{
				FirstName: "John",
				LastName:  "Doe",
				Gender:    "male",
			},
			wantErr: true,
		},
		{
			name: "Missing gender",
			patient: Patient{
				FirstName: "John",
				LastName:  "Doe",
				Phone:     "+911234567890",
			},
			wantErr: true,
		},
		{
			name: "Invalid gender",
			patient: Patient{
				FirstName: "John",
				LastName:  "Doe",
				Phone:     "+911234567890",
				Gender:    "invalid",
			},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.patient.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestPatient_FullName(t *testing.T) {
	p := Patient{
		FirstName: "John",
		LastName:  "Doe",
	}

	if got := p.FullName(); got != "John Doe" {
		t.Errorf("FullName() = %v, want %v", got, "John Doe")
	}
}

func TestPatient_Age(t *testing.T) {
	// Test with date of birth
	dob := time.Now().AddDate(-25, 0, 0) // 25 years ago
	p := Patient{
		DateOfBirth: &dob,
	}

	age := p.Age()
	if age != 25 {
		t.Errorf("Age() = %v, want %v", age, 25)
	}

	// Test without date of birth
	p2 := Patient{}
	if age := p2.Age(); age != 0 {
		t.Errorf("Age() without DOB = %v, want 0", age)
	}
}

func TestPatient_GetSetTenantID(t *testing.T) {
	p := Patient{}
	tenantID := uuid.New()

	p.SetTenantID(tenantID.String())

	if got := p.GetTenantID(); got != tenantID.String() {
		t.Errorf("GetTenantID() = %v, want %v", got, tenantID.String())
	}
}

func TestIsSensitiveChange(t *testing.T) {
	tests := []struct {
		name     string
		old      *Patient
		new      *Patient
		expected bool
	}{
		{
			name:     "Both nil",
			old:      nil,
			new:      nil,
			expected: true,
		},
		{
			name:     "First name changed",
			old:      &Patient{FirstName: "John", LastName: "Doe"},
			new:      &Patient{FirstName: "Jane", LastName: "Doe"},
			expected: true,
		},
		{
			name:     "Last name changed",
			old:      &Patient{FirstName: "John", LastName: "Doe"},
			new:      &Patient{FirstName: "John", LastName: "Smith"},
			expected: true,
		},
		{
			name:     "ABHA number changed",
			old:      &Patient{ABHANumber: strPtr("123456")},
			new:      &Patient{ABHANumber: strPtr("654321")},
			expected: true,
		},
		{
			name:     "Phone changed (not sensitive)",
			old:      &Patient{Phone: "+911234567890"},
			new:      &Patient{Phone: "+919876543210"},
			expected: false,
		},
		{
			name:     "No change",
			old:      &Patient{FirstName: "John", LastName: "Doe"},
			new:      &Patient{FirstName: "John", LastName: "Doe"},
			expected: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := IsSensitiveChange(tt.old, tt.new)
			if got != tt.expected {
				t.Errorf("IsSensitiveChange() = %v, want %v", got, tt.expected)
			}
		})
	}
}

func TestCreatePatientRequest_Validation(t *testing.T) {
	req := &CreatePatientRequest{
		FirstName: "John",
		LastName:  "Doe",
		Phone:     "+911234567890",
		Gender:    "male",
	}

	// Convert to patient and validate
	patient := &Patient{
		FirstName: req.FirstName,
		LastName:  req.LastName,
		Phone:     req.Phone,
		Gender:    req.Gender,
	}

	if err := patient.Validate(); err != nil {
		t.Errorf("Valid request should pass validation: %v", err)
	}
}

// Helper function
func strPtr(s string) *string {
	return &s
}
