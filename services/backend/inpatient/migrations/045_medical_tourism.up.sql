-- v0.46 Medical Tourism

-- 01 International Patients
CREATE TABLE IF NOT EXISTS medical_tourism_patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_name TEXT NOT NULL,
    passport_number TEXT,
    nationality TEXT,
    date_of_birth DATE,
    gender TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    home_address TEXT,
    local_address TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    referral_source TEXT,
    agent_id UUID,
    package_id UUID,
    visa_status TEXT NOT NULL DEFAULT 'not_required' CHECK (visa_status IN ('not_required', 'required', 'applied', 'approved', 'rejected')),
    treatment_status TEXT NOT NULL DEFAULT 'enquiry' CHECK (treatment_status IN ('enquiry', 'confirmed', 'in_treatment', 'completed', 'follow_up')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Treatment Packages
CREATE TABLE IF NOT EXISTS medical_tourism_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    package_name TEXT NOT NULL,
    package_code TEXT,
    description TEXT,
    department TEXT,
    procedures_included TEXT[],
    duration_days INT,
    base_cost NUMERIC(14,2),
    currency TEXT DEFAULT 'USD',
    inclusions TEXT[],
    exclusions TEXT[],
    terms_conditions TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Visa Assistance
CREATE TABLE IF NOT EXISTS medical_tourism_visa (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    visa_type TEXT,
    passport_number TEXT,
    passport_expiry DATE,
    visa_application_date DATE,
    visa_issue_date DATE,
    visa_expiry_date DATE,
    visa_number TEXT,
    medical_invitation_letter_url TEXT,
    hospital_letter_issued_by UUID,
    embassy_name TEXT,
    application_status TEXT NOT NULL DEFAULT 'pending' CHECK (application_status IN ('pending', 'documents_required', 'submitted', 'approved', 'rejected')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Interpreter Services
CREATE TABLE IF NOT EXISTS medical_tourism_interpreters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    interpreter_name TEXT NOT NULL,
    languages TEXT[],
    assignment_date DATE,
    assignment_start TIMESTAMPTZ,
    assignment_end TIMESTAMPTZ,
    department TEXT,
    cost_per_hour NUMERIC(10,2),
    total_cost NUMERIC(10,2),
    feedback_rating INT,
    feedback_notes TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Airport Transfers
CREATE TABLE IF NOT EXISTS medical_tourism_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    transfer_type TEXT NOT NULL CHECK (transfer_type IN ('arrival', 'departure', 'inter_hospital')),
    pickup_location TEXT,
    drop_location TEXT,
    scheduled_datetime TIMESTAMPTZ,
    actual_datetime TIMESTAMPTZ,
    vehicle_type TEXT,
    driver_name TEXT,
    driver_phone TEXT,
    vehicle_number TEXT,
    cost NUMERIC(10,2),
    currency TEXT DEFAULT 'USD',
    is_wheelchair_accessible BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Accommodation
CREATE TABLE IF NOT EXISTS medical_tourism_accommodation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    property_name TEXT,
    property_type TEXT,
    room_number TEXT,
    check_in DATE,
    check_out DATE,
    nightly_rate NUMERIC(10,2),
    total_cost NUMERIC(10,2),
    currency TEXT DEFAULT 'USD',
    distance_from_hospital_km NUMERIC(5,2),
    amenities TEXT[],
    caregiver_rooms INT,
    status TEXT NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'checked_in', 'checked_out', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 International Billing
CREATE TABLE IF NOT EXISTS medical_tourism_billing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    invoice_number TEXT,
    invoice_date DATE,
    due_date DATE,
    treatment_cost NUMERIC(14,2),
    accommodation_cost NUMERIC(14,2),
    transport_cost NUMERIC(14,2),
    interpreter_cost NUMERIC(14,2),
    other_charges NUMERIC(14,2),
    discount_amount NUMERIC(14,2),
    tax_amount NUMERIC(14,2),
    total_amount NUMERIC(14,2),
    currency TEXT DEFAULT 'USD',
    exchange_rate NUMERIC(10,4),
    amount_in_inr NUMERIC(14,2),
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'paid', 'refunded', 'overdue')),
    payment_method TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Insurance Coordination
CREATE TABLE IF NOT EXISTS medical_tourism_insurance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    insurance_company TEXT,
    policy_number TEXT,
    policy_type TEXT,
    coverage_amount NUMERIC(14,2),
    currency TEXT DEFAULT 'USD',
    pre_auth_number TEXT,
    pre_auth_amount NUMERIC(14,2),
    pre_auth_status TEXT NOT NULL DEFAULT 'not_required' CHECK (pre_auth_status IN ('not_required', 'pending', 'approved', 'rejected')),
    claim_number TEXT,
    claim_status TEXT NOT NULL DEFAULT 'not_filed' CHECK (claim_status IN ('not_filed', 'filed', 'under_review', 'approved', 'rejected')),
    settled_amount NUMERIC(14,2),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Patient Feedback
CREATE TABLE IF NOT EXISTS medical_tourism_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    overall_rating INT,
    treatment_rating INT,
    accommodation_rating INT,
    transport_rating INT,
    interpreter_rating INT,
    staff_rating INT,
    feedback_text TEXT,
    would_recommend BOOLEAN,
    testimonial_consent BOOLEAN DEFAULT FALSE,
    testimonial_text TEXT,
    follow_up_required BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'reviewed', 'action_taken', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Partner Agents
CREATE TABLE IF NOT EXISTS medical_tourism_agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    agent_company_name TEXT NOT NULL,
    agent_contact_name TEXT,
    agent_email TEXT,
    agent_phone TEXT,
    country TEXT,
    city TEXT,
    commission_rate NUMERIC(5,2),
    commission_type TEXT,
    patients_referred INT DEFAULT 0,
    total_revenue NUMERIC(14,2),
    agreement_start DATE,
    agreement_end DATE,
    agreement_document_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Caregivers
CREATE TABLE IF NOT EXISTS medical_tourism_caregivers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    caregiver_name TEXT NOT NULL,
    relationship TEXT,
    passport_number TEXT,
    nationality TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    accommodation_id UUID,
    visa_status TEXT,
    arrival_date DATE,
    departure_date DATE,
    is_primary_caregiver BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Analytics Reports
CREATE TABLE IF NOT EXISTS medical_tourism_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    report_name TEXT NOT NULL,
    report_period TEXT,
    total_patients INT,
    total_revenue NUMERIC(14,2),
    total_revenue_inr NUMERIC(14,2),
    patients_by_country JSONB,
    patients_by_treatment JSONB,
    average_package_cost NUMERIC(14,2),
    average_length_of_stay_days INT,
    satisfaction_score NUMERIC(3,2),
    top_referring_agents JSONB,
    top_packages JSONB,
    generated_by UUID,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS
ALTER TABLE medical_tourism_patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_patients FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_packages FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_visa ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_visa FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_interpreters ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_interpreters FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_transfers FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_accommodation ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_accommodation FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_billing ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_billing FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_insurance ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_insurance FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_feedback FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_agents FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_caregivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_caregivers FORCE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_tourism_reports FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON medical_tourism_patients USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_packages USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_visa USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_interpreters USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_transfers USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_accommodation USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_billing USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_insurance USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_feedback USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_agents USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_caregivers USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medical_tourism_reports USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_medtour_patients ON medical_tourism_patients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_packages ON medical_tourism_packages(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_visa ON medical_tourism_visa(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_interpreters ON medical_tourism_interpreters(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_transfers ON medical_tourism_transfers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_accommodation ON medical_tourism_accommodation(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_billing ON medical_tourism_billing(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_insurance ON medical_tourism_insurance(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_feedback ON medical_tourism_feedback(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_agents ON medical_tourism_agents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_caregivers ON medical_tourism_caregivers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medtour_reports ON medical_tourism_reports(tenant_id);

-- updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_medtour_patients_updated_at BEFORE UPDATE ON medical_tourism_patients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_packages_updated_at BEFORE UPDATE ON medical_tourism_packages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_visa_updated_at BEFORE UPDATE ON medical_tourism_visa FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_interpreters_updated_at BEFORE UPDATE ON medical_tourism_interpreters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_transfers_updated_at BEFORE UPDATE ON medical_tourism_transfers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_accommodation_updated_at BEFORE UPDATE ON medical_tourism_accommodation FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_billing_updated_at BEFORE UPDATE ON medical_tourism_billing FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_insurance_updated_at BEFORE UPDATE ON medical_tourism_insurance FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_feedback_updated_at BEFORE UPDATE ON medical_tourism_feedback FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_agents_updated_at BEFORE UPDATE ON medical_tourism_agents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_caregivers_updated_at BEFORE UPDATE ON medical_tourism_caregivers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medtour_reports_updated_at BEFORE UPDATE ON medical_tourism_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
