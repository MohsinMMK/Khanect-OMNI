-- v0.48 Insurance TPA Deep

CREATE TABLE IF NOT EXISTS insurance_tpa_masters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_name TEXT NOT NULL,
    tpa_code TEXT,
    license_number TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    pincode TEXT,
    contact_person TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    agreement_start_date DATE,
    agreement_end_date DATE,
    commission_rate NUMERIC(5,2),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    claim_number TEXT NOT NULL,
    policy_number TEXT,
    claim_type TEXT NOT NULL,
    claim_amount NUMERIC(14,2) DEFAULT 0,
    approved_amount NUMERIC(14,2) DEFAULT 0,
    paid_amount NUMERIC(14,2) DEFAULT 0,
    deductible_amount NUMERIC(14,2) DEFAULT 0,
    co_pay_amount NUMERIC(14,2) DEFAULT 0,
    admission_date DATE,
    discharge_date DATE,
    diagnosis TEXT,
    treatment_details TEXT,
    documents_submitted TEXT,
    claim_status TEXT NOT NULL DEFAULT 'draft' CHECK (claim_status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected', 'settled')),
    rejection_reason TEXT,
    submitted_date DATE,
    approved_date DATE,
    settled_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_preauth (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    preauth_number TEXT NOT NULL,
    policy_number TEXT,
    requested_amount NUMERIC(14,2) DEFAULT 0,
    approved_amount NUMERIC(14,2) DEFAULT 0,
    treatment_type TEXT,
    estimated_days INT,
    doctor_name TEXT,
    doctor_remarks TEXT,
    documents_attached TEXT,
    preauth_status TEXT NOT NULL DEFAULT 'pending' CHECK (preauth_status IN ('pending', 'approved', 'rejected', 'enhancement')),
    rejection_reason TEXT,
    requested_date DATE,
    approved_date DATE,
    validity_end_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_cashless (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    hospital_id UUID,
    card_number TEXT,
    policy_number TEXT,
    emp_id TEXT,
    admission_date DATE,
    estimated_amount NUMERIC(14,2) DEFAULT 0,
    approved_amount NUMERIC(14,2) DEFAULT 0,
    discharge_approved BOOLEAN DEFAULT FALSE,
    final_bill_amount NUMERIC(14,2) DEFAULT 0,
    settled_amount NUMERIC(14,2) DEFAULT 0,
    cashless_status TEXT NOT NULL DEFAULT 'initiated' CHECK (cashless_status IN ('initiated', 'approved', 'discharge_approved', 'settled', 'rejected')),
    rejection_reason TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_denials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    claim_id UUID,
    preauth_id UUID,
    denial_code TEXT,
    denial_reason TEXT NOT NULL,
    denial_category TEXT,
    remedy_action TEXT,
    appeal_filed BOOLEAN DEFAULT FALSE,
    appeal_date DATE,
    appeal_outcome TEXT,
    final_status TEXT NOT NULL DEFAULT 'open' CHECK (final_status IN ('open', 'appealed', 'resolved', 'escalated')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_settlements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    claim_id UUID NOT NULL,
    settlement_number TEXT,
    billed_amount NUMERIC(14,2) DEFAULT 0,
    approved_amount NUMERIC(14,2) DEFAULT 0,
    tds_amount NUMERIC(14,2) DEFAULT 0,
    net_payable NUMERIC(14,2) DEFAULT 0,
    paid_amount NUMERIC(14,2) DEFAULT 0,
    payment_date DATE,
    payment_mode TEXT,
    payment_reference TEXT,
    utr_number TEXT,
    reconciliation_status TEXT NOT NULL DEFAULT 'pending' CHECK (reconciliation_status IN ('pending', 'matched', 'mismatch', 'resolved')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'reconciled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    policy_number TEXT NOT NULL,
    policy_holder_name TEXT,
    policy_type TEXT,
    sum_insured NUMERIC(14,2) DEFAULT 0,
    premium_amount NUMERIC(14,2) DEFAULT 0,
    policy_start_date DATE,
    policy_end_date DATE,
    waiting_period_days INT,
    pre_existing_disease_cover BOOLEAN DEFAULT FALSE,
    maternity_cover BOOLEAN DEFAULT FALSE,
    day_care_cover BOOLEAN DEFAULT FALSE,
    opd_cover BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_network_hospitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    hospital_name TEXT NOT NULL,
    hospital_code TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    contact_person TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    agreement_type TEXT,
    agreed_tariff_category TEXT,
    discount_percentage NUMERIC(5,2),
    is_active BOOLEAN DEFAULT TRUE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_grievances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    patient_id UUID,
    claim_id UUID,
    grievance_number TEXT NOT NULL,
    grievance_type TEXT,
    description TEXT NOT NULL,
    expected_resolution TEXT,
    assigned_to TEXT,
    resolution TEXT,
    resolution_date DATE,
    escalation_level INT DEFAULT 0,
    grievance_status TEXT NOT NULL DEFAULT 'open' CHECK (grievance_status IN ('open', 'in_progress', 'resolved', 'escalated', 'closed')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_reconciliation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    reconciliation_period TEXT,
    total_claims INT DEFAULT 0,
    total_billed NUMERIC(14,2) DEFAULT 0,
    total_approved NUMERIC(14,2) DEFAULT 0,
    total_paid NUMERIC(14,2) DEFAULT 0,
    difference_amount NUMERIC(14,2) DEFAULT 0,
    matched_count INT DEFAULT 0,
    mismatch_count INT DEFAULT 0,
    reconciliation_notes TEXT,
    finalized_by UUID,
    finalized_date DATE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'finalized')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    claim_id UUID,
    document_type TEXT NOT NULL,
    document_name TEXT,
    file_url TEXT,
    uploaded_by UUID,
    uploaded_date DATE,
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_tpa_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tpa_id UUID NOT NULL,
    report_name TEXT NOT NULL,
    report_period TEXT,
    report_type TEXT,
    total_claims INT DEFAULT 0,
    approved_claims INT DEFAULT 0,
    rejected_claims INT DEFAULT 0,
    pending_claims INT DEFAULT 0,
    total_billed NUMERIC(14,2) DEFAULT 0,
    total_settled NUMERIC(14,2) DEFAULT 0,
    average_tat_days NUMERIC(5,2),
    claim_ratio NUMERIC(5,2),
    generated_by UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_insurance_tpa_masters ON insurance_tpa_masters(tenant_id);
CREATE INDEX idx_insurance_tpa_claims ON insurance_tpa_claims(tenant_id);
CREATE INDEX idx_insurance_tpa_preauth ON insurance_tpa_preauth(tenant_id);
CREATE INDEX idx_insurance_tpa_cashless ON insurance_tpa_cashless(tenant_id);
CREATE INDEX idx_insurance_tpa_denials ON insurance_tpa_denials(tenant_id);
CREATE INDEX idx_insurance_tpa_settlements ON insurance_tpa_settlements(tenant_id);
CREATE INDEX idx_insurance_tpa_policies ON insurance_tpa_policies(tenant_id);
CREATE INDEX idx_insurance_tpa_network ON insurance_tpa_network_hospitals(tenant_id);
CREATE INDEX idx_insurance_tpa_grievances ON insurance_tpa_grievances(tenant_id);
CREATE INDEX idx_insurance_tpa_reconciliation ON insurance_tpa_reconciliation(tenant_id);
CREATE INDEX idx_insurance_tpa_documents ON insurance_tpa_documents(tenant_id);
CREATE INDEX idx_insurance_tpa_reports ON insurance_tpa_reports(tenant_id);

ALTER TABLE insurance_tpa_masters ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_masters FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_claims FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_preauth ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_preauth FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_cashless ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_cashless FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_denials ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_denials FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_settlements FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_policies FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_network_hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_network_hospitals FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_grievances ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_grievances FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_reconciliation ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_reconciliation FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_documents FORCE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_tpa_reports FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_insurance_tpa_masters ON insurance_tpa_masters USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_claims ON insurance_tpa_claims USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_preauth ON insurance_tpa_preauth USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_cashless ON insurance_tpa_cashless USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_denials ON insurance_tpa_denials USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_settlements ON insurance_tpa_settlements USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_policies ON insurance_tpa_policies USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_network ON insurance_tpa_network_hospitals USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_grievances ON insurance_tpa_grievances USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_reconciliation ON insurance_tpa_reconciliation USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_documents ON insurance_tpa_documents USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_insurance_tpa_reports ON insurance_tpa_reports USING (tenant_id = current_setting('app.current_tenant')::UUID);
