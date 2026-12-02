package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Orthopedic Exams ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-exams auth
func (s *Service) ListOrthoExams(ctx context.Context) (*OrthoExamListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, exam_date, exam_type, chief_complaint, history_of_present_illness, past_medical_history, physical_examination, range_of_motion, special_tests, diagnosis, treatment_plan, surgeon_id, status, created_at, updated_at FROM orthopedics_exams WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list orthopedic exams"}
	}
	defer rows.Close()
	var items []OrthoExam
	for rows.Next() {
		var i OrthoExam
		var cc, hopi, pmh, pe, rom, st, dx, tp sql.Null[string]
		var surgeonID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ExamDate, &i.ExamType, &cc, &hopi, &pmh, &pe, &rom, &st, &dx, &tp, &surgeonID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan orthopedic exam"}
		}
		if cc.Valid {
			i.ChiefComplaint = &cc.V
		}
		if hopi.Valid {
			i.HistoryOfPresentIllness = &hopi.V
		}
		if pmh.Valid {
			i.PastMedicalHistory = &pmh.V
		}
		if pe.Valid {
			i.PhysicalExamination = &pe.V
		}
		if rom.Valid {
			i.RangeOfMotion = &rom.V
		}
		if st.Valid {
			i.SpecialTests = &st.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if tp.Valid {
			i.TreatmentPlan = &tp.V
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate orthopedic exams"}
	}
	return &OrthoExamListResponse{Data: items}, nil
}

// ── 02 Fracture Registry ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-fractures auth
func (s *Service) ListOrthoFractures(ctx context.Context) (*OrthoFractureListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, injury_date, fracture_type, bone, location, classification, displacement, open_fracture, associated_injuries, treatment_type, surgery_date, fixation_method, surgeon_id, healing_status, complications, status, created_at, updated_at FROM orthopedics_fractures WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list fractures"}
	}
	defer rows.Close()
	var items []OrthoFracture
	for rows.Next() {
		var i OrthoFracture
		var loc, class, disp, assoc, tt, fm, hs, comp sql.Null[string]
		var of sql.Null[bool]
		var sd sql.Null[time.Time]
		var surgeonID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.InjuryDate, &i.FractureType, &i.Bone, &loc, &class, &disp, &of, &assoc, &tt, &sd, &fm, &surgeonID, &hs, &comp, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan fracture"}
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		if class.Valid {
			i.Classification = &class.V
		}
		if disp.Valid {
			i.Displacement = &disp.V
		}
		if of.Valid {
			i.OpenFracture = &of.V
		}
		if assoc.Valid {
			i.AssociatedInjuries = &assoc.V
		}
		if tt.Valid {
			i.TreatmentType = &tt.V
		}
		if sd.Valid {
			i.SurgeryDate = &sd.V
		}
		if fm.Valid {
			i.FixationMethod = &fm.V
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		if hs.Valid {
			i.HealingStatus = &hs.V
		}
		if comp.Valid {
			i.Complications = &comp.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate fractures"}
	}
	return &OrthoFractureListResponse{Data: items}, nil
}

// ── 03 Joint Replacement ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-joint-replacement auth
func (s *Service) ListOrthoJointReplacements(ctx context.Context) (*OrthoJointReplacementListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, surgery_date, joint_type, approach, implant_manufacturer, implant_model, implant_size, fixation_method, bearing_surface, pre_op_score, post_op_score, range_of_motion_pre, range_of_motion_post, complications, revision_required, surgeon_id, status, created_at, updated_at FROM orthopedics_joint_replacement WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list joint replacements"}
	}
	defer rows.Close()
	var items []OrthoJointReplacement
	for rows.Next() {
		var i OrthoJointReplacement
		var app, im, imod, isiz, fm, bs sql.Null[string]
		var pre, post, romp, romc sql.Null[float64]
		var comp sql.Null[string]
		var rr sql.Null[bool]
		var surgeonID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.SurgeryDate, &i.JointType, &app, &im, &imod, &isiz, &fm, &bs, &pre, &post, &romp, &romc, &comp, &rr, &surgeonID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan joint replacement"}
		}
		if app.Valid {
			i.Approach = &app.V
		}
		if im.Valid {
			i.ImplantManufacturer = &im.V
		}
		if imod.Valid {
			i.ImplantModel = &imod.V
		}
		if isiz.Valid {
			i.ImplantSize = &isiz.V
		}
		if fm.Valid {
			i.FixationMethod = &fm.V
		}
		if bs.Valid {
			i.BearingSurface = &bs.V
		}
		if pre.Valid {
			i.PreOpScore = &pre.V
		}
		if post.Valid {
			i.PostOpScore = &post.V
		}
		if romp.Valid {
			i.RangeOfMotionPre = &romp.V
		}
		if romc.Valid {
			i.RangeOfMotionPost = &romc.V
		}
		if comp.Valid {
			i.Complications = &comp.V
		}
		if rr.Valid {
			i.RevisionRequired = &rr.V
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate joint replacements"}
	}
	return &OrthoJointReplacementListResponse{Data: items}, nil
}

// ── 04 Arthroscopy ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-arthroscopy auth
func (s *Service) ListOrthoArthroscopy(ctx context.Context) (*OrthoArthroscopyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, procedure_date, joint, indication, findings, procedures_performed, cartilage_status, meniscus_status, ligament_status, synovium_status, complications, post_op_protocol, surgeon_id, status, created_at, updated_at FROM orthopedics_arthroscopy WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list arthroscopy"}
	}
	defer rows.Close()
	var items []OrthoArthroscopy
	for rows.Next() {
		var i OrthoArthroscopy
		var ind, find, pp, cs, ms, ls, ss, comp, pop sql.Null[string]
		var surgeonID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ProcedureDate, &i.Joint, &ind, &find, &pp, &cs, &ms, &ls, &ss, &comp, &pop, &surgeonID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan arthroscopy"}
		}
		if ind.Valid {
			i.Indication = &ind.V
		}
		if find.Valid {
			i.Findings = &find.V
		}
		if pp.Valid {
			i.ProceduresPerformed = &pp.V
		}
		if cs.Valid {
			i.CartilageStatus = &cs.V
		}
		if ms.Valid {
			i.MeniscusStatus = &ms.V
		}
		if ls.Valid {
			i.LigamentStatus = &ls.V
		}
		if ss.Valid {
			i.SynoviumStatus = &ss.V
		}
		if comp.Valid {
			i.Complications = &comp.V
		}
		if pop.Valid {
			i.PostOpProtocol = &pop.V
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate arthroscopy"}
	}
	return &OrthoArthroscopyListResponse{Data: items}, nil
}

// ── 05 Sports Injury Clinic ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-sports-injuries auth
func (s *Service) ListOrthoSportsInjuries(ctx context.Context) (*OrthoSportsInjuryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, injury_date, sport, mechanism, injury_type, body_part, severity, imaging_findings, diagnosis, treatment_plan, return_to_play_timeline, physiotherapist_id, status, created_at, updated_at FROM orthopedics_sports_injuries WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list sports injuries"}
	}
	defer rows.Close()
	var items []OrthoSportsInjury
	for rows.Next() {
		var i OrthoSportsInjury
		var sport, mech, sev, img, dx, tp, rtpt sql.Null[string]
		var physioID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.InjuryDate, &sport, &mech, &i.InjuryType, &i.BodyPart, &sev, &img, &dx, &tp, &rtpt, &physioID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan sports injury"}
		}
		if sport.Valid {
			i.Sport = &sport.V
		}
		if mech.Valid {
			i.Mechanism = &mech.V
		}
		if sev.Valid {
			i.Severity = &sev.V
		}
		if img.Valid {
			i.ImagingFindings = &img.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if tp.Valid {
			i.TreatmentPlan = &tp.V
		}
		if rtpt.Valid {
			i.ReturnToPlayTimeline = &rtpt.V
		}
		if physioID.Valid {
			i.PhysiotherapistID = &physioID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate sports injuries"}
	}
	return &OrthoSportsInjuryListResponse{Data: items}, nil
}

// ── 06 Physio Integration ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-physio auth
func (s *Service) ListOrthoPhysio(ctx context.Context) (*OrthoPhysioListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, session_date, session_type, treatment_goals, interventions, exercises, pain_score_pre, pain_score_post, functional_score_pre, functional_score_post, progress_notes, home_exercise_program, next_session_date, physiotherapist_id, status, created_at, updated_at FROM orthopedics_physio WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list physio"}
	}
	defer rows.Close()
	var items []OrthoPhysio
	for rows.Next() {
		var i OrthoPhysio
		var tg, inter, ex, pn, hep sql.Null[string]
		var pspre, pspost sql.Null[int]
		var fspre, fspost sql.Null[float64]
		var nsd sql.Null[time.Time]
		var physioID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.SessionDate, &i.SessionType, &tg, &inter, &ex, &pspre, &pspost, &fspre, &fspost, &pn, &hep, &nsd, &physioID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan physio"}
		}
		if tg.Valid {
			i.TreatmentGoals = &tg.V
		}
		if inter.Valid {
			i.Interventions = &inter.V
		}
		if ex.Valid {
			i.Exercises = &ex.V
		}
		if pspre.Valid {
			i.PainScorePre = &pspre.V
		}
		if pspost.Valid {
			i.PainScorePost = &pspost.V
		}
		if fspre.Valid {
			i.FunctionalScorePre = &fspre.V
		}
		if fspost.Valid {
			i.FunctionalScorePost = &fspost.V
		}
		if pn.Valid {
			i.ProgressNotes = &pn.V
		}
		if hep.Valid {
			i.HomeExerciseProgram = &hep.V
		}
		if nsd.Valid {
			i.NextSessionDate = &nsd.V
		}
		if physioID.Valid {
			i.PhysiotherapistID = &physioID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate physio"}
	}
	return &OrthoPhysioListResponse{Data: items}, nil
}

// ── 07 Orthotics ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-orthotics auth
func (s *Service) ListOrthoOrthotics(ctx context.Context) (*OrthoOrthoticListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, prescription_date, device_type, device_description, indication, measurements, manufacturer, fitting_date, follow_up_date, patient_compliance, adjustments, orthotist_id, status, created_at, updated_at FROM orthopedics_orthotics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list orthotics"}
	}
	defer rows.Close()
	var items []OrthoOrthotic
	for rows.Next() {
		var i OrthoOrthotic
		var dd, ind, meas, mfr, pc, adj sql.Null[string]
		var fd, fud sql.Null[time.Time]
		var orthotistID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.PrescriptionDate, &i.DeviceType, &dd, &ind, &meas, &mfr, &fd, &fud, &pc, &adj, &orthotistID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan orthotic"}
		}
		if dd.Valid {
			i.DeviceDescription = &dd.V
		}
		if ind.Valid {
			i.Indication = &ind.V
		}
		if meas.Valid {
			i.Measurements = &meas.V
		}
		if mfr.Valid {
			i.Manufacturer = &mfr.V
		}
		if fd.Valid {
			i.FittingDate = &fd.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		if pc.Valid {
			i.PatientCompliance = &pc.V
		}
		if adj.Valid {
			i.Adjustments = &adj.V
		}
		if orthotistID.Valid {
			i.OrthotistID = &orthotistID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate orthotics"}
	}
	return &OrthoOrthoticListResponse{Data: items}, nil
}

// ── 08 Spine Surgery ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-spine auth
func (s *Service) ListOrthoSpine(ctx context.Context) (*OrthoSpineListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, surgery_date, diagnosis, procedure_type, levels, approach, implant_type, blood_loss_ml, surgery_duration_minutes, complications, neurologic_outcome, pain_score_pre, pain_score_post, functional_score_pre, functional_score_post, surgeon_id, status, created_at, updated_at FROM orthopedics_spine WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list spine surgeries"}
	}
	defer rows.Close()
	var items []OrthoSpine
	for rows.Next() {
		var i OrthoSpine
		var levels, app, it, comp, no sql.Null[string]
		var bl, sd sql.Null[int]
		var pspre, pspost, fspre, fspost sql.Null[float64]
		var surgeonID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.SurgeryDate, &i.Diagnosis, &i.ProcedureType, &levels, &app, &it, &bl, &sd, &comp, &no, &pspre, &pspost, &fspre, &fspost, &surgeonID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan spine surgery"}
		}
		if levels.Valid {
			i.Levels = &levels.V
		}
		if app.Valid {
			i.Approach = &app.V
		}
		if it.Valid {
			i.ImplantType = &it.V
		}
		if bl.Valid {
			i.BloodLossML = &bl.V
		}
		if sd.Valid {
			i.SurgeryDurationMinutes = &sd.V
		}
		if comp.Valid {
			i.Complications = &comp.V
		}
		if no.Valid {
			i.NeurologicOutcome = &no.V
		}
		if pspre.Valid {
			i.PainScorePre = &pspre.V
		}
		if pspost.Valid {
			i.PainScorePost = &pspost.V
		}
		if fspre.Valid {
			i.FunctionalScorePre = &fspre.V
		}
		if fspost.Valid {
			i.FunctionalScorePost = &fspost.V
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate spine surgeries"}
	}
	return &OrthoSpineListResponse{Data: items}, nil
}

// ── 09 Trauma Orthopedics ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-trauma auth
func (s *Service) ListOrthoTrauma(ctx context.Context) (*OrthoTraumaListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, admission_date, mechanism, injury_severity_score, fractures, dislocations, soft_tissue_injuries, vascular_injuries, neurologic_injuries, initial_management, surgeries, icu_required, icu_days, complications, outcome, surgeon_id, status, created_at, updated_at FROM orthopedics_trauma WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list trauma"}
	}
	defer rows.Close()
	var items []OrthoTrauma
	for rows.Next() {
		var i OrthoTrauma
		var mech, frac, disl, sti, vi, ni, im, surg, comp, out sql.Null[string]
		var iss, icud sql.Null[int]
		var icur sql.Null[bool]
		var surgeonID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AdmissionDate, &mech, &iss, &frac, &disl, &sti, &vi, &ni, &im, &surg, &icur, &icud, &comp, &out, &surgeonID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan trauma"}
		}
		if mech.Valid {
			i.Mechanism = &mech.V
		}
		if iss.Valid {
			i.InjurySeverityScore = &iss.V
		}
		if frac.Valid {
			i.Fractures = &frac.V
		}
		if disl.Valid {
			i.Dislocations = &disl.V
		}
		if sti.Valid {
			i.SoftTissueInjuries = &sti.V
		}
		if vi.Valid {
			i.VascularInjuries = &vi.V
		}
		if ni.Valid {
			i.NeurologicInjuries = &ni.V
		}
		if im.Valid {
			i.InitialManagement = &im.V
		}
		if surg.Valid {
			i.Surgeries = &surg.V
		}
		if icur.Valid {
			i.ICURequired = &icur.V
		}
		if icud.Valid {
			i.ICUDays = &icud.V
		}
		if comp.Valid {
			i.Complications = &comp.V
		}
		if out.Valid {
			i.Outcome = &out.V
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate trauma"}
	}
	return &OrthoTraumaListResponse{Data: items}, nil
}

// ── 10 Pediatric Orthopedics ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-pediatric auth
func (s *Service) ListOrthoPediatric(ctx context.Context) (*OrthoPediatricListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, visit_date, condition, age_at_diagnosis, developmental_history, family_history, physical_exam, imaging_findings, diagnosis, treatment_plan, surgical_plan, growth_projection, follow_up_schedule, surgeon_id, status, created_at, updated_at FROM orthopedics_pediatric WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list pediatric ortho"}
	}
	defer rows.Close()
	var items []OrthoPediatric
	for rows.Next() {
		var i OrthoPediatric
		var aad sql.Null[int]
		var dh, fh, pe, img, dx, tp, sp, gp, fus sql.Null[string]
		var surgeonID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.VisitDate, &i.Condition, &aad, &dh, &fh, &pe, &img, &dx, &tp, &sp, &gp, &fus, &surgeonID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan pediatric ortho"}
		}
		if aad.Valid {
			i.AgeAtDiagnosis = &aad.V
		}
		if dh.Valid {
			i.DevelopmentalHistory = &dh.V
		}
		if fh.Valid {
			i.FamilyHistory = &fh.V
		}
		if pe.Valid {
			i.PhysicalExam = &pe.V
		}
		if img.Valid {
			i.ImagingFindings = &img.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if tp.Valid {
			i.TreatmentPlan = &tp.V
		}
		if sp.Valid {
			i.SurgicalPlan = &sp.V
		}
		if gp.Valid {
			i.GrowthProjection = &gp.V
		}
		if fus.Valid {
			i.FollowUpSchedule = &fus.V
		}
		if surgeonID.Valid {
			i.SurgeonID = &surgeonID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate pediatric ortho"}
	}
	return &OrthoPediatricListResponse{Data: items}, nil
}

// ── 11 Orthopedic Rehabilitation ─────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-rehab auth
func (s *Service) ListOrthoRehab(ctx context.Context) (*OrthoRehabListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, enrollment_date, program_type, surgery_type, surgery_date, baseline_function, current_function, pain_baseline, pain_current, range_of_motion_baseline, range_of_motion_current, strength_baseline, strength_current, sessions_completed, total_sessions, goals, outcome_measures, rehab_specialist_id, status, created_at, updated_at FROM orthopedics_rehab WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list rehab"}
	}
	defer rows.Close()
	var items []OrthoRehab
	for rows.Next() {
		var i OrthoRehab
		var st sql.Null[string]
		var sd sql.Null[time.Time]
		var bf, cf, pb, pc sql.Null[float64]
		var romb, romc, sb, sc sql.Null[string]
		var scmp, ts sql.Null[int]
		var goals, om sql.Null[string]
		var specialistID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.EnrollmentDate, &i.ProgramType, &st, &sd, &bf, &cf, &pb, &pc, &romb, &romc, &sb, &sc, &scmp, &ts, &goals, &om, &specialistID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan rehab"}
		}
		if st.Valid {
			i.SurgeryType = &st.V
		}
		if sd.Valid {
			i.SurgeryDate = &sd.V
		}
		if bf.Valid {
			i.BaselineFunction = &bf.V
		}
		if cf.Valid {
			i.CurrentFunction = &cf.V
		}
		if pb.Valid {
			i.PainBaseline = &pb.V
		}
		if pc.Valid {
			i.PainCurrent = &pc.V
		}
		if romb.Valid {
			i.RangeOfMotionBaseline = &romb.V
		}
		if romc.Valid {
			i.RangeOfMotionCurrent = &romc.V
		}
		if sb.Valid {
			i.StrengthBaseline = &sb.V
		}
		if sc.Valid {
			i.StrengthCurrent = &sc.V
		}
		if scmp.Valid {
			i.SessionsCompleted = &scmp.V
		}
		if ts.Valid {
			i.TotalSessions = &ts.V
		}
		if goals.Valid {
			i.Goals = &goals.V
		}
		if om.Valid {
			i.OutcomeMeasures = &om.V
		}
		if specialistID.Valid {
			i.RehabSpecialistID = &specialistID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate rehab"}
	}
	return &OrthoRehabListResponse{Data: items}, nil
}

// ── 12 Orthopedic Imaging ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/orthopedics-imaging auth
func (s *Service) ListOrthoImaging(ctx context.Context) (*OrthoImagingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, imaging_date, imaging_type, body_part, findings, diagnosis, comparison_prior, recommendation, radiologist_id, referring_physician_id, status, created_at, updated_at FROM orthopedics_imaging WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list imaging"}
	}
	defer rows.Close()
	var items []OrthoImaging
	for rows.Next() {
		var i OrthoImaging
		var findings, dx, cp, rec sql.Null[string]
		var rid, rpid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ImagingDate, &i.ImagingType, &i.BodyPart, &findings, &dx, &cp, &rec, &rid, &rpid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan imaging"}
		}
		if findings.Valid {
			i.Findings = &findings.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if cp.Valid {
			i.ComparisonPrior = &cp.V
		}
		if rec.Valid {
			i.Recommendation = &rec.V
		}
		if rid.Valid {
			i.RadiologistID = &rid.V
		}
		if rpid.Valid {
			i.ReferringPhysicianID = &rpid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate imaging"}
	}
	return &OrthoImagingListResponse{Data: items}, nil
}
