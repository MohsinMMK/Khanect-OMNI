package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Corporate Clients ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-clients auth
func (s *Service) ListCorporateClients(ctx context.Context) (*CorporateClientListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, company_name, company_code, industry_type, contact_person_name, contact_email, contact_phone, address, city, state, pincode, country, agreement_start_date, agreement_end_date, contract_value, employee_count, payment_terms, credit_limit, status, created_at, updated_at FROM corporate_clients WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate clients"}
	}
	defer rows.Close()
	var items []CorporateClient
	for rows.Next() {
		var i CorporateClient
		var cc, it, cpn, ce, cp, ad, ci, st, pc, co sql.Null[string]
		var asd, aed sql.Null[time.Time]
		var cv, cl sql.Null[float64]
		var ec sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.CompanyName, &cc, &it, &cpn, &ce, &cp, &ad, &ci, &st, &pc, &co, &asd, &aed, &cv, &ec, &i.PaymentTerms, &cl, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate client"}
		}
		if cc.Valid {
			i.CompanyCode = &cc.V
		}
		if it.Valid {
			i.IndustryType = &it.V
		}
		if cpn.Valid {
			i.ContactPersonName = &cpn.V
		}
		if ce.Valid {
			i.ContactEmail = &ce.V
		}
		if cp.Valid {
			i.ContactPhone = &cp.V
		}
		if ad.Valid {
			i.Address = &ad.V
		}
		if ci.Valid {
			i.City = &ci.V
		}
		if st.Valid {
			i.State = &st.V
		}
		if pc.Valid {
			i.Pincode = &pc.V
		}
		if co.Valid {
			i.Country = &co.V
		}
		if asd.Valid {
			i.AgreementStartDate = &asd.V
		}
		if aed.Valid {
			i.AgreementEndDate = &aed.V
		}
		if cv.Valid {
			i.ContractValue = &cv.V
		}
		if ec.Valid {
			i.EmployeeCount = &ec.V
		}
		if cl.Valid {
			i.CreditLimit = &cl.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate clients"}
	}
	return &CorporateClientListResponse{Data: items}, nil
}

// ── 02 Health Checkups ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-checkups auth
func (s *Service) ListCorporateHealthCheckups(ctx context.Context) (*CorporateHealthCheckupListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, checkup_name, checkup_type, package_code, scheduled_date, completed_date, location, total_employees, completed_count, pending_count, abnormal_count, status, created_at, updated_at FROM corporate_health_checkups WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate health checkups"}
	}
	defer rows.Close()
	var items []CorporateHealthCheckup
	for rows.Next() {
		var i CorporateHealthCheckup
		var pc, loc sql.Null[string]
		var sd, cd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &i.CheckupName, &i.CheckupType, &pc, &sd, &cd, &loc, &i.TotalEmployees, &i.CompletedCount, &i.PendingCount, &i.AbnormalCount, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate health checkup"}
		}
		if pc.Valid {
			i.PackageCode = &pc.V
		}
		if sd.Valid {
			i.ScheduledDate = &sd.V
		}
		if cd.Valid {
			i.CompletedDate = &cd.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate health checkups"}
	}
	return &CorporateHealthCheckupListResponse{Data: items}, nil
}

// ── 03 Pre-Employment Screening ────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-pre-employment auth
func (s *Service) ListCorporatePreEmployment(ctx context.Context) (*CorporatePreEmploymentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, candidate_name, candidate_email, candidate_phone, position_applied, department, screening_date, screening_type, medical_fitness_status, drug_test_result, vision_test_result, hearing_test_result, chest_xray_result, ecg_result, overall_status, remarks, created_at, updated_at FROM corporate_pre_employment WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate pre-employment"}
	}
	defer rows.Close()
	var items []CorporatePreEmployment
	for rows.Next() {
		var i CorporatePreEmployment
		var ce, cp, pa, dept, st, mfs, dtr, vtr, htr, cxr, ecgr, rem sql.Null[string]
		var sd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &i.CandidateName, &ce, &cp, &pa, &dept, &sd, &st, &mfs, &dtr, &vtr, &htr, &cxr, &ecgr, &i.OverallStatus, &rem, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate pre-employment"}
		}
		if ce.Valid {
			i.CandidateEmail = &ce.V
		}
		if cp.Valid {
			i.CandidatePhone = &cp.V
		}
		if pa.Valid {
			i.PositionApplied = &pa.V
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if sd.Valid {
			i.ScreeningDate = &sd.V
		}
		if st.Valid {
			i.ScreeningType = &st.V
		}
		if mfs.Valid {
			i.MedicalFitnessStatus = &mfs.V
		}
		if dtr.Valid {
			i.DrugTestResult = &dtr.V
		}
		if vtr.Valid {
			i.VisionTestResult = &vtr.V
		}
		if htr.Valid {
			i.HearingTestResult = &htr.V
		}
		if cxr.Valid {
			i.ChestXrayResult = &cxr.V
		}
		if ecgr.Valid {
			i.ECGResult = &ecgr.V
		}
		if rem.Valid {
			i.Remarks = &rem.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate pre-employment"}
	}
	return &CorporatePreEmploymentListResponse{Data: items}, nil
}

// ── 04 Occupational Health ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-occupational auth
func (s *Service) ListCorporateOccupationalHealth(ctx context.Context) (*CorporateOccupationalHealthListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, employee_id, employee_name, department, designation, work_location, hazard_exposure, ppe_provided, ppe_compliance, medical_surveillance_due, last_medical_exam, next_medical_exam, fitness_certificate_status, health_risk_level, status, created_at, updated_at FROM corporate_occupational_health WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate occupational health"}
	}
	defer rows.Close()
	var items []CorporateOccupationalHealth
	for rows.Next() {
		var i CorporateOccupationalHealth
		var dept, des, wl, he, pp sql.Null[string]
		var pc sql.Null[bool]
		var msd, lme, nme sql.Null[time.Time]
		var fcs, hrl sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &i.EmployeeID, &i.EmployeeName, &dept, &des, &wl, &he, &pp, &pc, &msd, &lme, &nme, &fcs, &hrl, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate occupational health"}
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if des.Valid {
			i.Designation = &des.V
		}
		if wl.Valid {
			i.WorkLocation = &wl.V
		}
		if he.Valid {
			i.HazardExposure = &he.V
		}
		if pp.Valid {
			i.PPEProvided = &pp.V
		}
		if pc.Valid {
			i.PPECompliance = &pc.V
		}
		if msd.Valid {
			i.MedicalSurveillanceDue = &msd.V
		}
		if lme.Valid {
			i.LastMedicalExam = &lme.V
		}
		if nme.Valid {
			i.NextMedicalExam = &nme.V
		}
		if fcs.Valid {
			i.FitnessCertificateStatus = &fcs.V
		}
		if hrl.Valid {
			i.HealthRiskLevel = &hrl.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate occupational health"}
	}
	return &CorporateOccupationalHealthListResponse{Data: items}, nil
}

// ── 05 Wellness Programs ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-wellness auth
func (s *Service) ListCorporateWellnessPrograms(ctx context.Context) (*CorporateWellnessProgramListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, program_name, program_type, description, start_date, end_date, target_participants, enrolled_count, completed_count, program_cost, facilitator_name, location, status, created_at, updated_at FROM corporate_wellness_programs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate wellness programs"}
	}
	defer rows.Close()
	var items []CorporateWellnessProgram
	for rows.Next() {
		var i CorporateWellnessProgram
		var desc, fn, loc sql.Null[string]
		var sd, ed sql.Null[time.Time]
		var pc sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &i.ProgramName, &i.ProgramType, &desc, &sd, &ed, &i.TargetParticipants, &i.EnrolledCount, &i.CompletedCount, &pc, &fn, &loc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate wellness program"}
		}
		if desc.Valid {
			i.Description = &desc.V
		}
		if sd.Valid {
			i.StartDate = &sd.V
		}
		if ed.Valid {
			i.EndDate = &ed.V
		}
		if pc.Valid {
			i.ProgramCost = &pc.V
		}
		if fn.Valid {
			i.FacilitatorName = &fn.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate wellness programs"}
	}
	return &CorporateWellnessProgramListResponse{Data: items}, nil
}

// ── 06 Group Billing ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-billing auth
func (s *Service) ListCorporateGroupBilling(ctx context.Context) (*CorporateGroupBillingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, invoice_number, invoice_date, due_date, billing_period_start, billing_period_end, health_checkup_charges, consultation_charges, procedure_charges, medicine_charges, other_charges, discount_amount, tax_amount, total_amount, amount_paid, balance_due, payment_status, status, created_at, updated_at FROM corporate_group_billing WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate group billing"}
	}
	defer rows.Close()
	var items []CorporateGroupBilling
	for rows.Next() {
		var i CorporateGroupBilling
		var id, dd, bps, bpe sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &i.InvoiceNumber, &id, &dd, &bps, &bpe, &i.HealthCheckupCharges, &i.ConsultationCharges, &i.ProcedureCharges, &i.MedicineCharges, &i.OtherCharges, &i.DiscountAmount, &i.TaxAmount, &i.TotalAmount, &i.AmountPaid, &i.BalanceDue, &i.PaymentStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate group billing"}
		}
		if id.Valid {
			i.InvoiceDate = &id.V
		}
		if dd.Valid {
			i.DueDate = &dd.V
		}
		if bps.Valid {
			i.BillingPeriodStart = &bps.V
		}
		if bpe.Valid {
			i.BillingPeriodEnd = &bpe.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate group billing"}
	}
	return &CorporateGroupBillingListResponse{Data: items}, nil
}

// ── 07 Health Camps ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-camps auth
func (s *Service) ListCorporateHealthCamps(ctx context.Context) (*CorporateHealthCampListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, camp_name, camp_type, camp_date, location, address, city, state, total_registrations, attended_count, doctors_assigned, paramedics_assigned, camp_cost, status, created_at, updated_at FROM corporate_health_camps WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate health camps"}
	}
	defer rows.Close()
	var items []CorporateHealthCamp
	for rows.Next() {
		var i CorporateHealthCamp
		var loc, ad, ci, st sql.Null[string]
		var cd sql.Null[time.Time]
		var cc sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &i.CampName, &i.CampType, &cd, &loc, &ad, &ci, &st, &i.TotalRegistrations, &i.AttendedCount, &i.DoctorsAssigned, &i.ParamedicsAssigned, &cc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate health camp"}
		}
		if cd.Valid {
			i.CampDate = &cd.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		if ad.Valid {
			i.Address = &ad.V
		}
		if ci.Valid {
			i.City = &ci.V
		}
		if st.Valid {
			i.State = &st.V
		}
		if cc.Valid {
			i.CampCost = &cc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate health camps"}
	}
	return &CorporateHealthCampListResponse{Data: items}, nil
}

// ── 08 Employee Health Records ─────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-employee-records auth
func (s *Service) ListCorporateEmployeeHealthRecords(ctx context.Context) (*CorporateEmployeeHealthRecordListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, employee_id, employee_name, gender, date_of_birth, blood_group, department, designation, contact_phone, contact_email, emergency_contact_name, emergency_contact_phone, known_allergies, chronic_conditions, current_medications, last_checkup_date, next_checkup_due, bmi, blood_pressure, status, created_at, updated_at FROM corporate_employee_health_records WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate employee health records"}
	}
	defer rows.Close()
	var items []CorporateEmployeeHealthRecord
	for rows.Next() {
		var i CorporateEmployeeHealthRecord
		var g, bg, dept, des, cp, ce, ecn, ecp, ka, cc, cm, bp sql.Null[string]
		var dob, lcd, ncd sql.Null[time.Time]
		var bmi sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &i.EmployeeID, &i.EmployeeName, &g, &dob, &bg, &dept, &des, &cp, &ce, &ecn, &ecp, &ka, &cc, &cm, &lcd, &ncd, &bmi, &bp, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate employee health record"}
		}
		if g.Valid {
			i.Gender = &g.V
		}
		if dob.Valid {
			i.DateOfBirth = &dob.V
		}
		if bg.Valid {
			i.BloodGroup = &bg.V
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if des.Valid {
			i.Designation = &des.V
		}
		if cp.Valid {
			i.ContactPhone = &cp.V
		}
		if ce.Valid {
			i.ContactEmail = &ce.V
		}
		if ecn.Valid {
			i.EmergencyContactName = &ecn.V
		}
		if ecp.Valid {
			i.EmergencyContactPhone = &ecp.V
		}
		if ka.Valid {
			i.KnownAllergies = &ka.V
		}
		if cc.Valid {
			i.ChronicConditions = &cc.V
		}
		if cm.Valid {
			i.CurrentMedications = &cm.V
		}
		if lcd.Valid {
			i.LastCheckupDate = &lcd.V
		}
		if ncd.Valid {
			i.NextCheckupDue = &ncd.V
		}
		if bmi.Valid {
			i.BMI = &bmi.V
		}
		if bp.Valid {
			i.BloodPressure = &bp.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate employee health records"}
	}
	return &CorporateEmployeeHealthRecordListResponse{Data: items}, nil
}

// ── 09 Safety Audits ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-safety-audits auth
func (s *Service) ListCorporateSafetyAudits(ctx context.Context) (*CorporateSafetyAuditListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, audit_date, auditor_name, audit_type, work_area, findings_count, critical_findings, major_findings, minor_findings, recommendations, corrective_actions, compliance_score, next_audit_due, status, created_at, updated_at FROM corporate_safety_audits WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate safety audits"}
	}
	defer rows.Close()
	var items []CorporateSafetyAudit
	for rows.Next() {
		var i CorporateSafetyAudit
		var ad sql.Null[time.Time]
		var an, at, wa, rec, ca sql.Null[string]
		var cs sql.Null[float64]
		var nad sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &ad, &an, &at, &wa, &i.FindingsCount, &i.CriticalFindings, &i.MajorFindings, &i.MinorFindings, &rec, &ca, &cs, &nad, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate safety audit"}
		}
		if ad.Valid {
			i.AuditDate = &ad.V
		}
		if an.Valid {
			i.AuditorName = &an.V
		}
		if at.Valid {
			i.AuditType = &at.V
		}
		if wa.Valid {
			i.WorkArea = &wa.V
		}
		if rec.Valid {
			i.Recommendations = &rec.V
		}
		if ca.Valid {
			i.CorrectiveActions = &ca.V
		}
		if cs.Valid {
			i.ComplianceScore = &cs.V
		}
		if nad.Valid {
			i.NextAuditDue = &nad.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate safety audits"}
	}
	return &CorporateSafetyAuditListResponse{Data: items}, nil
}

// ── 10 Vaccination Drives ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-vaccination auth
func (s *Service) ListCorporateVaccinationDrives(ctx context.Context) (*CorporateVaccinationDriveListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, vaccine_name, vaccine_type, manufacturer, batch_number, drive_date, location, target_count, vaccinated_count, adverse_events_count, conducting_doctor, status, created_at, updated_at FROM corporate_vaccination_drives WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate vaccination drives"}
	}
	defer rows.Close()
	var items []CorporateVaccinationDrive
	for rows.Next() {
		var i CorporateVaccinationDrive
		var vt, mfr, bn, loc, cd sql.Null[string]
		var dd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &i.VaccineName, &vt, &mfr, &bn, &dd, &loc, &i.TargetCount, &i.VaccinatedCount, &i.AdverseEventsCount, &cd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate vaccination drive"}
		}
		if vt.Valid {
			i.VaccineType = &vt.V
		}
		if mfr.Valid {
			i.Manufacturer = &mfr.V
		}
		if bn.Valid {
			i.BatchNumber = &bn.V
		}
		if dd.Valid {
			i.DriveDate = &dd.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		if cd.Valid {
			i.ConductingDoctor = &cd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate vaccination drives"}
	}
	return &CorporateVaccinationDriveListResponse{Data: items}, nil
}

// ── 11 Mental Wellness ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-mental-wellness auth
func (s *Service) ListCorporateMentalWellness(ctx context.Context) (*CorporateMentalWellnessListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, program_name, program_type, counselor_name, session_count, participants_enrolled, sessions_completed, stress_assessment_score, eap_hotline_number, start_date, end_date, program_cost, status, created_at, updated_at FROM corporate_mental_wellness WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate mental wellness"}
	}
	defer rows.Close()
	var items []CorporateMentalWellness
	for rows.Next() {
		var i CorporateMentalWellness
		var pt, cn, ehn sql.Null[string]
		var sas, pc sql.Null[float64]
		var sd, ed sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &i.ProgramName, &pt, &cn, &i.SessionCount, &i.ParticipantsEnrolled, &i.SessionsCompleted, &sas, &ehn, &sd, &ed, &pc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate mental wellness"}
		}
		if pt.Valid {
			i.ProgramType = &pt.V
		}
		if cn.Valid {
			i.CounselorName = &cn.V
		}
		if sas.Valid {
			i.StressAssessmentScore = &sas.V
		}
		if ehn.Valid {
			i.EAPHotlineNumber = &ehn.V
		}
		if sd.Valid {
			i.StartDate = &sd.V
		}
		if ed.Valid {
			i.EndDate = &ed.V
		}
		if pc.Valid {
			i.ProgramCost = &pc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate mental wellness"}
	}
	return &CorporateMentalWellnessListResponse{Data: items}, nil
}

// ── 12 Health Reports ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/corporate-health-reports auth
func (s *Service) ListCorporateHealthReports(ctx context.Context) (*CorporateHealthReportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, client_id, report_name, report_period, report_type, total_employees, active_employees, health_checkups_completed, abnormal_results_count, high_risk_employees, wellness_program_participation, vaccination_coverage, total_revenue, outstanding_amount, generated_by, status, created_at, updated_at FROM corporate_health_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corporate health reports"}
	}
	defer rows.Close()
	var items []CorporateHealthReport
	for rows.Next() {
		var i CorporateHealthReport
		var rp, rt sql.Null[string]
		var wpp, vc, tr, oa sql.Null[float64]
		var gb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ClientID, &i.ReportName, &rp, &rt, &i.TotalEmployees, &i.ActiveEmployees, &i.HealthCheckupsCompleted, &i.AbnormalResultsCount, &i.HighRiskEmployees, &wpp, &vc, &tr, &oa, &gb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corporate health report"}
		}
		if rp.Valid {
			i.ReportPeriod = &rp.V
		}
		if rt.Valid {
			i.ReportType = &rt.V
		}
		if wpp.Valid {
			i.WellnessProgramParticipation = &wpp.V
		}
		if vc.Valid {
			i.VaccinationCoverage = &vc.V
		}
		if tr.Valid {
			i.TotalRevenue = &tr.V
		}
		if oa.Valid {
			i.OutstandingAmount = &oa.V
		}
		if gb.Valid {
			i.GeneratedBy = &gb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corporate health reports"}
	}
	return &CorporateHealthReportListResponse{Data: items}, nil
}
