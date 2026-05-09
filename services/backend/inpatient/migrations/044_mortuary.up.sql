-- v0.45 Mortuary & Forensics

-- 01 Mortuary Registration
CREATE TABLE IF NOT EXISTS mortuary_registration (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    deceased_name TEXT NOT NULL,
    age INT,
    gender TEXT,
    date_of_death TIMESTAMPTZ,
    time_of_death TIMESTAMPTZ,
    place_of_death TEXT,
    cause_of_death TEXT,
    body_received_at TIMESTAMPTZ,
    received_by UUID,
    next_of_kin_name TEXT,
    next_of_kin_phone TEXT,
    next_of_kin_relation TEXT,
    police_case_number TEXT,
    is_forensic_case BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'admitted' CHECK (status IN ('admitted', 'identified', 'post_mortem', 'released', 'buried')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Body Identification
CREATE TABLE IF NOT EXISTS mortuary_identification (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    registration_id UUID,
    identified_by TEXT,
    identification_date TIMESTAMPTZ,
    id_document_type TEXT,
    id_document_number TEXT,
    identification_method TEXT,
    witness_name TEXT,
    witness_phone TEXT,
    police_officer_name TEXT,
    police_station TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'disputed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Post-mortem Scheduling
CREATE TABLE IF NOT EXISTS mortuary_post_mortem (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    registration_id UUID,
    scheduled_date TIMESTAMPTZ,
    doctor_id UUID,
    assistant_doctor_id UUID,
    mortuary_number TEXT,
    examination_type TEXT,
    findings_summary TEXT,
    cause_of_death_confirmed TEXT,
    samples_collected TEXT[],
    report_issued BOOLEAN DEFAULT FALSE,
    report_date TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'report_pending')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Forensic Cases
CREATE TABLE IF NOT EXISTS mortuary_forensic (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    registration_id UUID,
    case_number TEXT NOT NULL,
    fir_number TEXT,
    police_station TEXT,
    investigating_officer TEXT,
    officer_phone TEXT,
    crime_type TEXT,
    crime_location TEXT,
    custody_from TIMESTAMPTZ,
    custody_to TIMESTAMPTZ,
    court_orders TEXT[],
    exhibit_items TEXT[],
    status TEXT NOT NULL DEFAULT 'under_investigation' CHECK (status IN ('under_investigation', 'court_pending', 'cleared', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Organ Donation
CREATE TABLE IF NOT EXISTS mortuary_organ_donation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    registration_id UUID,
    donor_consent BOOLEAN,
    consent_document_url TEXT,
    next_of_kin_consent BOOLEAN,
    organs_donated TEXT[],
    recipient_hospital TEXT,
    transplant_coordinator TEXT,
    retrieval_team TEXT,
    retrieval_time TIMESTAMPTZ,
    preservation_method TEXT,
    status TEXT NOT NULL DEFAULT 'consent_pending' CHECK (status IN ('consent_pending', 'consent_given', 'retrieval_scheduled', 'retrieved', 'transplanted')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Death Certificates
CREATE TABLE IF NOT EXISTS mortuary_death_certificate (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    registration_id UUID,
    certificate_number TEXT,
    issue_date TIMESTAMPTZ,
    issued_by UUID,
    cause_of_death_line_1 TEXT,
    cause_of_death_line_2 TEXT,
    manner_of_death TEXT,
    place_of_death TEXT,
    informant_name TEXT,
    informant_relation TEXT,
    informant_address TEXT,
    is_delayed_registration BOOLEAN DEFAULT FALSE,
    delay_reason TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'issued', 'corrected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Coroner Integration
CREATE TABLE IF NOT EXISTS mortuary_coroner (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    registration_id UUID,
    coroner_name TEXT,
    coroner_jurisdiction TEXT,
    inquest_ordered BOOLEAN DEFAULT FALSE,
    inquest_date TIMESTAMPTZ,
    inquest_findings TEXT,
    verdict TEXT,
    recommendations TEXT[],
    body_release_approved BOOLEAN DEFAULT FALSE,
    release_date TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'inquest_scheduled', 'inquest_held', 'verdict_given', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Body Release
CREATE TABLE IF NOT EXISTS mortuary_body_release (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    registration_id UUID,
    released_to_name TEXT NOT NULL,
    released_to_relation TEXT,
    released_to_id_type TEXT,
    released_to_id_number TEXT,
    release_date TIMESTAMPTZ,
    released_by UUID,
    transport_arranged BOOLEAN DEFAULT FALSE,
    transport_provider TEXT,
    destination TEXT,
    handover_signature_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'released', 'acknowledged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Mortuary Inventory
CREATE TABLE IF NOT EXISTS mortuary_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    item_name TEXT NOT NULL,
    item_category TEXT,
    quantity INT DEFAULT 0,
    unit TEXT,
    storage_location TEXT,
    expiry_date TIMESTAMPTZ,
    reorder_level INT,
    supplier TEXT,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'low_stock', 'expired', 'discarded')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Mortuary Staff
CREATE TABLE IF NOT EXISTS mortuary_staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    staff_id UUID,
    staff_name TEXT NOT NULL,
    designation TEXT,
    qualification TEXT,
    license_number TEXT,
    license_expiry TIMESTAMPTZ,
    shift TEXT,
    contact_number TEXT,
    is_on_call BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Mortuary Audit
CREATE TABLE IF NOT EXISTS mortuary_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    audit_date TIMESTAMPTZ,
    auditor TEXT,
    bodies_count INT,
    bodies_verified INT,
    discrepancies_found TEXT[],
    corrective_actions TEXT[],
    temperature_check BOOLEAN,
    hygiene_check BOOLEAN,
    security_check BOOLEAN,
    next_audit_due TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'follow_up')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Mortuary Reports
CREATE TABLE IF NOT EXISTS mortuary_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    report_name TEXT NOT NULL,
    report_period TEXT,
    total_admissions INT,
    total_releases INT,
    forensic_cases INT,
    organ_donations INT,
    pending_post_mortems INT,
    average_stay_hours INT,
    compliance_score NUMERIC(5,2),
    findings TEXT[],
    recommendations TEXT[],
    generated_by UUID,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_mortuary_reg ON mortuary_registration(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_ident ON mortuary_identification(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_pm ON mortuary_post_mortem(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_forensic ON mortuary_forensic(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_organ ON mortuary_organ_donation(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_cert ON mortuary_death_certificate(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_coroner ON mortuary_coroner(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_release ON mortuary_body_release(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_inventory ON mortuary_inventory(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_staff ON mortuary_staff(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_audit ON mortuary_audit(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mortuary_reports ON mortuary_reports(tenant_id);
