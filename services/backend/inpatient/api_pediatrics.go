package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Growth Charts ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-growth-charts auth
func (s *Service) ListPedGrowthCharts(ctx context.Context) (*PedGrowthChartListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, measurement_date, age_months, weight_kg, height_cm, head_circumference_cm, bmi, weight_for_age_percentile, height_for_age_percentile, weight_for_height_percentile, head_circumference_percentile, notes, measured_by, status, created_at, updated_at FROM pediatrics_growth_charts WHERE tenant_id = $1 ORDER BY measurement_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list growth charts"}
	}
	defer rows.Close()
	var items []PedGrowthChart
	for rows.Next() {
		var i PedGrowthChart
		var am sql.Null[int]
		var wk, hc, hcc, bmi, wap, hap, whp, hcp sql.Null[float64]
		var notes sql.Null[string]
		var mb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.MeasurementDate, &am, &wk, &hc, &hcc, &bmi, &wap, &hap, &whp, &hcp, &notes, &mb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan growth chart"}
		}
		if am.Valid {
			i.AgeMonths = &am.V
		}
		if wk.Valid {
			i.WeightKg = &wk.V
		}
		if hc.Valid {
			i.HeightCm = &hc.V
		}
		if hcc.Valid {
			i.HeadCircumferenceCm = &hcc.V
		}
		if bmi.Valid {
			i.BMI = &bmi.V
		}
		if wap.Valid {
			i.WeightForAgePercentile = &wap.V
		}
		if hap.Valid {
			i.HeightForAgePercentile = &hap.V
		}
		if whp.Valid {
			i.WeightForHeightPercentile = &whp.V
		}
		if hcp.Valid {
			i.HeadCircumferencePercentile = &hcp.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		if mb.Valid {
			i.MeasuredBy = &mb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate growth charts"}
	}
	return &PedGrowthChartListResponse{Data: items}, nil
}

// ── 02 Developmental Milestones ──────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-developmental-milestones auth
func (s *Service) ListPedDevMilestones(ctx context.Context) (*PedDevMilestoneListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, assessment_date, age_group, gross_motor, fine_motor, language, social_emotional, cognitive, milestones_achieved, milestones_delayed, concerns, recommendations, assessed_by, status, created_at, updated_at FROM pediatrics_developmental_milestones WHERE tenant_id = $1 ORDER BY assessment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list developmental milestones"}
	}
	defer rows.Close()
	var items []PedDevMilestone
	for rows.Next() {
		var i PedDevMilestone
		var ag, gm, fm, lang, se, cog, con, rec sql.Null[string]
		var ab sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AssessmentDate, &ag, &gm, &fm, &lang, &se, &cog, &i.MilestonesAchieved, &i.MilestonesDelayed, &con, &rec, &ab, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan developmental milestone"}
		}
		if ag.Valid {
			i.AgeGroup = &ag.V
		}
		if gm.Valid {
			i.GrossMotor = &gm.V
		}
		if fm.Valid {
			i.FineMotor = &fm.V
		}
		if lang.Valid {
			i.Language = &lang.V
		}
		if se.Valid {
			i.SocialEmotional = &se.V
		}
		if cog.Valid {
			i.Cognitive = &cog.V
		}
		if con.Valid {
			i.Concerns = &con.V
		}
		if rec.Valid {
			i.Recommendations = &rec.V
		}
		if ab.Valid {
			i.AssessedBy = &ab.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate developmental milestones"}
	}
	return &PedDevMilestoneListResponse{Data: items}, nil
}

// ── 03 Vaccinations ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-vaccinations auth
func (s *Service) ListPedVaccinations(ctx context.Context) (*PedVaccinationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, vaccine_name, dose_number, date_given, due_date, site, batch_number, manufacturer, expiry_date, adverse_reaction, administered_by, status, created_at, updated_at FROM pediatrics_vaccinations WHERE tenant_id = $1 ORDER BY due_date ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list vaccinations"}
	}
	defer rows.Close()
	var items []PedVaccination
	for rows.Next() {
		var i PedVaccination
		var dn sql.Null[int]
		var dg, dd, ed sql.Null[time.Time]
		var site, bn, mfr, ar sql.Null[string]
		var ab sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.VaccineName, &dn, &dg, &dd, &site, &bn, &mfr, &ed, &ar, &ab, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan vaccination"}
		}
		if dn.Valid {
			i.DoseNumber = &dn.V
		}
		if dg.Valid {
			i.DateGiven = &dg.V
		}
		if dd.Valid {
			i.DueDate = &dd.V
		}
		if site.Valid {
			i.Site = &site.V
		}
		if bn.Valid {
			i.BatchNumber = &bn.V
		}
		if mfr.Valid {
			i.Manufacturer = &mfr.V
		}
		if ed.Valid {
			i.ExpiryDate = &ed.V
		}
		if ar.Valid {
			i.AdverseReaction = &ar.V
		}
		if ab.Valid {
			i.AdministeredBy = &ab.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate vaccinations"}
	}
	return &PedVaccinationListResponse{Data: items}, nil
}

// ── 04 Well Child Visits ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-well-child-visits auth
func (s *Service) ListPedWellChildVisits(ctx context.Context) (*PedWellChildVisitListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, visit_date, age_months, weight_kg, height_cm, temperature, heart_rate, respiratory_rate, blood_pressure, physical_exam, vision_screening, hearing_screening, developmental_screening, nutritional_assessment, advice_given, next_visit_date, doctor_id, status, created_at, updated_at FROM pediatrics_well_child_visits WHERE tenant_id = $1 ORDER BY visit_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list well child visits"}
	}
	defer rows.Close()
	var items []PedWellChildVisit
	for rows.Next() {
		var i PedWellChildVisit
		var am, hr, rr sql.Null[int]
		var wk, hc, temp sql.Null[float64]
		var bp, pe, vs, hs, ds, na, ag sql.Null[string]
		var nvd sql.Null[time.Time]
		var did sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.VisitDate, &am, &wk, &hc, &temp, &hr, &rr, &bp, &pe, &vs, &hs, &ds, &na, &ag, &nvd, &did, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan well child visit"}
		}
		if am.Valid {
			i.AgeMonths = &am.V
		}
		if wk.Valid {
			i.WeightKg = &wk.V
		}
		if hc.Valid {
			i.HeightCm = &hc.V
		}
		if temp.Valid {
			i.Temperature = &temp.V
		}
		if hr.Valid {
			i.HeartRate = &hr.V
		}
		if rr.Valid {
			i.RespiratoryRate = &rr.V
		}
		if bp.Valid {
			i.BloodPressure = &bp.V
		}
		if pe.Valid {
			i.PhysicalExam = &pe.V
		}
		if vs.Valid {
			i.VisionScreening = &vs.V
		}
		if hs.Valid {
			i.HearingScreening = &hs.V
		}
		if ds.Valid {
			i.DevelopmentalScreening = &ds.V
		}
		if na.Valid {
			i.NutritionalAssessment = &na.V
		}
		if ag.Valid {
			i.AdviceGiven = &ag.V
		}
		if nvd.Valid {
			i.NextVisitDate = &nvd.V
		}
		if did.Valid {
			i.DoctorID = &did.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate well child visits"}
	}
	return &PedWellChildVisitListResponse{Data: items}, nil
}

// ── 05 Dosing ────────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-dosing auth
func (s *Service) ListPedDosing(ctx context.Context) (*PedDosingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, drug_name, generic_name, indication, weight_based_dose_mg_kg, fixed_dose_mg, frequency, route, max_dose_mg, duration_days, special_population, age_range, weight_range_kg, status, created_at, updated_at FROM pediatrics_dosing WHERE tenant_id = $1 ORDER BY drug_name ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list dosing"}
	}
	defer rows.Close()
	var items []PedDosing
	for rows.Next() {
		var i PedDosing
		var gn, ind, freq, route, sp, ar, wr sql.Null[string]
		var wbd, fd, md sql.Null[float64]
		var dd sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.DrugName, &gn, &ind, &wbd, &fd, &freq, &route, &md, &dd, &sp, &ar, &wr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan dosing"}
		}
		if gn.Valid {
			i.GenericName = &gn.V
		}
		if ind.Valid {
			i.Indication = &ind.V
		}
		if wbd.Valid {
			i.WeightBasedDoseMgKg = &wbd.V
		}
		if fd.Valid {
			i.FixedDoseMg = &fd.V
		}
		if freq.Valid {
			i.Frequency = &freq.V
		}
		if route.Valid {
			i.Route = &route.V
		}
		if md.Valid {
			i.MaxDoseMg = &md.V
		}
		if dd.Valid {
			i.DurationDays = &dd.V
		}
		if sp.Valid {
			i.SpecialPopulation = &sp.V
		}
		if ar.Valid {
			i.AgeRange = &ar.V
		}
		if wr.Valid {
			i.WeightRangeKg = &wr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate dosing"}
	}
	return &PedDosingListResponse{Data: items}, nil
}

// ── 06 School Health ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-school-health auth
func (s *Service) ListPedSchoolHealth(ctx context.Context) (*PedSchoolHealthListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, school_name, grade, academic_year, screening_date, height_cm, weight_kg, bmi, vision, hearing, dental, skin, nutritional_status, immunization_status, referrals, follow_up_needed, status, created_at, updated_at FROM pediatrics_school_health WHERE tenant_id = $1 ORDER BY screening_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list school health"}
	}
	defer rows.Close()
	var items []PedSchoolHealth
	for rows.Next() {
		var i PedSchoolHealth
		var sn, grade, ay, vis, hear, dent, skin, ns, is, ref sql.Null[string]
		var sd sql.Null[time.Time]
		var hc, wk, bmi sql.Null[float64]
		var fun sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &sn, &grade, &ay, &sd, &hc, &wk, &bmi, &vis, &hear, &dent, &skin, &ns, &is, &ref, &fun, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan school health"}
		}
		if sn.Valid {
			i.SchoolName = &sn.V
		}
		if grade.Valid {
			i.Grade = &grade.V
		}
		if ay.Valid {
			i.AcademicYear = &ay.V
		}
		if sd.Valid {
			i.ScreeningDate = &sd.V
		}
		if hc.Valid {
			i.HeightCm = &hc.V
		}
		if wk.Valid {
			i.WeightKg = &wk.V
		}
		if bmi.Valid {
			i.BMI = &bmi.V
		}
		if vis.Valid {
			i.Vision = &vis.V
		}
		if hear.Valid {
			i.Hearing = &hear.V
		}
		if dent.Valid {
			i.Dental = &dent.V
		}
		if skin.Valid {
			i.Skin = &skin.V
		}
		if ns.Valid {
			i.NutritionalStatus = &ns.V
		}
		if is.Valid {
			i.ImmunizationStatus = &is.V
		}
		if ref.Valid {
			i.Referrals = &ref.V
		}
		if fun.Valid {
			i.FollowUpNeeded = &fun.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate school health"}
	}
	return &PedSchoolHealthListResponse{Data: items}, nil
}

// ── 07 Nutrition ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-nutrition auth
func (s *Service) ListPedNutrition(ctx context.Context) (*PedNutritionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, assessment_date, feeding_type, breast_feeding_frequency, formula_details, complementary_foods, appetite, allergies, micronutrient_supplements, nutritional_risk, anthropometry, recommendations, dietitian_id, status, created_at, updated_at FROM pediatrics_nutrition WHERE tenant_id = $1 ORDER BY assessment_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list nutrition"}
	}
	defer rows.Close()
	var items []PedNutrition
	for rows.Next() {
		var i PedNutrition
		var ft, bff, fd, cf, app, nr, rec sql.Null[string]
		var did sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AssessmentDate, &ft, &bff, &fd, &cf, &app, &i.Allergies, &i.MicronutrientSupplements, &nr, &i.Anthropometry, &rec, &did, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan nutrition"}
		}
		if ft.Valid {
			i.FeedingType = &ft.V
		}
		if bff.Valid {
			i.BreastFeedingFrequency = &bff.V
		}
		if fd.Valid {
			i.FormulaDetails = &fd.V
		}
		if cf.Valid {
			i.ComplementaryFoods = &cf.V
		}
		if app.Valid {
			i.Appetite = &app.V
		}
		if nr.Valid {
			i.NutritionalRisk = &nr.V
		}
		if rec.Valid {
			i.Recommendations = &rec.V
		}
		if did.Valid {
			i.DietitianID = &did.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate nutrition"}
	}
	return &PedNutritionListResponse{Data: items}, nil
}

// ── 08 Neurology ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-neurology auth
func (s *Service) ListPedNeurology(ctx context.Context) (*PedNeurologyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, consultation_date, chief_complaint, history, examination, milestones, tone, reflexes, sensory, gait, diagnosis, investigations, treatment_plan, follow_up_date, neurologist_id, status, created_at, updated_at FROM pediatrics_neurology WHERE tenant_id = $1 ORDER BY consultation_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list neurology"}
	}
	defer rows.Close()
	var items []PedNeurology
	for rows.Next() {
		var i PedNeurology
		var cc, hist, exam, mil, tone, ref, sens, gait, dx, tp sql.Null[string]
		var fud sql.Null[time.Time]
		var nid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ConsultationDate, &cc, &hist, &exam, &mil, &tone, &ref, &sens, &gait, &dx, &i.Investigations, &tp, &fud, &nid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan neurology"}
		}
		if cc.Valid {
			i.ChiefComplaint = &cc.V
		}
		if hist.Valid {
			i.History = &hist.V
		}
		if exam.Valid {
			i.Examination = &exam.V
		}
		if mil.Valid {
			i.Milestones = &mil.V
		}
		if tone.Valid {
			i.Tone = &tone.V
		}
		if ref.Valid {
			i.Reflexes = &ref.V
		}
		if sens.Valid {
			i.Sensory = &sens.V
		}
		if gait.Valid {
			i.Gait = &gait.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if tp.Valid {
			i.TreatmentPlan = &tp.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		if nid.Valid {
			i.NeurologistID = &nid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate neurology"}
	}
	return &PedNeurologyListResponse{Data: items}, nil
}

// ── 09 Cardiology ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-cardiology auth
func (s *Service) ListPedCardiology(ctx context.Context) (*PedCardiologyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, consultation_date, chief_complaint, history, examination, murmur, ecg_findings, echo_findings, chest_xray, diagnosis, treatment, surgery_needed, follow_up_date, cardiologist_id, status, created_at, updated_at FROM pediatrics_cardiology WHERE tenant_id = $1 ORDER BY consultation_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list cardiology"}
	}
	defer rows.Close()
	var items []PedCardiology
	for rows.Next() {
		var i PedCardiology
		var cc, hist, exam, murmur, ecg, echo, cxr, dx, treat sql.Null[string]
		var sn sql.Null[bool]
		var fud sql.Null[time.Time]
		var cid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ConsultationDate, &cc, &hist, &exam, &murmur, &ecg, &echo, &cxr, &dx, &treat, &sn, &fud, &cid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan cardiology"}
		}
		if cc.Valid {
			i.ChiefComplaint = &cc.V
		}
		if hist.Valid {
			i.History = &hist.V
		}
		if exam.Valid {
			i.Examination = &exam.V
		}
		if murmur.Valid {
			i.Murmur = &murmur.V
		}
		if ecg.Valid {
			i.ECGFindings = &ecg.V
		}
		if echo.Valid {
			i.EchoFindings = &echo.V
		}
		if cxr.Valid {
			i.ChestXray = &cxr.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if treat.Valid {
			i.Treatment = &treat.V
		}
		if sn.Valid {
			i.SurgeryNeeded = &sn.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		if cid.Valid {
			i.CardiologistID = &cid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate cardiology"}
	}
	return &PedCardiologyListResponse{Data: items}, nil
}

// ── 10 Respiratory ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-respiratory auth
func (s *Service) ListPedRespiratory(ctx context.Context) (*PedRespiratoryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, consultation_date, chief_complaint, history, examination, respiratory_rate, oxygen_saturation, auscultation, chest_xray, spirometry, diagnosis, treatment, inhaler_teaching, follow_up_date, pulmonologist_id, status, created_at, updated_at FROM pediatrics_respiratory WHERE tenant_id = $1 ORDER BY consultation_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list respiratory"}
	}
	defer rows.Close()
	var items []PedRespiratory
	for rows.Next() {
		var i PedRespiratory
		var cc, hist, exam, aus, cxr, spi, dx, treat sql.Null[string]
		var rr sql.Null[int]
		var o2 sql.Null[float64]
		var it sql.Null[bool]
		var fud sql.Null[time.Time]
		var pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ConsultationDate, &cc, &hist, &exam, &rr, &o2, &aus, &cxr, &spi, &dx, &treat, &it, &fud, &pid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan respiratory"}
		}
		if cc.Valid {
			i.ChiefComplaint = &cc.V
		}
		if hist.Valid {
			i.History = &hist.V
		}
		if exam.Valid {
			i.Examination = &exam.V
		}
		if rr.Valid {
			i.RespiratoryRate = &rr.V
		}
		if o2.Valid {
			i.OxygenSaturation = &o2.V
		}
		if aus.Valid {
			i.Auscultation = &aus.V
		}
		if cxr.Valid {
			i.ChestXray = &cxr.V
		}
		if spi.Valid {
			i.Spirometry = &spi.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if treat.Valid {
			i.Treatment = &treat.V
		}
		if it.Valid {
			i.InhalerTeaching = &it.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		if pid.Valid {
			i.PulmonologistID = &pid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate respiratory"}
	}
	return &PedRespiratoryListResponse{Data: items}, nil
}

// ── 11 Gastroenterology ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-gastroenterology auth
func (s *Service) ListPedGastroenterology(ctx context.Context) (*PedGastroenterologyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, consultation_date, chief_complaint, history, examination, abdomen, stool_pattern, feeding_history, weight_trend, diagnosis, investigations, treatment, dietary_advice, follow_up_date, gastroenterologist_id, status, created_at, updated_at FROM pediatrics_gastroenterology WHERE tenant_id = $1 ORDER BY consultation_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list gastroenterology"}
	}
	defer rows.Close()
	var items []PedGastroenterology
	for rows.Next() {
		var i PedGastroenterology
		var cc, hist, exam, abd, sp, fh, wt, dx, treat, da sql.Null[string]
		var fud sql.Null[time.Time]
		var gid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ConsultationDate, &cc, &hist, &exam, &abd, &sp, &fh, &wt, &dx, &i.Investigations, &treat, &da, &fud, &gid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan gastroenterology"}
		}
		if cc.Valid {
			i.ChiefComplaint = &cc.V
		}
		if hist.Valid {
			i.History = &hist.V
		}
		if exam.Valid {
			i.Examination = &exam.V
		}
		if abd.Valid {
			i.Abdomen = &abd.V
		}
		if sp.Valid {
			i.StoolPattern = &sp.V
		}
		if fh.Valid {
			i.FeedingHistory = &fh.V
		}
		if wt.Valid {
			i.WeightTrend = &wt.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if treat.Valid {
			i.Treatment = &treat.V
		}
		if da.Valid {
			i.DietaryAdvice = &da.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		if gid.Valid {
			i.GastroenterologistID = &gid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate gastroenterology"}
	}
	return &PedGastroenterologyListResponse{Data: items}, nil
}

// ── 12 Infectious Disease ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pediatrics-infectious-disease auth
func (s *Service) ListPedInfectiousDisease(ctx context.Context) (*PedInfectiousDiseaseListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, consultation_date, fever_duration, rash, exposure_history, travel_history, immunization_status, diagnosis, organism, treatment, isolation_needed, contact_tracing, follow_up_date, infectious_disease_specialist_id, status, created_at, updated_at FROM pediatrics_infectious_disease WHERE tenant_id = $1 ORDER BY consultation_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list infectious disease"}
	}
	defer rows.Close()
	var items []PedInfectiousDisease
	for rows.Next() {
		var i PedInfectiousDisease
		var fd, rash, eh, th, is, dx, org, treat sql.Null[string]
		var in sql.Null[bool]
		var fud sql.Null[time.Time]
		var iid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ConsultationDate, &fd, &rash, &eh, &th, &is, &dx, &org, &treat, &in, &i.ContactTracing, &fud, &iid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan infectious disease"}
		}
		if fd.Valid {
			i.FeverDuration = &fd.V
		}
		if rash.Valid {
			i.Rash = &rash.V
		}
		if eh.Valid {
			i.ExposureHistory = &eh.V
		}
		if th.Valid {
			i.TravelHistory = &th.V
		}
		if is.Valid {
			i.ImmunizationStatus = &is.V
		}
		if dx.Valid {
			i.Diagnosis = &dx.V
		}
		if org.Valid {
			i.Organism = &org.V
		}
		if treat.Valid {
			i.Treatment = &treat.V
		}
		if in.Valid {
			i.IsolationNeeded = &in.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		if iid.Valid {
			i.InfectiousDiseaseSpecialistID = &iid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate infectious disease"}
	}
	return &PedInfectiousDiseaseListResponse{Data: items}, nil
}
