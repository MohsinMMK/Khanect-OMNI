package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type MortuaryRegistration struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	DeceasedName      string     `json:"deceased_name"`
	Age               *int       `json:"age,omitempty"`
	Gender            *string    `json:"gender,omitempty"`
	DateOfDeath       *time.Time `json:"date_of_death,omitempty"`
	TimeOfDeath       *time.Time `json:"time_of_death,omitempty"`
	PlaceOfDeath      *string    `json:"place_of_death,omitempty"`
	CauseOfDeath      *string    `json:"cause_of_death,omitempty"`
	BodyReceivedAt    *time.Time `json:"body_received_at,omitempty"`
	ReceivedBy        *uuid.UUID `json:"received_by,omitempty"`
	NextOfKinName     *string    `json:"next_of_kin_name,omitempty"`
	NextOfKinPhone    *string    `json:"next_of_kin_phone,omitempty"`
	NextOfKinRelation *string    `json:"next_of_kin_relation,omitempty"`
	PoliceCaseNumber  *string    `json:"police_case_number,omitempty"`
	IsForensicCase    *bool      `json:"is_forensic_case,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type MortuaryIdentification struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	RegistrationID       *uuid.UUID `json:"registration_id,omitempty"`
	IdentifiedBy         *string    `json:"identified_by,omitempty"`
	IdentificationDate   *time.Time `json:"identification_date,omitempty"`
	IDDocumentType       *string    `json:"id_document_type,omitempty"`
	IDDocumentNumber     *string    `json:"id_document_number,omitempty"`
	IdentificationMethod *string    `json:"identification_method,omitempty"`
	WitnessName          *string    `json:"witness_name,omitempty"`
	WitnessPhone         *string    `json:"witness_phone,omitempty"`
	PoliceOfficerName    *string    `json:"police_officer_name,omitempty"`
	PoliceStation        *string    `json:"police_station,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type MortuaryPostMortem struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	RegistrationID        *uuid.UUID `json:"registration_id,omitempty"`
	ScheduledDate         *time.Time `json:"scheduled_date,omitempty"`
	DoctorID              *uuid.UUID `json:"doctor_id,omitempty"`
	AssistantDoctorID     *uuid.UUID `json:"assistant_doctor_id,omitempty"`
	MortuaryNumber        *string    `json:"mortuary_number,omitempty"`
	ExaminationType       *string    `json:"examination_type,omitempty"`
	FindingsSummary       *string    `json:"findings_summary,omitempty"`
	CauseOfDeathConfirmed *string    `json:"cause_of_death_confirmed,omitempty"`
	SamplesCollected      []string   `json:"samples_collected"`
	ReportIssued          *bool      `json:"report_issued,omitempty"`
	ReportDate            *time.Time `json:"report_date,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type MortuaryForensic struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	RegistrationID       *uuid.UUID `json:"registration_id,omitempty"`
	CaseNumber           string     `json:"case_number"`
	FIRNumber            *string    `json:"fir_number,omitempty"`
	PoliceStation        *string    `json:"police_station,omitempty"`
	InvestigatingOfficer *string    `json:"investigating_officer,omitempty"`
	OfficerPhone         *string    `json:"officer_phone,omitempty"`
	CrimeType            *string    `json:"crime_type,omitempty"`
	CrimeLocation        *string    `json:"crime_location,omitempty"`
	CustodyFrom          *time.Time `json:"custody_from,omitempty"`
	CustodyTo            *time.Time `json:"custody_to,omitempty"`
	CourtOrders          []string   `json:"court_orders"`
	ExhibitItems         []string   `json:"exhibit_items"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type MortuaryOrganDonation struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	RegistrationID        *uuid.UUID `json:"registration_id,omitempty"`
	DonorConsent          *bool      `json:"donor_consent,omitempty"`
	ConsentDocumentURL    *string    `json:"consent_document_url,omitempty"`
	NextOfKinConsent      *bool      `json:"next_of_kin_consent,omitempty"`
	OrgansDonated         []string   `json:"organs_donated"`
	RecipientHospital     *string    `json:"recipient_hospital,omitempty"`
	TransplantCoordinator *string    `json:"transplant_coordinator,omitempty"`
	RetrievalTeam         *string    `json:"retrieval_team,omitempty"`
	RetrievalTime         *time.Time `json:"retrieval_time,omitempty"`
	PreservationMethod    *string    `json:"preservation_method,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type MortuaryDeathCertificate struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	RegistrationID        *uuid.UUID `json:"registration_id,omitempty"`
	CertificateNumber     *string    `json:"certificate_number,omitempty"`
	IssueDate             *time.Time `json:"issue_date,omitempty"`
	IssuedBy              *uuid.UUID `json:"issued_by,omitempty"`
	CauseOfDeathLine1     *string    `json:"cause_of_death_line_1,omitempty"`
	CauseOfDeathLine2     *string    `json:"cause_of_death_line_2,omitempty"`
	MannerOfDeath         *string    `json:"manner_of_death,omitempty"`
	PlaceOfDeath          *string    `json:"place_of_death,omitempty"`
	InformantName         *string    `json:"informant_name,omitempty"`
	InformantRelation     *string    `json:"informant_relation,omitempty"`
	InformantAddress      *string    `json:"informant_address,omitempty"`
	IsDelayedRegistration *bool      `json:"is_delayed_registration,omitempty"`
	DelayReason           *string    `json:"delay_reason,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type MortuaryCoroner struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	RegistrationID      *uuid.UUID `json:"registration_id,omitempty"`
	CoronerName         *string    `json:"coroner_name,omitempty"`
	CoronerJurisdiction *string    `json:"coroner_jurisdiction,omitempty"`
	InquestOrdered      *bool      `json:"inquest_ordered,omitempty"`
	InquestDate         *time.Time `json:"inquest_date,omitempty"`
	InquestFindings     *string    `json:"inquest_findings,omitempty"`
	Verdict             *string    `json:"verdict,omitempty"`
	Recommendations     []string   `json:"recommendations"`
	BodyReleaseApproved *bool      `json:"body_release_approved,omitempty"`
	ReleaseDate         *time.Time `json:"release_date,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type MortuaryBodyRelease struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	RegistrationID       *uuid.UUID `json:"registration_id,omitempty"`
	ReleasedToName       string     `json:"released_to_name"`
	ReleasedToRelation   *string    `json:"released_to_relation,omitempty"`
	ReleasedToIDType     *string    `json:"released_to_id_type,omitempty"`
	ReleasedToIDNumber   *string    `json:"released_to_id_number,omitempty"`
	ReleaseDate          *time.Time `json:"release_date,omitempty"`
	ReleasedBy           *uuid.UUID `json:"released_by,omitempty"`
	TransportArranged    *bool      `json:"transport_arranged,omitempty"`
	TransportProvider    *string    `json:"transport_provider,omitempty"`
	Destination          *string    `json:"destination,omitempty"`
	HandoverSignatureURL *string    `json:"handover_signature_url,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type MortuaryInventory struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	ItemName        string     `json:"item_name"`
	ItemCategory    *string    `json:"item_category,omitempty"`
	Quantity        *int       `json:"quantity,omitempty"`
	Unit            *string    `json:"unit,omitempty"`
	StorageLocation *string    `json:"storage_location,omitempty"`
	ExpiryDate      *time.Time `json:"expiry_date,omitempty"`
	ReorderLevel    *int       `json:"reorder_level,omitempty"`
	Supplier        *string    `json:"supplier,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type MortuaryStaff struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	StaffID       *uuid.UUID `json:"staff_id,omitempty"`
	StaffName     string     `json:"staff_name"`
	Designation   *string    `json:"designation,omitempty"`
	Qualification *string    `json:"qualification,omitempty"`
	LicenseNumber *string    `json:"license_number,omitempty"`
	LicenseExpiry *time.Time `json:"license_expiry,omitempty"`
	Shift         *string    `json:"shift,omitempty"`
	ContactNumber *string    `json:"contact_number,omitempty"`
	IsOnCall      *bool      `json:"is_on_call,omitempty"`
	Status        string     `json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

type MortuaryAudit struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	AuditDate          *time.Time `json:"audit_date,omitempty"`
	Auditor            *string    `json:"auditor,omitempty"`
	BodiesCount        *int       `json:"bodies_count,omitempty"`
	BodiesVerified     *int       `json:"bodies_verified,omitempty"`
	DiscrepanciesFound []string   `json:"discrepancies_found"`
	CorrectiveActions  []string   `json:"corrective_actions"`
	TemperatureCheck   *bool      `json:"temperature_check,omitempty"`
	HygieneCheck       *bool      `json:"hygiene_check,omitempty"`
	SecurityCheck      *bool      `json:"security_check,omitempty"`
	NextAuditDue       *time.Time `json:"next_audit_due,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type MortuaryReports struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	ReportName         string     `json:"report_name"`
	ReportPeriod       *string    `json:"report_period,omitempty"`
	TotalAdmissions    *int       `json:"total_admissions,omitempty"`
	TotalReleases      *int       `json:"total_releases,omitempty"`
	ForensicCases      *int       `json:"forensic_cases,omitempty"`
	OrganDonations     *int       `json:"organ_donations,omitempty"`
	PendingPostMortems *int       `json:"pending_post_mortems,omitempty"`
	AverageStayHours   *int       `json:"average_stay_hours,omitempty"`
	ComplianceScore    *float64   `json:"compliance_score,omitempty"`
	Findings           []string   `json:"findings"`
	Recommendations    []string   `json:"recommendations"`
	GeneratedBy        *uuid.UUID `json:"generated_by,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// Response wrappers
type MortuaryRegistrationListResponse struct {
	Data []MortuaryRegistration `json:"data"`
}
type MortuaryIdentificationListResponse struct {
	Data []MortuaryIdentification `json:"data"`
}
type MortuaryPostMortemListResponse struct {
	Data []MortuaryPostMortem `json:"data"`
}
type MortuaryForensicListResponse struct {
	Data []MortuaryForensic `json:"data"`
}
type MortuaryOrganDonationListResponse struct {
	Data []MortuaryOrganDonation `json:"data"`
}
type MortuaryDeathCertificateListResponse struct {
	Data []MortuaryDeathCertificate `json:"data"`
}
type MortuaryCoronerListResponse struct {
	Data []MortuaryCoroner `json:"data"`
}
type MortuaryBodyReleaseListResponse struct {
	Data []MortuaryBodyRelease `json:"data"`
}
type MortuaryInventoryListResponse struct {
	Data []MortuaryInventory `json:"data"`
}
type MortuaryStaffListResponse struct {
	Data []MortuaryStaff `json:"data"`
}
type MortuaryAuditListResponse struct {
	Data []MortuaryAudit `json:"data"`
}
type MortuaryReportsListResponse struct {
	Data []MortuaryReports `json:"data"`
}
