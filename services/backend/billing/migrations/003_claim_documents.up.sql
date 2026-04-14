-- Claim document metadata table
CREATE TABLE claim_documents (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id      UUID NOT NULL,
    claim_id       UUID NOT NULL,
    document_type  VARCHAR(50) NOT NULL,
    file_name      VARCHAR(255) NOT NULL,
    file_url       TEXT NOT NULL,
    storage_path   TEXT NOT NULL,
    description    TEXT,
    uploaded_at    TIMESTAMPTZ DEFAULT NOW(),
    uploaded_by    UUID
);

CREATE INDEX idx_claim_documents_claim ON claim_documents(tenant_id, claim_id);

ALTER TABLE claim_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY claim_documents_tenant_isolation ON claim_documents
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
