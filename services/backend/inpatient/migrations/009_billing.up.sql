-- v0.12 Insurance & Billing Automation

-- 01 Insurance Master
CREATE TABLE IF NOT EXISTS insurance_payers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    payer_name TEXT NOT NULL,
    payer_code TEXT NOT NULL,
    contact_phone TEXT,
    contact_email TEXT,
    api_endpoint TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    payer_id UUID NOT NULL REFERENCES insurance_payers(id) ON DELETE CASCADE,
    plan_name TEXT NOT NULL,
    plan_code TEXT NOT NULL,
    coverage_rules JSONB,
    exclusions TEXT[],
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Pre-authorization
CREATE TABLE IF NOT EXISTS pre_authorizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    payer_id UUID NOT NULL REFERENCES insurance_payers(id),
    plan_id UUID NOT NULL REFERENCES insurance_plans(id),
    pre_auth_number TEXT,
    requested_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    approved_amount NUMERIC(12,2),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'expired')),
    validity_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Cashless Claims
CREATE TABLE IF NOT EXISTS cashless_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    pre_auth_id UUID REFERENCES pre_authorizations(id),
    claim_number TEXT NOT NULL,
    claim_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    approved_amount NUMERIC(12,2),
    settlement_amount NUMERIC(12,2),
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'processing', 'approved', 'rejected', 'settled')),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    settled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Reimbursement Claims
CREATE TABLE IF NOT EXISTS reimbursement_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    claim_number TEXT NOT NULL,
    claim_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    documents JSONB,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'approved', 'rejected', 'paid')),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Billing Rules Engine
CREATE TABLE IF NOT EXISTS billing_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    rule_name TEXT NOT NULL,
    service_code TEXT NOT NULL,
    charge_amount NUMERIC(10,2) NOT NULL,
    auto_code TEXT,
    effective_from DATE NOT NULL,
    effective_to DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 GST/Tax Compliance
CREATE TABLE IF NOT EXISTS tax_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tax_name TEXT NOT NULL,
    tax_code TEXT NOT NULL,
    rate_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
    applicable_on TEXT[] NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Invoice Automation
CREATE TABLE IF NOT EXISTS recurring_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    schedule_type TEXT NOT NULL CHECK (schedule_type IN ('weekly', 'monthly', 'quarterly')),
    amount NUMERIC(12,2) NOT NULL,
    next_invoice_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Payment Gateway
CREATE TABLE IF NOT EXISTS payment_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    invoice_id UUID,
    gateway TEXT NOT NULL,
    gateway_transaction_id TEXT,
    amount NUMERIC(12,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR',
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed', 'refunded')),
    payment_method TEXT,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Financial Reporting
CREATE TABLE IF NOT EXISTS financial_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    report_type TEXT NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    report_data JSONB NOT NULL,
    generated_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Cost Center Accounting
CREATE TABLE IF NOT EXISTS cost_centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    center_name TEXT NOT NULL,
    center_type TEXT NOT NULL CHECK (center_type IN ('department', 'doctor', 'service')),
    budget_amount NUMERIC(12,2),
    actual_amount NUMERIC(12,2) DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Billing Reconciliation
CREATE TABLE IF NOT EXISTS billing_reconciliations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    payer_id UUID NOT NULL REFERENCES insurance_payers(id),
    reconciliation_period TEXT NOT NULL,
    internal_total NUMERIC(12,2) NOT NULL DEFAULT 0,
    tpa_total NUMERIC(12,2) NOT NULL DEFAULT 0,
    difference NUMERIC(12,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'matched', 'discrepancy', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_insurance_payers_tenant ON insurance_payers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_insurance_plans_payer ON insurance_plans(payer_id);
CREATE INDEX IF NOT EXISTS idx_pre_auth_patient ON pre_authorizations(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_cashless_claims_patient ON cashless_claims(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_reimbursement_claims_patient ON reimbursement_claims(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_billing_rules_tenant ON billing_rules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_patient ON payment_transactions(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_cost_centers_tenant ON cost_centers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_billing_reconciliations_tenant ON billing_reconciliations(tenant_id);
