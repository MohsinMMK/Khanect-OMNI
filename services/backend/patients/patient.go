// Package patients provides the patient domain service.
package patients

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"encore.dev/storage/sqldb"
	"github.com/google/uuid"
)

// Patient represents a patient in the system.
type Patient struct {
	ID          uuid.UUID              `json:"id"`
	TenantID    uuid.UUID              `json:"tenant_id"`
	ABHANumber  *string                `json:"abha_number,omitempty"`
	FirstName   string                 `json:"first_name"`
	LastName    string                 `json:"last_name"`
	DateOfBirth *time.Time             `json:"date_of_birth,omitempty"`
	Gender      string                 `json:"gender"`
	Phone       string                 `json:"phone"`
	Email       *string                `json:"email,omitempty"`
	Address     *Address               `json:"address,omitempty"`
	EmergencyContact *EmergencyContact `json:"emergency_contact,omitempty"`
	BloodGroup  *string                `json:"blood_group,omitempty"`
	Allergies   []string               `json:"allergies,omitempty"`
	MedicalHistory *json.RawMessage     `json:"medical_history,omitempty"`
	IsActive    bool                   `json:"is_active"`
	CreatedAt   time.Time              `json:"created_at"`
	UpdatedAt   time.Time              `json:"updated_at"`
	CreatedBy   uuid.UUID              `json:"created_by"`
	UpdatedBy   uuid.UUID              `json:"updated_by"`
}

// Address represents a patient's address.
type Address struct {
	Street     string  `json:"street"`
	City       string  `json:"city"`
	State      string  `json:"state"`
	PostalCode string  `json:"postal_code"`
	Country    string  `json:"country"`
}

// EmergencyContact represents emergency contact information.
type EmergencyContact struct {
	Name         string `json:"name"`
	Relationship string `json:"relationship"`
	Phone        string `json:"phone"`
}

// GetTenantID returns the tenant ID for tenant scoping.
func (p *Patient) GetTenantID() string {
	return p.TenantID.String()
}

// SetTenantID sets the tenant ID.
func (p *Patient) SetTenantID(tenantID string) {
	p.TenantID = uuid.MustParse(tenantID)
}

// FullName returns the patient's full name.
func (p *Patient) FullName() string {
	return fmt.Sprintf("%s %s", p.FirstName, p.LastName)
}

// Age calculates the patient's age.
func (p *Patient) Age() int {
	if p.DateOfBirth == nil {
		return 0
	}
	now := time.Now()
	age := now.Year() - p.DateOfBirth.Year()
	if now.YearDay() < p.DateOfBirth.YearDay() {
		age--
	}
	return age
}

// Validate validates patient data.
func (p *Patient) Validate() error {
	if p.FirstName == "" {
		return fmt.Errorf("first_name is required")
	}
	if p.LastName == "" {
		return fmt.Errorf("last_name is required")
	}
	if p.Phone == "" {
		return fmt.Errorf("phone is required")
	}
	if p.Gender == "" {
		return fmt.Errorf("gender is required")
	}
	validGenders := map[string]bool{"male": true, "female": true, "other": true, "unknown": true}
	if !validGenders[p.Gender] {
		return fmt.Errorf("invalid gender: %s", p.Gender)
	}
	return nil
}

// IsSensitiveChange checks if a change requires audit logging.
func IsSensitiveChange(oldPatient, newPatient *Patient) bool {
	if oldPatient == nil || newPatient == nil {
		return true
	}
	if oldPatient.FirstName != newPatient.FirstName ||
		oldPatient.LastName != newPatient.LastName ||
		oldPatient.DateOfBirth != newPatient.DateOfBirth ||
		oldPatient.Gender != newPatient.Gender {
		return true
	}
	if oldPatient.ABHANumber != newPatient.ABHANumber {
		return true
	}
	return false
}

// PatientSearchCriteria defines search parameters.
type PatientSearchCriteria struct {
	Query     string
	Phone     string
	ABHANumber string
	Limit     int
	Offset    int
}

// PatientListResponse represents a paginated patient list.
type PatientListResponse struct {
	Patients []Patient `json:"patients"`
	Total    int       `json:"total"`
	Limit    int       `json:"limit"`
	Offset   int       `json:"offset"`
}
