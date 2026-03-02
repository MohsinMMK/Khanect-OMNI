-- Inventory management: items, stock adjustments, reorder alerts
CREATE TABLE inventory (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id        UUID NOT NULL,
    name             VARCHAR(255) NOT NULL,
    sku              VARCHAR(100) NOT NULL,
    category         VARCHAR(100) NOT NULL,
    description      TEXT,
    quantity         INTEGER NOT NULL DEFAULT 0,
    unit             VARCHAR(50) NOT NULL,
    reorder_point    INTEGER NOT NULL DEFAULT 0,
    reorder_quantity INTEGER NOT NULL DEFAULT 0,
    location         VARCHAR(100) NOT NULL,
    status           VARCHAR(20) NOT NULL DEFAULT 'active',
    unit_cost        BIGINT,
    supplier_id      VARCHAR(100),
    supplier_name    VARCHAR(255),
    expiry_date      DATE,
    batch_number     VARCHAR(100),
    is_active        BOOLEAN NOT NULL DEFAULT true,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by       UUID,
    updated_by       UUID,
    idempotency_key  VARCHAR(100),
    UNIQUE(tenant_id, sku),
    UNIQUE(tenant_id, idempotency_key)
);

CREATE TABLE stock_adjustments (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id         UUID NOT NULL,
    inventory_id      UUID NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
    previous_quantity INTEGER NOT NULL,
    new_quantity      INTEGER NOT NULL,
    difference        INTEGER NOT NULL,
    reason            VARCHAR(50) NOT NULL,
    notes             TEXT,
    reference_id      VARCHAR(100),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by        UUID
);

CREATE TABLE reorder_alerts (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id                UUID NOT NULL,
    inventory_id             UUID NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
    item_name                VARCHAR(255) NOT NULL,
    sku                      VARCHAR(100) NOT NULL,
    current_quantity         INTEGER NOT NULL,
    reorder_point            INTEGER NOT NULL,
    suggested_order_quantity INTEGER NOT NULL,
    status                   VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    acknowledged_at          TIMESTAMPTZ,
    acknowledged_by          UUID
);

-- Indexes
CREATE INDEX idx_inventory_tenant_id ON inventory(tenant_id);
CREATE INDEX idx_inventory_sku ON inventory(tenant_id, sku);
CREATE INDEX idx_inventory_category ON inventory(tenant_id, category);
CREATE INDEX idx_inventory_location ON inventory(tenant_id, location);
CREATE INDEX idx_inventory_status ON inventory(tenant_id, status);
CREATE INDEX idx_inventory_low_stock ON inventory(tenant_id, quantity, reorder_point)
    WHERE quantity <= reorder_point;
CREATE INDEX idx_stock_adjustments_tenant_id ON stock_adjustments(tenant_id);
CREATE INDEX idx_stock_adjustments_inventory ON stock_adjustments(tenant_id, inventory_id);
CREATE INDEX idx_reorder_alerts_tenant ON reorder_alerts(tenant_id);

-- RLS
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reorder_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY inventory_tenant_isolation ON inventory
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY stock_adjustments_tenant_isolation ON stock_adjustments
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY reorder_alerts_tenant_isolation ON reorder_alerts
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
