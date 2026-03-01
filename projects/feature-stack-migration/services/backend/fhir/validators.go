// Package fhir provides FHIR R4 validation for Khanect domain models.
// Phase 18 Implementation: FHIR Validation
package fhir

import (
	"encoding/json"
	"fmt"
	"regexp"
	"strings"

	"github.com/samply/golang-fhir-models/fhir-models/fhir"
)

// Validator provides FHIR R4 validation capabilities.
type Validator struct {
	StrictMode bool
}

// NewValidator creates a new FHIR validator.
func NewValidator(strictMode bool) *Validator {
	return &Validator{
		StrictMode: strictMode,
	}
}

// ValidationError represents a FHIR validation error.
type ValidationError struct {
	Field   string `json:"field"`
	Code    string `json:"code"`
	Message string `json:"message"`
	Severity string `json:"severity"` // error, warning
}

// ValidationResult contains all validation findings.
type ValidationResult struct {
	Valid    bool              `json:"valid"`
	Errors   []ValidationError `json:"errors,omitempty"`
	Warnings []ValidationError `json:"warnings,omitempty"`
}

// IsValid returns true if validation passed (no errors, warnings allowed).
func (r *ValidationResult) IsValid() bool {
	return r.Valid && len(r.Errors) == 0
}

// AddError adds an error to the validation result.
func (r *ValidationResult) AddError(field, code, message string) {
	r.Errors = append(r.Errors, ValidationError{
		Field:    field,
		Code:     code,
		Message:  message,
		Severity: "error",
	})
	r.Valid = false
}

// AddWarning adds a warning to the validation result.
func (r *ValidationResult) AddWarning(field, code, message string) {
	r.Warnings = append(r.Warnings, ValidationError{
		Field:    field,
		Code:     code,
		Message:  message,
		Severity: "warning",
	})
}

// ToJSON returns the validation result as JSON.
func (r *ValidationResult) ToJSON() ([]byte, error) {
	return json.MarshalIndent(r, "", "  ")
}

// ValidatePatient validates a FHIR Patient resource.
func (v *Validator) ValidatePatient(patient *fhir.Patient) *ValidationResult {
	result := &ValidationResult{Valid: true}

	// Required fields validation
	if patient.Id == nil || *patient.Id == "" {
		result.AddError("id", "required", "Patient ID is required")
	}

	// Name validation
	if len(patient.Name) == 0 {
		result.AddError("name", "required", "At least one name is required")
	} else {
		for i, name := range patient.Name {
			if name.Family == nil || *name.Family == "" {
				result.AddError(fmt.Sprintf("name[%d].family", i), "required", "Family name is required")
			}
			if len(name.Given) == 0 {
				result.AddWarning(fmt.Sprintf("name[%d].given", i), "recommended", "Given name is recommended")
			}
		}
	}

	// Gender validation
	if patient.Gender == nil {
		result.AddWarning("gender", "recommended", "Gender is recommended for clinical safety")
	}

	// Birth date validation
	if patient.BirthDate != nil && *patient.BirthDate != "" {
		if !isValidDate(*patient.BirthDate) {
			result.AddError("birthDate", "format", "Invalid date format (expected YYYY-MM-DD)")
		}
	}

	// Identifier validation
	for i, id := range patient.Identifier {
		if id.System == nil || *id.System == "" {
			result.AddError(fmt.Sprintf("identifier[%d].system", i), "required", "Identifier system is required")
		}
		if id.Value == nil || *id.Value == "" {
			result.AddError(fmt.Sprintf("identifier[%d].value", i), "required", "Identifier value is required")
		}
	}

	// Telecom validation
	for i, telecom := range patient.Telecom {
		if telecom.Value != nil && *telecom.Value != "" {
			if telecom.System == fhir.ContactPointSystemPhone && !isValidPhone(*telecom.Value) {
				result.AddWarning(fmt.Sprintf("telecom[%d].value", i), "format", "Phone number format may be invalid")
			}
			if telecom.System == fhir.ContactPointSystemEmail && !isValidEmail(*telecom.Value) {
				result.AddError(fmt.Sprintf("telecom[%d].value", i), "format", "Invalid email format")
			}
		}
	}

	// Address validation (India-specific)
	for i, addr := range patient.Address {
		if addr.PostalCode != nil && *addr.PostalCode != "" {
			if !isValidIndianPIN(*addr.PostalCode) {
				result.AddWarning(fmt.Sprintf("address[%d].postalCode", i), "format", "Indian PIN code should be 6 digits")
			}
		}
		if addr.Country != nil && strings.ToLower(*addr.Country) != "india" {
			result.AddWarning(fmt.Sprintf("address[%d].country", i), "context", "Country is not India - ensure proper locale handling")
		}
	}

	// ABHA-specific validation (for Indian healthcare)
	if !v.hasABHAIdentifier(patient.Identifier) {
		result.AddWarning("identifier", "recommended", "ABHA identifier is recommended for Indian healthcare interoperability")
	}

	return result
}

// ValidateAppointment validates a FHIR Appointment resource.
func (v *Validator) ValidateAppointment(appt *fhir.Appointment) *ValidationResult {
	result := &ValidationResult{Valid: true}

	// Required fields
	if appt.Id == nil || *appt.Id == "" {
		result.AddError("id", "required", "Appointment ID is required")
	}

	// Status validation
	validStatuses := []fhir.AppointmentStatus{
		fhir.AppointmentStatusProposed,
		fhir.AppointmentStatusPending,
		fhir.AppointmentStatusBooked,
		fhir.AppointmentStatusArrived,
		fhir.AppointmentStatusFulfilled,
		fhir.AppointmentStatusCancelled,
		fhir.AppointmentStatusNoshow,
	}
	if !isValidAppointmentStatus(appt.Status, validStatuses) {
		result.AddError("status", "invalid", "Invalid appointment status")
	}

	// Time validation
	if appt.Start == nil || *appt.Start == "" {
		result.AddError("start", "required", "Start time is required")
	} else if !isValidDateTime(*appt.Start) {
		result.AddError("start", "format", "Invalid datetime format (expected RFC3339)")
	}

	if appt.End == nil || *appt.End == "" {
		result.AddError("end", "required", "End time is required")
	} else if !isValidDateTime(*appt.End) {
		result.AddError("end", "format", "Invalid datetime format (expected RFC3339)")
	}

	// Participant validation
	if len(appt.Participant) == 0 {
		result.AddError("participant", "required", "At least one participant is required")
	} else {
		hasPatient := false
		hasProvider := false

		for i, p := range appt.Participant {
			if p.Actor == nil || p.Actor.Reference == nil {
				result.AddError(fmt.Sprintf("participant[%d].actor", i), "required", "Participant actor is required")
				continue
			}

			ref := *p.Actor.Reference
			if strings.HasPrefix(ref, "Patient/") {
				hasPatient = true
			}
			if strings.HasPrefix(ref, "Practitioner/") {
				hasProvider = true
			}

			// Status validation
			if p.Status != "accepted" && p.Status != "tentative" && p.Status != "declined" && p.Status != "needs-action" {
				result.AddError(fmt.Sprintf("participant[%d].status", i), "invalid", "Invalid participant status")
			}
		}

		if !hasPatient {
			result.AddError("participant", "required", "At least one Patient participant is required")
		}
		if !hasProvider {
			result.AddWarning("participant", "recommended", "Practitioner participant is recommended")
		}
	}

	return result
}

// ValidateObservation validates a FHIR Observation resource.
func (v *Validator) ValidateObservation(obs *fhir.Observation) *ValidationResult {
	result := &ValidationResult{Valid: true}

	// Required fields
	if obs.Id == nil || *obs.Id == "" {
		result.AddError("id", "required", "Observation ID is required")
	}

	// Status validation
	validStatuses := []fhir.ObservationStatus{
		fhir.ObservationStatusRegistered,
		fhir.ObservationStatusPreliminary,
		fhir.ObservationStatusFinal,
		fhir.ObservationStatusAmended,
		fhir.ObservationStatusCorrected,
		fhir.ObservationStatusCancelled,
		fhir.ObservationStatusEnteredInError,
		fhir.ObservationStatusUnknown,
	}
	if !isValidObservationStatus(obs.Status, validStatuses) {
		result.AddError("status", "invalid", "Invalid observation status")
	}

	// Code validation
	if obs.Code.Text == nil && len(obs.Code.Coding) == 0 {
		result.AddError("code", "required", "Observation code is required")
	}

	// Subject validation
	if obs.Subject == nil || obs.Subject.Reference == nil {
		result.AddError("subject", "required", "Subject (Patient) is required")
	} else if !strings.HasPrefix(*obs.Subject.Reference, "Patient/") {
		result.AddError("subject", "invalid", "Subject must reference a Patient")
	}

	// Effective time validation
	if obs.EffectiveDateTime == nil && obs.EffectivePeriod == nil && obs.EffectiveTiming == nil && obs.EffectiveInstant == nil {
		result.AddError("effective[x]", "required", "Effective time is required")
	}

	if obs.EffectiveDateTime != nil && !isValidDateTime(*obs.EffectiveDateTime) {
		result.AddError("effectiveDateTime", "format", "Invalid datetime format")
	}

	// Value validation (at least one value should be present)
	hasValue := obs.ValueQuantity != nil ||
		obs.ValueCodeableConcept != nil ||
		obs.ValueString != nil ||
		obs.ValueBoolean != nil ||
		obs.ValueInteger != nil ||
		obs.ValueRange != nil ||
		obs.ValueRatio != nil ||
		obs.ValueSampledData != nil ||
		obs.ValueTime != nil ||
		obs.ValueDateTime != nil ||
		obs.ValuePeriod != nil ||
		len(obs.Component) > 0

	if !hasValue {
		result.AddWarning("value[x]", "recommended", "Observation should have a value or component")
	}

	// Quantity value validation
	if obs.ValueQuantity != nil {
		if obs.ValueQuantity.Value == nil {
			result.AddError("valueQuantity.value", "required", "Quantity value is required")
		}
		if obs.ValueQuantity.Unit == nil || *obs.ValueQuantity.Unit == "" {
			result.AddWarning("valueQuantity.unit", "recommended", "Quantity unit is recommended")
		}
	}

	// Reference range validation
	for i, rr := range obs.ReferenceRange {
		if rr.Low != nil && rr.High != nil {
			if rr.Low.Value != nil && rr.High.Value != nil && *rr.Low.Value > *rr.High.Value {
				result.AddError(fmt.Sprintf("referenceRange[%d]", i), "logic", "Low value cannot be greater than high value")
			}
		}
	}

	return result
}

// ConformanceCheck performs a full FHIR R4 conformance check on a bundle.
func (v *Validator) ConformanceCheck(bundle *fhir.Bundle) *ValidationResult {
	result := &ValidationResult{Valid: true}

	if bundle.Type != fhir.BundleTypeTransaction && bundle.Type != fhir.BundleTypeBatch {
		result.AddWarning("type", "recommendation", "Transaction or Batch type recommended for operations")
	}

	if len(bundle.Entry) == 0 {
		result.AddError("entry", "required", "Bundle must contain at least one entry")
		return result
	}

	for i, entry := range bundle.Entry {
		if entry.Resource == nil {
			result.AddError(fmt.Sprintf("entry[%d].resource", i), "required", "Entry resource is required")
			continue
		}

		// Check for fullUrl
		if entry.FullUrl == nil || *entry.FullUrl == "" {
			result.AddWarning(fmt.Sprintf("entry[%d].fullUrl", i), "recommended", "Full URL is recommended")
		}

		// Validate request for transaction/batch
		if bundle.Type == fhir.BundleTypeTransaction || bundle.Type == fhir.BundleTypeBatch {
			if entry.Request == nil {
				result.AddError(fmt.Sprintf("entry[%d].request", i), "required", "Request is required for transaction/batch")
			} else {
				if entry.Request.Method == "" {
					result.AddError(fmt.Sprintf("entry[%d].request.method", i), "required", "HTTP method is required")
				}
			}
		}
	}

	return result
}

// Helper methods

func (v *Validator) hasABHAIdentifier(identifiers []fhir.Identifier) bool {
	for _, id := range identifiers {
		if id.System != nil && strings.Contains(*id.System, "abdm.gov.in") {
			return true
		}
	}
	return false
}

// Validation helper functions

func isValidDate(date string) bool {
	// Simple regex for YYYY-MM-DD
	match, _ := regexp.MatchString(`^\d{4}-\d{2}-\d{2}$`, date)
	return match
}

func isValidDateTime(dt string) bool {
	// Accept RFC3339 format
	match, _ := regexp.MatchString(`^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}`, dt)
	return match
}

func isValidPhone(phone string) bool {
	// Basic phone validation - allows various formats
	cleaned := regexp.MustCompile(`[^\d+]`).ReplaceAllString(phone, "")
	return len(cleaned) >= 10
}

func isValidEmail(email string) bool {
	match, _ := regexp.MatchString(`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`, email)
	return match
}

func isValidIndianPIN(pin string) bool {
	match, _ := regexp.MatchString(`^\d{6}$`, pin)
	return match
}

func isValidAppointmentStatus(status fhir.AppointmentStatus, valid []fhir.AppointmentStatus) bool {
	for _, v := range valid {
		if status == v {
			return true
		}
	}
	return false
}

func isValidObservationStatus(status fhir.ObservationStatus, valid []fhir.ObservationStatus) bool {
	for _, v := range valid {
		if status == v {
			return true
		}
	}
	return false
}

// ValidateJSON validates raw JSON against FHIR R4 schema (basic checks).
func (v *Validator) ValidateJSON(jsonData []byte, resourceType string) *ValidationResult {
	result := &ValidationResult{Valid: true}

	var generic map[string]interface{}
	if err := json.Unmarshal(jsonData, &generic); err != nil {
		result.AddError("json", "parse", fmt.Sprintf("Invalid JSON: %v", err))
		return result
	}

	// Check resourceType field
	if rt, ok := generic["resourceType"].(string); !ok {
		result.AddError("resourceType", "required", "resourceType field is required")
	} else if rt != resourceType {
		result.AddError("resourceType", "mismatch", fmt.Sprintf("Expected %s, got %s", resourceType, rt))
	}

	// Check id field
	if id, ok := generic["id"].(string); !ok || id == "" {
		result.AddWarning("id", "recommended", "Resource ID is recommended")
	}

	// Check meta field
	if _, ok := generic["meta"]; !ok {
		result.AddWarning("meta", "recommended", "Meta field is recommended for versioning")
	}

	return result
}
