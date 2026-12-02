// Package abdm provides ABDM (Ayushman Bharat Digital Mission) integration.
package abdm

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/google/uuid"
)

// ABHA Profile Types

// ABHAProfile represents a patient's ABHA (Ayushman Bharat Health Account) profile.
type ABHAProfile struct {
	ABHANumber  string       `json:"abha_number"`
	Name        string       `json:"name"`
	Gender      string       `json:"gender"`
	DateOfBirth *time.Time   `json:"date_of_birth,omitempty"`
	Mobile      string       `json:"mobile"`
	Email       *string      `json:"email,omitempty"`
	Address     *ABHAAddress `json:"address,omitempty"`
	PhotoURL    *string      `json:"photo_url,omitempty"`
	KYCStatus   string       `json:"kyc_status"` // VERIFIED, PENDING, REJECTED
	KYCVerified bool         `json:"kyc_verified"`
}

// ABHAAddress represents an address in ABHA profile.
type ABHAAddress struct {
	Line1    string `json:"line1"`
	Line2    string `json:"line2,omitempty"`
	District string `json:"district"`
	State    string `json:"state"`
	Pincode  string `json:"pincode"`
	Country  string `json:"country"`
}

// ABHARecord represents a stored ABHA linkage in our system.
type ABHARecord struct {
	ID                uuid.UUID        `json:"id"`
	TenantID          uuid.UUID        `json:"tenant_id"`
	PatientID         uuid.UUID        `json:"patient_id"`
	ABHANumber        string           `json:"abha_number"`
	ABHAAddress       string           `json:"abha_address"` // e.g., user@abdm
	Status            string           `json:"status"`       // LINKED, UNLINKED, PENDING
	LinkTransactionID string           `json:"link_transaction_id,omitempty"`
	LinkReference     string           `json:"link_reference,omitempty"`
	LinkAuthMethods   []string         `json:"link_auth_methods,omitempty"`
	LinkAttemptedAt   *time.Time       `json:"link_attempted_at,omitempty"`
	RecordsSyncedAt   *time.Time       `json:"records_synced_at,omitempty"`
	LastError         string           `json:"last_error,omitempty"`
	LinkedAt          time.Time        `json:"linked_at"`
	UnlinkedAt        *time.Time       `json:"unlinked_at,omitempty"`
	LinkedBy          uuid.UUID        `json:"linked_by"`
	KYCStatus         string           `json:"kyc_status"`
	ProfileData       *json.RawMessage `json:"profile_data,omitempty"`
	CreatedAt         time.Time        `json:"created_at"`
	UpdatedAt         time.Time        `json:"updated_at"`
}

// Consent Types

// ConsentStatus represents the status of a consent request.
type ConsentStatus string

const (
	ConsentStatusRequested ConsentStatus = "REQUESTED"
	ConsentStatusGranted   ConsentStatus = "GRANTED"
	ConsentStatusDenied    ConsentStatus = "DENIED"
	ConsentStatusRevoked   ConsentStatus = "REVOKED"
	ConsentStatusExpired   ConsentStatus = "EXPIRED"
)

// ConsentPurpose represents the purpose of data access.
type ConsentPurpose struct {
	Code   string `json:"code"`    // e.g., "CAREMGMT", "PUBHLTH"
	Text   string `json:"text"`    // Human-readable description
	RefURI string `json:"ref_uri"` // Reference URI
}

// ConsentHiType represents health information types.
type ConsentHiType string

const (
	HiTypePrescription ConsentHiType = "Prescription"
	HiTypeDiagnostic   ConsentHiType = "DiagnosticReport"
	HiTypeOPConsult    ConsentHiType = "OPConsultation"
	HiTypeDischarge    ConsentHiType = "DischargeSummary"
	HiTypeImmunization ConsentHiType = "Immunization"
	HiTypeHealthDoc    ConsentHiType = "HealthDocument"
	HiTypeWellness     ConsentHiType = "WellnessRecord"
)

// ConsentAccessMode represents access mode.
type ConsentAccessMode string

const (
	AccessModeView  ConsentAccessMode = "VIEW"
	AccessModeStore ConsentAccessMode = "STORE"
	AccessModeQuery ConsentAccessMode = "QUERY"
)

// ConsentFrequency represents frequency of data access.
type ConsentFrequency struct {
	Unit    string `json:"unit"`    // "HOUR", "DAY", "WEEK", "MONTH"
	Value   int    `json:"value"`   // numeric value
	Repeats int    `json:"repeats"` // number of times, 0 = unlimited
}

// ConsentRequest represents a consent request to be sent to ABDM.
type ConsentRequest struct {
	RequesterID   string            `json:"requester_id"`   // Our HIU ID
	RequesterName string            `json:"requester_name"` // Hospital name
	PatientID     string            `json:"patient_id"`     // ABHA address
	Purpose       ConsentPurpose    `json:"purpose"`
	HiTypes       []ConsentHiType   `json:"hi_types"`
	AccessMode    ConsentAccessMode `json:"access_mode"`
	FromDate      time.Time         `json:"from_date"`
	ToDate        time.Time         `json:"to_date"`
	DataEraseAt   time.Time         `json:"data_erase_at"`
	Frequency     ConsentFrequency  `json:"frequency"`
	CallbackURL   string            `json:"callback_url"`
}

// ConsentArtifact represents a stored consent in our system.
type ConsentArtifact struct {
	ID           uuid.UUID         `json:"id"`
	TenantID     uuid.UUID         `json:"tenant_id"`
	PatientID    uuid.UUID         `json:"patient_id"`   // Internal patient ID
	ABHAAddress  string            `json:"abha_address"` // Patient's ABHA address
	ConsentID    string            `json:"consent_id"`   // ABDM consent ID
	RequestID    string            `json:"request_id"`   // Our request tracking ID
	Status       ConsentStatus     `json:"status"`
	Purpose      ConsentPurpose    `json:"purpose"`
	HiTypes      []ConsentHiType   `json:"hi_types"`
	AccessMode   ConsentAccessMode `json:"access_mode"`
	FromDate     time.Time         `json:"from_date"`
	ToDate       time.Time         `json:"to_date"`
	DataEraseAt  time.Time         `json:"data_erase_at"`
	Frequency    ConsentFrequency  `json:"frequency"`
	GrantedAt    *time.Time        `json:"granted_at,omitempty"`
	RevokedAt    *time.Time        `json:"revoked_at,omitempty"`
	DeniedAt     *time.Time        `json:"denied_at,omitempty"`
	ExpiryAt     *time.Time        `json:"expiry_at,omitempty"`
	ABDMResponse *json.RawMessage  `json:"abdm_response,omitempty"`
	CreatedAt    time.Time         `json:"created_at"`
	UpdatedAt    time.Time         `json:"updated_at"`
	CreatedBy    uuid.UUID         `json:"created_by"`
}

// IsActive checks if consent is currently valid and can be used.
func (c *ConsentArtifact) IsActive() bool {
	if c.Status != ConsentStatusGranted {
		return false
	}
	now := time.Now()
	if now.Before(c.FromDate) || now.After(c.ToDate) {
		return false
	}
	if c.ExpiryAt != nil && now.After(*c.ExpiryAt) {
		return false
	}
	return true
}

// ConsentStatusResponse represents the response for consent status query.
type ConsentStatusResponse struct {
	Consent    *ConsentArtifact `json:"consent,omitempty"`
	Status     ConsentStatus    `json:"status"`
	ABDMStatus string           `json:"abdm_status,omitempty"`
}

// ABHA Request/Response Types

// CreateABHARequest represents a request to create a new ABHA.
type CreateABHARequest struct {
	AadhaarNumber string `json:"aadhaar_number"` // Last 4 digits only for verification
	Mobile        string `json:"mobile"`
	Name          string `json:"name"`
	Gender        string `json:"gender"`
	YearOfBirth   int    `json:"year_of_birth"`
}

// CreateABHAResponse represents the response from ABHA creation.
type CreateABHAResponse struct {
	ABHANumber  string `json:"abha_number"`
	ABHAAddress string `json:"abha_address"`
	Status      string `json:"status"`
	TXNID       string `json:"txn_id,omitempty"` // Transaction ID for tracking
}

// LinkABHARequest represents a request to link an existing ABHA.
type LinkABHARequest struct {
	PatientID  uuid.UUID `json:"patient_id"`
	ABHANumber string    `json:"abha_number"`
	VerifyOTP  string    `json:"verify_otp,omitempty"`
	TXNID      string    `json:"txn_id,omitempty"` // For OTP verification flow
}

// LinkABHAResponse represents the response from ABHA linking.
type LinkABHAResponse struct {
	ABHARecord *ABHARecord `json:"abha_record,omitempty"`
	Status     string      `json:"status"`
	Message    string      `json:"message,omitempty"`
	TXNID      string      `json:"txn_id,omitempty"` // For continuing OTP flow
}

type LinkAuthMode string

const (
	LinkAuthModeMobileOTP    LinkAuthMode = "MOBILE_OTP"
	LinkAuthModeAadhaarOTP   LinkAuthMode = "AADHAAR_OTP"
	LinkAuthModeDemographics LinkAuthMode = "DEMOGRAPHICS"
)

type LinkAuthModeRequest struct {
	PatientID  uuid.UUID `json:"patient_id"`
	ABHANumber string    `json:"abha_number"`
}

type LinkAuthModeResponse struct {
	TransactionID string         `json:"transaction_id"`
	ABHANumber    string         `json:"abha_number"`
	AuthModes     []LinkAuthMode `json:"auth_modes"`
	Status        string         `json:"status"`
}

type InitiateLinkOTPRequest struct {
	PatientID  uuid.UUID    `json:"patient_id"`
	ABHANumber string       `json:"abha_number"`
	AuthMode   LinkAuthMode `json:"auth_mode"`
}

type InitiateLinkOTPResponse struct {
	TransactionID string       `json:"transaction_id"`
	AuthMode      LinkAuthMode `json:"auth_mode"`
	Status        string       `json:"status"`
}

type SubmitLinkOTPRequest struct {
	PatientID     uuid.UUID `json:"patient_id"`
	TransactionID string    `json:"transaction_id"`
	OTP           string    `json:"otp"`
}

type SubmitLinkOTPResponse struct {
	TransactionID string `json:"transaction_id"`
	LinkReference string `json:"link_reference"`
	Status        string `json:"status"`
}

type ConfirmLinkRequest struct {
	PatientID     uuid.UUID `json:"patient_id"`
	TransactionID string    `json:"transaction_id"`
	LinkReference string    `json:"link_reference"`
}

// SearchABHARequest represents a request to search for ABHA.
type SearchABHARequest struct {
	ABHANumber string `json:"abha_number,omitempty"`
	Mobile     string `json:"mobile,omitempty"`
	Name       string `json:"name,omitempty"`
}

// SearchABHAResponse represents the response from ABHA search.
type SearchABHAResponse struct {
	Profiles []ABHAProfile `json:"profiles"`
	Count    int           `json:"count"`
}

// ABHAStatusResponse represents the status check response.
type ABHAStatusResponse struct {
	ABHANumber string `json:"abha_number"`
	Status     string `json:"status"` // ACTIVE, INACTIVE, PENDING
	KYCStatus  string `json:"kyc_status"`
}

// Callback Types (from ABDM Gateway)

// HIPConsentRequest represents a consent notification sent to HIP.
type HIPConsentRequest struct {
	RequestID string        `json:"requestId"`
	Timestamp time.Time     `json:"timestamp"`
	Consent   ConsentDetail `json:"consent"`
	Signature string        `json:"signature"` // For verification
}

// ConsentDetail contains the consent details in callbacks.
type ConsentDetail struct {
	ConsentID      string            `json:"consentId"`
	CreatedAt      time.Time         `json:"createdAt"`
	Patient        PatientReference  `json:"patient"`
	Purpose        ConsentPurpose    `json:"purpose"`
	HiTypes        []ConsentHiType   `json:"hiTypes"`
	AccessMode     ConsentAccessMode `json:"accessMode"`
	DateRange      DateRange         `json:"dateRange"`
	DataEraseAt    time.Time         `json:"dataEraseAt"`
	Frequency      ConsentFrequency  `json:"frequency"`
	HIU            HIUReference      `json:"hiu"`
	HIP            *HIPReference     `json:"hip,omitempty"`
	ConsentManager ConsentManagerRef `json:"consentManager"`
}

// PatientReference represents patient reference in ABDM.
type PatientReference struct {
	ID   string `json:"id"` // ABHA address
	Name string `json:"name,omitempty"`
}

// HIUReference represents Health Information User reference.
type HIUReference struct {
	ID   string `json:"id"`
	Name string `json:"name,omitempty"`
}

// HIPReference represents Health Information Provider reference.
type HIPReference struct {
	ID   string `json:"id"`
	Name string `json:"name,omitempty"`
}

// ConsentManagerRef represents the consent manager.
type ConsentManagerRef struct {
	ID string `json:"id"`
}

// DateRange represents the date range for data.
type DateRange struct {
	From time.Time `json:"from"`
	To   time.Time `json:"to"`
}

// HIPDataRequest represents a data request from ABDM to HIP.
type HIPDataRequest struct {
	RequestID     string    `json:"requestId"`
	TransactionID string    `json:"transactionId"`
	ConsentID     string    `json:"consentId"`
	Timestamp     time.Time `json:"timestamp"`
	HIRequest     HIRequest `json:"hiRequest"`
	Signature     string    `json:"signature"`
}

// HIRequest contains health information request details.
type HIRequest struct {
	Consent     ConsentDetail `json:"consent"`
	DateRange   DateRange     `json:"dateRange"`
	DataPushURL string        `json:"dataPushUrl"`
	KeyMaterial *KeyMaterial  `json:"keyMaterial,omitempty"`
}

// KeyMaterial represents encryption key material.
type KeyMaterial struct {
	CryptoAlg   string      `json:"cryptoAlg"`
	Curve       string      `json:"curve"`
	DHPublicKey DHPublicKey `json:"dhPublicKey"`
	Nonce       string      `json:"nonce"`
}

type HIPDataPushRequest struct {
	TransactionID string      `json:"transactionId"`
	DataPushURL   string      `json:"dataPushUrl"`
	Document      []byte      `json:"-"`
	KeyMaterial   KeyMaterial `json:"keyMaterial"`
}

// DHPublicKey represents Diffie-Hellman public key.
type DHPublicKey struct {
	Expiry     time.Time `json:"expiry"`
	Parameters string    `json:"parameters"`
	KeyValue   string    `json:"keyValue"`
}

// HIPDataResponse represents the response to a data request.
type HIPDataResponse struct {
	RequestID     string       `json:"requestId"`
	TransactionID string       `json:"transactionId"`
	ConsentID     string       `json:"consentId"`
	Timestamp     time.Time    `json:"timestamp"`
	Status        string       `json:"status"` // OK, ERROR
	Error         *ErrorDetail `json:"error,omitempty"`
}

// HIUNotifyRequest represents data notification to HIU.
type HIUNotifyRequest struct {
	RequestID    string           `json:"requestId"`
	Timestamp    time.Time        `json:"timestamp"`
	Notification NotificationData `json:"notification"`
	Signature    string           `json:"signature"`
}

// NotificationData contains the notification details.
type NotificationData struct {
	ConsentID     string         `json:"consentId"`
	TransactionID string         `json:"transactionId"`
	DoneAt        time.Time      `json:"doneAt"`
	Notifier      NotifierRef    `json:"notifier"`
	Status        ConsentStatus  `json:"status"`
	ConsentDetail *ConsentDetail `json:"consentDetail,omitempty"`
	HIUSummary    *HIUSummary    `json:"hiuSummary,omitempty"`
}

// NotifierRef represents who triggered the notification.
type NotifierRef struct {
	Type string `json:"type"` // HIP, HIU, CONSENT_MANAGER
	ID   string `json:"id"`
}

// HIUSummary contains summary for HIU notification.
type HIUSummary struct {
	Count int `json:"count"`
}

// DataNotification represents notification that data is available.
type DataNotification struct {
	TransactionID string     `json:"transactionId"`
	HIUPayload    HIUPayload `json:"hiuPayload"`
}

// HIUPayload contains the data payload reference.
type HIUPayload struct {
	PageNumber int              `json:"pageNumber"`
	PageCount  int              `json:"pageCount"`
	Entries    []EntryReference `json:"entries"`
}

// EntryReference represents a data entry reference.
type EntryReference struct {
	Content        string `json:"content"` // Base64 encoded encrypted content
	Media          string `json:"media"`   // MIME type
	Checksum       string `json:"checksum"`
	CareContextRef string `json:"careContextReference"`
}

// GatewayErrorRequest represents error callbacks from gateway.
type GatewayErrorRequest struct {
	RequestID string      `json:"requestId"`
	Timestamp time.Time   `json:"timestamp"`
	Error     ErrorDetail `json:"error"`
	Resp      ResponseRef `json:"resp"`
}

// ErrorDetail represents error details.
type ErrorDetail struct {
	Code    int    `json:"code"`
	Message string `json:"message"`
}

// ResponseRef references the original request.
type ResponseRef struct {
	RequestID string `json:"requestId"`
}

// Validate validates ABHA profile data.
func (p *ABHAProfile) Validate() error {
	if p.ABHANumber == "" {
		return fmt.Errorf("abha_number is required")
	}
	if p.Name == "" {
		return fmt.Errorf("name is required")
	}
	if p.Mobile == "" {
		return fmt.Errorf("mobile is required")
	}
	validGenders := map[string]bool{"M": true, "F": true, "O": true, "U": true}
	if !validGenders[p.Gender] {
		return fmt.Errorf("invalid gender: %s", p.Gender)
	}
	return nil
}

// Validate validates consent request.
func (r *ConsentRequest) Validate() error {
	if r.RequesterID == "" {
		return fmt.Errorf("requester_id is required")
	}
	if r.PatientID == "" {
		return fmt.Errorf("patient_id is required")
	}
	if len(r.HiTypes) == 0 {
		return fmt.Errorf("at least one hi_type is required")
	}
	if r.FromDate.IsZero() || r.ToDate.IsZero() {
		return fmt.Errorf("from_date and to_date are required")
	}
	if r.FromDate.After(r.ToDate) {
		return fmt.Errorf("from_date must be before to_date")
	}
	if r.DataEraseAt.IsZero() {
		return fmt.Errorf("data_erase_at is required")
	}
	return nil
}

// ConsentSearchCriteria for listing patient consents.
type ConsentSearchCriteria struct {
	TenantID  string `json:"-"`
	PatientID string `json:"patient_id,omitempty"`
	Status    string `json:"status,omitempty"`
	FromDate  string `json:"from_date,omitempty"`
	ToDate    string `json:"to_date,omitempty"`
	Limit     int    `json:"limit"`
	Offset    int    `json:"offset"`
}

type ConsentListResponse struct {
	Data   []ConsentArtifact `json:"data"`
	Total  int               `json:"total"`
	Limit  int               `json:"limit"`
	Offset int               `json:"offset"`
}

type ABDMStatus string

const (
	ABDMStatusUnlinked       ABDMStatus = "unlinked"
	ABDMStatusLinking        ABDMStatus = "linking"
	ABDMStatusConsentPending ABDMStatus = "consent_pending"
	ABDMStatusRecordsSyncing ABDMStatus = "records_syncing"
	ABDMStatusReady          ABDMStatus = "ready"
	ABDMStatusError          ABDMStatus = "error"
)

type ABDMLinkTransaction struct {
	TransactionID    string         `json:"transaction_id"`
	ABHANumber       string         `json:"abha_number"`
	AuthModes        []LinkAuthMode `json:"auth_modes"`
	SelectedAuthMode LinkAuthMode   `json:"selected_auth_mode,omitempty"`
	Status           string         `json:"status"`
	LinkReference    string         `json:"link_reference,omitempty"`
	ExpiresAt        *time.Time     `json:"expires_at,omitempty"`
}

type ABDMPatientStatus struct {
	PatientID       uuid.UUID            `json:"patient_id"`
	Status          ABDMStatus           `json:"status"`
	ABHANumber      string               `json:"abha_number,omitempty"`
	ABHAAddress     string               `json:"abha_address,omitempty"`
	ConsentStatus   ConsentStatus        `json:"consent_status,omitempty"`
	LastError       string               `json:"last_error,omitempty"`
	LinkTransaction *ABDMLinkTransaction `json:"link_transaction,omitempty"`
}

// CallbackLog represents a logged callback for idempotency.
type CallbackLog struct {
	ID           uuid.UUID       `json:"id"`
	TenantID     uuid.UUID       `json:"tenant_id"`
	CallbackID   string          `json:"callback_id"`   // Original requestId from ABDM
	CallbackType string          `json:"callback_type"` // e.g., "HIP_CONSENT", "HIU_NOTIFY"
	Payload      json.RawMessage `json:"payload"`
	ProcessedAt  time.Time       `json:"processed_at"`
	Signature    *string         `json:"signature,omitempty"`
	CreatedAt    time.Time       `json:"created_at"`
}

// ABDMConfig represents ABDM configuration.
type ABDMConfig struct {
	GatewayURL           string
	ClientID             string
	ClientSecret         string
	CMSuffix             string // @abdm or @sbx
	EnableCallbackVerify bool
	HIPID                string
	HIUID                string
	CallbackBaseURL      string
	RequestTimeout       time.Duration
	MaxRetries           int
	// DataPushAllowedHosts restricts which HIU hosts may receive encrypted
	// health data (ABDM_DATA_PUSH_ALLOWED_HOSTS, comma-separated; "*.host" matches subdomains).
	DataPushAllowedHosts []string
	// RequireDataPushAllowlist rejects every data push URL when the allowlist is
	// empty. It is forced on in production.
	RequireDataPushAllowlist bool
}

type HIPFHIRDocumentInput struct {
	TransactionID string
	GeneratedAt   time.Time
	Patient       HIPFHIRPatient
	Encounter     HIPFHIREncounter
	Documents     []HIPFHIRDocumentReference
}

type HIPFHIRPatient struct {
	ID         string
	ABHAID     string
	GivenName  string
	FamilyName string
	Gender     string
	BirthDate  string
}

type HIPFHIREncounter struct {
	ID         string
	Status     string
	ClassCode  string
	StartedAt  string
	FinishedAt string
}

type HIPFHIRDocumentReference struct {
	ID          string
	ContentType string
	Title       string
	URL         string
	CreatedAt   string
}

type FHIRBundle struct {
	ResourceType string            `json:"resourceType"`
	Type         string            `json:"type"`
	Timestamp    string            `json:"timestamp,omitempty"`
	Identifier   map[string]string `json:"identifier,omitempty"`
	Entry        []FHIRBundleEntry `json:"entry"`
}

type FHIRBundleEntry struct {
	FullURL  string         `json:"fullUrl"`
	Resource map[string]any `json:"resource"`
}
