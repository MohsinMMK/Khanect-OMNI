package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

//encore:api method=GET path=/inpatient/insurance-payers auth
func (s *Service) ListInsurancePayers(ctx context.Context) (*InsurancePayerListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, payer_name, payer_code, contact_phone, contact_email, api_endpoint, status, created_at, updated_at FROM insurance_payers WHERE tenant_id = $1 ORDER BY payer_name`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance payers"}
	}
	defer rows.Close()
	var items []InsurancePayer
	for rows.Next() {
		var i InsurancePayer
		var phone, email, api sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PayerName, &i.PayerCode, &phone, &email, &api, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance payer"}
		}
		if phone.Valid {
			i.ContactPhone = &phone.V
		}
		if email.Valid {
			i.ContactEmail = &email.V
		}
		if api.Valid {
			i.APIEndpoint = &api.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance payers"}
	}
	return &InsurancePayerListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/insurance-plans auth
func (s *Service) ListInsurancePlans(ctx context.Context) (*InsurancePlanListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, payer_id, plan_name, plan_code, coverage_rules, exclusions, status, created_at, updated_at FROM insurance_plans WHERE tenant_id = $1 ORDER BY plan_name`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list insurance plans"}
	}
	defer rows.Close()
	var items []InsurancePlan
	for rows.Next() {
		var i InsurancePlan
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PayerID, &i.PlanName, &i.PlanCode, &i.CoverageRules, &i.Exclusions, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan insurance plan"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate insurance plans"}
	}
	return &InsurancePlanListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/pre-authorizations auth
func (s *Service) ListPreAuthorizations(ctx context.Context) (*PreAuthorizationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, payer_id, plan_id, pre_auth_number, requested_amount, approved_amount, status, validity_date, created_at, updated_at FROM pre_authorizations WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list pre-authorizations"}
	}
	defer rows.Close()
	var items []PreAuthorization
	for rows.Next() {
		var i PreAuthorization
		var vd sql.Null[time.Time]
		var preAuthNum sql.Null[string]
		var approved sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.PayerID, &i.PlanID, &preAuthNum, &i.RequestedAmount, &approved, &i.Status, &vd, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan pre-authorization"}
		}
		if preAuthNum.Valid {
			i.PreAuthNumber = &preAuthNum.V
		}
		if approved.Valid {
			i.ApprovedAmount = &approved.V
		}
		if vd.Valid {
			i.ValidityDate = &vd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate pre-authorizations"}
	}
	return &PreAuthorizationListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/cashless-claims auth
func (s *Service) ListCashlessClaims(ctx context.Context) (*CashlessClaimListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, pre_auth_id, claim_number, claim_amount, approved_amount, settlement_amount, status, submitted_at, settled_at, created_at, updated_at FROM cashless_claims WHERE tenant_id = $1 ORDER BY submitted_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list cashless claims"}
	}
	defer rows.Close()
	var items []CashlessClaim
	for rows.Next() {
		var i CashlessClaim
		var paid sql.Null[time.Time]
		var preAuthID sql.Null[uuid.UUID]
		var approved, settlement sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &preAuthID, &i.ClaimNumber, &i.ClaimAmount, &approved, &settlement, &i.Status, &i.SubmittedAt, &paid, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan cashless claim"}
		}
		if preAuthID.Valid {
			i.PreAuthID = &preAuthID.V
		}
		if approved.Valid {
			i.ApprovedAmount = &approved.V
		}
		if settlement.Valid {
			i.SettlementAmount = &settlement.V
		}
		if paid.Valid {
			i.SettledAt = &paid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate cashless claims"}
	}
	return &CashlessClaimListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/reimbursement-claims auth
func (s *Service) ListReimbursementClaims(ctx context.Context) (*ReimbursementClaimListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, claim_number, claim_amount, documents, status, submitted_at, paid_at, created_at, updated_at FROM reimbursement_claims WHERE tenant_id = $1 ORDER BY submitted_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list reimbursement claims"}
	}
	defer rows.Close()
	var items []ReimbursementClaim
	for rows.Next() {
		var i ReimbursementClaim
		var paid sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ClaimNumber, &i.ClaimAmount, &i.Documents, &i.Status, &i.SubmittedAt, &paid, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan reimbursement claim"}
		}
		if paid.Valid {
			i.PaidAt = &paid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate reimbursement claims"}
	}
	return &ReimbursementClaimListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/billing-rules auth
func (s *Service) ListBillingRules(ctx context.Context) (*BillingRuleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, rule_name, service_code, charge_amount, auto_code, effective_from, effective_to, status, created_at, updated_at FROM billing_rules WHERE tenant_id = $1 ORDER BY rule_name`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list billing rules"}
	}
	defer rows.Close()
	var items []BillingRule
	for rows.Next() {
		var i BillingRule
		var autoCode sql.Null[string]
		var effTo sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RuleName, &i.ServiceCode, &i.ChargeAmount, &autoCode, &i.EffectiveFrom, &effTo, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan billing rule"}
		}
		if autoCode.Valid {
			i.AutoCode = &autoCode.V
		}
		if effTo.Valid {
			i.EffectiveTo = &effTo.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate billing rules"}
	}
	return &BillingRuleListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/tax-rates auth
func (s *Service) ListTaxRates(ctx context.Context) (*TaxRateListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tax_name, tax_code, rate_percent, applicable_on, status, created_at, updated_at FROM tax_rates WHERE tenant_id = $1 ORDER BY tax_name`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tax rates"}
	}
	defer rows.Close()
	var items []TaxRate
	for rows.Next() {
		var i TaxRate
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TaxName, &i.TaxCode, &i.RatePercent, &i.ApplicableOn, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tax rate"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tax rates"}
	}
	return &TaxRateListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/recurring-invoices auth
func (s *Service) ListRecurringInvoices(ctx context.Context) (*RecurringInvoiceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, schedule_type, amount, next_invoice_date, status, created_at, updated_at FROM recurring_invoices WHERE tenant_id = $1 ORDER BY next_invoice_date`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list recurring invoices"}
	}
	defer rows.Close()
	var items []RecurringInvoice
	for rows.Next() {
		var i RecurringInvoice
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ScheduleType, &i.Amount, &i.NextInvoiceDate, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan recurring invoice"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate recurring invoices"}
	}
	return &RecurringInvoiceListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/payment-transactions auth
func (s *Service) ListPaymentTransactions(ctx context.Context) (*PaymentTransactionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, invoice_id, gateway, gateway_transaction_id, amount, currency, status, payment_method, paid_at, created_at, updated_at FROM payment_transactions WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list payment transactions"}
	}
	defer rows.Close()
	var items []PaymentTransaction
	for rows.Next() {
		var i PaymentTransaction
		var invID sql.Null[uuid.UUID]
		var gtwID, pm sql.Null[string]
		var paid sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &invID, &i.Gateway, &gtwID, &i.Amount, &i.Currency, &i.Status, &pm, &paid, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan payment transaction"}
		}
		if invID.Valid {
			i.InvoiceID = &invID.V
		}
		if gtwID.Valid {
			i.GatewayTransactionID = &gtwID.V
		}
		if pm.Valid {
			i.PaymentMethod = &pm.V
		}
		if paid.Valid {
			i.PaidAt = &paid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate payment transactions"}
	}
	return &PaymentTransactionListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/financial-reports auth
func (s *Service) ListFinancialReports(ctx context.Context) (*FinancialReportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, report_type, period_start, period_end, report_data, generated_by, created_at FROM financial_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list financial reports"}
	}
	defer rows.Close()
	var items []FinancialReport
	for rows.Next() {
		var i FinancialReport
		var gb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ReportType, &i.PeriodStart, &i.PeriodEnd, &i.ReportData, &gb, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan financial report"}
		}
		if gb.Valid {
			i.GeneratedBy = &gb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate financial reports"}
	}
	return &FinancialReportListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/cost-centers auth
func (s *Service) ListCostCenters(ctx context.Context) (*CostCenterListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, center_name, center_type, budget_amount, actual_amount, status, created_at, updated_at FROM cost_centers WHERE tenant_id = $1 ORDER BY center_name`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list cost centers"}
	}
	defer rows.Close()
	var items []CostCenter
	for rows.Next() {
		var i CostCenter
		var budget sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.CenterName, &i.CenterType, &budget, &i.ActualAmount, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan cost center"}
		}
		if budget.Valid {
			i.BudgetAmount = &budget.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate cost centers"}
	}
	return &CostCenterListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/billing-reconciliations auth
func (s *Service) ListBillingReconciliations(ctx context.Context) (*BillingReconciliationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, payer_id, reconciliation_period, internal_total, tpa_total, difference, status, created_at, updated_at FROM billing_reconciliations WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list billing reconciliations"}
	}
	defer rows.Close()
	var items []BillingReconciliation
	for rows.Next() {
		var i BillingReconciliation
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PayerID, &i.ReconciliationPeriod, &i.InternalTotal, &i.TPATotal, &i.Difference, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan billing reconciliation"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate billing reconciliations"}
	}
	return &BillingReconciliationListResponse{Data: items}, nil
}
