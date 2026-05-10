-- v0.22 Home Care & Post-discharge

-- 01 Home Care Bookings
CREATE TABLE IF NOT EXISTS home_care_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    service_type TEXT NOT NULL CHECK (service_type IN ('nursing', 'physio', 'doctor', 'companion')),
    preferred_date DATE,
    preferred_time TIME,
    address TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
    assigned_staff_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Home Nurse Visits
CREATE TABLE IF NOT EXISTS home_nurse_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    booking_id UUID NOT NULL,
    nurse_id UUID NOT NULL,
    visit_date DATE NOT NULL,
    vitals_recorded JSONB,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Home Medicine Delivery
CREATE TABLE IF NOT EXISTS home_medicine_delivery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    prescription_id UUID,
    items JSONB,
    delivery_address TEXT NOT NULL,
    delivery_date DATE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'packed', 'shipped', 'delivered', 'returned')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Home Device Rentals
CREATE TABLE IF NOT EXISTS home_device_rentals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    device_name TEXT NOT NULL,
    device_type TEXT,
    rental_start_date DATE NOT NULL,
    rental_end_date DATE,
    daily_rent NUMERIC(10,2),
    deposit_amount NUMERIC(10,2),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'returned', 'damaged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Home Recovery Tracking
CREATE TABLE IF NOT EXISTS home_recovery_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    recovery_goal TEXT,
    milestone TEXT,
    progress_percent INT CHECK (progress_percent BETWEEN 0 AND 100),
    notes TEXT,
    tracked_by UUID,
    tracked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Home Readmission Alerts
CREATE TABLE IF NOT EXISTS home_readmission_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    risk_score NUMERIC(3,2),
    risk_factors TEXT[],
    recommended_action TEXT,
    is_acknowledged BOOLEAN NOT NULL DEFAULT false,
    acknowledged_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Home Caregivers
CREATE TABLE IF NOT EXISTS home_caregivers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    caregiver_name TEXT NOT NULL,
    relationship TEXT,
    phone TEXT,
    email TEXT,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    access_level TEXT NOT NULL DEFAULT 'view' CHECK (access_level IN ('view', 'update', 'full')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Home Care Plans
CREATE TABLE IF NOT EXISTS home_care_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    plan_name TEXT NOT NULL,
    plan_details JSONB,
    start_date DATE,
    end_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Home Vitals
CREATE TABLE IF NOT EXISTS home_vitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    heart_rate INT,
    blood_pressure_systolic INT,
    blood_pressure_diastolic INT,
    spo2 NUMERIC(5,2),
    temperature NUMERIC(4,2),
    respiratory_rate INT,
    recorded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Home Medication Adherence
CREATE TABLE IF NOT EXISTS home_medication_adherence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    medication_name TEXT NOT NULL,
    prescribed_dose TEXT,
    schedule TEXT,
    taken_at TIMESTAMPTZ[],
    missed_doses INT NOT NULL DEFAULT 0,
    adherence_rate NUMERIC(5,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Home Incidents
CREATE TABLE IF NOT EXISTS home_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    incident_type TEXT NOT NULL,
    description TEXT,
    severity TEXT CHECK (severity IN ('low', 'medium', 'high')),
    reported_by UUID,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'escalated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Home Feedback
CREATE TABLE IF NOT EXISTS home_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    service_type TEXT,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    feedback_text TEXT,
    is_public BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_home_care_bookings ON home_care_bookings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_care_bookings_status ON home_care_bookings(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_home_nurse_visits ON home_nurse_visits(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_nurse_visits_status ON home_nurse_visits(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_home_medicine_delivery ON home_medicine_delivery(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_medicine_delivery_status ON home_medicine_delivery(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_home_device_rentals ON home_device_rentals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_device_rentals_status ON home_device_rentals(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_home_recovery_tracking ON home_recovery_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_readmission_alerts ON home_readmission_alerts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_caregivers ON home_caregivers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_care_plans ON home_care_plans(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_care_plans_status ON home_care_plans(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_home_vitals ON home_vitals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_medication_adherence ON home_medication_adherence(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_incidents ON home_incidents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_incidents_status ON home_incidents(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_home_feedback ON home_feedback(tenant_id);

-- Enable Row Level Security
ALTER TABLE home_care_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_care_bookings FORCE ROW LEVEL SECURITY;
ALTER TABLE home_nurse_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_nurse_visits FORCE ROW LEVEL SECURITY;
ALTER TABLE home_medicine_delivery ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_medicine_delivery FORCE ROW LEVEL SECURITY;
ALTER TABLE home_device_rentals ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_device_rentals FORCE ROW LEVEL SECURITY;
ALTER TABLE home_recovery_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_recovery_tracking FORCE ROW LEVEL SECURITY;
ALTER TABLE home_readmission_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_readmission_alerts FORCE ROW LEVEL SECURITY;
ALTER TABLE home_caregivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_caregivers FORCE ROW LEVEL SECURITY;
ALTER TABLE home_care_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_care_plans FORCE ROW LEVEL SECURITY;
ALTER TABLE home_vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_vitals FORCE ROW LEVEL SECURITY;
ALTER TABLE home_medication_adherence ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_medication_adherence FORCE ROW LEVEL SECURITY;
ALTER TABLE home_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_incidents FORCE ROW LEVEL SECURITY;
ALTER TABLE home_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_feedback FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON home_care_bookings USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_nurse_visits USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_medicine_delivery USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_device_rentals USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_recovery_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_readmission_alerts USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_caregivers USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_care_plans USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_vitals USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_medication_adherence USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_incidents USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON home_feedback USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_home_care_bookings_updated_at BEFORE UPDATE ON home_care_bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_home_nurse_visits_updated_at BEFORE UPDATE ON home_nurse_visits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_home_medicine_delivery_updated_at BEFORE UPDATE ON home_medicine_delivery FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_home_device_rentals_updated_at BEFORE UPDATE ON home_device_rentals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_home_recovery_tracking_updated_at BEFORE UPDATE ON home_recovery_tracking FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_home_readmission_alerts_updated_at BEFORE UPDATE ON home_readmission_alerts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_home_caregivers_updated_at BEFORE UPDATE ON home_caregivers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_home_care_plans_updated_at BEFORE UPDATE ON home_care_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_home_medication_adherence_updated_at BEFORE UPDATE ON home_medication_adherence FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_home_incidents_updated_at BEFORE UPDATE ON home_incidents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_home_feedback_updated_at BEFORE UPDATE ON home_feedback FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
