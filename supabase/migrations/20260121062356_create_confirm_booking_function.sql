-- Function to confirm booking from intent
CREATE OR REPLACE FUNCTION confirm_booking_from_intent(
  p_intent_id UUID
)
RETURNS JSON
LANGUAGE plpgsql
AS $function$
DECLARE
  v_intent RECORD;
  v_start_time TIMESTAMPTZ;
  v_end_time TIMESTAMPTZ;
  v_appointment_id UUID;
  v_doctor_name TEXT;
BEGIN
  -- Get the intent details and lock the row
  SELECT * INTO v_intent
  FROM booking_intents
  WHERE id = p_intent_id
  AND status = 'slot_offered'
  AND expires_at > NOW()
  FOR UPDATE;
  
  -- Check if intent exists and is still valid
  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'INTENT_EXPIRED',
      'message', 'This booking reservation has expired. Please start over.'
    );
  END IF;
  
  -- Convert date + time_slot to timestamptz
  v_start_time := (v_intent.requested_date::TEXT || ' ' || v_intent.requested_time_slot || ':00+05:30')::TIMESTAMPTZ;
  v_end_time := v_start_time + INTERVAL '30 minutes';
  
  -- Get doctor name
  SELECT "Name" INTO v_doctor_name FROM doctors WHERE id = v_intent.doctor_id;
  
  -- Create the appointment
  INSERT INTO appointments (
    doctor_id,
    patient_name,
    patient_phone,
    patient_email,
    start_time,
    end_time,
    booking_source,
    status,
    conversation_session_id,
    booking_intent_id,
    notes
  ) VALUES (
    v_intent.doctor_id,
    v_intent.patient_name,
    v_intent.patient_phone,
    v_intent.collected_info->>'patient_email',
    v_start_time,
    v_end_time,
    v_intent.channel,
    'confirmed',
    v_intent.session_id,
    v_intent.id,
    NULL
  )
  RETURNING id INTO v_appointment_id;
  
  -- Update intent status
  UPDATE booking_intents
  SET status = 'confirmed',
      appointment_id = v_appointment_id,
      updated_at = NOW()
  WHERE id = p_intent_id;
  
  -- Return success
  RETURN json_build_object(
    'success', true,
    'appointment_id', v_appointment_id,
    'doctor_name', v_doctor_name,
    'patient_name', v_intent.patient_name,
    'start_time', v_start_time,
    'end_time', v_end_time,
    'message', 'Appointment confirmed successfully'
  );
  
EXCEPTION WHEN unique_violation THEN
  -- Slot was booked between intent creation and confirmation
  RETURN json_build_object(
    'success', false,
    'error', 'SLOT_NO_LONGER_AVAILABLE',
    'message', 'This slot is no longer available. Please select a different time.'
  );
END;
$function$;;
