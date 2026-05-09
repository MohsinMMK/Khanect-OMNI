package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type PortalRegistration struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	Email           string     `json:"email"`
	Phone           *string    `json:"phone,omitempty"`
	Name            string     `json:"name"`
	DateOfBirth     *time.Time `json:"date_of_birth,omitempty"`
	Gender          *string    `json:"gender,omitempty"`
	Status          string     `json:"status"`
	VerificationCode *string   `json:"verification_code,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type PortalBooking struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	PatientID     uuid.UUID  `json:"patient_id"`
	DoctorID      *uuid.UUID `json:"doctor_id,omitempty"`
	Department    *string    `json:"department,omitempty"`
	BookingDate   time.Time  `json:"booking_date"`
	BookingTime   *string    `json:"booking_time,omitempty"`
	Status        string     `json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

type PortalPayment struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	Amount               float64    `json:"amount"`
	Currency             string     `json:"currency"`
	Gateway              string     `json:"gateway"`
	GatewayTransactionID *string    `json:"gateway_transaction_id,omitempty"`
	Status               string     `json:"status"`
	PaidAt               *time.Time `json:"paid_at,omitempty"`
	CreatedAt            time.Time  `json:"created_at"`
}

type PortalRecord struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	PatientID    uuid.UUID `json:"patient_id"`
	RecordType   string    `json:"record_type"`
	RecordDate   time.Time `json:"record_date"`
	Description  *string   `json:"description,omitempty"`
	DocumentURL  *string   `json:"document_url,omitempty"`
	CreatedAt    time.Time `json:"created_at"`
}

type PortalPrescriptionRenewal struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	PrescriptionID  uuid.UUID  `json:"prescription_id"`
	RequestedAt     time.Time  `json:"requested_at"`
	Status          string     `json:"status"`
	ApprovedBy      *uuid.UUID `json:"approved_by,omitempty"`
	ApprovedAt      *time.Time `json:"approved_at,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type PortalLabNotification struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	PatientID      uuid.UUID `json:"patient_id"`
	LabRequestID   *uuid.UUID `json:"lab_request_id,omitempty"`
	TestName       string    `json:"test_name"`
	ResultStatus   string    `json:"result_status"`
	IsRead         bool      `json:"is_read"`
	CreatedAt      time.Time `json:"created_at"`
}

type PortalHealthTimeline struct {
	ID          uuid.UUID `json:"id"`
	TenantID    uuid.UUID `json:"tenant_id"`
	PatientID   uuid.UUID `json:"patient_id"`
	EventType   string    `json:"event_type"`
	EventDate   time.Time `json:"event_date"`
	Title       string    `json:"title"`
	Description *string   `json:"description,omitempty"`
	Metadata    []byte    `json:"metadata,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
}

type PortalDependent struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PrimaryPatientID uuid.UUID  `json:"primary_patient_id"`
	Name             string     `json:"name"`
	Relationship     string     `json:"relationship"`
	DateOfBirth      *time.Time `json:"date_of_birth,omitempty"`
	Gender           *string    `json:"gender,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type PortalConsent struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	PatientID    uuid.UUID  `json:"patient_id"`
	ConsentType  string     `json:"consent_type"`
	ConsentText  string     `json:"consent_text"`
	IsGiven      bool       `json:"is_given"`
	GivenAt      *time.Time `json:"given_at,omitempty"`
	RevokedAt    *time.Time `json:"revoked_at,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type PortalFeedback struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	PatientID     uuid.UUID  `json:"patient_id"`
	Rating        int        `json:"rating"`
	FeedbackText  *string    `json:"feedback_text,omitempty"`
	Department    *string    `json:"department,omitempty"`
	DoctorID      *uuid.UUID `json:"doctor_id,omitempty"`
	IsPublic      bool       `json:"is_public"`
	CreatedAt     time.Time  `json:"created_at"`
}

type PortalHealthArticle struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	Title         string     `json:"title"`
	Content       string     `json:"content"`
	Category      *string    `json:"category,omitempty"`
	Author        *string    `json:"author,omitempty"`
	IsPublished   bool       `json:"is_published"`
	PublishedAt   *time.Time `json:"published_at,omitempty"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

type PortalAnalytics struct {
	ID            uuid.UUID `json:"id"`
	TenantID      uuid.UUID `json:"tenant_id"`
	MetricName    string    `json:"metric_name"`
	MetricValue   *float64  `json:"metric_value,omitempty"`
	MetricPeriod  string    `json:"metric_period"`
	RecordedAt    time.Time `json:"recorded_at"`
}

type PortalRegistrationListResponse struct{ Data []PortalRegistration `json:"data"` }
type PortalBookingListResponse struct{ Data []PortalBooking `json:"data"` }
type PortalPaymentListResponse struct{ Data []PortalPayment `json:"data"` }
type PortalRecordListResponse struct{ Data []PortalRecord `json:"data"` }
type PortalPrescriptionRenewalListResponse struct{ Data []PortalPrescriptionRenewal `json:"data"` }
type PortalLabNotificationListResponse struct{ Data []PortalLabNotification `json:"data"` }
type PortalHealthTimelineListResponse struct{ Data []PortalHealthTimeline `json:"data"` }
type PortalDependentListResponse struct{ Data []PortalDependent `json:"data"` }
type PortalConsentListResponse struct{ Data []PortalConsent `json:"data"` }
type PortalFeedbackListResponse struct{ Data []PortalFeedback `json:"data"` }
type PortalHealthArticleListResponse struct{ Data []PortalHealthArticle `json:"data"` }
type PortalAnalyticsListResponse struct{ Data []PortalAnalytics `json:"data"` }
