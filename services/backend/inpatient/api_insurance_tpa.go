package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 TPA Masters ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-masters auth
func (s *Service) ListInsuranceTPAMasters(ctx context.Context) (*InsuranceTPAMasterListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_name, tpa_code, license_number, address, city, state, pincode, contact_person, contact_email, contact_phone, agreement_start_date, agreement_end_date, commission_rate, status, created_at, updated_at FROM insurance_tpa_masters WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA masters"}
	}
	defer rows.Close()
	var items []InsuranceTPAMaster
	for rows.Next() {
		var i InsuranceTPAMaster
		var tc, ln, ad, ci, st, pc, cp, ce, cph sql.Null[string]
		var asd, aed sql.Null[time.Time]
		var cr sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAName, &tc, &ln, &ad, &ci, &st, &pc, &cp, &ce, &cph, &asd, &aed, &cr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA master"}
		}
		if tc.Valid {
			i.TPACode = &tc.V
		}
		if ln.Valid {
			i.LicenseNumber = &ln.V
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
		if cp.Valid {
			i.ContactPerson = &cp.V
		}
		if ce.Valid {
			i.ContactEmail = &ce.V
		}
		if cph.Valid {
			i.ContactPhone = &cph.V
		}
		if asd.Valid {
			i.AgreementStartDate = &asd.V
		}
		if aed.Valid {
			i.AgreementEndDate = &aed.V
		}
		if cr.Valid {
			i.CommissionRate = &cr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA masters"}
	}
	return &InsuranceTPAMasterListResponse{Data: items}, nil
}

// ── 02 Claims ──────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-claims auth
func (s *Service) ListInsuranceTPAClaims(ctx context.Context) (*InsuranceTPAClaimListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, patient_id, claim_number, policy_number, claim_type, claim_amount, approved_amount, paid_amount, deductible_amount, co_pay_amount, admission_date, discharge_date, diagnosis, treatment_details, documents_submitted, claim_status, rejection_reason, submitted_date, approved_date, settled_date, status, created_at, updated_at FROM insurance_tpa_claims WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA claims"}
	}
	defer rows.Close()
	var items []InsuranceTPAClaim
	for rows.Next() {
		var i InsuranceTPAClaim
		var pn, diag, td, ds, rr sql.Null[string]
		var ad, dd, sd, apd, sed sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &i.PatientID, &i.ClaimNumber, &pn, &i.ClaimType, &i.ClaimAmount, &i.ApprovedAmount, &i.PaidAmount, &i.DeductibleAmount, &i.CoPayAmount, &ad, &dd, &diag, &td, &ds, &i.ClaimStatus, &rr, &sd, &apd, &sed, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA claim"}
		}
		if pn.Valid {
			i.PolicyNumber = &pn.V
		}
		if ad.Valid {
			i.AdmissionDate = &ad.V
		}
		if dd.Valid {
			i.DischargeDate = &dd.V
		}
		if diag.Valid {
			i.Diagnosis = &diag.V
		}
		if td.Valid {
			i.TreatmentDetails = &td.V
		}
		if ds.Valid {
			i.DocumentsSubmitted = &ds.V
		}
		if rr.Valid {
			i.RejectionReason = &rr.V
		}
		if sd.Valid {
			i.SubmittedDate = &sd.V
		}
		if apd.Valid {
			i.ApprovedDate = &apd.V
		}
		if sed.Valid {
			i.SettledDate = &sed.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA claims"}
	}
	return &InsuranceTPAClaimListResponse{Data: items}, nil
}

// ── 03 Pre-Auth ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-preauth auth
func (s *Service) ListInsuranceTPAPreauth(ctx context.Context) (*InsuranceTPAPreauthListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, patient_id, preauth_number, policy_number, requested_amount, approved_amount, treatment_type, estimated_days, doctor_name, doctor_remarks, documents_attached, preauth_status, rejection_reason, requested_date, approved_date, validity_end_date, status, created_at, updated_at FROM insurance_tpa_preauth WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA preauth"}
	}
	defer rows.Close()
	var items []InsuranceTPAPreauth
	for rows.Next() {
		var i InsuranceTPAPreauth
		var pn, tt, dn, dr, da, rr sql.Null[string]
		var ed sql.Null[int]
		var rd, ad, ved sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &i.PatientID, &i.PreauthNumber, &pn, &i.RequestedAmount, &i.ApprovedAmount, &tt, &ed, &dn, &dr, &da, &i.PreauthStatus, &rr, &rd, &ad, &ved, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA preauth"}
		}
		if pn.Valid {
			i.PolicyNumber = &pn.V
		}
		if tt.Valid {
			i.TreatmentType = &tt.V
		}
		if ed.Valid {
			i.EstimatedDays = &ed.V
		}
		if dn.Valid {
			i.DoctorName = &dn.V
		}
		if dr.Valid {
			i.DoctorRemarks = &dr.V
		}
		if da.Valid {
			i.DocumentsAttached = &da.V
		}
		if rr.Valid {
			i.RejectionReason = &rr.V
		}
		if rd.Valid {
			i.RequestedDate = &rd.V
		}
		if ad.Valid {
			i.ApprovedDate = &ad.V
		}
		if ved.Valid {
			i.ValidityEndDate = &ved.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA preauth"}
	}
	return &InsuranceTPAPreauthListResponse{Data: items}, nil
}

// ── 04 Cashless ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-cashless auth
func (s *Service) ListInsuranceTPACashless(ctx context.Context) (*InsuranceTPACashlessListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, patient_id, hospital_id, card_number, policy_number, emp_id, admission_date, estimated_amount, approved_amount, discharge_approved, final_bill_amount, settled_amount, cashless_status, rejection_reason, status, created_at, updated_at FROM insurance_tpa_cashless WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA cashless"}
	}
	defer rows.Close()
	var items []InsuranceTPACashless
	for rows.Next() {
		var i InsuranceTPACashless
		var hid sql.Null[uuid.UUID]
		var cn, pn, eid sql.Null[string]
		var ad sql.Null[time.Time]
		var da sql.Null[bool]
		var rr sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &i.PatientID, &hid, &cn, &pn, &eid, &ad, &i.EstimatedAmount, &i.ApprovedAmount, &da, &i.FinalBillAmount, &i.SettledAmount, &i.CashlessStatus, &rr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA cashless"}
		}
		if hid.Valid {
			i.HospitalID = &hid.V
		}
		if cn.Valid {
			i.CardNumber = &cn.V
		}
		if pn.Valid {
			i.PolicyNumber = &pn.V
		}
		if eid.Valid {
			i.EmpID = &eid.V
		}
		if ad.Valid {
			i.AdmissionDate = &ad.V
		}
		if da.Valid {
			i.DischargeApproved = &da.V
		}
		if rr.Valid {
			i.RejectionReason = &rr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA cashless"}
	}
	return &InsuranceTPACashlessListResponse{Data: items}, nil
}

// ── 05 Denials ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-denials auth
func (s *Service) ListInsuranceTPADenials(ctx context.Context) (*InsuranceTPADenialListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, claim_id, preauth_id, denial_code, denial_reason, denial_category, remedy_action, appeal_filed, appeal_date, appeal_outcome, final_status, status, created_at, updated_at FROM insurance_tpa_denials WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA denials"}
	}
	defer rows.Close()
	var items []InsuranceTPADenial
	for rows.Next() {
		var i InsuranceTPADenial
		var cid, pid sql.Null[uuid.UUID]
		var dc, dcat, ra, ao sql.Null[string]
		var af sql.Null[bool]
		var ad sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &cid, &pid, &dc, &i.DenialReason, &dcat, &ra, &af, &ad, &ao, &i.FinalStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA denial"}
		}
		if cid.Valid {
			i.ClaimID = &cid.V
		}
		if pid.Valid {
			i.PreauthID = &pid.V
		}
		if dc.Valid {
			i.DenialCode = &dc.V
		}
		if dcat.Valid {
			i.DenialCategory = &dcat.V
		}
		if ra.Valid {
			i.RemedyAction = &ra.V
		}
		if af.Valid {
			i.AppealFiled = &af.V
		}
		if ad.Valid {
			i.AppealDate = &ad.V
		}
		if ao.Valid {
			i.AppealOutcome = &ao.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA denials"}
	}
	return &InsuranceTPADenialListResponse{Data: items}, nil
}

// ── 06 Settlements ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-settlements auth
func (s *Service) ListInsuranceTPASettlements(ctx context.Context) (*InsuranceTPASettlementListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, claim_id, settlement_number, billed_amount, approved_amount, tds_amount, net_payable, paid_amount, payment_date, payment_mode, payment_reference, utr_number, reconciliation_status, status, created_at, updated_at FROM insurance_tpa_settlements WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA settlements"}
	}
	defer rows.Close()
	var items []InsuranceTPASettlement
	for rows.Next() {
		var i InsuranceTPASettlement
		var sn, pm, pr, utr sql.Null[string]
		var pd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &i.ClaimID, &sn, &i.BilledAmount, &i.ApprovedAmount, &i.TDSAmount, &i.NetPayable, &i.PaidAmount, &pd, &pm, &pr, &utr, &i.ReconciliationStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA settlement"}
		}
		if sn.Valid {
			i.SettlementNumber = &sn.V
		}
		if pd.Valid {
			i.PaymentDate = &pd.V
		}
		if pm.Valid {
			i.PaymentMode = &pm.V
		}
		if pr.Valid {
			i.PaymentReference = &pr.V
		}
		if utr.Valid {
			i.UTRNumber = &utr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA settlements"}
	}
	return &InsuranceTPASettlementListResponse{Data: items}, nil
}

// ── 07 Policies ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-policies auth
func (s *Service) ListInsuranceTPAPolicies(ctx context.Context) (*InsuranceTPAPolicyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, policy_number, policy_holder_name, policy_type, sum_insured, premium_amount, policy_start_date, policy_end_date, waiting_period_days, pre_existing_disease_cover, maternity_cover, day_care_cover, opd_cover, status, created_at, updated_at FROM insurance_tpa_policies WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA policies"}
	}
	defer rows.Close()
	var items []InsuranceTPAPolicy
	for rows.Next() {
		var i InsuranceTPAPolicy
		var phn, pt sql.Null[string]
		var psd, ped sql.Null[time.Time]
		var wpd sql.Null[int]
		var pedc, mc, dcc, oc sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &i.PolicyNumber, &phn, &pt, &i.SumInsured, &i.PremiumAmount, &psd, &ped, &wpd, &pedc, &mc, &dcc, &oc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA policy"}
		}
		if phn.Valid {
			i.PolicyHolderName = &phn.V
		}
		if pt.Valid {
			i.PolicyType = &pt.V
		}
		if psd.Valid {
			i.PolicyStartDate = &psd.V
		}
		if ped.Valid {
			i.PolicyEndDate = &ped.V
		}
		if wpd.Valid {
			i.WaitingPeriodDays = &wpd.V
		}
		if pedc.Valid {
			i.PreExistingDiseaseCover = &pedc.V
		}
		if mc.Valid {
			i.MaternityCover = &mc.V
		}
		if dcc.Valid {
			i.DayCareCover = &dcc.V
		}
		if oc.Valid {
			i.OPDCover = &oc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA policies"}
	}
	return &InsuranceTPAPolicyListResponse{Data: items}, nil
}

// ── 08 Network Hospitals ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-network-hospitals auth
func (s *Service) ListInsuranceTPANetworkHospitals(ctx context.Context) (*InsuranceTPANetworkHospitalListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, hospital_name, hospital_code, address, city, state, contact_person, contact_phone, contact_email, agreement_type, agreed_tariff_category, discount_percentage, is_active, status, created_at, updated_at FROM insurance_tpa_network_hospitals WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA network hospitals"}
	}
	defer rows.Close()
	var items []InsuranceTPANetworkHospital
	for rows.Next() {
		var i InsuranceTPANetworkHospital
		var hc, ad, ci, st, cp, cph, ce, at, atc sql.Null[string]
		var dp sql.Null[float64]
		var ia sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &i.HospitalName, &hc, &ad, &ci, &st, &cp, &cph, &ce, &at, &atc, &dp, &ia, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA network hospital"}
		}
		if hc.Valid {
			i.HospitalCode = &hc.V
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
		if cp.Valid {
			i.ContactPerson = &cp.V
		}
		if cph.Valid {
			i.ContactPhone = &cph.V
		}
		if ce.Valid {
			i.ContactEmail = &ce.V
		}
		if at.Valid {
			i.AgreementType = &at.V
		}
		if atc.Valid {
			i.AgreedTariffCategory = &atc.V
		}
		if dp.Valid {
			i.DiscountPercentage = &dp.V
		}
		if ia.Valid {
			i.IsActive = &ia.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA network hospitals"}
	}
	return &InsuranceTPANetworkHospitalListResponse{Data: items}, nil
}

// ── 09 Grievances ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-grievances auth
func (s *Service) ListInsuranceTPAGrievances(ctx context.Context) (*InsuranceTPAGrievanceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, patient_id, claim_id, grievance_number, grievance_type, description, expected_resolution, assigned_to, resolution, resolution_date, escalation_level, grievance_status, status, created_at, updated_at FROM insurance_tpa_grievances WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA grievances"}
	}
	defer rows.Close()
	var items []InsuranceTPAGrievance
	for rows.Next() {
		var i InsuranceTPAGrievance
		var pid, cid sql.Null[uuid.UUID]
		var gt, er, at, res sql.Null[string]
		var rd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &pid, &cid, &i.GrievanceNumber, &gt, &i.Description, &er, &at, &res, &rd, &i.EscalationLevel, &i.GrievanceStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA grievance"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if cid.Valid {
			i.ClaimID = &cid.V
		}
		if gt.Valid {
			i.GrievanceType = &gt.V
		}
		if er.Valid {
			i.ExpectedResolution = &er.V
		}
		if at.Valid {
			i.AssignedTo = &at.V
		}
		if res.Valid {
			i.Resolution = &res.V
		}
		if rd.Valid {
			i.ResolutionDate = &rd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA grievances"}
	}
	return &InsuranceTPAGrievanceListResponse{Data: items}, nil
}

// ── 10 Reconciliation ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-reconciliation auth
func (s *Service) ListInsuranceTPAReconciliation(ctx context.Context) (*InsuranceTPAReconciliationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, reconciliation_period, total_claims, total_billed, total_approved, total_paid, difference_amount, matched_count, mismatch_count, reconciliation_notes, finalized_by, finalized_date, status, created_at, updated_at FROM insurance_tpa_reconciliation WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA reconciliation"}
	}
	defer rows.Close()
	var items []InsuranceTPAReconciliation
	for rows.Next() {
		var i InsuranceTPAReconciliation
		var rp, rn sql.Null[string]
		var fb, fd sql.Null[time.Time]
		var fby sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &rp, &i.TotalClaims, &i.TotalBilled, &i.TotalApproved, &i.TotalPaid, &i.DifferenceAmount, &i.MatchedCount, &i.MismatchCount, &rn, &fby, &fb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA reconciliation"}
		}
		if rp.Valid {
			i.ReconciliationPeriod = &rp.V
		}
		if rn.Valid {
			i.ReconciliationNotes = &rn.V
		}
		if fby.Valid {
			i.FinalizedBy = &fby.V
		}
		if fb.Valid {
			i.FinalizedDate = &fb.V
		}
		if fd.Valid {
			i.FinalizedDate = &fd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA reconciliation"}
	}
	return &InsuranceTPAReconciliationListResponse{Data: items}, nil
}

// ── 11 Documents ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-documents auth
func (s *Service) ListInsuranceTPADocuments(ctx context.Context) (*InsuranceTPADocumentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, claim_id, document_type, document_name, file_url, uploaded_by, uploaded_date, verification_status, status, created_at, updated_at FROM insurance_tpa_documents WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA documents"}
	}
	defer rows.Close()
	var items []InsuranceTPADocument
	for rows.Next() {
		var i InsuranceTPADocument
		var cid, ub sql.Null[uuid.UUID]
		var dn, fu sql.Null[string]
		var ud sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &cid, &i.DocumentType, &dn, &fu, &ub, &ud, &i.VerificationStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA document"}
		}
		if cid.Valid {
			i.ClaimID = &cid.V
		}
		if dn.Valid {
			i.DocumentName = &dn.V
		}
		if fu.Valid {
			i.FileURL = &fu.V
		}
		if ub.Valid {
			i.UploadedBy = &ub.V
		}
		if ud.Valid {
			i.UploadedDate = &ud.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA documents"}
	}
	return &InsuranceTPADocumentListResponse{Data: items}, nil
}

// ── 12 Reports ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/insurance-tpa-reports auth
func (s *Service) ListInsuranceTPAReports(ctx context.Context) (*InsuranceTPAReportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tpa_id, report_name, report_period, report_type, total_claims, approved_claims, rejected_claims, pending_claims, total_billed, total_settled, average_tat_days, claim_ratio, generated_by, status, created_at, updated_at FROM insurance_tpa_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance TPA reports"}
	}
	defer rows.Close()
	var items []InsuranceTPAReport
	for rows.Next() {
		var i InsuranceTPAReport
		var rp, rt sql.Null[string]
		var tat, cr sql.Null[float64]
		var gb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TPAID, &i.ReportName, &rp, &rt, &i.TotalClaims, &i.ApprovedClaims, &i.RejectedClaims, &i.PendingClaims, &i.TotalBilled, &i.TotalSettled, &tat, &cr, &gb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance TPA report"}
		}
		if rp.Valid {
			i.ReportPeriod = &rp.V
		}
		if rt.Valid {
			i.ReportType = &rt.V
		}
		if tat.Valid {
			i.AverageTATDays = &tat.V
		}
		if cr.Valid {
			i.ClaimRatio = &cr.V
		}
		if gb.Valid {
			i.GeneratedBy = &gb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance TPA reports"}
	}
	return &InsuranceTPAReportListResponse{Data: items}, nil
}
