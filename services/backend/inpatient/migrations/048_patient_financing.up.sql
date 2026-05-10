-- v0.49 Patient Financing & EMI

CREATE TABLE IF NOT EXISTS financing_lenders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    lender_name TEXT NOT NULL,
    lender_code TEXT,
    lender_type TEXT,
    contact_person TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    interest_rate_min NUMERIC(5,2),
    interest_rate_max NUMERIC(5,2),
    processing_fee_percent NUMERIC(5,2),
    max_loan_amount NUMERIC(14,2),
    max_tenure_months INT,
    min_credit_score INT,
    agreement_start_date DATE,
    agreement_end_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_eligibility (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    lender_id UUID NOT NULL,
    eligibility_check_date DATE,
    credit_score INT,
    monthly_income NUMERIC(14,2),
    existing_emis NUMERIC(14,2),
    eligible_loan_amount NUMERIC(14,2),
    eligible_tenure_months INT,
    interest_rate_offered NUMERIC(5,2),
    processing_fee NUMERIC(14,2),
    eligibility_status TEXT NOT NULL DEFAULT 'pending' CHECK (eligibility_status IN ('pending', 'eligible', 'not_eligible', 'conditional')),
    rejection_reason TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_loans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    lender_id UUID NOT NULL,
    eligibility_id UUID,
    loan_number TEXT NOT NULL,
    loan_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    interest_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
    tenure_months INT NOT NULL DEFAULT 0,
    emi_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    total_interest_payable NUMERIC(14,2) NOT NULL DEFAULT 0,
    total_amount_payable NUMERIC(14,2) NOT NULL DEFAULT 0,
    processing_fee NUMERIC(14,2) DEFAULT 0,
    insurance_fee NUMERIC(14,2) DEFAULT 0,
    other_charges NUMERIC(14,2) DEFAULT 0,
    disbursement_date DATE,
    first_emi_date DATE,
    last_emi_date DATE,
    purpose TEXT,
    treatment_details TEXT,
    loan_status TEXT NOT NULL DEFAULT 'applied' CHECK (loan_status IN ('applied', 'approved', 'disbursed', 'active', 'closed', 'rejected')),
    rejection_reason TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_repayments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    loan_id UUID NOT NULL,
    emi_number INT NOT NULL,
    due_date DATE,
    emi_amount NUMERIC(14,2) DEFAULT 0,
    principal_component NUMERIC(14,2) DEFAULT 0,
    interest_component NUMERIC(14,2) DEFAULT 0,
    paid_amount NUMERIC(14,2) DEFAULT 0,
    paid_date DATE,
    payment_mode TEXT,
    payment_reference TEXT,
    penalty_amount NUMERIC(14,2) DEFAULT 0,
    penalty_reason TEXT,
    repayment_status TEXT NOT NULL DEFAULT 'pending' CHECK (repayment_status IN ('pending', 'paid', 'partial', 'overdue', 'waived')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'reversed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_credit_bureau (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    bureau_name TEXT NOT NULL,
    bureau_report_id TEXT,
    credit_score INT,
    total_accounts INT,
    active_accounts INT,
    closed_accounts INT,
    overdue_accounts INT,
    total_credit_limit NUMERIC(14,2),
    total_balance NUMERIC(14,2),
    total_monthly_obligations NUMERIC(14,2),
    recent_enquiries INT,
    report_date DATE,
    report_valid_until DATE,
    report_file_url TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_emi_calculations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    lender_id UUID,
    loan_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    interest_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
    tenure_months INT NOT NULL DEFAULT 0,
    calculated_emi NUMERIC(14,2) DEFAULT 0,
    total_interest NUMERIC(14,2) DEFAULT 0,
    total_payment NUMERIC(14,2) DEFAULT 0,
    processing_fee NUMERIC(14,2) DEFAULT 0,
    amortization_schedule JSONB,
    calculation_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    lender_id UUID NOT NULL,
    application_number TEXT NOT NULL,
    requested_amount NUMERIC(14,2) DEFAULT 0,
    requested_tenure INT,
    purpose TEXT,
    monthly_income NUMERIC(14,2),
    employment_type TEXT,
    employer_name TEXT,
    documents_submitted TEXT,
    application_status TEXT NOT NULL DEFAULT 'draft' CHECK (application_status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected')),
    approved_amount NUMERIC(14,2) DEFAULT 0,
    approved_tenure INT,
    approved_interest_rate NUMERIC(5,2),
    rejection_reason TEXT,
    submitted_date DATE,
    approved_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_guarantors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    loan_id UUID NOT NULL,
    guarantor_name TEXT NOT NULL,
    relationship TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    address TEXT,
    monthly_income NUMERIC(14,2),
    employment_type TEXT,
    employer_name TEXT,
    credit_score INT,
    documents_submitted TEXT,
    guarantor_status TEXT NOT NULL DEFAULT 'pending' CHECK (guarantor_status IN ('pending', 'approved', 'rejected')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_collateral (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    loan_id UUID NOT NULL,
    collateral_type TEXT NOT NULL,
    description TEXT,
    estimated_value NUMERIC(14,2),
    valuation_date DATE,
    valuation_report_url TEXT,
    insurance_policy_number TEXT,
    insurance_amount NUMERIC(14,2),
    collateral_status TEXT NOT NULL DEFAULT 'pending' CHECK (collateral_status IN ('pending', 'verified', 'rejected', 'released')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'released')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_npa_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    loan_id UUID NOT NULL,
    days_past_due INT DEFAULT 0,
    overdue_amount NUMERIC(14,2) DEFAULT 0,
    overdue_emi_count INT DEFAULT 0,
    last_payment_date DATE,
    recovery_attempts INT DEFAULT 0,
    recovery_status TEXT NOT NULL DEFAULT 'current' CHECK (recovery_status IN ('current', 'warning', 'npa', 'legal', 'written_off', 'recovered')),
    legal_notice_date DATE,
    legal_notice_sent BOOLEAN DEFAULT FALSE,
    settlement_offered BOOLEAN DEFAULT FALSE,
    settlement_amount NUMERIC(14,2),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_settlement_offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    loan_id UUID NOT NULL,
    offer_date DATE,
    original_amount NUMERIC(14,2) DEFAULT 0,
    settlement_amount NUMERIC(14,2) DEFAULT 0,
    discount_amount NUMERIC(14,2) DEFAULT 0,
    discount_percent NUMERIC(5,2),
    payment_deadline DATE,
    offer_status TEXT NOT NULL DEFAULT 'pending' CHECK (offer_status IN ('pending', 'accepted', 'rejected', 'expired')),
    accepted_date DATE,
    settled_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS financing_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    report_name TEXT NOT NULL,
    report_period TEXT,
    report_type TEXT,
    total_loans INT DEFAULT 0,
    total_disbursed NUMERIC(14,2) DEFAULT 0,
    total_outstanding NUMERIC(14,2) DEFAULT 0,
    total_repayments NUMERIC(14,2) DEFAULT 0,
    overdue_amount NUMERIC(14,2) DEFAULT 0,
    npa_count INT DEFAULT 0,
    npa_amount NUMERIC(14,2) DEFAULT 0,
    average_loan_amount NUMERIC(14,2),
    average_tenure NUMERIC(5,2),
    generated_by UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_financing_lenders ON financing_lenders(tenant_id);
CREATE INDEX idx_financing_eligibility ON financing_eligibility(tenant_id);
CREATE INDEX idx_financing_loans ON financing_loans(tenant_id);
CREATE INDEX idx_financing_repayments ON financing_repayments(tenant_id);
CREATE INDEX idx_financing_credit_bureau ON financing_credit_bureau(tenant_id);
CREATE INDEX idx_financing_emi_calculations ON financing_emi_calculations(tenant_id);
CREATE INDEX idx_financing_applications ON financing_applications(tenant_id);
CREATE INDEX idx_financing_guarantors ON financing_guarantors(tenant_id);
CREATE INDEX idx_financing_collateral ON financing_collateral(tenant_id);
CREATE INDEX idx_financing_npa ON financing_npa_tracking(tenant_id);
CREATE INDEX idx_financing_settlement_offers ON financing_settlement_offers(tenant_id);
CREATE INDEX idx_financing_reports ON financing_reports(tenant_id);

ALTER TABLE financing_lenders ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_lenders FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_eligibility ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_eligibility FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_loans FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_repayments ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_repayments FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_credit_bureau ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_credit_bureau FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_emi_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_emi_calculations FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_applications FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_guarantors ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_guarantors FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_collateral ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_collateral FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_npa_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_npa_tracking FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_settlement_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_settlement_offers FORCE ROW LEVEL SECURITY;
ALTER TABLE financing_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE financing_reports FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_financing_lenders ON financing_lenders USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_eligibility ON financing_eligibility USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_loans ON financing_loans USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_repayments ON financing_repayments USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_credit_bureau ON financing_credit_bureau USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_emi_calculations ON financing_emi_calculations USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_applications ON financing_applications USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_guarantors ON financing_guarantors USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_collateral ON financing_collateral USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_npa ON financing_npa_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_settlement_offers ON financing_settlement_offers USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_financing_reports ON financing_reports USING (tenant_id = current_setting('app.current_tenant')::UUID);
