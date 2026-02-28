-- ABDM Adapter Core Tables
-- Phase 17: ABDM Adapter Core Implementation

-- ABHA Records Table
-- Stores patient ABHA (Ayushman Bharat Health Account) linkages
CREATE TABLE abdm_abha_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    abha_number VARCHAR(32) NOT NULL,
    abha_address VARCHAR(64) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- LINKED, UNLINKED, PENDING
    linked_at TIMESTAMP WITH TIME ZONE NOT NULL,
    unlinked_at TIMESTAMP WITH TIME ZONE,
    linked_by UUID NOT NULL,
    kyc_status VARCHAR(20) DEFAULT 'PENDING', -- VERIFIED, PENDING, REJECTED
    profile_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT chk_status CHECK (status IN ('LINKED', 'UNLINKED', 'PENDING')),
    CONSTRAINT chk_kyc_status CHECK (kyc_status IN ('VERIFIED', 'PENDING', 'REJECTED'))
);

-- Indexes for ABHA records
CREATE INDEX idx_abha_tenant ON abdm_abha_records(tenant_id);
CREATE INDEX idx_abha_patient ON abdm_abha_records(patient_id);
CREATE INDEX idx_abha_number ON abdm_abha_records(abha_number);
CREATE UNIQUE INDEX idx_abha_unique_active 
    ON abdm_abha_records(tenant_id, patient_id) 
    WHERE status = 'LINKED';

-- RLS Policies for ABHA records
ALTER TABLE abdm_abha_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY abha_tenant_isolation ON abdm_abha_records
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Consent Artifacts Table
-- Stores immutable consent records for ABDM data exchange
CREATE TABLE abdm_consent_artifacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    abha_address VARCHAR(64) NOT NULL,
    consent_id VARCHAR(64), -- ABDM consent ID (set when granted)
    request_id VARCHAR(64) NOT NULL, -- Our request tracking ID
    status VARCHAR(20) NOT NULL DEFAULT 'REQUESTED', -- REQUESTED, GRANTED, DENIED, REVOKED, EXPIRED
    purpose JSONB NOT NULL,
    hi_types JSONB NOT NULL, -- Array of HI types
    access_mode VARCHAR(10) NOT NULL, -- VIEW, STORE, QUERY
    from_date TIMESTAMP WITH TIME ZONE NOT NULL,
    to_date TIMESTAMP WITH TIME ZONE NOT NULL,
    data_erase_at TIMESTAMP WITH TIME ZONE NOT NULL,
    frequency JSONB NOT NULL,
    granted_at TIMESTAMP WITH TIME ZONE,
    revoked_at TIMESTAMP WITH TIME ZONE,
    denied_at TIMESTAMP WITH TIME ZONE,
    expiry_at TIMESTAMP WITH TIME ZONE,
    abdm_response JSONB, -- Raw ABDM response for audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL,
    
    CONSTRAINT chk_consent_status CHECK (status IN ('REQUESTED', 'GRANTED', 'DENIED', 'REVOKED', 'EXPIRED')),
    CONSTRAINT chk_access_mode CHECK (access_mode IN ('VIEW', 'STORE', 'QUERY'))
);

-- Indexes for consent artifacts
CREATE INDEX idx_consent_tenant ON abdm_consent_artifacts(tenant_id);
CREATE INDEX idx_consent_patient ON abdm_consent_artifacts(patient_id);
CREATE INDEX idx_consent_id ON abdm_consent_artifacts(consent_id) WHERE consent_id IS NOT NULL;
CREATE INDEX idx_consent_request ON abdm_consent_artifacts(request_id);
CREATE INDEX idx_consent_status ON abdm_consent_artifacts(status);
CREATE INDEX idx_consent_dates ON abdm_consent_artifacts(from_date, to_date);
CREATE INDEX idx_consent_active ON abdm_consent_artifacts(tenant_id, patient_id, status) 
    WHERE status IN ('GRANTED', 'REQUESTED');

-- RLS Policies for consent artifacts
ALTER TABLE abdm_consent_artifacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY consent_tenant_isolation ON abdm_consent_artifacts
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Callback Logs Table
-- Stores processed callbacks for idempotency and audit
CREATE TABLE abdm_callback_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    callback_id VARCHAR(64) NOT NULL, -- Original requestId from ABDM
    callback_type VARCHAR(32) NOT NULL, -- HIP_CONSENT, HIP_DATA_REQUEST, HIU_NOTIFY, etc.
    payload JSONB NOT NULL,
    processed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    signature TEXT, -- Callback signature for verification audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT uq_callback_tenant UNIQUE (tenant_id, callback_id)
);

-- Indexes for callback logs
CREATE INDEX idx_callback_tenant ON abdm_callback_logs(tenant_id);
CREATE INDEX idx_callback_id ON abdm_callback_logs(callback_id);
CREATE INDEX idx_callback_type ON abdm_callback_logs(callback_type);
CREATE INDEX idx_callback_created ON abdm_callback_logs(created_at);

-- RLS Policies for callback logs
ALTER TABLE abdm_callback_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY callback_tenant_isolation ON abdm_callback_logs
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Update timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_abha_records_updated_at
    BEFORE UPDATE ON abdm_abha_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_consent_artifacts_updated_at
    BEFORE UPDATE ON abdm_consent_artifacts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE abdm_abha_records IS 'Stores ABHA (Ayushman Bharat Health Account) linkages for patients';
COMMENT ON TABLE abdm_consent_artifacts IS 'Immutable consent artifacts for ABDM data exchange';
COMMENT ON TABLE abdm_callback_logs IS 'Idempotency and audit log for ABDM gateway callbacks';

COMMENT ON COLUMN abdm_consent_artifacts.abdm_response IS 'Raw ABDM response stored for compliance audit';
COMMENT ON COLUMN abdm_callback_logs.callback_id IS 'Original requestId from ABDM gateway for idempotency';
