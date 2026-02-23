
-- Conversation sessions table to track multi-channel conversations
CREATE TABLE IF NOT EXISTS conversation_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel VARCHAR(50) NOT NULL CHECK (channel IN ('voice', 'whatsapp', 'website', 'instagram', 'sms')),
    channel_session_id VARCHAR(255), -- Retell call_id, WhatsApp conversation_id, etc.
    patient_phone VARCHAR(20),
    patient_name VARCHAR(255),
    patient_email VARCHAR(255),
    current_intent VARCHAR(100), -- 'booking', 'inquiry', 'cancellation', 'reschedule'
    conversation_state JSONB DEFAULT '{}', -- Store conversation context
    started_at TIMESTAMPTZ DEFAULT NOW(),
    ended_at TIMESTAMPTZ,
    outcome VARCHAR(50) CHECK (outcome IN ('completed', 'abandoned', 'transferred', 'pending')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Conversation messages for all channels
CREATE TABLE IF NOT EXISTS conversation_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES conversation_sessions(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    channel_message_id VARCHAR(255), -- Original message ID from channel
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Booking intents to track booking flow across channels
CREATE TABLE IF NOT EXISTS booking_intents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES conversation_sessions(id),
    appointment_id UUID REFERENCES appointments(id),
    doctor_id BIGINT REFERENCES doctors(id),
    department_id BIGINT REFERENCES departments(id),
    requested_date DATE,
    requested_time_slot VARCHAR(50),
    status VARCHAR(50) DEFAULT 'collecting_info' CHECK (status IN (
        'collecting_info', 
        'checking_availability', 
        'slot_offered', 
        'confirmed', 
        'cancelled', 
        'failed'
    )),
    collected_info JSONB DEFAULT '{}', -- Store partial booking info
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_conv_sessions_channel ON conversation_sessions(channel);
CREATE INDEX IF NOT EXISTS idx_conv_sessions_phone ON conversation_sessions(patient_phone);
CREATE INDEX IF NOT EXISTS idx_conv_messages_session ON conversation_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_booking_intents_session ON booking_intents(session_id);
CREATE INDEX IF NOT EXISTS idx_booking_intents_status ON booking_intents(status);

-- Update appointments table to add more tracking
ALTER TABLE appointments 
ADD COLUMN IF NOT EXISTS conversation_session_id UUID REFERENCES conversation_sessions(id),
ADD COLUMN IF NOT EXISTS booking_intent_id UUID REFERENCES booking_intents(id);
;
