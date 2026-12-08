package inpatient

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// DischargeSummaryDetail is the auto-generated discharge summary with episode data.
type DischargeSummaryDetail struct {
	ID                   string               `json:"id"`
	PatientID            string               `json:"patient_id"`
	AdmissionID          string               `json:"admission_id"`
	AdmissionDiagnosis   string               `json:"admission_diagnosis"`
	DischargeDiagnosis   string               `json:"discharge_diagnosis"`
	DischargeNotes       *string              `json:"discharge_notes,omitempty"`
	FollowUpInstructions *string              `json:"follow_up_instructions,omitempty"`
	AdmittedAt           time.Time            `json:"admitted_at"`
	DischargedAt         *time.Time           `json:"discharged_at,omitempty"`
	Vitals               []VitalSnapshot      `json:"vitals"`
	Medications          []MedicationSnapshot `json:"medications"`
	Diagnoses            []DiagnosisSnapshot  `json:"diagnoses"`
}

type VitalSnapshot struct {
	RecordedAt          time.Time `json:"recorded_at"`
	TemperatureC        *float64  `json:"temperature_c,omitempty"`
	PulseBpm            *int      `json:"pulse_bpm,omitempty"`
	SystolicBp          *int      `json:"systolic_bp,omitempty"`
	DiastolicBp         *int      `json:"diastolic_bp,omitempty"`
	OxygenSaturationPct *float64  `json:"oxygen_saturation_pct,omitempty"`
	RespiratoryRateBpm  *int      `json:"respiratory_rate_bpm,omitempty"`
}

type MedicationSnapshot struct {
	Name         string `json:"name"`
	Dosage       string `json:"dosage,omitempty"`
	Frequency    string `json:"frequency,omitempty"`
	Route        string `json:"route,omitempty"`
	DurationDays int    `json:"duration_days,omitempty"`
	Instructions string `json:"instructions,omitempty"`
}

type DiagnosisSnapshot struct {
	Code   string `json:"code,omitempty"`
	Label  string `json:"label"`
	Status string `json:"status"`
	Notes  string `json:"notes,omitempty"`
}

// GetDischargeSummary retrieves a discharge summary with full episode data.
//
//encore:api method=GET path=/inpatient/discharge-summaries/:id auth
func (s *Service) GetDischargeSummary(ctx context.Context, id string) (*DischargeSummaryDetailResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	role := getRole(ctx)
	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	summaryID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid summary ID"}
	}

	var summary DischargeSummaryDetail
	var patientID, admissionID uuid.UUID
	var dischargedAt sql.Null[time.Time]
	err = s.db.QueryRow(ctx,
		`SELECT id, patient_id, admission_id, discharge_diagnosis, discharge_notes, follow_up_instructions, admitted_at, discharged_at
		 FROM discharge_summaries
		 WHERE id = $1 AND tenant_id = $2`,
		summaryID, tenantID).Scan(
		&summary.ID, &patientID, &admissionID, &summary.DischargeDiagnosis, &summary.DischargeNotes, &summary.FollowUpInstructions, &summary.AdmittedAt, &dischargedAt)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "discharge summary not found"}
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to get discharge summary"}
	}
	summary.PatientID = patientID.String()
	summary.AdmissionID = admissionID.String()
	if dischargedAt.Valid {
		summary.DischargedAt = &dischargedAt.V
	}

	// Fetch admission diagnosis
	var admissionDiagnosis string
	if err := s.db.QueryRow(ctx,
		`SELECT admission_diagnosis FROM admissions WHERE id = $1 AND tenant_id = $2`,
		admissionID, tenantID).Scan(&admissionDiagnosis); err != nil {
		if !errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to get admission diagnosis"}
		}
	}
	summary.AdmissionDiagnosis = admissionDiagnosis

	// Fetch vitals
	vitalRows, err := s.db.Query(ctx,
		`SELECT recorded_at, temperature_c, pulse_bpm, systolic_bp, diastolic_bp, oxygen_saturation_pct, respiratory_rate_bpm
		 FROM patient_vitals
		 WHERE patient_id = $1 AND tenant_id = $2
		 ORDER BY recorded_at DESC
		 LIMIT 20`,
		patientID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to query vitals"}
	}
	defer vitalRows.Close()
	for vitalRows.Next() {
		var v VitalSnapshot
		var temp sql.Null[float64]
		var pulse, sys, dia, rr sql.Null[int64]
		var spo2 sql.Null[float64]
		if err := vitalRows.Scan(&v.RecordedAt, &temp, &pulse, &sys, &dia, &spo2, &rr); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan vital"}
		}
		if temp.Valid {
			v.TemperatureC = &temp.V
		}
		if pulse.Valid {
			p := int(pulse.V)
			v.PulseBpm = &p
		}
		if sys.Valid {
			p := int(sys.V)
			v.SystolicBp = &p
		}
		if dia.Valid {
			p := int(dia.V)
			v.DiastolicBp = &p
		}
		if spo2.Valid {
			v.OxygenSaturationPct = &spo2.V
		}
		if rr.Valid {
			p := int(rr.V)
			v.RespiratoryRateBpm = &p
		}
		summary.Vitals = append(summary.Vitals, v)
	}
	if err := vitalRows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate vitals"}
	}

	// Fetch medications
	medRows, err := s.db.Query(ctx,
		`SELECT name, dosage, frequency, route, duration_days, instructions
		 FROM patient_medications
		 WHERE patient_id = $1 AND tenant_id = $2
		 ORDER BY prescribed_at DESC
		 LIMIT 20`,
		patientID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to query medications"}
	}
	defer medRows.Close()
	for medRows.Next() {
		var m MedicationSnapshot
		var dosage, freq, route, instructions sql.Null[string]
		var duration sql.Null[int64]
		if err := medRows.Scan(&m.Name, &dosage, &freq, &route, &duration, &instructions); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medication"}
		}
		if dosage.Valid {
			m.Dosage = dosage.V
		}
		if freq.Valid {
			m.Frequency = freq.V
		}
		if route.Valid {
			m.Route = route.V
		}
		if duration.Valid {
			m.DurationDays = int(duration.V)
		}
		if instructions.Valid {
			m.Instructions = instructions.V
		}
		summary.Medications = append(summary.Medications, m)
	}
	if err := medRows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medications"}
	}

	// Fetch diagnoses
	diagRows, err := s.db.Query(ctx,
		`SELECT code, label, status, notes
		 FROM patient_diagnoses
		 WHERE patient_id = $1 AND tenant_id = $2 AND status = 'active'
		 ORDER BY recorded_at DESC`,
		patientID, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to query diagnoses"}
	}
	defer diagRows.Close()
	for diagRows.Next() {
		var d DiagnosisSnapshot
		var code, notes sql.Null[string]
		if err := diagRows.Scan(&code, &d.Label, &d.Status, &notes); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan diagnosis"}
		}
		if code.Valid {
			d.Code = code.V
		}
		if notes.Valid {
			d.Notes = notes.V
		}
		summary.Diagnoses = append(summary.Diagnoses, d)
	}
	if err := diagRows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate diagnoses"}
	}

	return &DischargeSummaryDetailResponse{Data: &summary}, nil
}

// GetDischargeSummaryHTML returns a print-friendly HTML discharge summary.
//
//encore:api method=GET path=/inpatient/discharge-summaries/:id/html auth
func (s *Service) GetDischargeSummaryHTML(ctx context.Context, id string) (*DischargeSummaryHTMLResponse, error) {
	resp, err := s.GetDischargeSummary(ctx, id)
	if err != nil {
		return nil, err
	}

	summary := resp.Data
	var sb strings.Builder
	sb.WriteString(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Discharge Summary</title><style>
	body{font-family:Arial,sans-serif;margin:40px;line-height:1.6;color:#333}
	h1{color:#1a1a1a;border-bottom:2px solid #333;padding-bottom:8px}
	h2{color:#444;margin-top:24px}
	.table{width:100%;border-collapse:collapse;margin-top:12px}
	.table th,.table td{border:1px solid #ccc;padding:8px;text-align:left}
	.table th{background:#f5f5f5}
	.meta{color:#666;margin-bottom:24px}
	</style></head><body>`)

	sb.WriteString(`<h1>Discharge Summary</h1>`)
	sb.WriteString(fmt.Sprintf(`<div class="meta"><strong>Admission ID:</strong> %s<br>`, summary.AdmissionID))
	sb.WriteString(fmt.Sprintf(`<strong>Admitted:</strong> %s<br>`, summary.AdmittedAt.Format("2006-01-02 15:04")))
	if summary.DischargedAt != nil {
		sb.WriteString(fmt.Sprintf(`<strong>Discharged:</strong> %s<br>`, summary.DischargedAt.Format("2006-01-02 15:04")))
	}
	sb.WriteString(`</div>`)

	sb.WriteString(fmt.Sprintf(`<h2>Diagnoses</h2><p><strong>Admission Diagnosis:</strong> %s</p>`, summary.AdmissionDiagnosis))
	sb.WriteString(fmt.Sprintf(`<p><strong>Discharge Diagnosis:</strong> %s</p>`, summary.DischargeDiagnosis))

	if len(summary.Diagnoses) > 0 {
		sb.WriteString(`<table class="table"><thead><tr><th>Label</th><th>Code</th><th>Status</th></tr></thead><tbody>`)
		for _, d := range summary.Diagnoses {
			sb.WriteString(fmt.Sprintf(`<tr><td>%s</td><td>%s</td><td>%s</td></tr>`, d.Label, d.Code, d.Status))
		}
		sb.WriteString(`</tbody></table>`)
	}

	if len(summary.Vitals) > 0 {
		sb.WriteString(`<h2>Vitals</h2><table class="table"><thead><tr><th>Date</th><th>Temp (°C)</th><th>Pulse</th><th>BP</th><th>SpO2</th><th>RR</th></tr></thead><tbody>`)
		for _, v := range summary.Vitals {
			bp := "-"
			if v.SystolicBp != nil && v.DiastolicBp != nil {
				bp = fmt.Sprintf("%d/%d", *v.SystolicBp, *v.DiastolicBp)
			}
			temp := "-"
			if v.TemperatureC != nil {
				temp = fmt.Sprintf("%.1f", *v.TemperatureC)
			}
			pulse := "-"
			if v.PulseBpm != nil {
				pulse = fmt.Sprintf("%d", *v.PulseBpm)
			}
			spo2 := "-"
			if v.OxygenSaturationPct != nil {
				spo2 = fmt.Sprintf("%.0f%%", *v.OxygenSaturationPct)
			}
			rr := "-"
			if v.RespiratoryRateBpm != nil {
				rr = fmt.Sprintf("%d", *v.RespiratoryRateBpm)
			}
			sb.WriteString(fmt.Sprintf(`<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>`,
				v.RecordedAt.Format("2006-01-02 15:04"), temp, pulse, bp, spo2, rr))
		}
		sb.WriteString(`</tbody></table>`)
	}

	if len(summary.Medications) > 0 {
		sb.WriteString(`<h2>Medications</h2><table class="table"><thead><tr><th>Name</th><th>Dosage</th><th>Frequency</th><th>Route</th><th>Instructions</th></tr></thead><tbody>`)
		for _, m := range summary.Medications {
			sb.WriteString(fmt.Sprintf(`<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>`, m.Name, m.Dosage, m.Frequency, m.Route, m.Instructions))
		}
		sb.WriteString(`</tbody></table>`)
	}

	if summary.DischargeNotes != nil {
		sb.WriteString(fmt.Sprintf(`<h2>Discharge Notes</h2><p>%s</p>`, *summary.DischargeNotes))
	}
	if summary.FollowUpInstructions != nil {
		sb.WriteString(fmt.Sprintf(`<h2>Follow-up Instructions</h2><p>%s</p>`, *summary.FollowUpInstructions))
	}

	sb.WriteString(`</body></html>`)

	return &DischargeSummaryHTMLResponse{HTML: sb.String()}, nil
}

// DischargeSummaryDetailResponse wraps a detailed discharge summary.
type DischargeSummaryDetailResponse struct {
	Data *DischargeSummaryDetail `json:"data"`
}

// DischargeSummaryHTMLResponse wraps HTML content.
type DischargeSummaryHTMLResponse struct {
	HTML string `json:"html"`
}
