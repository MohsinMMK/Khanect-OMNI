package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Antenatal Registration ────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-antenatal-registration auth
func (s *Service) ListMaternityAntenatalReg(ctx context.Context) (*MaternityAntenatalRegListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, registration_date, lmp, edd, gravida, para, abortions, blood_group, rh_factor, previous_pregnancy_complications, medical_history, obstetric_history, husband_name, husband_blood_group, contact_number, address, risk_stratification, status, created_at, updated_at FROM maternity_antenatal_registration WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list antenatal registration"}
	}
	defer rows.Close()
	var items []MaternityAntenatalReg
	for rows.Next() {
		var i MaternityAntenatalReg
		var lmp, edd sql.Null[time.Time]
		var g, p, a sql.Null[int]
		var bg, rh, ppc, mh, oh, hn, hbg, cn, addr, rs sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.RegistrationDate, &lmp, &edd, &g, &p, &a, &bg, &rh, &ppc, &mh, &oh, &hn, &hbg, &cn, &addr, &rs, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan antenatal registration"}
		}
		if lmp.Valid {
			i.LMP = &lmp.V
		}
		if edd.Valid {
			i.EDD = &edd.V
		}
		if g.Valid {
			i.Gravida = &g.V
		}
		if p.Valid {
			i.Para = &p.V
		}
		if a.Valid {
			i.Abortions = &a.V
		}
		if bg.Valid {
			i.BloodGroup = &bg.V
		}
		if rh.Valid {
			i.RhFactor = &rh.V
		}
		if ppc.Valid {
			i.PreviousPregnancyComplications = &ppc.V
		}
		if mh.Valid {
			i.MedicalHistory = &mh.V
		}
		if oh.Valid {
			i.ObstetricHistory = &oh.V
		}
		if hn.Valid {
			i.HusbandName = &hn.V
		}
		if hbg.Valid {
			i.HusbandBloodGroup = &hbg.V
		}
		if cn.Valid {
			i.ContactNumber = &cn.V
		}
		if addr.Valid {
			i.Address = &addr.V
		}
		if rs.Valid {
			i.RiskStratification = &rs.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate antenatal registration"}
	}
	return &MaternityAntenatalRegListResponse{Data: items}, nil
}

// ── 02 ANC Visits ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-anc-visits auth
func (s *Service) ListMaternityANCVisits(ctx context.Context) (*MaternityANCVisitListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, visit_date, gestational_age_weeks, weight_kg, blood_pressure, fundal_height_cm, fetal_heart_rate, fetal_movement, hemoglobin, urine_protein, urine_sugar, complaints, examination_findings, advice, next_visit_date, doctor_id, status, created_at, updated_at FROM maternity_anc_visits WHERE tenant_id = $1 ORDER BY visit_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ANC visits"}
	}
	defer rows.Close()
	var items []MaternityANCVisit
	for rows.Next() {
		var i MaternityANCVisit
		var gaw, fhr sql.Null[int]
		var wk, fhc, hb sql.Null[float64]
		var bp, up, us, comp, ef, advice sql.Null[string]
		var fm sql.Null[bool]
		var nvd sql.Null[time.Time]
		var did sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.VisitDate, &gaw, &wk, &bp, &fhc, &fhr, &fm, &hb, &up, &us, &comp, &ef, &advice, &nvd, &did, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ANC visit"}
		}
		if gaw.Valid {
			i.GestationalAgeWeeks = &gaw.V
		}
		if wk.Valid {
			i.WeightKg = &wk.V
		}
		if bp.Valid {
			i.BloodPressure = &bp.V
		}
		if fhc.Valid {
			i.FundalHeightCm = &fhc.V
		}
		if fhr.Valid {
			i.FetalHeartRate = &fhr.V
		}
		if fm.Valid {
			i.FetalMovement = &fm.V
		}
		if hb.Valid {
			i.Hemoglobin = &hb.V
		}
		if up.Valid {
			i.UrineProtein = &up.V
		}
		if us.Valid {
			i.UrineSugar = &us.V
		}
		if comp.Valid {
			i.Complaints = &comp.V
		}
		if ef.Valid {
			i.ExaminationFindings = &ef.V
		}
		if advice.Valid {
			i.Advice = &advice.V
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
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ANC visits"}
	}
	return &MaternityANCVisitListResponse{Data: items}, nil
}

// ── 03 High-Risk Pregnancy ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-high-risk auth
func (s *Service) ListMaternityHighRisk(ctx context.Context) (*MaternityHighRiskListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, risk_identified_date, risk_category, risk_factors, severity, management_plan, referral_needed, referred_to, follow_up_frequency, outcome, doctor_id, status, created_at, updated_at FROM maternity_high_risk WHERE tenant_id = $1 ORDER BY risk_identified_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list high-risk pregnancies"}
	}
	defer rows.Close()
	var items []MaternityHighRisk
	for rows.Next() {
		var i MaternityHighRisk
		var sev, mp, rt, fuf, out sql.Null[string]
		var rn sql.Null[bool]
		var did sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.RiskIdentifiedDate, &i.RiskCategory, &i.RiskFactors, &sev, &mp, &rn, &rt, &fuf, &out, &did, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan high-risk pregnancy"}
		}
		if sev.Valid {
			i.Severity = &sev.V
		}
		if mp.Valid {
			i.ManagementPlan = &mp.V
		}
		if rn.Valid {
			i.ReferralNeeded = &rn.V
		}
		if rt.Valid {
			i.ReferredTo = &rt.V
		}
		if fuf.Valid {
			i.FollowUpFrequency = &fuf.V
		}
		if out.Valid {
			i.Outcome = &out.V
		}
		if did.Valid {
			i.DoctorID = &did.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate high-risk pregnancies"}
	}
	return &MaternityHighRiskListResponse{Data: items}, nil
}

// ── 04 Labor & Delivery ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-labor-delivery auth
func (s *Service) ListMaternityLaborDelivery(ctx context.Context) (*MaternityLaborDeliveryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, admission_date, delivery_date, gestational_age_at_delivery, mode_of_delivery, labor_onset, induction, augmentation, analgesia, episiotomy, laceration_degree, blood_loss_ml, placenta, baby_weight_g, baby_apgar_1, baby_apgar_5, baby_gender, baby_outcome, doctor_id, midwife_id, status, created_at, updated_at FROM maternity_labor_delivery WHERE tenant_id = $1 ORDER BY admission_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list labor & delivery"}
	}
	defer rows.Close()
	var items []MaternityLaborDelivery
	for rows.Next() {
		var i MaternityLaborDelivery
		var dd sql.Null[time.Time]
		var gad, bw, ba1, ba5, bl sql.Null[int]
		var mod, lo, analg, ld, pl, bg, bo sql.Null[string]
		var ind, aug, ep sql.Null[bool]
		var did, mid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AdmissionDate, &dd, &gad, &mod, &lo, &ind, &aug, &analg, &ep, &ld, &bl, &pl, &bw, &ba1, &ba5, &bg, &bo, &did, &mid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan labor & delivery"}
		}
		if dd.Valid {
			i.DeliveryDate = &dd.V
		}
		if gad.Valid {
			i.GestationalAgeAtDelivery = &gad.V
		}
		if mod.Valid {
			i.ModeOfDelivery = &mod.V
		}
		if lo.Valid {
			i.LaborOnset = &lo.V
		}
		if ind.Valid {
			i.Induction = &ind.V
		}
		if aug.Valid {
			i.Augmentation = &aug.V
		}
		if analg.Valid {
			i.Analgesia = &analg.V
		}
		if ep.Valid {
			i.Episiotomy = &ep.V
		}
		if ld.Valid {
			i.LacerationDegree = &ld.V
		}
		if bl.Valid {
			i.BloodLossML = &bl.V
		}
		if pl.Valid {
			i.Placenta = &pl.V
		}
		if bw.Valid {
			i.BabyWeightG = &bw.V
		}
		if ba1.Valid {
			i.BabyApgar1 = &ba1.V
		}
		if ba5.Valid {
			i.BabyApgar5 = &ba5.V
		}
		if bg.Valid {
			i.BabyGender = &bg.V
		}
		if bo.Valid {
			i.BabyOutcome = &bo.V
		}
		if did.Valid {
			i.DoctorID = &did.V
		}
		if mid.Valid {
			i.MidwifeID = &mid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate labor & delivery"}
	}
	return &MaternityLaborDeliveryListResponse{Data: items}, nil
}

// ── 05 NICU Admission ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-nicu-admission auth
func (s *Service) ListMaternityNICUAdmission(ctx context.Context) (*MaternityNICUAdmissionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, baby_id, mother_id, admission_date, gestational_age_weeks, birth_weight_g, admission_weight_g, reason_for_admission, diagnosis, ventilation_support, feeding_method, phototherapy, iv_access, doctor_id, nurse_id, discharge_date, discharge_weight_g, discharge_status, status, created_at, updated_at FROM maternity_nicu_admission WHERE tenant_id = $1 ORDER BY admission_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list NICU admissions"}
	}
	defer rows.Close()
	var items []MaternityNICUAdmission
	for rows.Next() {
		var i MaternityNICUAdmission
		var gaw, bwg, awg, dwg sql.Null[int]
		var rfa, vs, fm, iv sql.Null[string]
		var pt sql.Null[bool]
		var did, nid sql.Null[uuid.UUID]
		var dd sql.Null[time.Time]
		var ds sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.BabyID, &i.MotherID, &i.AdmissionDate, &gaw, &bwg, &awg, &rfa, &i.Diagnosis, &vs, &fm, &pt, &iv, &did, &nid, &dd, &dwg, &ds, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan NICU admission"}
		}
		if gaw.Valid {
			i.GestationalAgeWeeks = &gaw.V
		}
		if bwg.Valid {
			i.BirthWeightG = &bwg.V
		}
		if awg.Valid {
			i.AdmissionWeightG = &awg.V
		}
		if rfa.Valid {
			i.ReasonForAdmission = &rfa.V
		}
		if vs.Valid {
			i.VentilationSupport = &vs.V
		}
		if fm.Valid {
			i.FeedingMethod = &fm.V
		}
		if pt.Valid {
			i.Phototherapy = &pt.V
		}
		if iv.Valid {
			i.IVAccess = &iv.V
		}
		if did.Valid {
			i.DoctorID = &did.V
		}
		if nid.Valid {
			i.NurseID = &nid.V
		}
		if dd.Valid {
			i.DischargeDate = &dd.V
		}
		if dwg.Valid {
			i.DischargeWeightG = &dwg.V
		}
		if ds.Valid {
			i.DischargeStatus = &ds.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate NICU admissions"}
	}
	return &MaternityNICUAdmissionListResponse{Data: items}, nil
}

// ── 06 Neonatal Vitals ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-neonatal-vitals auth
func (s *Service) ListMaternityNeonatalVitals(ctx context.Context) (*MaternityNeonatalVitalsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, baby_id, recorded_at, temperature, heart_rate, respiratory_rate, blood_pressure, spo2, weight_g, blood_glucose, jaundice_level, activity, pulse_oximetry, nurse_id, status, created_at, updated_at FROM maternity_neonatal_vitals WHERE tenant_id = $1 ORDER BY recorded_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list neonatal vitals"}
	}
	defer rows.Close()
	var items []MaternityNeonatalVitals
	for rows.Next() {
		var i MaternityNeonatalVitals
		var temp, spo2, bg, jl, po sql.Null[float64]
		var hr, rr, wg sql.Null[int]
		var bp, act sql.Null[string]
		var nid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.BabyID, &i.RecordedAt, &temp, &hr, &rr, &bp, &spo2, &wg, &bg, &jl, &act, &po, &nid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan neonatal vitals"}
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
		if spo2.Valid {
			i.SpO2 = &spo2.V
		}
		if wg.Valid {
			i.WeightG = &wg.V
		}
		if bg.Valid {
			i.BloodGlucose = &bg.V
		}
		if jl.Valid {
			i.JaundiceLevel = &jl.V
		}
		if act.Valid {
			i.Activity = &act.V
		}
		if po.Valid {
			i.PulseOximetry = &po.V
		}
		if nid.Valid {
			i.NurseID = &nid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate neonatal vitals"}
	}
	return &MaternityNeonatalVitalsListResponse{Data: items}, nil
}

// ── 07 Lactation Support ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-lactation-support auth
func (s *Service) ListMaternityLactationSupport(ctx context.Context) (*MaternityLactationSupportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, mother_id, consultation_date, consultation_type, breastfeeding_challenges, nipple_condition, milk_supply, latch_assessment, positioning, interventions, follow_up_plan, lactation_consultant_id, satisfaction_score, status, created_at, updated_at FROM maternity_lactation_support WHERE tenant_id = $1 ORDER BY consultation_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list lactation support"}
	}
	defer rows.Close()
	var items []MaternityLactationSupport
	for rows.Next() {
		var i MaternityLactationSupport
		var ct, bc, nc, ms, la, pos, fup sql.Null[string]
		var lcid sql.Null[uuid.UUID]
		var ss sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MotherID, &i.ConsultationDate, &ct, &bc, &nc, &ms, &la, &pos, &i.Interventions, &fup, &lcid, &ss, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan lactation support"}
		}
		if ct.Valid {
			i.ConsultationType = &ct.V
		}
		if bc.Valid {
			i.BreastfeedingChallenges = &bc.V
		}
		if nc.Valid {
			i.NippleCondition = &nc.V
		}
		if ms.Valid {
			i.MilkSupply = &ms.V
		}
		if la.Valid {
			i.LatchAssessment = &la.V
		}
		if pos.Valid {
			i.Positioning = &pos.V
		}
		if fup.Valid {
			i.FollowUpPlan = &fup.V
		}
		if lcid.Valid {
			i.LactationConsultantID = &lcid.V
		}
		if ss.Valid {
			i.SatisfactionScore = &ss.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate lactation support"}
	}
	return &MaternityLactationSupportListResponse{Data: items}, nil
}

// ── 08 Postpartum Care ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-postpartum-care auth
func (s *Service) ListMaternityPostpartumCare(ctx context.Context) (*MaternityPostpartumCareListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, delivery_id, visit_date, days_postpartum, uterine_involution, lochia, perineum, breast_condition, mood_assessment, contraception_counseling, vaccination_given, complications, doctor_id, next_visit_date, status, created_at, updated_at FROM maternity_postpartum_care WHERE tenant_id = $1 ORDER BY visit_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list postpartum care"}
	}
	defer rows.Close()
	var items []MaternityPostpartumCare
	for rows.Next() {
		var i MaternityPostpartumCare
		var delid sql.Null[uuid.UUID]
		var nvd sql.Null[time.Time]
		var dp sql.Null[int]
		var ui, loch, per, bc, ma, cc, comp sql.Null[string]
		var docid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &delid, &i.VisitDate, &dp, &ui, &loch, &per, &bc, &ma, &cc, &i.VaccinationGiven, &comp, &docid, &nvd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan postpartum care"}
		}
		if delid.Valid {
			i.DeliveryID = &delid.V
		}
		if dp.Valid {
			i.DaysPostpartum = &dp.V
		}
		if ui.Valid {
			i.UterineInvolution = &ui.V
		}
		if loch.Valid {
			i.Lochia = &loch.V
		}
		if per.Valid {
			i.Perineum = &per.V
		}
		if bc.Valid {
			i.BreastCondition = &bc.V
		}
		if ma.Valid {
			i.MoodAssessment = &ma.V
		}
		if cc.Valid {
			i.ContraceptionCounseling = &cc.V
		}
		if comp.Valid {
			i.Complications = &comp.V
		}
		if docid.Valid {
			i.DoctorID = &docid.V
		}
		if nvd.Valid {
			i.NextVisitDate = &nvd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate postpartum care"}
	}
	return &MaternityPostpartumCareListResponse{Data: items}, nil
}

// ── 09 Newborn Screening ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-newborn-screening auth
func (s *Service) ListMaternityNewbornScreening(ctx context.Context) (*MaternityNewbornScreeningListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, baby_id, screening_date, hearing_screen, hearing_result, metabolic_screen, metabolic_result, congenital_heart_screen, congenital_heart_result, hip_dysplasia_screen, hip_dysplasia_result, ophthalmia_neonatorum_prophylaxis, vitamin_k_given, hepatitis_b_vaccine_given, bcg_vaccine_given, remarks, nurse_id, status, created_at, updated_at FROM maternity_newborn_screening WHERE tenant_id = $1 ORDER BY screening_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list newborn screening"}
	}
	defer rows.Close()
	var items []MaternityNewbornScreening
	for rows.Next() {
		var i MaternityNewbornScreening
		var hs, ms, chs, hds, onp, vk, hbv, bcg sql.Null[bool]
		var hr, mr, chr, hdr, rem sql.Null[string]
		var nid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.BabyID, &i.ScreeningDate, &hs, &hr, &ms, &mr, &chs, &chr, &hds, &hdr, &onp, &vk, &hbv, &bcg, &rem, &nid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan newborn screening"}
		}
		if hs.Valid {
			i.HearingScreen = &hs.V
		}
		if hr.Valid {
			i.HearingResult = &hr.V
		}
		if ms.Valid {
			i.MetabolicScreen = &ms.V
		}
		if mr.Valid {
			i.MetabolicResult = &mr.V
		}
		if chs.Valid {
			i.CongenitalHeartScreen = &chs.V
		}
		if chr.Valid {
			i.CongenitalHeartResult = &chr.V
		}
		if hds.Valid {
			i.HipDysplasiaScreen = &hds.V
		}
		if hdr.Valid {
			i.HipDysplasiaResult = &hdr.V
		}
		if onp.Valid {
			i.OphthalmiaNeonatorumProphylaxis = &onp.V
		}
		if vk.Valid {
			i.VitaminKGiven = &vk.V
		}
		if hbv.Valid {
			i.HepatitisBVaccineGiven = &hbv.V
		}
		if bcg.Valid {
			i.BcgVaccineGiven = &bcg.V
		}
		if rem.Valid {
			i.Remarks = &rem.V
		}
		if nid.Valid {
			i.NurseID = &nid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate newborn screening"}
	}
	return &MaternityNewbornScreeningListResponse{Data: items}, nil
}

// ── 10 Prenatal Diagnostics ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-prenatal-diagnostics auth
func (s *Service) ListMaternityPrenatalDiagnostics(ctx context.Context) (*MaternityPrenatalDiagnosticsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, test_date, test_type, gestational_age_weeks, nt_measurement, nuchal_translucency, cvs_result, amniocentesis_result, quadruple_screen_result, nipt_result, anomaly_scan_findings, fetal_echo_findings, doctor_id, status, created_at, updated_at FROM maternity_prenatal_diagnostics WHERE tenant_id = $1 ORDER BY test_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list prenatal diagnostics"}
	}
	defer rows.Close()
	var items []MaternityPrenatalDiagnostics
	for rows.Next() {
		var i MaternityPrenatalDiagnostics
		var gaw sql.Null[int]
		var ntm sql.Null[float64]
		var nt, cvs, amnio, qs, nipt, asf, fef sql.Null[string]
		var did sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.TestDate, &i.TestType, &gaw, &ntm, &nt, &cvs, &amnio, &qs, &nipt, &asf, &fef, &did, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan prenatal diagnostics"}
		}
		if gaw.Valid {
			i.GestationalAgeWeeks = &gaw.V
		}
		if ntm.Valid {
			i.NTMeasurement = &ntm.V
		}
		if nt.Valid {
			i.NuchalTranslucency = &nt.V
		}
		if cvs.Valid {
			i.CVSResult = &cvs.V
		}
		if amnio.Valid {
			i.AmniocentesisResult = &amnio.V
		}
		if qs.Valid {
			i.QuadrupleScreenResult = &qs.V
		}
		if nipt.Valid {
			i.NIPTResult = &nipt.V
		}
		if asf.Valid {
			i.AnomalyScanFindings = &asf.V
		}
		if fef.Valid {
			i.FetalEchoFindings = &fef.V
		}
		if did.Valid {
			i.DoctorID = &did.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate prenatal diagnostics"}
	}
	return &MaternityPrenatalDiagnosticsListResponse{Data: items}, nil
}

// ── 11 Maternity Ward ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-ward auth
func (s *Service) ListMaternityWard(ctx context.Context) (*MaternityWardListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, ward_name, ward_type, capacity, occupied, floor, wing, head_nurse_id, facilities, status, created_at, updated_at FROM maternity_ward WHERE tenant_id = $1 ORDER BY ward_name ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list maternity wards"}
	}
	defer rows.Close()
	var items []MaternityWard
	for rows.Next() {
		var i MaternityWard
		var wt, fl, wing sql.Null[string]
		var hnid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.WardName, &wt, &i.Capacity, &i.Occupied, &fl, &wing, &hnid, &i.Facilities, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan maternity ward"}
		}
		if wt.Valid {
			i.WardType = &wt.V
		}
		if fl.Valid {
			i.Floor = &fl.V
		}
		if wing.Valid {
			i.Wing = &wing.V
		}
		if hnid.Valid {
			i.HeadNurseID = &hnid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate maternity wards"}
	}
	return &MaternityWardListResponse{Data: items}, nil
}

// ── 12 Maternity Pharmacy ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/maternity-pharmacy auth
func (s *Service) ListMaternityPharmacy(ctx context.Context) (*MaternityPharmacyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, drug_name, generic_name, category, dosage_forms, indications, contraindications_pregnancy, fda_category, stock_quantity, reorder_level, supplier_id, status, created_at, updated_at FROM maternity_pharmacy WHERE tenant_id = $1 ORDER BY drug_name ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list maternity pharmacy"}
	}
	defer rows.Close()
	var items []MaternityPharmacy
	for rows.Next() {
		var i MaternityPharmacy
		var gn, cat, ind, cp, fda sql.Null[string]
		var rl sql.Null[int]
		var sid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DrugName, &gn, &cat, &i.DosageForms, &ind, &cp, &fda, &i.StockQuantity, &rl, &sid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan maternity pharmacy"}
		}
		if gn.Valid {
			i.GenericName = &gn.V
		}
		if cat.Valid {
			i.Category = &cat.V
		}
		if ind.Valid {
			i.Indications = &ind.V
		}
		if cp.Valid {
			i.ContraindicationsPregnancy = &cp.V
		}
		if fda.Valid {
			i.FDACategory = &fda.V
		}
		if rl.Valid {
			i.ReorderLevel = &rl.V
		}
		if sid.Valid {
			i.SupplierID = &sid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate maternity pharmacy"}
	}
	return &MaternityPharmacyListResponse{Data: items}, nil
}
