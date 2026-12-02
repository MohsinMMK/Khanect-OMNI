package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Lenders ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-lenders auth
func (s *Service) ListPatientFinancingLenders(ctx context.Context) (*FinancingLenderListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, lender_name, lender_code, lender_type, contact_person, contact_email, contact_phone, address, city, state, interest_rate_min, interest_rate_max, processing_fee_percent, max_loan_amount, max_tenure_months, min_credit_score, agreement_start_date, agreement_end_date, is_active, status, created_at, updated_at FROM financing_lenders WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing lenders"}
	}
	defer rows.Close()
	var items []FinancingLender
	for rows.Next() {
		var i FinancingLender
		var lc, lt, cp, ce, cph, ad, ci, st sql.Null[string]
		var irm, irx, pfp, mla sql.Null[float64]
		var mtm, mcs sql.Null[int]
		var asd, aed sql.Null[time.Time]
		var ia sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.LenderName, &lc, &lt, &cp, &ce, &cph, &ad, &ci, &st, &irm, &irx, &pfp, &mla, &mtm, &mcs, &asd, &aed, &ia, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing lender"}
		}
		if lc.Valid {
			i.LenderCode = &lc.V
		}
		if lt.Valid {
			i.LenderType = &lt.V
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
		if ad.Valid {
			i.Address = &ad.V
		}
		if ci.Valid {
			i.City = &ci.V
		}
		if st.Valid {
			i.State = &st.V
		}
		if irm.Valid {
			i.InterestRateMin = &irm.V
		}
		if irx.Valid {
			i.InterestRateMax = &irx.V
		}
		if pfp.Valid {
			i.ProcessingFeePercent = &pfp.V
		}
		if mla.Valid {
			i.MaxLoanAmount = &mla.V
		}
		if mtm.Valid {
			i.MaxTenureMonths = &mtm.V
		}
		if mcs.Valid {
			i.MinCreditScore = &mcs.V
		}
		if asd.Valid {
			i.AgreementStartDate = &asd.V
		}
		if aed.Valid {
			i.AgreementEndDate = &aed.V
		}
		if ia.Valid {
			i.IsActive = &ia.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing lenders"}
	}
	return &FinancingLenderListResponse{Data: items}, nil
}

// ── 02 Eligibility ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-eligibility auth
func (s *Service) ListPatientFinancingEligibility(ctx context.Context) (*FinancingEligibilityListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, lender_id, eligibility_check_date, credit_score, monthly_income, existing_emis, eligible_loan_amount, eligible_tenure_months, interest_rate_offered, processing_fee, eligibility_status, rejection_reason, status, created_at, updated_at FROM financing_eligibility WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing eligibility"}
	}
	defer rows.Close()
	var items []FinancingEligibility
	for rows.Next() {
		var i FinancingEligibility
		var ecd sql.Null[time.Time]
		var cs, etm sql.Null[int]
		var mi, ee, ela, iro, pf sql.Null[float64]
		var rr sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.LenderID, &ecd, &cs, &mi, &ee, &ela, &etm, &iro, &pf, &i.EligibilityStatus, &rr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing eligibility"}
		}
		if ecd.Valid {
			i.EligibilityCheckDate = &ecd.V
		}
		if cs.Valid {
			i.CreditScore = &cs.V
		}
		if mi.Valid {
			i.MonthlyIncome = &mi.V
		}
		if ee.Valid {
			i.ExistingEMIs = &ee.V
		}
		if ela.Valid {
			i.EligibleLoanAmount = &ela.V
		}
		if etm.Valid {
			i.EligibleTenureMonths = &etm.V
		}
		if iro.Valid {
			i.InterestRateOffered = &iro.V
		}
		if pf.Valid {
			i.ProcessingFee = &pf.V
		}
		if rr.Valid {
			i.RejectionReason = &rr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing eligibility"}
	}
	return &FinancingEligibilityListResponse{Data: items}, nil
}

// ── 03 Loans ───────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-loans auth
func (s *Service) ListPatientFinancingLoans(ctx context.Context) (*FinancingLoanListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, lender_id, eligibility_id, loan_number, loan_amount, interest_rate, tenure_months, emi_amount, total_interest_payable, total_amount_payable, processing_fee, insurance_fee, other_charges, disbursement_date, first_emi_date, last_emi_date, purpose, treatment_details, loan_status, rejection_reason, status, created_at, updated_at FROM financing_loans WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing loans"}
	}
	defer rows.Close()
	var items []FinancingLoan
	for rows.Next() {
		var i FinancingLoan
		var eid sql.Null[uuid.UUID]
		var dd, fed, led sql.Null[time.Time]
		var pur, td, rr sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.LenderID, &eid, &i.LoanNumber, &i.LoanAmount, &i.InterestRate, &i.TenureMonths, &i.EMIAmount, &i.TotalInterestPayable, &i.TotalAmountPayable, &i.ProcessingFee, &i.InsuranceFee, &i.OtherCharges, &dd, &fed, &led, &pur, &td, &i.LoanStatus, &rr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing loan"}
		}
		if eid.Valid {
			i.EligibilityID = &eid.V
		}
		if dd.Valid {
			i.DisbursementDate = &dd.V
		}
		if fed.Valid {
			i.FirstEMIDate = &fed.V
		}
		if led.Valid {
			i.LastEMIDate = &led.V
		}
		if pur.Valid {
			i.Purpose = &pur.V
		}
		if td.Valid {
			i.TreatmentDetails = &td.V
		}
		if rr.Valid {
			i.RejectionReason = &rr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing loans"}
	}
	return &FinancingLoanListResponse{Data: items}, nil
}

// ── 04 Repayments ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-repayments auth
func (s *Service) ListPatientFinancingRepayments(ctx context.Context) (*FinancingRepaymentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, loan_id, emi_number, due_date, emi_amount, principal_component, interest_component, paid_amount, paid_date, payment_mode, payment_reference, penalty_amount, penalty_reason, repayment_status, status, created_at, updated_at FROM financing_repayments WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing repayments"}
	}
	defer rows.Close()
	var items []FinancingRepayment
	for rows.Next() {
		var i FinancingRepayment
		var dd, pd sql.Null[time.Time]
		var pm, pr, prea sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.LoanID, &i.EMINumber, &dd, &i.EMIAmount, &i.PrincipalComponent, &i.InterestComponent, &i.PaidAmount, &pd, &pm, &pr, &i.PenaltyAmount, &prea, &i.RepaymentStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing repayment"}
		}
		if dd.Valid {
			i.DueDate = &dd.V
		}
		if pd.Valid {
			i.PaidDate = &pd.V
		}
		if pm.Valid {
			i.PaymentMode = &pm.V
		}
		if pr.Valid {
			i.PaymentReference = &pr.V
		}
		if prea.Valid {
			i.PenaltyReason = &prea.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing repayments"}
	}
	return &FinancingRepaymentListResponse{Data: items}, nil
}

// ── 05 Credit Bureau ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-credit-bureau auth
func (s *Service) ListPatientFinancingCreditBureau(ctx context.Context) (*FinancingCreditBureauListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, bureau_name, bureau_report_id, credit_score, total_accounts, active_accounts, closed_accounts, overdue_accounts, total_credit_limit, total_balance, total_monthly_obligations, recent_enquiries, report_date, report_valid_until, report_file_url, status, created_at, updated_at FROM financing_credit_bureau WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing credit bureau"}
	}
	defer rows.Close()
	var items []FinancingCreditBureau
	for rows.Next() {
		var i FinancingCreditBureau
		var bri sql.Null[string]
		var cs, ta, aa, ca, oa, re sql.Null[int]
		var tcl, tb, tmo sql.Null[float64]
		var rd, rvu sql.Null[time.Time]
		var rfurl sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.BureauName, &bri, &cs, &ta, &aa, &ca, &oa, &tcl, &tb, &tmo, &re, &rd, &rvu, &rfurl, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing credit bureau"}
		}
		if bri.Valid {
			i.BureauReportID = &bri.V
		}
		if cs.Valid {
			i.CreditScore = &cs.V
		}
		if ta.Valid {
			i.TotalAccounts = &ta.V
		}
		if aa.Valid {
			i.ActiveAccounts = &aa.V
		}
		if ca.Valid {
			i.ClosedAccounts = &ca.V
		}
		if oa.Valid {
			i.OverdueAccounts = &oa.V
		}
		if tcl.Valid {
			i.TotalCreditLimit = &tcl.V
		}
		if tb.Valid {
			i.TotalBalance = &tb.V
		}
		if tmo.Valid {
			i.TotalMonthlyObligations = &tmo.V
		}
		if re.Valid {
			i.RecentEnquiries = &re.V
		}
		if rd.Valid {
			i.ReportDate = &rd.V
		}
		if rvu.Valid {
			i.ReportValidUntil = &rvu.V
		}
		if rfurl.Valid {
			i.ReportFileURL = &rfurl.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing credit bureau"}
	}
	return &FinancingCreditBureauListResponse{Data: items}, nil
}

// ── 06 EMI Calculations ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-emi-calculations auth
func (s *Service) ListPatientFinancingEMICalculations(ctx context.Context) (*FinancingEMICalculationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, lender_id, loan_amount, interest_rate, tenure_months, calculated_emi, total_interest, total_payment, processing_fee, amortization_schedule, calculation_date, status, created_at, updated_at FROM financing_emi_calculations WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing EMI calculations"}
	}
	defer rows.Close()
	var items []FinancingEMICalculation
	for rows.Next() {
		var i FinancingEMICalculation
		var lid sql.Null[uuid.UUID]
		var cd sql.Null[time.Time]
		var asch sql.Null[[]byte]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &lid, &i.LoanAmount, &i.InterestRate, &i.TenureMonths, &i.CalculatedEMI, &i.TotalInterest, &i.TotalPayment, &i.ProcessingFee, &asch, &cd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing EMI calculation"}
		}
		if lid.Valid {
			i.LenderID = &lid.V
		}
		if asch.Valid {
			i.AmortizationSchedule = asch.V
		}
		if cd.Valid {
			i.CalculationDate = &cd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing EMI calculations"}
	}
	return &FinancingEMICalculationListResponse{Data: items}, nil
}

// ── 07 Applications ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-applications auth
func (s *Service) ListPatientFinancingApplications(ctx context.Context) (*FinancingApplicationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, lender_id, application_number, requested_amount, requested_tenure, purpose, monthly_income, employment_type, employer_name, documents_submitted, application_status, approved_amount, approved_tenure, approved_interest_rate, rejection_reason, submitted_date, approved_date, status, created_at, updated_at FROM financing_applications WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing applications"}
	}
	defer rows.Close()
	var items []FinancingApplication
	for rows.Next() {
		var i FinancingApplication
		var pur, et, en, ds, rr sql.Null[string]
		var rt sql.Null[int]
		var mi, air sql.Null[float64]
		var sd, ad sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.LenderID, &i.ApplicationNumber, &i.RequestedAmount, &rt, &pur, &mi, &et, &en, &ds, &i.ApplicationStatus, &i.ApprovedAmount, &rt, &air, &rr, &sd, &ad, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing application"}
		}
		if pur.Valid {
			i.Purpose = &pur.V
		}
		if mi.Valid {
			i.MonthlyIncome = &mi.V
		}
		if et.Valid {
			i.EmploymentType = &et.V
		}
		if en.Valid {
			i.EmployerName = &en.V
		}
		if ds.Valid {
			i.DocumentsSubmitted = &ds.V
		}
		if air.Valid {
			i.ApprovedInterestRate = &air.V
		}
		if rr.Valid {
			i.RejectionReason = &rr.V
		}
		if sd.Valid {
			i.SubmittedDate = &sd.V
		}
		if ad.Valid {
			i.ApprovedDate = &ad.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing applications"}
	}
	return &FinancingApplicationListResponse{Data: items}, nil
}

// ── 08 Guarantors ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-guarantors auth
func (s *Service) ListPatientFinancingGuarantors(ctx context.Context) (*FinancingGuarantorListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, loan_id, guarantor_name, relationship, contact_phone, contact_email, address, monthly_income, employment_type, employer_name, credit_score, documents_submitted, guarantor_status, status, created_at, updated_at FROM financing_guarantors WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing guarantors"}
	}
	defer rows.Close()
	var items []FinancingGuarantor
	for rows.Next() {
		var i FinancingGuarantor
		var r, cp, ce, ad, et, en, ds sql.Null[string]
		var mi sql.Null[float64]
		var cs sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.LoanID, &i.GuarantorName, &r, &cp, &ce, &ad, &mi, &et, &en, &cs, &ds, &i.GuarantorStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing guarantor"}
		}
		if r.Valid {
			i.Relationship = &r.V
		}
		if cp.Valid {
			i.ContactPhone = &cp.V
		}
		if ce.Valid {
			i.ContactEmail = &ce.V
		}
		if ad.Valid {
			i.Address = &ad.V
		}
		if mi.Valid {
			i.MonthlyIncome = &mi.V
		}
		if et.Valid {
			i.EmploymentType = &et.V
		}
		if en.Valid {
			i.EmployerName = &en.V
		}
		if cs.Valid {
			i.CreditScore = &cs.V
		}
		if ds.Valid {
			i.DocumentsSubmitted = &ds.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing guarantors"}
	}
	return &FinancingGuarantorListResponse{Data: items}, nil
}

// ── 09 Collateral ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-collateral auth
func (s *Service) ListPatientFinancingCollateral(ctx context.Context) (*FinancingCollateralListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, loan_id, collateral_type, description, estimated_value, valuation_date, valuation_report_url, insurance_policy_number, insurance_amount, collateral_status, status, created_at, updated_at FROM financing_collateral WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing collateral"}
	}
	defer rows.Close()
	var items []FinancingCollateral
	for rows.Next() {
		var i FinancingCollateral
		var desc, vrurl, ipn sql.Null[string]
		var ev, ia sql.Null[float64]
		var vd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.LoanID, &i.CollateralType, &desc, &ev, &vd, &vrurl, &ipn, &ia, &i.CollateralStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing collateral"}
		}
		if desc.Valid {
			i.Description = &desc.V
		}
		if ev.Valid {
			i.EstimatedValue = &ev.V
		}
		if vd.Valid {
			i.ValuationDate = &vd.V
		}
		if vrurl.Valid {
			i.ValuationReportURL = &vrurl.V
		}
		if ipn.Valid {
			i.InsurancePolicyNumber = &ipn.V
		}
		if ia.Valid {
			i.InsuranceAmount = &ia.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing collateral"}
	}
	return &FinancingCollateralListResponse{Data: items}, nil
}

// ── 10 NPA Tracking ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-npa-tracking auth
func (s *Service) ListPatientFinancingNPATracking(ctx context.Context) (*FinancingNPATrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, loan_id, days_past_due, overdue_amount, overdue_emi_count, last_payment_date, recovery_attempts, recovery_status, legal_notice_date, legal_notice_sent, settlement_offered, settlement_amount, status, created_at, updated_at FROM financing_npa_tracking WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing NPA tracking"}
	}
	defer rows.Close()
	var items []FinancingNPATracking
	for rows.Next() {
		var i FinancingNPATracking
		var lpd, lnd sql.Null[time.Time]
		var lns, so sql.Null[bool]
		var sa sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.LoanID, &i.DaysPastDue, &i.OverdueAmount, &i.OverdueEMICount, &lpd, &i.RecoveryAttempts, &i.RecoveryStatus, &lnd, &lns, &so, &sa, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing NPA tracking"}
		}
		if lpd.Valid {
			i.LastPaymentDate = &lpd.V
		}
		if lnd.Valid {
			i.LegalNoticeDate = &lnd.V
		}
		if lns.Valid {
			i.LegalNoticeSent = &lns.V
		}
		if so.Valid {
			i.SettlementOffered = &so.V
		}
		if sa.Valid {
			i.SettlementAmount = &sa.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing NPA tracking"}
	}
	return &FinancingNPATrackingListResponse{Data: items}, nil
}

// ── 11 Settlement Offers ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-settlement-offers auth
func (s *Service) ListPatientFinancingSettlementOffers(ctx context.Context) (*FinancingSettlementOfferListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, loan_id, offer_date, original_amount, settlement_amount, discount_amount, discount_percent, payment_deadline, offer_status, accepted_date, settled_date, status, created_at, updated_at FROM financing_settlement_offers WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing settlement offers"}
	}
	defer rows.Close()
	var items []FinancingSettlementOffer
	for rows.Next() {
		var i FinancingSettlementOffer
		var od, pd, ad, sd sql.Null[time.Time]
		var dp sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.LoanID, &od, &i.OriginalAmount, &i.SettlementAmount, &i.DiscountAmount, &dp, &pd, &i.OfferStatus, &ad, &sd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing settlement offer"}
		}
		if od.Valid {
			i.OfferDate = &od.V
		}
		if dp.Valid {
			i.DiscountPercent = &dp.V
		}
		if pd.Valid {
			i.PaymentDeadline = &pd.V
		}
		if ad.Valid {
			i.AcceptedDate = &ad.V
		}
		if sd.Valid {
			i.SettledDate = &sd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing settlement offers"}
	}
	return &FinancingSettlementOfferListResponse{Data: items}, nil
}

// ── 12 Reports ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-financing-reports auth
func (s *Service) ListPatientFinancingReports(ctx context.Context) (*FinancingReportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, report_name, report_period, report_type, total_loans, total_disbursed, total_outstanding, total_repayments, overdue_amount, npa_count, npa_amount, average_loan_amount, average_tenure, generated_by, status, created_at, updated_at FROM financing_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financing reports"}
	}
	defer rows.Close()
	var items []FinancingReport
	for rows.Next() {
		var i FinancingReport
		var rp, rt sql.Null[string]
		var ala, at sql.Null[float64]
		var gb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ReportName, &rp, &rt, &i.TotalLoans, &i.TotalDisbursed, &i.TotalOutstanding, &i.TotalRepayments, &i.OverdueAmount, &i.NPACount, &i.NPAAmount, &ala, &at, &gb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financing report"}
		}
		if rp.Valid {
			i.ReportPeriod = &rp.V
		}
		if rt.Valid {
			i.ReportType = &rt.V
		}
		if ala.Valid {
			i.AverageLoanAmount = &ala.V
		}
		if at.Valid {
			i.AverageTenure = &at.V
		}
		if gb.Valid {
			i.GeneratedBy = &gb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financing reports"}
	}
	return &FinancingReportListResponse{Data: items}, nil
}
