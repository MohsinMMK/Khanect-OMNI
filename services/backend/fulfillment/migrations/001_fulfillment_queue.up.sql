CREATE TABLE fulfillment_queue (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    type            VARCHAR(20) NOT NULL, -- 'prescription' | 'requisition'
    status          VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending' | 'in_progress' | 'completed' | 'cancelled'
    priority        VARCHAR(20) NOT NULL DEFAULT 'routine', -- 'routine' | 'urgent' | 'stat'
    source_id       VARCHAR(100), -- prescription_id or requisition_id reference
    patient_id      UUID,         -- nullable for requisitions
    patient_name    VARCHAR(255),
    ward_id         UUID,
    ward_name       VARCHAR(255),
    bed_name        VARCHAR(100),
    inventory_id    UUID,         -- linked inventory item (required for requisitions)
    item_name       VARCHAR(255),
    sku             VARCHAR(100),
    quantity        INTEGER NOT NULL DEFAULT 1,
    notes           TEXT,
    assigned_to     UUID,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by      UUID,
    updated_by      UUID
);

CREATE INDEX idx_fulfillment_queue_tenant ON fulfillment_queue(tenant_id);
CREATE INDEX idx_fulfillment_queue_status ON fulfillment_queue(tenant_id, status);
CREATE INDEX idx_fulfillment_queue_type ON fulfillment_queue(tenant_id, type);
CREATE INDEX idx_fulfillment_queue_priority ON fulfillment_queue(tenant_id, priority, created_at ASC);

ALTER TABLE fulfillment_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY fulfillment_queue_tenant_isolation ON fulfillment_queue
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
