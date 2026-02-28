// Package fhir provides FHIR R4 mapping for Khanect domain models.
// Phase 18 Implementation: FHIR Mapping & Audit Trails
// Dependencies: Phase 17 (ABDM) must be complete
package fhir

import (
	"encoding/json"
	"time"

	"github.com/samply/golang-fhir-models/fhir-models/fhir"
)

// FHIRMapper maps Khanect domain models to FHIR R4 resources.
type FHIRMapper struct {
	// TenantID is used for multi-tenant FHIR resource organization
	TenantID string
}

// NewFHIRMapper creates a new FHIR mapper for the given tenant.
func NewFHIRMapper(tenantID string) *FHIRMapper {
	return &FHIRMapper{
		TenantID: tenantID,
	}
}

// PatientToFHIR maps a Khanect Patient to FHIR R4 Patient resource.
func (m *FHIRMapper) PatientToFHIR(p Patient) (*fhir.Patient, error) {
	patient := &fhir.Patient{
		Id:           stringPtr(p.ID),
		Meta:         m.createMeta("Patient"),
		Active:       boolPtr(p.Active),
		Name:         m.mapNames(p.Name),
		Telecom:      m.mapContactPoints(p.Contact),
		Gender:       m.mapGender(p.Gender),
		BirthDate:    stringPtr(formatDate(p.DateOfBirth)),
		Address:      m.mapAddresses(p.Address),
		MaritalStatus: m.mapMaritalStatus(p.MaritalStatus),
	}

	// Add identifier for ABHA (Ayushman Bharat Health Account)
	if p.ABHA != "" {
		patient.Identifier = append(patient.Identifier, fhir.Identifier{
			System: stringPtr("https://abdm.gov.in/abha"),
			Value:  stringPtr(p.ABHA),
			Type: &fhir.CodeableConcept{
				Text: stringPtr("ABHA Number"),
			},
		})
	}

	// Add medical record number
	patient.Identifier = append(patient.Identifier, fhir.Identifier{
		System: stringPtr("https://khanect.com/mrn"),
		Value:  stringPtr(p.MRN),
		Assigner: &fhir.Reference{
			Display: stringPtr("Khanect Health"),
		},
	})

	return patient, nil
}

// AppointmentToFHIR maps a Khanect Appointment to FHIR R4 Appointment resource.
func (m *FHIRMapper) AppointmentToFHIR(a Appointment) (*fhir.Appointment, error) {
	appointment := &fhir.Appointment{
		Id:           stringPtr(a.ID),
		Meta:         m.createMeta("Appointment"),
		Status:       m.mapAppointmentStatus(a.Status),
		Description:  stringPtr(a.Description),
		Start:        stringPtr(formatDateTime(a.StartTime)),
		End:          stringPtr(formatDateTime(a.EndTime)),
		Created:      stringPtr(formatDateTime(a.CreatedAt)),
		Comment:      stringPtr(a.Notes),
	}

	// Map participants (patient and provider)
	appointment.Participant = []fhir.AppointmentParticipant{
		{
			Actor: &fhir.Reference{
				Reference: stringPtr("Patient/" + a.PatientID),
				Display:   stringPtr(a.PatientName),
			},
			Status: "accepted",
			Type: &fhir.CodeableConcept{
				Text: stringPtr("Patient"),
			},
		},
		{
			Actor: &fhir.Reference{
				Reference: stringPtr("Practitioner/" + a.ProviderID),
				Display:   stringPtr(a.ProviderName),
			},
			Status: "accepted",
			Type: &fhir.CodeableConcept{
				Text: stringPtr("Provider"),
			},
		},
	}

	// Add appointment type if specified
	if a.AppointmentType != "" {
		appointment.AppointmentType = &fhir.CodeableConcept{
			Text: stringPtr(a.AppointmentType),
		}
	}

	// Add reason for visit
	if a.Reason != "" {
		appointment.ReasonCode = []fhir.CodeableConcept{
			{
				Text: stringPtr(a.Reason),
			},
		}
	}

	return appointment, nil
}

// ObservationToFHIR maps a Khanect Observation to FHIR R4 Observation resource.
func (m *FHIRMapper) ObservationToFHIR(o Observation) (*fhir.Observation, error) {
	observation := &fhir.Observation{
		Id:                stringPtr(o.ID),
		Meta:              m.createMeta("Observation"),
		Status:            fhir.ObservationStatusFinal,
		Category:          m.mapObservationCategory(o.Category),
		Code:              m.mapObservationCode(o.Code, o.Display),
		Subject: &fhir.Reference{
			Reference: stringPtr("Patient/" + o.PatientID),
		},
		EffectiveDateTime: stringPtr(formatDateTime(o.EffectiveTime)),
		Issued:            stringPtr(formatDateTime(o.RecordedAt)),
	}

	// Map the value based on type
	switch o.ValueType {
	case "quantity":
		observation.ValueQuantity = &fhir.Quantity{
			Value:  floatPtr(o.ValueNumeric),
			Unit:   stringPtr(o.Unit),
			System: stringPtr("http://unitsofmeasure.org"),
			Code:   stringPtr(o.UnitCode),
		}
	case "string":
		observation.ValueString = stringPtr(o.ValueString)
	case "boolean":
		observation.ValueBoolean = boolPtr(o.ValueBoolean)
	case "integer":
		observation.ValueInteger = intPtr(int32(o.ValueInteger))
	}

	// Add reference range if available
	if o.ReferenceRangeLow != nil || o.ReferenceRangeHigh != nil {
		refRange := fhir.ObservationReferenceRange{}
		if o.ReferenceRangeLow != nil {
			refRange.Low = &fhir.Quantity{
				Value: floatPtr(*o.ReferenceRangeLow),
				Unit:  stringPtr(o.Unit),
			}
		}
		if o.ReferenceRangeHigh != nil {
			refRange.High = &fhir.Quantity{
				Value: floatPtr(*o.ReferenceRangeHigh),
				Unit:  stringPtr(o.Unit),
			}
		}
		observation.ReferenceRange = []fhir.ObservationReferenceRange{refRange}
	}

	// Add performer
	if o.PerformerID != "" {
		observation.Performer = []fhir.Reference{
			{
				Reference: stringPtr("Practitioner/" + o.PerformerID),
				Display:   stringPtr(o.PerformerName),
			},
		}
	}

	// Add notes
	if o.Note != "" {
		observation.Note = []fhir.Annotation{
			{
				Text: stringPtr(o.Note),
				Time: stringPtr(formatDateTime(o.RecordedAt)),
			},
		}
	}

	return observation, nil
}

// Domain models (to be imported from patients service when Phase 17 complete)
type Patient struct {
	ID            string
	ABHA          string
	MRN           string
	Name          PersonName
	Contact       ContactInfo
	Gender        string
	DateOfBirth   time.Time
	Address       Address
	MaritalStatus string
	Active        bool
}

type PersonName struct {
	Use    string
	Family string
	Given  []string
	Prefix []string
}

type ContactInfo struct {
	Phone   string
	Email   string
	Phone2  string
}

type Address struct {
	Use        string
	Type       string
	Line       []string
	City       string
	District   string
	State      string
	PostalCode string
	Country    string
}

type Appointment struct {
	ID              string
	PatientID       string
	PatientName     string
	ProviderID      string
	ProviderName    string
	StartTime       time.Time
	EndTime         time.Time
	Status          string
	Description     string
	AppointmentType string
	Reason          string
	Notes           string
	CreatedAt       time.Time
}

type Observation struct {
	ID                string
	PatientID         string
	Category          string
	Code              string
	Display           string
	ValueType         string
	ValueNumeric      float64
	ValueString       string
	ValueBoolean      bool
	ValueInteger      int
	Unit              string
	UnitCode          string
	EffectiveTime     time.Time
	RecordedAt        time.Time
	PerformerID       string
	PerformerName     string
	Note              string
	ReferenceRangeLow *float64
	ReferenceRangeHigh *float64
}

// Helper methods

func (m *FHIRMapper) createMeta(resourceType string) *fhir.Meta {
	return &fhir.Meta{
		VersionId:   stringPtr("1"),
		LastUpdated: stringPtr(formatDateTime(time.Now())),
		Source:      stringPtr("khanect/" + m.TenantID),
		Profile: []string{
			"http://hl7.org/fhir/StructureDefinition/" + resourceType,
		},
	}
}

func (m *FHIRMapper) mapNames(name PersonName) []fhir.HumanName {
	return []fhir.HumanName{
		{
			Use:    fhir.NameUseOfficial,
			Family: stringPtr(name.Family),
			Given:  name.Given,
			Prefix: name.Prefix,
		},
	}
}

func (m *FHIRMapper) mapContactPoints(contact ContactInfo) []fhir.ContactPoint {
	var telecom []fhir.ContactPoint
	if contact.Phone != "" {
		telecom = append(telecom, fhir.ContactPoint{
			System: fhir.ContactPointSystemPhone,
			Value:  stringPtr(contact.Phone),
			Use:    fhir.ContactPointUseMobile,
		})
	}
	if contact.Email != "" {
		telecom = append(telecom, fhir.ContactPoint{
			System: fhir.ContactPointSystemEmail,
			Value:  stringPtr(contact.Email),
			Use:    fhir.ContactPointUseWork,
		})
	}
	return telecom
}

func (m *FHIRMapper) mapGender(gender string) *fhir.AdministrativeGender {
	switch gender {
	case "male", "M":
		g := fhir.AdministrativeGenderMale
		return &g
	case "female", "F":
		g := fhir.AdministrativeGenderFemale
		return &g
	case "other":
		g := fhir.AdministrativeGenderOther
		return &g
	default:
		g := fhir.AdministrativeGenderUnknown
		return &g
	}
}

func (m *FHIRMapper) mapAddresses(addr Address) []fhir.Address {
	return []fhir.Address{
		{
			Use:        fhir.AddressUseHome,
			Type:       fhir.AddressTypeBoth,
			Line:       addr.Line,
			City:       stringPtr(addr.City),
			District:   stringPtr(addr.District),
			State:      stringPtr(addr.State),
			PostalCode: stringPtr(addr.PostalCode),
			Country:    stringPtr(addr.Country),
		},
	}
}

func (m *FHIRMapper) mapMaritalStatus(status string) *fhir.CodeableConcept {
	var code, display string
	switch status {
	case "single":
		code, display = "S", "Never Married"
	case "married":
		code, display = "M", "Married"
	case "divorced":
		code, display = "D", "Divorced"
	case "widowed":
		code, display = "W", "Widowed"
	default:
		code, display = "UNK", "Unknown"
	}
	return &fhir.CodeableConcept{
		Coding: []fhir.Coding{
			{
				System:  stringPtr("http://terminology.hl7.org/CodeSystem/v3-MaritalStatus"),
				Code:    stringPtr(code),
				Display: stringPtr(display),
			},
		},
		Text: stringPtr(display),
	}
}

func (m *FHIRMapper) mapAppointmentStatus(status string) fhir.AppointmentStatus {
	switch status {
	case "proposed":
		return fhir.AppointmentStatusProposed
	case "pending":
		return fhir.AppointmentStatusPending
	case "booked", "confirmed":
		return fhir.AppointmentStatusBooked
	case "arrived":
		return fhir.AppointmentStatusArrived
	case "fulfilled", "completed":
		return fhir.AppointmentStatusFulfilled
	case "cancelled":
		return fhir.AppointmentStatusCancelled
	case "noshow":
		return fhir.AppointmentStatusNoshow
	default:
		return fhir.AppointmentStatusProposed
	}
}

func (m *FHIRMapper) mapObservationCategory(category string) []fhir.CodeableConcept {
	var code, display string
	switch category {
	case "vital-signs":
		code, display = "vital-signs", "Vital Signs"
	case "laboratory":
		code, display = "laboratory", "Laboratory"
	case "imaging":
		code, display = "imaging", "Imaging"
	case "survey":
		code, display = "survey", "Survey"
	default:
		code, display = "exam", "Exam"
	}
	return []fhir.CodeableConcept{
		{
			Coding: []fhir.Coding{
				{
					System:  stringPtr("http://terminology.hl7.org/CodeSystem/observation-category"),
					Code:    stringPtr(code),
					Display: stringPtr(display),
				},
			},
			Text: stringPtr(display),
		},
	}
}

func (m *FHIRMapper) mapObservationCode(code, display string) fhir.CodeableConcept {
	return fhir.CodeableConcept{
		Coding: []fhir.Coding{
			{
				System:  stringPtr("http://loinc.org"),
				Code:    stringPtr(code),
				Display: stringPtr(display),
			},
		},
		Text: stringPtr(display),
	}
}

// Utility functions

func stringPtr(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}

func boolPtr(b bool) *bool {
	return &b
}

func floatPtr(f float64) *float64 {
	return &f
}

func intPtr(i int32) *int32 {
	return &i
}

func formatDate(t time.Time) string {
	return t.Format("2006-01-02")
}

func formatDateTime(t time.Time) string {
	return t.Format(time.RFC3339)
}

// ToJSON converts a FHIR resource to JSON bytes
func ToJSON(resource interface{}) ([]byte, error) {
	return json.MarshalIndent(resource, "", "  ")
}
