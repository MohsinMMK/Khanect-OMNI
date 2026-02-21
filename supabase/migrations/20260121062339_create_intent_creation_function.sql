-- Function to create booking intent with race condition handling
CREATE OR REPLACE FUNCTION create_booking_intent(
  p_doctor_id BIGINT,
  p_requested_date DATE,
  p_requested_time_slot VARCHAR,
  p_patient_name TEXT,
  p_patient_phone TEXT,
  p_patient_email TEXT DEFAULT NULL,
  p_channel VARCHAR DEFAULT 'voice',
  p_session_id UUID DEFAULT NULL,
  p_department_id BIGINT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
AS $function$
DECLARE
  v_intent_id UUID;
  v_conflict_exists BOOLEAN;
BEGIN
  -- Try to insert the booking intent
  BEGIN
    INSERT INTO booking_intents (
      doctor_id,
      requested_date,
      requested_time_slot,
      patient_name,
      patient_phone,
      status,
      expires_at,
      channel,
      session_id,
      department_id,
      collected_info
    ) VALUES (
      p_doctor_id,
      p_requested_date,
      p_requested_time_slot,
      p_patient_name,
      p_patient_phone,
      'slot_offered',
      NOW() + INTERVAL '5 minutes',
      p_channel,
      p_session_id,
      p_department_id,
      jsonb_build_object(
        'patient_email', p_patient_email
      )
    )
    RETURNING id INTO v_intent_id;
    
    -- Success - intent created
    RETURN json_build_object(
      'success', true,
      'intent_id', v_intent_id,
      'message', 'Slot reserved successfully',
      'expires_in_seconds', 300,
      'doctor_id', p_doctor_id,
      'requested_date', p_requested_date,
      'requested_time_slot', p_requested_time_slot
    );
    
  EXCEPTION WHEN unique_violation THEN
    -- Slot was just taken by another request
    RETURN json_build_object(
      'success', false,
      'error', 'SLOT_JUST_TAKEN',
      'message', 'This slot was just reserved by another booking. Please select a different time.',
      'doctor_id', p_doctor_id,
      'requested_date', p_requested_date,
      'requested_time_slot', p_requested_time_slot
    );
  END;
END;
$function$;;
