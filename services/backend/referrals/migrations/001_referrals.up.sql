-- Cross-hospital patient referrals
CREATE TABLE referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    from_hospital_id UUID NOT NULL REFERENCES hospitals(id),
    to_hospital_id UUID NOT NULL REFERENCES hospitals(id),
    referring_provider_id UUID REFERENCES profiles(id),
    receiving_provider_id UUID REFERENCES profiles(id),
    reason TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'routine' CHECK (priority IN ('routine', 'urgent', 'emergency')),
    clinical_notes TEXT,
    medical_summary JSONB,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'completed', 'cancelled')),
    rejection_reason TEXT,
    scheduled_appointment_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_referrals_patient ON referrals(patient_id);
CREATE INDEX idx_referrals_from_hospital ON referrals(from_hospital_id);
CREATE INDEX idx_referrals_to_hospital ON referrals(to_hospital_id);
CREATE INDEX idx_referrals_status ON referrals(status);
CREATE INDEX idx_referrals_created_at ON referrals(created_at DESC);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION referrals_updated_at_fn()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER referrals_updated_at
    BEFORE UPDATE ON referrals
    FOR EACH ROW
    EXECUTE FUNCTION referrals_updated_at_fn();
