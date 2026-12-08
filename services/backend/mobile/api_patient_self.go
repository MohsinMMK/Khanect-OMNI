package mobile

import (
	"context"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/appointments"
	bauth "backend/auth"
)

// GetMyVitals returns the authenticated patient's own vitals history.
//
//encore:api method=GET path=/mobile/patient/vitals auth tag:patient_access
func (s *Service) GetMyVitals(ctx context.Context) (*ListVitalsResponse, error) {
	uc, err := bauth.RequireUserContext(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "unauthorized"}
	}

	if uc.PatientID == "" {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "patient_id not found in token"}
	}

	patientID, err := uuid.Parse(uc.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id in token"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	rows, err := s.db.Query(ctx,
		`SELECT id, patient_id, recorded_at, temperature_c, pulse_bpm, systolic_bp, diastolic_bp, oxygen_saturation_pct, respiratory_rate_bpm, notes, created_by, created_at, updated_at
		 FROM patient_vitals
		 WHERE tenant_id = $1 AND patient_id = $2
		 ORDER BY recorded_at DESC`,
		tenantID, patientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list vitals"}
	}
	defer rows.Close()

	vitals := make([]Vital, 0)
	for rows.Next() {
		var v Vital
		if err := rows.Scan(
			&v.ID, &v.PatientID, &v.RecordedAt,
			&v.TemperatureC, &v.PulseBpm, &v.SystolicBp, &v.DiastolicBp,
			&v.OxygenSaturationPct, &v.RespiratoryRateBpm, &v.Notes,
			&v.CreatedBy, &v.CreatedAt, &v.UpdatedAt,
		); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan vital"}
		}
		vitals = append(vitals, v)
	}

	return &ListVitalsResponse{Data: vitals}, nil
}

// GetMyLabResults returns the authenticated patient's own lab results.
//
//encore:api method=GET path=/mobile/patient/labs auth tag:patient_access
func (s *Service) GetMyLabResults(ctx context.Context) (*ListLabResultsResponse, error) {
	uc, err := bauth.RequireUserContext(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "unauthorized"}
	}

	if uc.PatientID == "" {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "patient_id not found in token"}
	}

	patientID, err := uuid.Parse(uc.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id in token"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	rows, err := s.db.Query(ctx,
		`SELECT id, patient_id, resulted_at, test_name, status, result_value, reference_range, unit, interpretation, notes, created_at, updated_at
		 FROM patient_lab_results
		 WHERE tenant_id = $1 AND patient_id = $2
		 ORDER BY resulted_at DESC`,
		tenantID, patientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list lab results"}
	}
	defer rows.Close()

	labs := make([]LabResult, 0)
	for rows.Next() {
		var l LabResult
		if err := rows.Scan(
			&l.ID, &l.PatientID, &l.ResultedAt, &l.TestName, &l.Status,
			&l.ResultValue, &l.ReferenceRange, &l.Unit, &l.Interpretation, &l.Notes,
			&l.CreatedAt, &l.UpdatedAt,
		); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan lab result"}
		}
		if l.ReferenceRange != nil {
			parsed := parseReferenceRange(*l.ReferenceRange)
			if parsed != nil {
				l.ReferenceRangeMin = parsed.Min
				l.ReferenceRangeMax = parsed.Max
				l.Unit = parsed.Unit
			}
		}
		labs = append(labs, l)
	}

	return &ListLabResultsResponse{Data: labs}, nil
}

// GetMyTimeline returns a chronological health timeline for the authenticated patient.
// Aggregates appointments (via appointments service), vitals, and lab results.
//
//encore:api method=GET path=/mobile/patient/timeline auth tag:patient_access
func (s *Service) GetMyTimeline(ctx context.Context) (*TimelineResponse, error) {
	uc, err := bauth.RequireUserContext(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "unauthorized"}
	}

	if uc.PatientID == "" {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "patient_id not found in token"}
	}

	patientID, err := uuid.Parse(uc.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id in token"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	patientIDStr := patientID.String()

	// Fetch appointments from appointments service (past 90 days)
	var apptEvents []TimelineEvent
	ninetyDaysAgo := time.Now().UTC().AddDate(0, 0, -90).Format(time.RFC3339)
	nowStr := time.Now().UTC().Format(time.RFC3339)
	apptResp, apptErr := appointments.ListAppointments(ctx, &appointments.AppointmentListCriteria{
		PatientID: patientIDStr,
		From:      ninetyDaysAgo,
		To:        nowStr,
		Limit:     100,
	})
	if apptErr == nil && apptResp != nil {
		for _, a := range apptResp.Data {
			subtitle := string(a.Status)
			if a.Reason != nil {
				subtitle = *a.Reason + " (" + string(a.Status) + ")"
			}
			apptEvents = append(apptEvents, TimelineEvent{
				Kind:       "appointment",
				OccurredAt: a.ScheduledAt,
				Title:      "Appointment",
				Subtitle:   &subtitle,
				EntityID:   a.ID,
			})
		}
	}

	// Fetch vitals and labs via SQL UNION ALL (both in mobile DB)
	rows, err := s.db.Query(ctx,
		`SELECT id, patient_id, occurred_at, kind, title, subtitle FROM (
			SELECT id, patient_id, recorded_at AS occurred_at, 'vital' AS kind,
				'Vitals recorded' AS title,
				notes AS subtitle
			FROM patient_vitals
			WHERE tenant_id = $1 AND patient_id = $2
			UNION ALL
			SELECT id, patient_id, resulted_at AS occurred_at, 'lab' AS kind,
				test_name AS title,
				status AS subtitle
			FROM patient_lab_results
			WHERE tenant_id = $1 AND patient_id = $2
		) combined
		ORDER BY occurred_at DESC
		LIMIT 100`,
		tenantID, patientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list timeline"}
	}
	defer rows.Close()

	var events []TimelineEvent
	for rows.Next() {
		var e TimelineEvent
		var patientID uuid.UUID
		if err := rows.Scan(&e.EntityID, &patientID, &e.OccurredAt, &e.Kind, &e.Title, &e.Subtitle); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan timeline event"}
		}
		// PatientID is validated by query, not needed in response
		_ = patientID
		events = append(events, e)
	}

	// Merge appointments with vitals/labs and sort by occurred_at DESC
	allEvents := append(apptEvents, events...)
	// Simple bubble sort by occurred_at DESC (max 200 items)
	for i := 0; i < len(allEvents); i++ {
		for j := i + 1; j < len(allEvents); j++ {
			if allEvents[i].OccurredAt.Before(allEvents[j].OccurredAt) {
				allEvents[i], allEvents[j] = allEvents[j], allEvents[i]
			}
		}
	}
	if len(allEvents) > 100 {
		allEvents = allEvents[:100]
	}

	return &TimelineResponse{Data: allEvents}, nil
}
