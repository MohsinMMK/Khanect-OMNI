package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 International Patients ──────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-patients auth
func (s *Service) ListMedicalTourismPatients(ctx context.Context) (*MedicalTourismPatientListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_name, passport_number, nationality, date_of_birth, gender, contact_email, contact_phone, home_address, local_address, emergency_contact_name, emergency_contact_phone, referral_source, agent_id, package_id, visa_status, treatment_status, status, created_at, updated_at FROM medical_tourism_patients WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism patients"}
	}
	defer rows.Close()
	var items []MedicalTourismPatient
	for rows.Next() {
		var i MedicalTourismPatient
		var pn, nat, gen, ce, cp, ha, la, ecn, ecp, rs sql.Null[string]
		var dob sql.Null[time.Time]
		var aid, pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientName, &pn, &nat, &dob, &gen, &ce, &cp, &ha, &la, &ecn, &ecp, &rs, &aid, &pid, &i.VisaStatus, &i.TreatmentStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism patient"}
		}
		if pn.Valid {
			i.PassportNumber = &pn.V
		}
		if nat.Valid {
			i.Nationality = &nat.V
		}
		if dob.Valid {
			i.DateOfBirth = &dob.V
		}
		if gen.Valid {
			i.Gender = &gen.V
		}
		if ce.Valid {
			i.ContactEmail = &ce.V
		}
		if cp.Valid {
			i.ContactPhone = &cp.V
		}
		if ha.Valid {
			i.HomeAddress = &ha.V
		}
		if la.Valid {
			i.LocalAddress = &la.V
		}
		if ecn.Valid {
			i.EmergencyContactName = &ecn.V
		}
		if ecp.Valid {
			i.EmergencyContactPhone = &ecp.V
		}
		if rs.Valid {
			i.ReferralSource = &rs.V
		}
		if aid.Valid {
			i.AgentID = &aid.V
		}
		if pid.Valid {
			i.PackageID = &pid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism patients"}
	}
	return &MedicalTourismPatientListResponse{Data: items}, nil
}

// ── 02 Treatment Packages ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-packages auth
func (s *Service) ListMedicalTourismPackages(ctx context.Context) (*MedicalTourismPackageListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, package_name, package_code, description, department, procedures_included, duration_days, base_cost, currency, inclusions, exclusions, terms_conditions, is_active, status, created_at, updated_at FROM medical_tourism_packages WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism packages"}
	}
	defer rows.Close()
	var items []MedicalTourismPackage
	for rows.Next() {
		var i MedicalTourismPackage
		var pc, desc, dept, curr, tc sql.Null[string]
		var dd sql.Null[int]
		var bc sql.Null[float64]
		var ia sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PackageName, &pc, &desc, &dept, &i.ProceduresIncluded, &dd, &bc, &curr, &i.Inclusions, &i.Exclusions, &tc, &ia, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism package"}
		}
		if pc.Valid {
			i.PackageCode = &pc.V
		}
		if desc.Valid {
			i.Description = &desc.V
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if dd.Valid {
			i.DurationDays = &dd.V
		}
		if bc.Valid {
			i.BaseCost = &bc.V
		}
		if curr.Valid {
			i.Currency = &curr.V
		}
		if tc.Valid {
			i.TermsConditions = &tc.V
		}
		if ia.Valid {
			i.IsActive = &ia.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism packages"}
	}
	return &MedicalTourismPackageListResponse{Data: items}, nil
}

// ── 03 Visa Assistance ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-visa auth
func (s *Service) ListMedicalTourismVisa(ctx context.Context) (*MedicalTourismVisaListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, visa_type, passport_number, passport_expiry, visa_application_date, visa_issue_date, visa_expiry_date, visa_number, medical_invitation_letter_url, hospital_letter_issued_by, embassy_name, application_status, status, created_at, updated_at FROM medical_tourism_visa WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism visa"}
	}
	defer rows.Close()
	var items []MedicalTourismVisa
	for rows.Next() {
		var i MedicalTourismVisa
		var vt, pn, vn, mil, en sql.Null[string]
		var pe, vad, vid, ved sql.Null[time.Time]
		var pid, hli sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &vt, &pn, &pe, &vad, &vid, &ved, &vn, &mil, &hli, &en, &i.ApplicationStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism visa"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if vt.Valid {
			i.VisaType = &vt.V
		}
		if pn.Valid {
			i.PassportNumber = &pn.V
		}
		if pe.Valid {
			i.PassportExpiry = &pe.V
		}
		if vad.Valid {
			i.VisaApplicationDate = &vad.V
		}
		if vid.Valid {
			i.VisaIssueDate = &vid.V
		}
		if ved.Valid {
			i.VisaExpiryDate = &ved.V
		}
		if vn.Valid {
			i.VisaNumber = &vn.V
		}
		if mil.Valid {
			i.MedicalInvitationLetterURL = &mil.V
		}
		if hli.Valid {
			i.HospitalLetterIssuedBy = &hli.V
		}
		if en.Valid {
			i.EmbassyName = &en.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism visa"}
	}
	return &MedicalTourismVisaListResponse{Data: items}, nil
}

// ── 04 Interpreter Services ────────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-interpreters auth
func (s *Service) ListMedicalTourismInterpreters(ctx context.Context) (*MedicalTourismInterpreterListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, interpreter_name, languages, assignment_date, assignment_start, assignment_end, department, cost_per_hour, total_cost, feedback_rating, feedback_notes, status, created_at, updated_at FROM medical_tourism_interpreters WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism interpreters"}
	}
	defer rows.Close()
	var items []MedicalTourismInterpreter
	for rows.Next() {
		var i MedicalTourismInterpreter
		var ad, ast, aen sql.Null[time.Time]
		var dept, fn sql.Null[string]
		var cph, tc sql.Null[float64]
		var fr sql.Null[int]
		var pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &i.InterpreterName, &i.Languages, &ad, &ast, &aen, &dept, &cph, &tc, &fr, &fn, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism interpreter"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if ad.Valid {
			i.AssignmentDate = &ad.V
		}
		if ast.Valid {
			i.AssignmentStart = &ast.V
		}
		if aen.Valid {
			i.AssignmentEnd = &aen.V
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if cph.Valid {
			i.CostPerHour = &cph.V
		}
		if tc.Valid {
			i.TotalCost = &tc.V
		}
		if fr.Valid {
			i.FeedbackRating = &fr.V
		}
		if fn.Valid {
			i.FeedbackNotes = &fn.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism interpreters"}
	}
	return &MedicalTourismInterpreterListResponse{Data: items}, nil
}

// ── 05 Airport Transfers ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-transfers auth
func (s *Service) ListMedicalTourismTransfers(ctx context.Context) (*MedicalTourismTransferListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, transfer_type, pickup_location, drop_location, scheduled_datetime, actual_datetime, vehicle_type, driver_name, driver_phone, vehicle_number, cost, currency, is_wheelchair_accessible, status, created_at, updated_at FROM medical_tourism_transfers WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism transfers"}
	}
	defer rows.Close()
	var items []MedicalTourismTransfer
	for rows.Next() {
		var i MedicalTourismTransfer
		var pl, dl, vt, dn, dp, vn, cur sql.Null[string]
		var sd, ad sql.Null[time.Time]
		var c sql.Null[float64]
		var iwa sql.Null[bool]
		var pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &i.TransferType, &pl, &dl, &sd, &ad, &vt, &dn, &dp, &vn, &c, &cur, &iwa, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism transfer"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if pl.Valid {
			i.PickupLocation = &pl.V
		}
		if dl.Valid {
			i.DropLocation = &dl.V
		}
		if sd.Valid {
			i.ScheduledDatetime = &sd.V
		}
		if ad.Valid {
			i.ActualDatetime = &ad.V
		}
		if vt.Valid {
			i.VehicleType = &vt.V
		}
		if dn.Valid {
			i.DriverName = &dn.V
		}
		if dp.Valid {
			i.DriverPhone = &dp.V
		}
		if vn.Valid {
			i.VehicleNumber = &vn.V
		}
		if c.Valid {
			i.Cost = &c.V
		}
		if cur.Valid {
			i.Currency = &cur.V
		}
		if iwa.Valid {
			i.IsWheelchairAccessible = &iwa.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism transfers"}
	}
	return &MedicalTourismTransferListResponse{Data: items}, nil
}

// ── 06 Accommodation ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-accommodation auth
func (s *Service) ListMedicalTourismAccommodation(ctx context.Context) (*MedicalTourismAccommodationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, property_name, property_type, room_number, check_in, check_out, nightly_rate, total_cost, currency, distance_from_hospital_km, amenities, caregiver_rooms, status, created_at, updated_at FROM medical_tourism_accommodation WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism accommodation"}
	}
	defer rows.Close()
	var items []MedicalTourismAccommodation
	for rows.Next() {
		var i MedicalTourismAccommodation
		var pn, pt, rn, cur sql.Null[string]
		var ci, co sql.Null[time.Time]
		var nr, tc, dfh sql.Null[float64]
		var cr sql.Null[int]
		var pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &pn, &pt, &rn, &ci, &co, &nr, &tc, &cur, &dfh, &i.Amenities, &cr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism accommodation"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if pn.Valid {
			i.PropertyName = &pn.V
		}
		if pt.Valid {
			i.PropertyType = &pt.V
		}
		if rn.Valid {
			i.RoomNumber = &rn.V
		}
		if ci.Valid {
			i.CheckIn = &ci.V
		}
		if co.Valid {
			i.CheckOut = &co.V
		}
		if nr.Valid {
			i.NightlyRate = &nr.V
		}
		if tc.Valid {
			i.TotalCost = &tc.V
		}
		if cur.Valid {
			i.Currency = &cur.V
		}
		if dfh.Valid {
			i.DistanceFromHospitalKm = &dfh.V
		}
		if cr.Valid {
			i.CaregiverRooms = &cr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism accommodation"}
	}
	return &MedicalTourismAccommodationListResponse{Data: items}, nil
}

// ── 07 International Billing ───────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-billing auth
func (s *Service) ListMedicalTourismBilling(ctx context.Context) (*MedicalTourismBillingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, invoice_number, invoice_date, due_date, treatment_cost, accommodation_cost, transport_cost, interpreter_cost, other_charges, discount_amount, tax_amount, total_amount, currency, exchange_rate, amount_in_inr, payment_status, payment_method, status, created_at, updated_at FROM medical_tourism_billing WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism billing"}
	}
	defer rows.Close()
	var items []MedicalTourismBilling
	for rows.Next() {
		var i MedicalTourismBilling
		var inum, cur, pm sql.Null[string]
		var id, dd sql.Null[time.Time]
		var tc, ac, trc, ic, oc, da, ta, tot, er, ai sql.Null[float64]
		var pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &inum, &id, &dd, &tc, &ac, &trc, &ic, &oc, &da, &ta, &tot, &cur, &er, &ai, &i.PaymentStatus, &pm, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism billing"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if inum.Valid {
			i.InvoiceNumber = &inum.V
		}
		if id.Valid {
			i.InvoiceDate = &id.V
		}
		if dd.Valid {
			i.DueDate = &dd.V
		}
		if tc.Valid {
			i.TreatmentCost = &tc.V
		}
		if ac.Valid {
			i.AccommodationCost = &ac.V
		}
		if trc.Valid {
			i.TransportCost = &trc.V
		}
		if ic.Valid {
			i.InterpreterCost = &ic.V
		}
		if oc.Valid {
			i.OtherCharges = &oc.V
		}
		if da.Valid {
			i.DiscountAmount = &da.V
		}
		if ta.Valid {
			i.TaxAmount = &ta.V
		}
		if tot.Valid {
			i.TotalAmount = &tot.V
		}
		if cur.Valid {
			i.Currency = &cur.V
		}
		if er.Valid {
			i.ExchangeRate = &er.V
		}
		if ai.Valid {
			i.AmountInINR = &ai.V
		}
		if pm.Valid {
			i.PaymentMethod = &pm.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism billing"}
	}
	return &MedicalTourismBillingListResponse{Data: items}, nil
}

// ── 08 Insurance Coordination ──────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-insurance auth
func (s *Service) ListMedicalTourismInsurance(ctx context.Context) (*MedicalTourismInsuranceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, insurance_company, policy_number, policy_type, coverage_amount, currency, pre_auth_number, pre_auth_amount, pre_auth_status, claim_number, claim_status, settled_amount, status, created_at, updated_at FROM medical_tourism_insurance WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism insurance"}
	}
	defer rows.Close()
	var items []MedicalTourismInsurance
	for rows.Next() {
		var i MedicalTourismInsurance
		var ic, pn, pt, cur, pan, cn sql.Null[string]
		var ca, paa, sa sql.Null[float64]
		var pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &ic, &pn, &pt, &ca, &cur, &pan, &paa, &i.PreAuthStatus, &cn, &i.ClaimStatus, &sa, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism insurance"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if ic.Valid {
			i.InsuranceCompany = &ic.V
		}
		if pn.Valid {
			i.PolicyNumber = &pn.V
		}
		if pt.Valid {
			i.PolicyType = &pt.V
		}
		if ca.Valid {
			i.CoverageAmount = &ca.V
		}
		if cur.Valid {
			i.Currency = &cur.V
		}
		if pan.Valid {
			i.PreAuthNumber = &pan.V
		}
		if paa.Valid {
			i.PreAuthAmount = &paa.V
		}
		if cn.Valid {
			i.ClaimNumber = &cn.V
		}
		if sa.Valid {
			i.SettledAmount = &sa.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism insurance"}
	}
	return &MedicalTourismInsuranceListResponse{Data: items}, nil
}

// ── 09 Patient Feedback ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-feedback auth
func (s *Service) ListMedicalTourismFeedback(ctx context.Context) (*MedicalTourismFeedbackListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, overall_rating, treatment_rating, accommodation_rating, transport_rating, interpreter_rating, staff_rating, feedback_text, would_recommend, testimonial_consent, testimonial_text, follow_up_required, status, created_at, updated_at FROM medical_tourism_feedback WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism feedback"}
	}
	defer rows.Close()
	var items []MedicalTourismFeedback
	for rows.Next() {
		var i MedicalTourismFeedback
		var or, tr, ar, trr, ir, sr sql.Null[int]
		var ft sql.Null[string]
		var wr, tcons, fur sql.Null[bool]
		var tt sql.Null[string]
		var pid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &or, &tr, &ar, &trr, &ir, &sr, &ft, &wr, &tcons, &tt, &fur, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism feedback"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if or.Valid {
			i.OverallRating = &or.V
		}
		if tr.Valid {
			i.TreatmentRating = &tr.V
		}
		if ar.Valid {
			i.AccommodationRating = &ar.V
		}
		if trr.Valid {
			i.TransportRating = &trr.V
		}
		if ir.Valid {
			i.InterpreterRating = &ir.V
		}
		if sr.Valid {
			i.StaffRating = &sr.V
		}
		if ft.Valid {
			i.FeedbackText = &ft.V
		}
		if wr.Valid {
			i.WouldRecommend = &wr.V
		}
		if tcons.Valid {
			i.TestimonialConsent = &tcons.V
		}
		if tt.Valid {
			i.TestimonialText = &tt.V
		}
		if fur.Valid {
			i.FollowUpRequired = &fur.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism feedback"}
	}
	return &MedicalTourismFeedbackListResponse{Data: items}, nil
}

// ── 10 Partner Agents ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-agents auth
func (s *Service) ListMedicalTourismAgents(ctx context.Context) (*MedicalTourismAgentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, agent_company_name, agent_contact_name, agent_email, agent_phone, country, city, commission_rate, commission_type, patients_referred, total_revenue, agreement_start, agreement_end, agreement_document_url, is_active, status, created_at, updated_at FROM medical_tourism_agents WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism agents"}
	}
	defer rows.Close()
	var items []MedicalTourismAgent
	for rows.Next() {
		var i MedicalTourismAgent
		var acn, ae, ap, c, ct, comt sql.Null[string]
		var cr, tr sql.Null[float64]
		var pr sql.Null[int]
		var ast, aen sql.Null[time.Time]
		var adu sql.Null[string]
		var ia sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AgentCompanyName, &acn, &ae, &ap, &c, &ct, &cr, &comt, &pr, &tr, &ast, &aen, &adu, &ia, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism agent"}
		}
		if acn.Valid {
			i.AgentContactName = &acn.V
		}
		if ae.Valid {
			i.AgentEmail = &ae.V
		}
		if ap.Valid {
			i.AgentPhone = &ap.V
		}
		if c.Valid {
			i.Country = &c.V
		}
		if ct.Valid {
			i.City = &ct.V
		}
		if cr.Valid {
			i.CommissionRate = &cr.V
		}
		if comt.Valid {
			i.CommissionType = &comt.V
		}
		if pr.Valid {
			i.PatientsReferred = &pr.V
		}
		if tr.Valid {
			i.TotalRevenue = &tr.V
		}
		if ast.Valid {
			i.AgreementStart = &ast.V
		}
		if aen.Valid {
			i.AgreementEnd = &aen.V
		}
		if adu.Valid {
			i.AgreementDocumentURL = &adu.V
		}
		if ia.Valid {
			i.IsActive = &ia.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism agents"}
	}
	return &MedicalTourismAgentListResponse{Data: items}, nil
}

// ── 11 Caregivers ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-caregivers auth
func (s *Service) ListMedicalTourismCaregivers(ctx context.Context) (*MedicalTourismCaregiverListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, caregiver_name, relationship, passport_number, nationality, contact_phone, contact_email, accommodation_id, visa_status, arrival_date, departure_date, is_primary_caregiver, status, created_at, updated_at FROM medical_tourism_caregivers WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism caregivers"}
	}
	defer rows.Close()
	var items []MedicalTourismCaregiver
	for rows.Next() {
		var i MedicalTourismCaregiver
		var r, pn, nat, cp, ce, vs sql.Null[string]
		var ad, dd sql.Null[time.Time]
		var ipc sql.Null[bool]
		var pid, acid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &i.CaregiverName, &r, &pn, &nat, &cp, &ce, &acid, &vs, &ad, &dd, &ipc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism caregiver"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if r.Valid {
			i.Relationship = &r.V
		}
		if pn.Valid {
			i.PassportNumber = &pn.V
		}
		if nat.Valid {
			i.Nationality = &nat.V
		}
		if cp.Valid {
			i.ContactPhone = &cp.V
		}
		if ce.Valid {
			i.ContactEmail = &ce.V
		}
		if acid.Valid {
			i.AccommodationID = &acid.V
		}
		if vs.Valid {
			i.VisaStatus = &vs.V
		}
		if ad.Valid {
			i.ArrivalDate = &ad.V
		}
		if dd.Valid {
			i.DepartureDate = &dd.V
		}
		if ipc.Valid {
			i.IsPrimaryCaregiver = &ipc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism caregivers"}
	}
	return &MedicalTourismCaregiverListResponse{Data: items}, nil
}

// ── 12 Analytics Reports ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/medical-tourism-reports auth
func (s *Service) ListMedicalTourismReports(ctx context.Context) (*MedicalTourismReportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, report_name, report_period, total_patients, total_revenue, total_revenue_inr, patients_by_country, patients_by_treatment, average_package_cost, average_length_of_stay_days, satisfaction_score, top_referring_agents, top_packages, generated_by, status, created_at, updated_at FROM medical_tourism_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medical tourism reports"}
	}
	defer rows.Close()
	var items []MedicalTourismReport
	for rows.Next() {
		var i MedicalTourismReport
		var rp sql.Null[string]
		var tp, alosd sql.Null[int]
		var tr, tri, apc, ss sql.Null[float64]
		var pbc, pbt, tra, tpk sql.Null[[]byte]
		var gb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ReportName, &rp, &tp, &tr, &tri, &pbc, &pbt, &apc, &alosd, &ss, &tra, &tpk, &gb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medical tourism report"}
		}
		if rp.Valid {
			i.ReportPeriod = &rp.V
		}
		if tp.Valid {
			i.TotalPatients = &tp.V
		}
		if tr.Valid {
			i.TotalRevenue = &tr.V
		}
		if tri.Valid {
			i.TotalRevenueINR = &tri.V
		}
		if pbc.Valid {
			i.PatientsByCountry = pbc.V
		}
		if pbt.Valid {
			i.PatientsByTreatment = pbt.V
		}
		if apc.Valid {
			i.AveragePackageCost = &apc.V
		}
		if alosd.Valid {
			i.AverageLengthOfStayDays = &alosd.V
		}
		if ss.Valid {
			i.SatisfactionScore = &ss.V
		}
		if tra.Valid {
			i.TopReferringAgents = tra.V
		}
		if tpk.Valid {
			i.TopPackages = tpk.V
		}
		if gb.Valid {
			i.GeneratedBy = &gb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medical tourism reports"}
	}
	return &MedicalTourismReportListResponse{Data: items}, nil
}
