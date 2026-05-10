-- v0.47 Corporate Health & OHC

CREATE TABLE IF NOT EXISTS corporate_clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    company_name TEXT NOT NULL,
    company_code TEXT,
    industry_type TEXT,
    contact_person_name TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    pincode TEXT,
    country TEXT DEFAULT 'India',
    agreement_start_date DATE,
    agreement_end_date DATE,
    contract_value NUMERIC(14,2),
    employee_count INT,
    payment_terms TEXT,
    credit_limit NUMERIC(14,2),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_health_checkups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    checkup_name TEXT NOT NULL,
    checkup_type TEXT NOT NULL,
    package_code TEXT,
    scheduled_date DATE,
    completed_date DATE,
    location TEXT,
    total_employees INT DEFAULT 0,
    completed_count INT DEFAULT 0,
    pending_count INT DEFAULT 0,
    abnormal_count INT DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_pre_employment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    candidate_name TEXT NOT NULL,
    candidate_email TEXT,
    candidate_phone TEXT,
    position_applied TEXT,
    department TEXT,
    screening_date DATE,
    screening_type TEXT,
    medical_fitness_status TEXT,
    drug_test_result TEXT,
    vision_test_result TEXT,
    hearing_test_result TEXT,
    chest_xray_result TEXT,
    ecg_result TEXT,
    overall_status TEXT NOT NULL DEFAULT 'pending' CHECK (overall_status IN ('pending', 'fit', 'unfit', 'conditional')),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_occupational_health (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    employee_id TEXT NOT NULL,
    employee_name TEXT NOT NULL,
    department TEXT,
    designation TEXT,
    work_location TEXT,
    hazard_exposure TEXT,
    ppe_provided TEXT,
    ppe_compliance BOOLEAN DEFAULT FALSE,
    medical_surveillance_due DATE,
    last_medical_exam DATE,
    next_medical_exam DATE,
    fitness_certificate_status TEXT,
    health_risk_level TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'monitoring', 'restricted', 'cleared')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_wellness_programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    program_name TEXT NOT NULL,
    program_type TEXT NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    target_participants INT DEFAULT 0,
    enrolled_count INT DEFAULT 0,
    completed_count INT DEFAULT 0,
    program_cost NUMERIC(14,2),
    facilitator_name TEXT,
    location TEXT,
    status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_group_billing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    invoice_number TEXT NOT NULL,
    invoice_date DATE,
    due_date DATE,
    billing_period_start DATE,
    billing_period_end DATE,
    health_checkup_charges NUMERIC(14,2) DEFAULT 0,
    consultation_charges NUMERIC(14,2) DEFAULT 0,
    procedure_charges NUMERIC(14,2) DEFAULT 0,
    medicine_charges NUMERIC(14,2) DEFAULT 0,
    other_charges NUMERIC(14,2) DEFAULT 0,
    discount_amount NUMERIC(14,2) DEFAULT 0,
    tax_amount NUMERIC(14,2) DEFAULT 0,
    total_amount NUMERIC(14,2) DEFAULT 0,
    amount_paid NUMERIC(14,2) DEFAULT 0,
    balance_due NUMERIC(14,2) DEFAULT 0,
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'paid', 'overdue')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'draft', 'sent', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_health_camps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    camp_name TEXT NOT NULL,
    camp_type TEXT NOT NULL,
    camp_date DATE,
    location TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    total_registrations INT DEFAULT 0,
    attended_count INT DEFAULT 0,
    doctors_assigned INT DEFAULT 0,
    paramedics_assigned INT DEFAULT 0,
    camp_cost NUMERIC(14,2),
    status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_employee_health_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    employee_id TEXT NOT NULL,
    employee_name TEXT NOT NULL,
    gender TEXT,
    date_of_birth DATE,
    blood_group TEXT,
    department TEXT,
    designation TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    known_allergies TEXT,
    chronic_conditions TEXT,
    current_medications TEXT,
    last_checkup_date DATE,
    next_checkup_due DATE,
    bmi NUMERIC(5,2),
    blood_pressure TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'transferred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_safety_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    audit_date DATE,
    auditor_name TEXT,
    audit_type TEXT,
    work_area TEXT,
    findings_count INT DEFAULT 0,
    critical_findings INT DEFAULT 0,
    major_findings INT DEFAULT 0,
    minor_findings INT DEFAULT 0,
    recommendations TEXT,
    corrective_actions TEXT,
    compliance_score NUMERIC(5,2),
    next_audit_due DATE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'overdue')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_vaccination_drives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    vaccine_name TEXT NOT NULL,
    vaccine_type TEXT,
    manufacturer TEXT,
    batch_number TEXT,
    drive_date DATE,
    location TEXT,
    target_count INT DEFAULT 0,
    vaccinated_count INT DEFAULT 0,
    adverse_events_count INT DEFAULT 0,
    conducting_doctor TEXT,
    status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_mental_wellness (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    program_name TEXT NOT NULL,
    program_type TEXT,
    counselor_name TEXT,
    session_count INT DEFAULT 0,
    participants_enrolled INT DEFAULT 0,
    sessions_completed INT DEFAULT 0,
    stress_assessment_score NUMERIC(5,2),
    eap_hotline_number TEXT,
    start_date DATE,
    end_date DATE,
    program_cost NUMERIC(14,2),
    status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS corporate_health_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    client_id UUID NOT NULL,
    report_name TEXT NOT NULL,
    report_period TEXT,
    report_type TEXT,
    total_employees INT DEFAULT 0,
    active_employees INT DEFAULT 0,
    health_checkups_completed INT DEFAULT 0,
    abnormal_results_count INT DEFAULT 0,
    high_risk_employees INT DEFAULT 0,
    wellness_program_participation NUMERIC(5,2),
    vaccination_coverage NUMERIC(5,2),
    total_revenue NUMERIC(14,2),
    outstanding_amount NUMERIC(14,2),
    generated_by UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_corporate_clients ON corporate_clients(tenant_id);
CREATE INDEX idx_corporate_checkups ON corporate_health_checkups(tenant_id);
CREATE INDEX idx_corporate_pre_employment ON corporate_pre_employment(tenant_id);
CREATE INDEX idx_corporate_occupational ON corporate_occupational_health(tenant_id);
CREATE INDEX idx_corporate_wellness ON corporate_wellness_programs(tenant_id);
CREATE INDEX idx_corporate_billing ON corporate_group_billing(tenant_id);
CREATE INDEX idx_corporate_camps ON corporate_health_camps(tenant_id);
CREATE INDEX idx_corporate_employee_records ON corporate_employee_health_records(tenant_id);
CREATE INDEX idx_corporate_safety ON corporate_safety_audits(tenant_id);
CREATE INDEX idx_corporate_vaccination ON corporate_vaccination_drives(tenant_id);
CREATE INDEX idx_corporate_mental ON corporate_mental_wellness(tenant_id);
CREATE INDEX idx_corporate_reports ON corporate_health_reports(tenant_id);

ALTER TABLE corporate_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_clients FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_health_checkups ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_health_checkups FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_pre_employment ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_pre_employment FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_occupational_health ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_occupational_health FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_wellness_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_wellness_programs FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_group_billing ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_group_billing FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_health_camps ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_health_camps FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_employee_health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_employee_health_records FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_safety_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_safety_audits FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_vaccination_drives ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_vaccination_drives FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_mental_wellness ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_mental_wellness FORCE ROW LEVEL SECURITY;
ALTER TABLE corporate_health_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE corporate_health_reports FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_corporate_clients ON corporate_clients USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_checkups ON corporate_health_checkups USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_pre_employment ON corporate_pre_employment USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_occupational ON corporate_occupational_health USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_wellness ON corporate_wellness_programs USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_billing ON corporate_group_billing USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_camps ON corporate_health_camps USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_employee_records ON corporate_employee_health_records USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_safety ON corporate_safety_audits USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_vaccination ON corporate_vaccination_drives USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_mental ON corporate_mental_wellness USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_corporate_reports ON corporate_health_reports USING (tenant_id = current_setting('app.current_tenant')::UUID);
