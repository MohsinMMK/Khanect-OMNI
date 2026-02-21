
-- Function to get available slots for a doctor on a specific date
CREATE OR REPLACE FUNCTION get_available_slots(
    p_doctor_id BIGINT,
    p_date DATE,
    p_slot_duration_minutes INT DEFAULT 30
)
RETURNS TABLE (
    slot_start TIME,
    slot_end TIME,
    is_available BOOLEAN
) AS $$
DECLARE
    v_day_of_week INT;
    v_schedule RECORD;
    v_current_slot TIME;
BEGIN
    -- Get day of week (0 = Sunday, 6 = Saturday)
    v_day_of_week := EXTRACT(DOW FROM p_date)::INT;
    
    -- Get doctor's schedule for this day
    SELECT ds.start_time, ds.end_time, ds.is_available
    INTO v_schedule
    FROM doctor_schedule ds
    WHERE ds.doctor_id = p_doctor_id 
    AND ds.day_of_week = v_day_of_week
    AND ds.is_available = true;
    
    -- If no schedule found, return empty
    IF NOT FOUND THEN
        RETURN;
    END IF;
    
    -- Generate slots
    v_current_slot := v_schedule.start_time;
    
    WHILE v_current_slot < v_schedule.end_time LOOP
        slot_start := v_current_slot;
        slot_end := v_current_slot + (p_slot_duration_minutes || ' minutes')::INTERVAL;
        
        -- Check if slot is available (not already booked)
        SELECT NOT EXISTS (
            SELECT 1 FROM appointments a
            WHERE a.doctor_id = p_doctor_id
            AND a.status != 'cancelled'
            AND DATE(a.start_time) = p_date
            AND (
                (a.start_time::TIME, a.end_time::TIME) OVERLAPS (slot_start, slot_end)
            )
        ) INTO is_available;
        
        RETURN NEXT;
        
        v_current_slot := slot_end;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to book an appointment (used by all channels)
CREATE OR REPLACE FUNCTION book_appointment(
    p_doctor_id BIGINT,
    p_patient_name VARCHAR,
    p_patient_phone VARCHAR,
    p_patient_email VARCHAR,
    p_start_time TIMESTAMPTZ,
    p_end_time TIMESTAMPTZ,
    p_booking_source VARCHAR,
    p_session_id UUID DEFAULT NULL,
    p_booking_intent_id UUID DEFAULT NULL,
    p_notes TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
    v_appointment_id UUID;
    v_conflict_exists BOOLEAN;
    v_doctor_name TEXT;
    v_result JSON;
BEGIN
    -- Check for conflicts
    SELECT EXISTS (
        SELECT 1 FROM appointments a
        WHERE a.doctor_id = p_doctor_id
        AND a.status != 'cancelled'
        AND (a.start_time, a.end_time) OVERLAPS (p_start_time, p_end_time)
    ) INTO v_conflict_exists;
    
    IF v_conflict_exists THEN
        RETURN json_build_object(
            'success', false,
            'error', 'SLOT_NOT_AVAILABLE',
            'message', 'This time slot is no longer available'
        );
    END IF;
    
    -- Get doctor name
    SELECT "Name" INTO v_doctor_name FROM doctors WHERE id = p_doctor_id;
    
    -- Insert appointment
    INSERT INTO appointments (
        doctor_id,
        patient_name,
        patient_phone,
        patient_email,
        start_time,
        end_time,
        booking_source,
        conversation_session_id,
        booking_intent_id,
        notes,
        status
    ) VALUES (
        p_doctor_id,
        p_patient_name,
        p_patient_phone,
        p_patient_email,
        p_start_time,
        p_end_time,
        p_booking_source,
        p_session_id,
        p_booking_intent_id,
        p_notes,
        'confirmed'
    ) RETURNING id INTO v_appointment_id;
    
    -- Update booking intent if provided
    IF p_booking_intent_id IS NOT NULL THEN
        UPDATE booking_intents 
        SET status = 'confirmed', 
            appointment_id = v_appointment_id,
            updated_at = NOW()
        WHERE id = p_booking_intent_id;
    END IF;
    
    RETURN json_build_object(
        'success', true,
        'appointment_id', v_appointment_id,
        'doctor_name', v_doctor_name,
        'start_time', p_start_time,
        'end_time', p_end_time,
        'message', 'Appointment booked successfully'
    );
END;
$$ LANGUAGE plpgsql;

-- Function to start/continue a conversation session
CREATE OR REPLACE FUNCTION upsert_conversation_session(
    p_channel VARCHAR,
    p_channel_session_id VARCHAR,
    p_patient_phone VARCHAR DEFAULT NULL,
    p_patient_name VARCHAR DEFAULT NULL,
    p_patient_email VARCHAR DEFAULT NULL,
    p_current_intent VARCHAR DEFAULT NULL,
    p_conversation_state JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
    v_session_id UUID;
BEGIN
    -- Try to find existing active session
    SELECT id INTO v_session_id
    FROM conversation_sessions
    WHERE channel = p_channel 
    AND channel_session_id = p_channel_session_id
    AND ended_at IS NULL;
    
    IF v_session_id IS NULL THEN
        -- Create new session
        INSERT INTO conversation_sessions (
            channel,
            channel_session_id,
            patient_phone,
            patient_name,
            patient_email,
            current_intent,
            conversation_state
        ) VALUES (
            p_channel,
            p_channel_session_id,
            p_patient_phone,
            p_patient_name,
            p_patient_email,
            p_current_intent,
            p_conversation_state
        ) RETURNING id INTO v_session_id;
    ELSE
        -- Update existing session
        UPDATE conversation_sessions
        SET patient_phone = COALESCE(p_patient_phone, patient_phone),
            patient_name = COALESCE(p_patient_name, patient_name),
            patient_email = COALESCE(p_patient_email, patient_email),
            current_intent = COALESCE(p_current_intent, current_intent),
            conversation_state = conversation_state || p_conversation_state,
            updated_at = NOW()
        WHERE id = v_session_id;
    END IF;
    
    RETURN v_session_id;
END;
$$ LANGUAGE plpgsql;
;
