-- v0.22 Home Care & Post-discharge

-- 01 Home Care Bookings
CREATE TABLE IF NOT EXISTS home_care_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    booking_type TEXT NOT NULL CHECK (booking_type IN ('nurse_visit', 'physio', 'doctor_visit', 'lab_collection', 'medicine_delivery', 'device_rental')),
    scheduled_date TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rescheduled')),
    address TEXT NOT NULL,
    notes TEXT,
    assigned_staff_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Home Nurse Visits
CREATE TABLE IF NOT EXISTS home_nurse_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    booking_id UUID REFERENCES home_care_bookings(id) ON DELETE SET NULL,
    patient_id UUID NOT NULL,
    nurse_id UUID NOT NULL,
    visit_date TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_route', 'arrived', 'in_progress', 'completed', 'cancelled')),
    vitals_recorded JSONB,
    procedures_done TEXT[],
    notes TEXT,
    patient_signature TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Home Medicine Delivery
CREATE TABLE IF NOT EXISTS home_medicine_delivery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    prescription_id UUID,
    delivery_date TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'dispatched', 'in_transit', 'delivered', 'failed')),
    items JSONB NOT NULL DEFAULT '[]',
    delivery_address TEXT NOT NULL,
    delivery_notes TEXT,
    delivered_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Home Device Rentals
CREATE TABLE IF NOT EXISTS home_device_rentals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    device_name TEXT NOT NULL,
    device_type TEXT NOT NULL CHECK (device_type IN ('oxygen_concentrator', 'bp_monitor', 'glucometer', 'nebulizer', 'wheelchair', 'hospital_bed', 'cpap', 'other')),
    rental_start_date DATE NOT NULL,
    rental_end_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'returned', 'overdue', 'damaged', 'lost')),
    daily_rent NUMERIC(10,2) NOT NULL DEFAULT 0,
    deposit_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
    total_paid NUMERIC(10,2) NOT NULL DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Home Recovery Tracking
CREATE TABLE IF NOT EXISTS home_recovery_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    tracking_date DATE NOT NULL,
    recovery_score INT CHECK (recovery_score >= 0 AND recovery_score <= 100),
    mobility_status TEXT CHECK (mobility_status IN ('bedridden', 'wheelchair', 'walker', 'cane', 'independent')),
    pain_level INT CHECK (pain_level >= 0 AND pain_level <= 10),
    wound_healing_status TEXT CHECK (wound_healing_status IN ('excellent', 'good', 'fair', 'poor', 'infected')),
    medication_compliance BOOLEAN,
    follow_up_needed BOOLEAN DEFAULT false,
    notes TEXT,
    recorded_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Home Readmission Alerts
CREATE TABLE IF NOT EXISTS home_readmission_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    alert_type TEXT NOT NULL CHECK (alert_type IN ('vitals_critical', 'medication_missed', 'wound_infection', 'fall_risk', 'depression_screen', 'no_contact', 'appointment_missed')),
    severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'acknowledged', 'resolved', 'escalated')),
    description TEXT NOT NULL,
    triggered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    resolved_by UUID,
    action_taken TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Home Caregivers
CREATE TABLE IF NOT EXISTS home_caregivers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    relationship TEXT NOT NULL CHECK (relationship IN ('spouse', 'child', 'parent', 'sibling', 'friend', 'professional', 'other')),
    patient_id UUID NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    is_emergency_contact BOOLEAN DEFAULT false,
    address TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Home Care Plans
CREATE TABLE IF NOT EXISTS home_care_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    plan_name TEXT NOT NULL,
    plan_type TEXT NOT NULL CHECK (plan_type IN ('post_surgery', 'chronic_disease', 'palliative', 'rehabilitation', 'elderly_care', 'maternal', 'pediatric')),
    start_date DATE NOT NULL,
    end_date DATE,
    goals TEXT[],
    interventions JSONB NOT NULL DEFAULT '[]',
    schedule JSONB NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'completed', 'cancelled')),
    created_by UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Home Vitals
CREATE TABLE IF NOT EXISTS home_vitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    blood_pressure_systolic INT,
    blood_pressure_diastolic INT,
    heart_rate INT,
    respiratory_rate INT,
    temperature NUMERIC(4,1),
    oxygen_saturation NUMERIC(5,2),
    blood_glucose NUMERIC(6,2),
    weight NUMERIC(6,2),
    notes TEXT,
    recorded_by UUID,
    device_id TEXT,
    is_alert_triggered BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Home Medication Adherence
CREATE TABLE IF NOT EXISTS home_medication_adherence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    medication_name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    schedule TEXT NOT NULL,
    scheduled_time TIMESTAMPTZ NOT NULL,
    taken_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'taken', 'missed', 'skipped', 'late')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Home Incidents
CREATE TABLE IF NOT EXISTS home_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    incident_type TEXT NOT NULL CHECK (incident_type IN ('fall', 'medication_error', 'equipment_failure', 'worsening_condition', 'patient_refusal', 'caregiver_issue', 'other')),
    severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'under_review', 'resolved', 'escalated')),
    description TEXT NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    reported_by UUID,
    action_taken TEXT,
    follow_up_required BOOLEAN DEFAULT false,
    follow_up_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Home Feedback
CREATE TABLE IF NOT EXISTS home_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    feedback_type TEXT NOT NULL CHECK (feedback_type IN ('service_quality', 'staff_behavior', 'timeliness', 'equipment', 'overall_experience', 'complaint', 'suggestion')),
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    is_anonymous BOOLEAN DEFAULT false,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'acknowledged', 'addressed', 'closed')),
    response TEXT,
    responded_by UUID,
    responded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_home_care_bookings_tenant ON home_care_bookings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_care_bookings_patient ON home_care_bookings(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_care_bookings_status ON home_care_bookings(status);
CREATE INDEX IF NOT EXISTS idx_home_nurse_visits_tenant ON home_nurse_visits(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_nurse_visits_patient ON home_nurse_visits(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_nurse_visits_booking ON home_nurse_visits(booking_id);
CREATE INDEX IF NOT EXISTS idx_home_medicine_delivery_tenant ON home_medicine_delivery(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_medicine_delivery_patient ON home_medicine_delivery(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_medicine_delivery_status ON home_medicine_delivery(status);
CREATE INDEX IF NOT EXISTS idx_home_device_rentals_tenant ON home_device_rentals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_device_rentals_patient ON home_device_rentals(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_device_rentals_status ON home_device_rentals(status);
CREATE INDEX IF NOT EXISTS idx_home_recovery_tracking_tenant ON home_recovery_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_recovery_tracking_patient ON home_recovery_tracking(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_recovery_tracking_date ON home_recovery_tracking(tracking_date);
CREATE INDEX IF NOT EXISTS idx_home_readmission_alerts_tenant ON home_readmission_alerts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_readmission_alerts_patient ON home_readmission_alerts(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_readmission_alerts_status ON home_readmission_alerts(status);
CREATE INDEX IF NOT EXISTS idx_home_caregivers_tenant ON home_caregivers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_caregivers_patient ON home_caregivers(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_care_plans_tenant ON home_care_plans(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_care_plans_patient ON home_care_plans(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_care_plans_status ON home_care_plans(status);
CREATE INDEX IF NOT EXISTS idx_home_vitals_tenant ON home_vitals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_vitals_patient ON home_vitals(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_vitals_recorded ON home_vitals(recorded_at);
CREATE INDEX IF NOT EXISTS idx_home_medication_adherence_tenant ON home_medication_adherence(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_medication_adherence_patient ON home_medication_adherence(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_medication_adherence_status ON home_medication_adherence(status);
CREATE INDEX IF NOT EXISTS idx_home_incidents_tenant ON home_incidents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_incidents_patient ON home_incidents(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_incidents_status ON home_incidents(status);
CREATE INDEX IF NOT EXISTS idx_home_feedback_tenant ON home_feedback(tenant_id);
CREATE INDEX IF NOT EXISTS idx_home_feedback_patient ON home_feedback(patient_id);
CREATE INDEX IF NOT EXISTS idx_home_feedback_status ON home_feedback(status);

-- Enable Row Level Security
ALTER TABLE home_care_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_nurse_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_medicine_delivery ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_device_rentals ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_recovery_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_readmission_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_caregivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_care_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_medication_adherence ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_feedback ENABLE ROW LEVEL SECURITY;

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
