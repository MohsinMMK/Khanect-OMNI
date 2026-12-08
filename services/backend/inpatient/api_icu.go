package inpatient

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// RecordIcuVital records ICU-specific vitals and evaluates alarms.
//
//encore:api method=POST path=/inpatient/icu/vitals auth
func (s *Service) RecordIcuVital(ctx context.Context, req *IcuVitalRequest) (*IcuVitalResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordCreate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	if req.PatientID == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "patient_id is required"}
	}

	patientID, err := uuid.Parse(req.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}

	// Manual range validation
	if req.TemperatureC != nil && (*req.TemperatureC < 30.0 || *req.TemperatureC > 45.0) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "temperature_c out of range"}
	}
	if req.PulseBpm != nil && (*req.PulseBpm < 30 || *req.PulseBpm > 250) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "pulse_bpm out of range"}
	}
	if req.SystolicBp != nil && (*req.SystolicBp < 0 || *req.SystolicBp > 300) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "systolic_bp out of range"}
	}
	if req.DiastolicBp != nil && (*req.DiastolicBp < 0 || *req.DiastolicBp > 300) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "diastolic_bp out of range"}
	}
	if req.OxygenSaturationPct != nil && (*req.OxygenSaturationPct < 0.0 || *req.OxygenSaturationPct > 100.0) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "oxygen_saturation_pct out of range"}
	}
	if req.RespiratoryRateBpm != nil && (*req.RespiratoryRateBpm < 1 || *req.RespiratoryRateBpm > 100) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "respiratory_rate_bpm out of range"}
	}
	if req.GCSTotal != nil && (*req.GCSTotal < 3 || *req.GCSTotal > 15) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "gcs_total out of range"}
	}
	if req.GCSEye != nil && (*req.GCSEye < 1 || *req.GCSEye > 4) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "gcs_eye out of range"}
	}
	if req.GCSVerbal != nil && (*req.GCSVerbal < 1 || *req.GCSVerbal > 5) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "gcs_verbal out of range"}
	}
	if req.GCSMotor != nil && (*req.GCSMotor < 1 || *req.GCSMotor > 6) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "gcs_motor out of range"}
	}

	source := req.Source
	if source == "" {
		source = "manual"
	}

	now := time.Now()
	vitalID := uuid.New()

	var admissionID, bedID *uuid.UUID
	if req.AdmissionID != nil && *req.AdmissionID != "" {
		aid, err := uuid.Parse(*req.AdmissionID)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid admission_id"}
		}
		admissionID = &aid
	}
	if req.BedID != nil && *req.BedID != "" {
		bid, err := uuid.Parse(*req.BedID)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid bed_id"}
		}
		bedID = &bid
	}

	_, err = s.db.Exec(ctx,
		`INSERT INTO patient_vitals (id, tenant_id, patient_id, admission_id, bed_id, source, recorded_at, temperature_c, pulse_bpm, systolic_bp, diastolic_bp, oxygen_saturation_pct, respiratory_rate_bpm, cvp, etco2, fio2, peep, gcs_total, gcs_eye, gcs_verbal, gcs_motor, notes, created_by, updated_by, created_at, updated_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26)`,
		vitalID, tenantID, patientID, admissionID, bedID, source, now,
		req.TemperatureC, req.PulseBpm, req.SystolicBp, req.DiastolicBp, req.OxygenSaturationPct, req.RespiratoryRateBpm,
		req.CVP, req.EtCO2, req.FiO2, req.PEEP, req.GCSTotal, req.GCSEye, req.GCSVerbal, req.GCSMotor, req.Notes,
		userID, userID, now, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to record ICU vital"}
	}

	vital := &IcuVital{
		ID:                  vitalID.String(),
		TenantID:            tenantID.String(),
		PatientID:           patientID.String(),
		RecordedAt:          now,
		Source:              source,
		TemperatureC:        req.TemperatureC,
		PulseBpm:            req.PulseBpm,
		SystolicBp:          req.SystolicBp,
		DiastolicBp:         req.DiastolicBp,
		OxygenSaturationPct: req.OxygenSaturationPct,
		RespiratoryRateBpm:  req.RespiratoryRateBpm,
		CVP:                 req.CVP,
		EtCO2:               req.EtCO2,
		FiO2:                req.FiO2,
		PEEP:                req.PEEP,
		GCSTotal:            req.GCSTotal,
		GCSEye:              req.GCSEye,
		GCSVerbal:           req.GCSVerbal,
		GCSMotor:            req.GCSMotor,
		Notes:               req.Notes,
		CreatedBy:           userID.String(),
		CreatedAt:           now,
		UpdatedAt:           now,
	}
	if admissionID != nil {
		s := admissionID.String()
		vital.AdmissionID = &s
	}
	if bedID != nil {
		s := bedID.String()
		vital.BedID = &s
	}

	// Build vitals map for alarm evaluation
	vitalsMap := make(map[string]float64)
	if req.TemperatureC != nil {
		vitalsMap["temperature_c"] = *req.TemperatureC
	}
	if req.PulseBpm != nil {
		vitalsMap["pulse_bpm"] = float64(*req.PulseBpm)
	}
	if req.SystolicBp != nil {
		vitalsMap["systolic_bp"] = float64(*req.SystolicBp)
	}
	if req.DiastolicBp != nil {
		vitalsMap["diastolic_bp"] = float64(*req.DiastolicBp)
	}
	if req.OxygenSaturationPct != nil {
		vitalsMap["oxygen_saturation_pct"] = *req.OxygenSaturationPct
	}
	if req.RespiratoryRateBpm != nil {
		vitalsMap["respiratory_rate_bpm"] = float64(*req.RespiratoryRateBpm)
	}
	if req.CVP != nil {
		vitalsMap["cvp"] = *req.CVP
	}
	if req.EtCO2 != nil {
		vitalsMap["etco2"] = *req.EtCO2
	}
	if req.FiO2 != nil {
		vitalsMap["fio2"] = *req.FiO2
	}
	if req.PEEP != nil {
		vitalsMap["peep"] = *req.PEEP
	}
	if req.GCSTotal != nil {
		vitalsMap["gcs_total"] = float64(*req.GCSTotal)
	}

	if len(vitalsMap) > 0 {
		_ = s.evaluateAlarms(ctx, tenantID, patientID, vitalsMap)
	}

	s.auditLog(ctx, "ICU_VITAL_RECORDED", "patient_vital", vitalID, nil, vital)
	return &IcuVitalResponse{Data: vital}, nil
}

func (s *Service) evaluateAlarms(ctx context.Context, tenantID uuid.UUID, patientID uuid.UUID, vitals map[string]float64) error {
	rows, err := s.db.Query(ctx,
		`SELECT id, vital_type, min_value, max_value, severity FROM icu_alarm_thresholds WHERE tenant_id = $1 AND enabled = true`,
		tenantID)
	if err != nil {
		return err
	}
	defer rows.Close()

	type threshold struct {
		id       uuid.UUID
		minValue *float64
		maxValue *float64
		severity string
	}
	thresholds := make(map[string]threshold)

	for rows.Next() {
		var id uuid.UUID
		var vitalType string
		var minVal, maxVal sql.Null[float64]
		var severity string
		if err := rows.Scan(&id, &vitalType, &minVal, &maxVal, &severity); err != nil {
			continue
		}
		var minPtr, maxPtr *float64
		if minVal.Valid {
			minPtr = &minVal.V
		}
		if maxVal.Valid {
			maxPtr = &maxVal.V
		}
		thresholds[vitalType] = threshold{id: id, minValue: minPtr, maxValue: maxPtr, severity: severity}
	}

	now := time.Now()
	for vitalType, value := range vitals {
		th, ok := thresholds[vitalType]
		if !ok {
			continue
		}
		var breached bool
		var thresholdType string
		var thresholdValue *float64

		if th.minValue != nil && value < *th.minValue {
			breached = true
			thresholdType = "min"
			thresholdValue = th.minValue
		}
		if th.maxValue != nil && value > *th.maxValue {
			breached = true
			thresholdType = "max"
			thresholdValue = th.maxValue
		}

		if breached {
			alarmID := uuid.New()
			_, err := s.db.Exec(ctx,
				`INSERT INTO icu_alarms (id, tenant_id, patient_id, vital_type, vital_value, threshold_value, threshold_type, severity, status, created_at)
				 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
				alarmID, tenantID, patientID, vitalType, value, thresholdValue, thresholdType, th.severity, "active", now)
			if err != nil {
				continue
			}
		}
	}

	return nil
}

// EvaluateAlarmsForVital checks a single vital against thresholds and creates alarms.
func (s *Service) EvaluateAlarmsForVital(ctx context.Context, tenantID, patientID uuid.UUID, vitalType string, value float64) error {
	rows, err := s.db.Query(ctx,
		`SELECT id, min_value, max_value, severity FROM icu_alarm_thresholds WHERE tenant_id = $1 AND vital_type = $2 AND enabled = true`,
		tenantID, vitalType)
	if err != nil {
		return err
	}
	defer rows.Close()

	if !rows.Next() {
		return nil
	}

	var id uuid.UUID
	var minVal, maxVal sql.Null[float64]
	var severity string
	if err := rows.Scan(&id, &minVal, &maxVal, &severity); err != nil {
		return err
	}

	var minPtr, maxPtr *float64
	if minVal.Valid {
		minPtr = &minVal.V
	}
	if maxVal.Valid {
		maxPtr = &maxVal.V
	}

	var breached bool
	var thresholdType string
	var thresholdValue *float64

	if minPtr != nil && value < *minPtr {
		breached = true
		thresholdType = "min"
		thresholdValue = minPtr
	}
	if maxPtr != nil && value > *maxPtr {
		breached = true
		thresholdType = "max"
		thresholdValue = maxPtr
	}

	if breached {
		alarmID := uuid.New()
		now := time.Now()
		_, err := s.db.Exec(ctx,
			`INSERT INTO icu_alarms (id, tenant_id, patient_id, vital_type, vital_value, threshold_value, threshold_type, severity, status, created_at)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
			alarmID, tenantID, patientID, vitalType, value, thresholdValue, thresholdType, severity, "active", now)
		if err != nil {
			return err
		}
	}

	return nil
}

// ListIcuAlarms lists active ICU alarms for a tenant.
//
//encore:api method=GET path=/inpatient/icu/alarms auth
func (s *Service) ListIcuAlarms(ctx context.Context, criteria *ListIcuAlarmsCriteria) (*IcuAlarmListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	var rows rowIterator
	if criteria != nil && criteria.PatientID != "" {
		patientID, parseErr := uuid.Parse(criteria.PatientID)
		if parseErr != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
		}
		rows, err = s.db.Query(ctx,
			`SELECT id, patient_id, admission_id, bed_id, vital_type, vital_value, threshold_value, threshold_type, severity, status, acknowledged_by, acknowledged_at, resolved_at, created_at
			 FROM icu_alarms
			 WHERE tenant_id = $1 AND status = 'active' AND patient_id = $2
			 ORDER BY created_at DESC`,
			tenantID, patientID)
	} else {
		rows, err = s.db.Query(ctx,
			`SELECT id, patient_id, admission_id, bed_id, vital_type, vital_value, threshold_value, threshold_type, severity, status, acknowledged_by, acknowledged_at, resolved_at, created_at
			 FROM icu_alarms
			 WHERE tenant_id = $1 AND status = 'active'
			 ORDER BY created_at DESC`,
			tenantID)
	}
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list alarms"}
	}
	defer rows.Close()

	var alarms []IcuAlarm
	for rows.Next() {
		var a IcuAlarm
		var admissionID, bedID, ackBy sql.Null[string]
		var thresholdValue sql.Null[float64]
		var ackAt, resolvedAt sql.Null[time.Time]
		err := rows.Scan(&a.ID, &a.PatientID, &admissionID, &bedID, &a.VitalType, &a.VitalValue, &thresholdValue, &a.ThresholdType, &a.Severity, &a.Status, &ackBy, &ackAt, &resolvedAt, &a.CreatedAt)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan alarm"}
		}
		if admissionID.Valid {
			a.AdmissionID = &admissionID.V
		}
		if bedID.Valid {
			a.BedID = &bedID.V
		}
		if thresholdValue.Valid {
			a.ThresholdValue = &thresholdValue.V
		}
		if ackBy.Valid {
			a.AcknowledgedBy = &ackBy.V
		}
		if ackAt.Valid {
			a.AcknowledgedAt = &ackAt.V
		}
		if resolvedAt.Valid {
			a.ResolvedAt = &resolvedAt.V
		}
		alarms = append(alarms, a)
	}

	return &IcuAlarmListResponse{Data: alarms}, nil
}

// AcknowledgeAlarm acknowledges an ICU alarm.
//
//encore:api method=POST path=/inpatient/icu/alarms/:id/acknowledge auth
func (s *Service) AcknowledgeAlarm(ctx context.Context, id string, req *AlarmAcknowledgmentRequest) (*IcuAlarmResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordUpdate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	alarmID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid alarm ID"}
	}

	var existingStatus string
	err = s.db.QueryRow(ctx,
		`SELECT status FROM icu_alarms WHERE id = $1 AND tenant_id = $2`,
		alarmID, tenantID).Scan(&existingStatus)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "alarm not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get alarm"}
	}

	if existingStatus != "active" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "alarm is not active"}
	}

	now := time.Now()

	tx, err := s.db.Begin(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to begin transaction"}
	}
	defer tx.Rollback()

	_, err = tx.Exec(ctx,
		`UPDATE icu_alarms SET status = 'acknowledged', acknowledged_by = $1, acknowledged_at = $2, resolved_at = $2 WHERE id = $3 AND tenant_id = $4`,
		userID, now, alarmID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to acknowledge alarm"}
	}

	_, err = tx.Exec(ctx,
		`INSERT INTO icu_alarm_acknowledgments (alarm_id, acknowledged_by, notes, created_at) VALUES ($1, $2, $3, $4)`,
		alarmID, userID, req.Notes, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create acknowledgment"}
	}

	if err := tx.Commit(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to commit transaction"}
	}

	var a IcuAlarm
	var admissionID, bedID, ackBy sql.Null[string]
	var thresholdValue sql.Null[float64]
	var ackAt, resolvedAt sql.Null[time.Time]
	err = s.db.QueryRow(ctx,
		`SELECT id, patient_id, admission_id, bed_id, vital_type, vital_value, threshold_value, threshold_type, severity, status, acknowledged_by, acknowledged_at, resolved_at, created_at
		 FROM icu_alarms WHERE id = $1 AND tenant_id = $2`,
		alarmID, tenantID).Scan(&a.ID, &a.PatientID, &admissionID, &bedID, &a.VitalType, &a.VitalValue, &thresholdValue, &a.ThresholdType, &a.Severity, &a.Status, &ackBy, &ackAt, &resolvedAt, &a.CreatedAt)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to fetch updated alarm"}
	}
	if admissionID.Valid {
		a.AdmissionID = &admissionID.V
	}
	if bedID.Valid {
		a.BedID = &bedID.V
	}
	if thresholdValue.Valid {
		a.ThresholdValue = &thresholdValue.V
	}
	if ackBy.Valid {
		a.AcknowledgedBy = &ackBy.V
	}
	if ackAt.Valid {
		a.AcknowledgedAt = &ackAt.V
	}
	if resolvedAt.Valid {
		a.ResolvedAt = &resolvedAt.V
	}

	s.auditLog(ctx, "ICU_ALARM_ACKNOWLEDGED", "icu_alarm", alarmID, nil, &a)
	return &IcuAlarmResponse{Data: &a}, nil
}

// GetAlarmThresholds returns all alarm thresholds for a tenant.
//
//encore:api method=GET path=/inpatient/icu/thresholds auth
func (s *Service) GetAlarmThresholds(ctx context.Context) (*AlarmThresholdListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	rows, err := s.db.Query(ctx,
		`SELECT id, tenant_id, vital_type, min_value, max_value, severity, enabled, created_at, updated_at
		 FROM icu_alarm_thresholds
		 WHERE tenant_id = $1
		 ORDER BY vital_type`,
		tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list thresholds"}
	}
	defer rows.Close()

	var thresholds []AlarmThreshold
	for rows.Next() {
		var t AlarmThreshold
		var minVal, maxVal sql.Null[float64]
		var tenantIDStr sql.Null[string]
		err := rows.Scan(&t.ID, &tenantIDStr, &t.VitalType, &minVal, &maxVal, &t.Severity, &t.Enabled, &t.CreatedAt, &t.UpdatedAt)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan threshold"}
		}
		if tenantIDStr.Valid {
			t.TenantID = tenantIDStr.V
		}
		if minVal.Valid {
			t.MinValue = &minVal.V
		}
		if maxVal.Valid {
			t.MaxValue = &maxVal.V
		}
		thresholds = append(thresholds, t)
	}

	return &AlarmThresholdListResponse{Data: thresholds}, nil
}

// UpdateAlarmThreshold upserts an alarm threshold configuration.
//
//encore:api method=PUT path=/inpatient/icu/thresholds auth
func (s *Service) UpdateAlarmThreshold(ctx context.Context, req *AlarmThresholdRequest) (*AlarmThresholdResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermSettingsUpdate); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	if req.VitalType == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "vital_type is required"}
	}
	if req.Severity != "warning" && req.Severity != "critical" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "severity must be warning or critical"}
	}

	enabled := true
	if req.Enabled != nil {
		enabled = *req.Enabled
	}

	now := time.Now()

	var existingID sql.Null[string]
	err = s.db.QueryRow(ctx,
		`SELECT id FROM icu_alarm_thresholds WHERE tenant_id = $1 AND vital_type = $2`,
		tenantID, req.VitalType).Scan(&existingID)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to check existing threshold"}
	}

	var thresholdID uuid.UUID
	if existingID.Valid {
		thresholdID, _ = uuid.Parse(existingID.V)
		_, err = s.db.Exec(ctx,
			`UPDATE icu_alarm_thresholds SET min_value = $1, max_value = $2, severity = $3, enabled = $4, updated_at = $5 WHERE id = $6 AND tenant_id = $7`,
			req.MinValue, req.MaxValue, req.Severity, enabled, now, thresholdID, tenantID)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to update threshold"}
		}
	} else {
		thresholdID = uuid.New()
		_, err = s.db.Exec(ctx,
			`INSERT INTO icu_alarm_thresholds (id, tenant_id, vital_type, min_value, max_value, severity, enabled, created_at, updated_at)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
			thresholdID, tenantID, req.VitalType, req.MinValue, req.MaxValue, req.Severity, enabled, now, now)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to create threshold"}
		}
	}

	t := &AlarmThreshold{
		ID:        thresholdID.String(),
		TenantID:  tenantID.String(),
		VitalType: req.VitalType,
		MinValue:  req.MinValue,
		MaxValue:  req.MaxValue,
		Severity:  req.Severity,
		Enabled:   enabled,
		CreatedAt: now,
		UpdatedAt: now,
	}

	s.auditLog(ctx, "ICU_THRESHOLD_UPDATED", "icu_alarm_threshold", thresholdID, nil, t)
	return &AlarmThresholdResponse{Data: t}, nil
}
