-- Conversation and booking intent tables for AI-driven scheduling
CREATE TABLE conversation_sessions (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel            VARCHAR(50) NOT NULL,
    channel_session_id VARCHAR(255),
    patient_phone      VARCHAR(20),
    patient_name       VARCHAR(255),
    patient_email      VARCHAR(255),
    current_intent     VARCHAR(100),
    conversation_state JSONB DEFAULT '{}',
    started_at         TIMESTAMPTZ DEFAULT NOW(),
    ended_at           TIMESTAMPTZ,
    outcome            VARCHAR(50),
    created_at         TIMESTAMPTZ DEFAULT NOW(),
    updated_at         TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE conversation_messages (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id         UUID REFERENCES conversation_sessions(id) ON DELETE CASCADE,
    role               VARCHAR(20) NOT NULL,
    content            TEXT NOT NULL,
    channel_message_id VARCHAR(255),
    metadata           JSONB DEFAULT '{}',
    created_at         TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE booking_intents (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id          UUID REFERENCES conversation_sessions(id),
    appointment_id      UUID REFERENCES appointments(id),
    doctor_id           UUID,
    department_id       UUID,
    requested_date      DATE,
    requested_time_slot VARCHAR(50),
    status              VARCHAR(50) DEFAULT 'collecting_info',
    collected_info      JSONB DEFAULT '{}',
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conv_sessions_channel ON conversation_sessions(channel);
CREATE INDEX idx_conv_sessions_phone ON conversation_sessions(patient_phone);
CREATE INDEX idx_conv_messages_session ON conversation_messages(session_id);
CREATE INDEX idx_booking_intents_session ON booking_intents(session_id);
CREATE INDEX idx_booking_intents_status ON booking_intents(status);
