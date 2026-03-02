-- Billing: invoices, invoice_items, payments, insurance_claims
CREATE TABLE invoices (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    invoice_number  VARCHAR(50) NOT NULL,
    patient_id      UUID NOT NULL,
    invoice_date    DATE NOT NULL,
    due_date        DATE NOT NULL,
    subtotal        BIGINT NOT NULL DEFAULT 0,
    tax_amount      BIGINT NOT NULL DEFAULT 0,
    discount_amount BIGINT NOT NULL DEFAULT 0,
    total_amount    BIGINT NOT NULL DEFAULT 0,
    amount_paid     BIGINT NOT NULL DEFAULT 0,
    balance_due     BIGINT NOT NULL DEFAULT 0,
    status          VARCHAR(20) NOT NULL DEFAULT 'draft',
    currency        VARCHAR(3) NOT NULL DEFAULT 'INR',
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    created_by      UUID,
    updated_by      UUID,
    UNIQUE(tenant_id, invoice_number)
);

CREATE TABLE invoice_items (
    id              VARCHAR(50) NOT NULL,
    invoice_id      UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    tenant_id       UUID NOT NULL,
    description     TEXT NOT NULL,
    quantity        BIGINT NOT NULL,
    unit_price      BIGINT NOT NULL,
    tax_percent     BIGINT NOT NULL DEFAULT 0,
    tax_amount      BIGINT NOT NULL DEFAULT 0,
    discount_amount BIGINT NOT NULL DEFAULT 0,
    total           BIGINT NOT NULL DEFAULT 0,
    PRIMARY KEY (invoice_id, id)
);

CREATE TABLE payments (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id      UUID NOT NULL,
    invoice_id     UUID NOT NULL REFERENCES invoices(id),
    patient_id     UUID NOT NULL,
    amount         BIGINT NOT NULL,
    method         VARCHAR(20) NOT NULL,
    transaction_id VARCHAR(100),
    payment_date   DATE NOT NULL,
    status         VARCHAR(20) NOT NULL DEFAULT 'completed',
    refund_amount  BIGINT NOT NULL DEFAULT 0,
    refund_reason  TEXT,
    notes          TEXT,
    created_at     TIMESTAMPTZ DEFAULT NOW(),
    created_by     UUID
);

CREATE TABLE insurance_claims (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL,
    claim_number        VARCHAR(50) NOT NULL,
    patient_id          UUID NOT NULL,
    insurance_policy_id VARCHAR(100) NOT NULL,
    claim_amount        BIGINT NOT NULL,
    approved_amount     BIGINT NOT NULL DEFAULT 0,
    status              VARCHAR(20) NOT NULL DEFAULT 'draft',
    submission_date     VARCHAR(10),
    approval_date       VARCHAR(10),
    rejection_reason    TEXT,
    resubmission_count  INTEGER NOT NULL DEFAULT 0,
    notes               TEXT,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW(),
    created_by          UUID,
    updated_by          UUID,
    UNIQUE(tenant_id, claim_number)
);

-- Indexes
CREATE INDEX idx_invoices_tenant ON invoices(tenant_id);
CREATE INDEX idx_invoices_patient ON invoices(tenant_id, patient_id);
CREATE INDEX idx_invoices_status ON invoices(tenant_id, status);
CREATE INDEX idx_payments_tenant ON payments(tenant_id);
CREATE INDEX idx_payments_invoice ON payments(tenant_id, invoice_id);
CREATE INDEX idx_insurance_claims_tenant ON insurance_claims(tenant_id);
CREATE INDEX idx_insurance_claims_patient ON insurance_claims(tenant_id, patient_id);

-- RLS
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY invoices_tenant_isolation ON invoices
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY invoice_items_tenant_isolation ON invoice_items
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY payments_tenant_isolation ON payments
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY insurance_claims_tenant_isolation ON insurance_claims
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
