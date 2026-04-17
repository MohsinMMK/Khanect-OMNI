-- Add lab-specific columns to fulfillment_queue
ALTER TABLE fulfillment_queue
    ADD COLUMN IF NOT EXISTS ordered_by UUID,
    ADD COLUMN IF NOT EXISTS panel_id UUID,
    ADD COLUMN IF NOT EXISTS panel_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS test_count INTEGER DEFAULT 0;

-- Create lab_results table
CREATE TABLE lab_results (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id            UUID NOT NULL,
    fulfillment_item_id  UUID NOT NULL REFERENCES fulfillment_queue(id) ON DELETE CASCADE,
    patient_id           UUID NOT NULL,
    test_name            VARCHAR(255) NOT NULL,
    test_code            VARCHAR(100),
    value                VARCHAR(100),
    unit                 VARCHAR(50),
    reference_range      VARCHAR(100),
    flag                 VARCHAR(20), -- 'normal' | 'low' | 'high' | 'critical'
    entered_by           UUID,
    entered_at           TIMESTAMPTZ,
    approved_by          UUID,
    approved_at          TIMESTAMPTZ,
    notes                TEXT,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lab_results_fulfillment ON lab_results(fulfillment_item_id);
CREATE INDEX idx_lab_results_patient ON lab_results(tenant_id, patient_id, approved_at);
CREATE INDEX idx_lab_results_tenant ON lab_results(tenant_id);

ALTER TABLE lab_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY lab_results_tenant_isolation ON lab_results
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Create lab_panels table (global/system panels)
CREATE TABLE lab_panels (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id   UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001'::UUID,
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_lab_panels_tenant ON lab_panels(tenant_id);

ALTER TABLE lab_panels ENABLE ROW LEVEL SECURITY;
CREATE POLICY lab_panels_tenant_isolation ON lab_panels
    USING (tenant_id = current_setting('app.current_tenant')::UUID
        OR tenant_id = '00000000-0000-0000-0000-000000000001'::UUID);

-- Create lab_panel_tests table
CREATE TABLE lab_panel_tests (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    panel_id        UUID NOT NULL REFERENCES lab_panels(id) ON DELETE CASCADE,
    tenant_id       UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001'::UUID,
    test_name       VARCHAR(255) NOT NULL,
    test_code       VARCHAR(100),
    unit            VARCHAR(50),
    reference_range VARCHAR(100),
    sort_order      INTEGER DEFAULT 0
);

CREATE INDEX idx_lab_panel_tests_panel ON lab_panel_tests(panel_id);

ALTER TABLE lab_panel_tests ENABLE ROW LEVEL SECURITY;
CREATE POLICY lab_panel_tests_tenant_isolation ON lab_panel_tests
    USING (tenant_id = current_setting('app.current_tenant')::UUID
        OR tenant_id = '00000000-0000-0000-0000-000000000001'::UUID);
