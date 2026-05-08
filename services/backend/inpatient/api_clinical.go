package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ---------------- 04 Drug Alert Rules ----------------

//encore:api method=GET path=/inpatient/drug-alerts auth
func (s *Service) ListDrugAlertRules(ctx context.Context) (*DrugAlertRuleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	role := getRole(ctx)
	if err := rbac.NewChecker().Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, drug_name, alert_type, condition_json, severity, message, enabled, created_at, updated_at FROM drug_alert_rules WHERE tenant_id = $1`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list drug alert rules"}
	}
	defer rows.Close()
	var rules []DrugAlertRule
	for rows.Next() {
		var r DrugAlertRule
		if err := rows.Scan(&r.ID, &r.TenantID, &r.DrugName, &r.AlertType, &r.ConditionJSON, &r.Severity, &r.Message, &r.Enabled, &r.CreatedAt, &r.UpdatedAt); err != nil {
			continue
		}
		rules = append(rules, r)
	}
	return &DrugAlertRuleListResponse{Data: rules}, nil
}

// ---------------- 04 Clinical Protocols ----------------

//encore:api method=GET path=/inpatient/protocols auth
func (s *Service) ListClinicalProtocols(ctx context.Context) (*ClinicalProtocolListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	role := getRole(ctx)
	if err := rbac.NewChecker().Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, name, specialty, steps, version, active, created_at, updated_at FROM clinical_protocols WHERE tenant_id = $1 AND active = true`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list protocols"}
	}
	defer rows.Close()
	var protocols []ClinicalProtocol
	for rows.Next() {
		var p ClinicalProtocol
		var specialty sql.Null[string]
		if err := rows.Scan(&p.ID, &p.TenantID, &p.Name, &specialty, &p.Steps, &p.Version, &p.Active, &p.CreatedAt, &p.UpdatedAt); err != nil {
			continue
		}
		if specialty.Valid {
			p.Specialty = &specialty.V
		}
		protocols = append(protocols, p)
	}
	return &ClinicalProtocolListResponse{Data: protocols}, nil
}

// ---------------- 05 Care Plans ----------------

//encore:api method=GET path=/inpatient/care-plans auth
func (s *Service) ListCarePlans(ctx context.Context) (*CarePlanListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	role := getRole(ctx)
	if err := rbac.NewChecker().Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, title, description, status, start_date, end_date, created_by, created_at, updated_at FROM care_plans WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list care plans"}
	}
	defer rows.Close()
	var plans []CarePlan
	for rows.Next() {
		var p CarePlan
		var desc sql.Null[string]
		var start, end sql.Null[time.Time]
		var createdBy sql.Null[uuid.UUID]
		if err := rows.Scan(&p.ID, &p.TenantID, &p.PatientID, &p.Title, &desc, &p.Status, &start, &end, &createdBy, &p.CreatedAt, &p.UpdatedAt); err != nil {
			continue
		}
		if desc.Valid {
			p.Description = &desc.V
		}
		if start.Valid {
			p.StartDate = &start.V
		}
		if end.Valid {
			p.EndDate = &end.V
		}
		if createdBy.Valid {
			p.CreatedBy = &createdBy.V
		}
		plans = append(plans, p)
	}
	return &CarePlanListResponse{Data: plans}, nil
}

// ---------------- 06 Nursing Notes ----------------

//encore:api method=GET path=/inpatient/nursing-notes auth
func (s *Service) ListNursingNotes(ctx context.Context) (*NursingNoteListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	role := getRole(ctx)
	if err := rbac.NewChecker().Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, admission_id, note_type, body, recorded_at, recorded_by, created_at, updated_at FROM nursing_notes WHERE tenant_id = $1 ORDER BY recorded_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list nursing notes"}
	}
	defer rows.Close()
	var notes []NursingNote
	for rows.Next() {
		var n NursingNote
		var admID, recBy sql.Null[uuid.UUID]
		if err := rows.Scan(&n.ID, &n.TenantID, &n.PatientID, &admID, &n.NoteType, &n.Body, &n.RecordedAt, &recBy, &n.CreatedAt, &n.UpdatedAt); err != nil {
			continue
		}
		if admID.Valid {
			n.AdmissionID = &admID.V
		}
		if recBy.Valid {
			n.RecordedBy = &recBy.V
		}
		notes = append(notes, n)
	}
	return &NursingNoteListResponse{Data: notes}, nil
}

// ---------------- 07 Lab Samples ----------------

//encore:api method=GET path=/inpatient/lab-samples auth
func (s *Service) ListLabSamples(ctx context.Context) (*LabSampleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	role := getRole(ctx)
	if err := rbac.NewChecker().Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, order_id, sample_type, barcode, collected_at, collected_by, status, rejection_reason, created_at, updated_at FROM lab_samples WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list lab samples"}
	}
	defer rows.Close()
	var samples []LabSample
	for rows.Next() {
		var ls LabSample
		var oid, colBy sql.Null[uuid.UUID]
		var barcode, rej sql.Null[string]
		var colAt sql.Null[time.Time]
		if err := rows.Scan(&ls.ID, &ls.TenantID, &ls.PatientID, &oid, &ls.SampleType, &barcode, &colAt, &colBy, &ls.Status, &rej, &ls.CreatedAt, &ls.UpdatedAt); err != nil {
			continue
		}
		if oid.Valid {
			ls.OrderID = &oid.V
		}
		if barcode.Valid {
			ls.Barcode = &barcode.V
		}
		if colAt.Valid {
			ls.CollectedAt = &colAt.V
		}
		if colBy.Valid {
			ls.CollectedBy = &colBy.V
		}
		if rej.Valid {
			ls.RejectionReason = &rej.V
		}
		samples = append(samples, ls)
	}
	return &LabSampleListResponse{Data: samples}, nil
}

// ---------------- 08 Radiology Orders ----------------

//encore:api method=GET path=/inpatient/radiology-orders auth
func (s *Service) ListRadiologyOrders(ctx context.Context) (*RadiologyOrderListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	role := getRole(ctx)
	if err := rbac.NewChecker().Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, study_type, body_part, priority, indication, status, scheduled_at, completed_at, created_by, created_at, updated_at FROM radiology_orders WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list radiology orders"}
	}
	defer rows.Close()
	var orders []RadiologyOrder
	for rows.Next() {
		var o RadiologyOrder
		var ind sql.Null[string]
		var sch, comp sql.Null[time.Time]
		var createdBy sql.Null[uuid.UUID]
		if err := rows.Scan(&o.ID, &o.TenantID, &o.PatientID, &o.StudyType, &o.BodyPart, &o.Priority, &ind, &o.Status, &sch, &comp, &createdBy, &o.CreatedAt, &o.UpdatedAt); err != nil {
			continue
		}
		if ind.Valid {
			o.Indication = &ind.V
		}
		if sch.Valid {
			o.ScheduledAt = &sch.V
		}
		if comp.Valid {
			o.CompletedAt = &comp.V
		}
		if createdBy.Valid {
			o.CreatedBy = &createdBy.V
		}
		orders = append(orders, o)
	}
	return &RadiologyOrderListResponse{Data: orders}, nil
}

// ---------------- 09 Blood Inventory ----------------

//encore:api method=GET path=/inpatient/blood-inventory auth
func (s *Service) ListBloodInventory(ctx context.Context) (*BloodInventoryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	role := getRole(ctx)
	if err := rbac.NewChecker().Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, blood_group, component_type, units_available, expiry_date, status, created_at, updated_at FROM blood_inventory WHERE tenant_id = $1 ORDER BY blood_group, component_type`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list blood inventory"}
	}
	defer rows.Close()
	var items []BloodInventory
	for rows.Next() {
		var b BloodInventory
		if err := rows.Scan(&b.ID, &b.TenantID, &b.BloodGroup, &b.ComponentType, &b.UnitsAvailable, &b.ExpiryDate, &b.Status, &b.CreatedAt, &b.UpdatedAt); err != nil {
			continue
		}
		items = append(items, b)
	}
	return &BloodInventoryListResponse{Data: items}, nil
}

// ---------------- 10 Diet Orders ----------------

//encore:api method=GET path=/inpatient/diet-orders auth
func (s *Service) ListDietOrders(ctx context.Context) (*DietOrderResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	role := getRole(ctx)
	if err := rbac.NewChecker().Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, diet_type, texture, allergies, restrictions, calories_per_day, status, created_by, created_at, updated_at FROM diet_orders WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list diet orders"}
	}
	defer rows.Close()
	var orders []DietOrder
	for rows.Next() {
		var d DietOrder
		var texture sql.Null[string]
		var calories sql.Null[int64]
		var createdBy sql.Null[uuid.UUID]
		if err := rows.Scan(&d.ID, &d.TenantID, &d.PatientID, &d.DietType, &texture, &d.Allergies, &d.Restrictions, &calories, &d.Status, &createdBy, &d.CreatedAt, &d.UpdatedAt); err != nil {
			continue
		}
		if texture.Valid {
			d.Texture = &texture.V
		}
		if calories.Valid {
			c := int(calories.V)
			d.CaloriesPerDay = &c
		}
		if createdBy.Valid {
			d.CreatedBy = &createdBy.V
		}
		orders = append(orders, d)
	}
	// Return first as single response for now
	if len(orders) > 0 {
		return &DietOrderResponse{Data: &orders[0]}, nil
	}
	return &DietOrderResponse{Data: nil}, nil
}

// ---------------- 11 Physio Sessions ----------------

//encore:api method=GET path=/inpatient/physio-sessions auth
func (s *Service) ListPhysioSessions(ctx context.Context) (*PhysioSessionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	role := getRole(ctx)
	if err := rbac.NewChecker().Require(role, rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, session_type, goals, exercises, duration_minutes, pain_score_before, pain_score_after, notes, session_date, therapist_id, created_at, updated_at FROM physio_sessions WHERE tenant_id = $1 ORDER BY session_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list physio sessions"}
	}
	defer rows.Close()
	var sessions []PhysioSession
	for rows.Next() {
		var p PhysioSession
		var dur, pb, pa sql.Null[int64]
		var notes sql.Null[string]
		var therapistID sql.Null[uuid.UUID]
		if err := rows.Scan(&p.ID, &p.TenantID, &p.PatientID, &p.SessionType, &p.Goals, &p.Exercises, &dur, &pb, &pa, &notes, &p.SessionDate, &therapistID, &p.CreatedAt, &p.UpdatedAt); err != nil {
			continue
		}
		if dur.Valid {
			d := int(dur.V)
			p.DurationMinutes = &d
		}
		if pb.Valid {
			d := int(pb.V)
			p.PainScoreBefore = &d
		}
		if pa.Valid {
			d := int(pa.V)
			p.PainScoreAfter = &d
		}
		if notes.Valid {
			p.Notes = &notes.V
		}
		if therapistID.Valid {
			p.TherapistID = &therapistID.V
		}
		sessions = append(sessions, p)
	}
	return &PhysioSessionListResponse{Data: sessions}, nil
}

// ---------------- 12 Alert Escalation ----------------

//encore:api method=GET path=/inpatient/alert-escalations auth
func (s *Service) ListAlertEscalations(ctx context.Context) (*AlertEscalationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	role := getRole(ctx)
	if err := rbac.NewChecker().Require(role, rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, alert_type, level, notify_role, notify_after_minutes, created_at FROM alert_escalation_chains WHERE tenant_id = $1 ORDER BY alert_type, level`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list alert escalations"}
	}
	defer rows.Close()
	var chains []AlertEscalationChain
	for rows.Next() {
		var c AlertEscalationChain
		if err := rows.Scan(&c.ID, &c.TenantID, &c.AlertType, &c.Level, &c.NotifyRole, &c.NotifyAfterMinutes, &c.CreatedAt); err != nil {
			continue
		}
		chains = append(chains, c)
	}
	return &AlertEscalationListResponse{Data: chains}, nil
}

type AlertEscalationListResponse struct {
	Data []AlertEscalationChain `json:"data"`
}
