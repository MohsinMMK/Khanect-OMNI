-- v0.16 Patient Engagement & Portal

-- 01 Patient Self-registration
CREATE TABLE IF NOT EXISTS portal_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    name TEXT NOT NULL,
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
    verification_code TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Appointment Booking Portal
CREATE TABLE IF NOT EXISTS portal_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    doctor_id UUID,
    department TEXT,
    booking_date DATE NOT NULL,
    booking_time TIME,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Online Payments
CREATE TABLE IF NOT EXISTS portal_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR',
    gateway TEXT NOT NULL,
    gateway_transaction_id TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed', 'refunded')),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Medical Records Access
CREATE TABLE IF NOT EXISTS portal_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    record_type TEXT NOT NULL,
    record_date DATE NOT NULL,
    description TEXT,
    document_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Prescription Renewal
CREATE TABLE IF NOT EXISTS portal_prescription_renewals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    prescription_id UUID NOT NULL,
    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_by UUID,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Lab Result Notifications
CREATE TABLE IF NOT EXISTS portal_lab_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    lab_request_id UUID,
    test_name TEXT NOT NULL,
    result_status TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Health Timeline
CREATE TABLE IF NOT EXISTS portal_health_timeline (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    event_type TEXT NOT NULL,
    event_date DATE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Dependent Management
CREATE TABLE IF NOT EXISTS portal_dependents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    primary_patient_id UUID NOT NULL,
    name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Consent Management
CREATE TABLE IF NOT EXISTS portal_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    consent_type TEXT NOT NULL,
    consent_text TEXT NOT NULL,
    is_given BOOLEAN NOT NULL DEFAULT FALSE,
    given_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Feedback & Ratings
CREATE TABLE IF NOT EXISTS portal_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    feedback_text TEXT,
    department TEXT,
    doctor_id UUID,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Health Articles
CREATE TABLE IF NOT EXISTS portal_health_articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT,
    author TEXT,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Portal Analytics
CREATE TABLE IF NOT EXISTS portal_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    metric_name TEXT NOT NULL,
    metric_value NUMERIC(12,2),
    metric_period TEXT NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_portal_registrations_tenant ON portal_registrations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_portal_bookings_patient ON portal_bookings(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_portal_payments_patient ON portal_payments(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_portal_records_patient ON portal_records(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_portal_prescription_renewals ON portal_prescription_renewals(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_portal_lab_notifications ON portal_lab_notifications(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_portal_health_timeline ON portal_health_timeline(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_portal_dependents ON portal_dependents(tenant_id, primary_patient_id);
CREATE INDEX IF NOT EXISTS idx_portal_consents ON portal_consents(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_portal_feedback ON portal_feedback(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_portal_articles_tenant ON portal_health_articles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_portal_analytics ON portal_analytics(tenant_id);
