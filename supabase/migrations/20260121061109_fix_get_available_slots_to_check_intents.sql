-- Updated get_available_slots to check booking_intents table
CREATE OR REPLACE FUNCTION public.get_available_slots(
  p_doctor_id bigint, 
  p_date date, 
  p_slot_duration_minutes integer DEFAULT 30
)
RETURNS TABLE(slot_start time without time zone, slot_end time without time zone, is_available boolean)
LANGUAGE plpgsql
AS $function$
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
        
        -- Check if slot is available (not already booked in appointments OR booking_intents)
        SELECT NOT EXISTS (
            -- Check confirmed/pending appointments
            SELECT 1 FROM appointments a
            WHERE a.doctor_id = p_doctor_id
            AND a.status IN ('confirmed', 'scheduled', 'pending')
            AND DATE(a.start_time) = p_date
            AND (a.start_time::TIME, a.end_time::TIME) OVERLAPS (slot_start, slot_end)
            
            UNION ALL
            
            -- Check active booking intents (temporary holds)
            SELECT 1 FROM booking_intents bi
            WHERE bi.doctor_id = p_doctor_id
            AND bi.requested_date = p_date
            AND bi.status IN ('slot_offered', 'checking_availability')
            AND bi.expires_at > NOW()
            AND (
                -- Check if time slot overlaps with intent
                bi.requested_time_slot::TIME >= slot_start 
                AND bi.requested_time_slot::TIME < slot_end
            )
        ) INTO is_available;
        
        RETURN NEXT;
        
        v_current_slot := slot_end;
    END LOOP;
END;
$function$;;
