package mobile

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// LogBiometricAttemptRequest is the request to log a biometric authentication attempt.
type LogBiometricAttemptRequest struct {
	UserID     uuid.UUID       `json:"user_id"`
	HospitalID uuid.UUID       `json:"hospital_id"`
	EventType  string          `json:"event_type"`
	DeviceID   *string         `json:"device_id,omitempty"`
	Success    bool            `json:"success"`
	Metadata   json.RawMessage `json:"metadata,omitempty"`
}

// LogBiometricAttemptResponse is the response after logging a biometric attempt.
type LogBiometricAttemptResponse struct {
	ID        uuid.UUID `json:"id"`
	CreatedAt time.Time `json:"created_at"`
}

// ExchangeDeviceTokenRequest is the request to validate a device token.
type ExchangeDeviceTokenRequest struct {
	TokenHash string  `json:"token_hash" validate:"required,min=8,alphanum"`
	DeviceID  *string `json:"device_id,omitempty"`
}

// ExchangeDeviceTokenResponse is the response after validating a device token.
type ExchangeDeviceTokenResponse struct {
	Valid     bool       `json:"valid"`
	ExpiresAt *time.Time `json:"expires_at,omitempty"`
}
