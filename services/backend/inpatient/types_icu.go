package inpatient

import "time"

// IcuVitalRequest records ICU-specific vital signs
type IcuVitalRequest struct {
	PatientID           string   `json:"patient_id" validate:"required,uuid"`
	AdmissionID         *string  `json:"admission_id,omitempty"`
	BedID               *string  `json:"bed_id,omitempty"`
	Source              string   `json:"source,omitempty" validate:"omitempty,oneof=manual device integration"`
	TemperatureC        *float64 `json:"temperature_c,omitempty" validate:"omitempty,vital_temp"`
	PulseBpm            *int     `json:"pulse_bpm,omitempty" validate:"omitempty,vital_pulse"`
	SystolicBp          *int     `json:"systolic_bp,omitempty" validate:"omitempty,vital_bp"`
	DiastolicBp         *int     `json:"diastolic_bp,omitempty" validate:"omitempty,vital_bp"`
	OxygenSaturationPct *float64 `json:"oxygen_saturation_pct,omitempty" validate:"omitempty,vital_spo2"`
	RespiratoryRateBpm  *int     `json:"respiratory_rate_bpm,omitempty" validate:"omitempty,min=1,max=100"`
	CVP                 *float64 `json:"cvp,omitempty"`
	EtCO2               *float64 `json:"etco2,omitempty"`
	FiO2                *float64 `json:"fio2,omitempty"`
	PEEP                *float64 `json:"peep,omitempty"`
	GCSTotal            *int     `json:"gcs_total,omitempty" validate:"omitempty,min=3,max=15"`
	GCSEye              *int     `json:"gcs_eye,omitempty" validate:"omitempty,min=1,max=4"`
	GCSVerbal           *int     `json:"gcs_verbal,omitempty" validate:"omitempty,min=1,max=5"`
	GCSMotor            *int     `json:"gcs_motor,omitempty" validate:"omitempty,min=1,max=6"`
	Notes               *string  `json:"notes,omitempty"`
}

// AlarmThresholdRequest updates threshold config
type AlarmThresholdRequest struct {
	VitalType string   `json:"vital_type" validate:"required"`
	MinValue  *float64 `json:"min_value,omitempty"`
	MaxValue  *float64 `json:"max_value,omitempty"`
	Severity  string   `json:"severity" validate:"required,oneof=warning critical"`
	Enabled   *bool    `json:"enabled,omitempty"`
}

// AlarmAcknowledgmentRequest acknowledges an alarm
type AlarmAcknowledgmentRequest struct {
	Notes string `json:"notes,omitempty"`
}

// ListIcuAlarmsCriteria filters alarm listings.
type ListIcuAlarmsCriteria struct {
	PatientID string `json:"patient_id,omitempty"`
}

// IcuVital represents a recorded ICU vital.
type IcuVital struct {
	ID                  string    `json:"id"`
	TenantID            string    `json:"tenant_id"`
	PatientID           string    `json:"patient_id"`
	AdmissionID         *string   `json:"admission_id,omitempty"`
	BedID               *string   `json:"bed_id,omitempty"`
	Source              string    `json:"source"`
	RecordedAt          time.Time `json:"recorded_at"`
	TemperatureC        *float64  `json:"temperature_c,omitempty"`
	PulseBpm            *int      `json:"pulse_bpm,omitempty"`
	SystolicBp          *int      `json:"systolic_bp,omitempty"`
	DiastolicBp         *int      `json:"diastolic_bp,omitempty"`
	OxygenSaturationPct *float64  `json:"oxygen_saturation_pct,omitempty"`
	RespiratoryRateBpm  *int      `json:"respiratory_rate_bpm,omitempty"`
	CVP                 *float64  `json:"cvp,omitempty"`
	EtCO2               *float64  `json:"etco2,omitempty"`
	FiO2                *float64  `json:"fio2,omitempty"`
	PEEP                *float64  `json:"peep,omitempty"`
	GCSTotal            *int      `json:"gcs_total,omitempty"`
	GCSEye              *int      `json:"gcs_eye,omitempty"`
	GCSVerbal           *int      `json:"gcs_verbal,omitempty"`
	GCSMotor            *int      `json:"gcs_motor,omitempty"`
	Notes               *string   `json:"notes,omitempty"`
	CreatedBy           string    `json:"created_by"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}

// IcuVitalResponse wraps a vital.
type IcuVitalResponse struct {
	Data *IcuVital `json:"data"`
}

// IcuAlarmResponse wraps an alarm
type IcuAlarmResponse struct {
	Data *IcuAlarm `json:"data"`
}

// IcuAlarmListResponse wraps alarm list
type IcuAlarmListResponse struct {
	Data []IcuAlarm `json:"data"`
}

// AlarmThresholdResponse wraps a threshold.
type AlarmThresholdResponse struct {
	Data *AlarmThreshold `json:"data"`
}

// AlarmThresholdListResponse wraps threshold list.
type AlarmThresholdListResponse struct {
	Data []AlarmThreshold `json:"data"`
}

// IcuAlarm represents a triggered ICU alarm
type IcuAlarm struct {
	ID             string     `json:"id"`
	PatientID      string     `json:"patient_id"`
	AdmissionID    *string    `json:"admission_id,omitempty"`
	BedID          *string    `json:"bed_id,omitempty"`
	VitalType      string     `json:"vital_type"`
	VitalValue     float64    `json:"vital_value"`
	ThresholdValue *float64   `json:"threshold_value,omitempty"`
	ThresholdType  string     `json:"threshold_type"`
	Severity       string     `json:"severity"`
	Status         string     `json:"status"`
	AcknowledgedBy *string    `json:"acknowledged_by,omitempty"`
	AcknowledgedAt *time.Time `json:"acknowledged_at,omitempty"`
	ResolvedAt     *time.Time `json:"resolved_at,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
}

// AlarmThreshold represents config for one vital
type AlarmThreshold struct {
	ID        string    `json:"id"`
	TenantID  string    `json:"tenant_id"`
	VitalType string    `json:"vital_type"`
	MinValue  *float64  `json:"min_value,omitempty"`
	MaxValue  *float64  `json:"max_value,omitempty"`
	Severity  string    `json:"severity"`
	Enabled   bool      `json:"enabled"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
