-- Optimized cleanup function with logging
CREATE OR REPLACE FUNCTION cleanup_expired_intents()
RETURNS JSON
LANGUAGE plpgsql
AS $function$
DECLARE
  v_expired_count INTEGER;
  v_cancelled_count INTEGER;
BEGIN
  -- Expire old intents that are still in temporary states
  UPDATE booking_intents
  SET status = 'cancelled',
      updated_at = NOW()
  WHERE status IN ('slot_offered', 'checking_availability', 'collecting_info')
  AND expires_at IS NOT NULL
  AND expires_at < NOW();
  
  GET DIAGNOSTICS v_expired_count = ROW_COUNT;
  
  -- Also cancel very old intents that never got an expiry set (older than 1 hour)
  UPDATE booking_intents
  SET status = 'cancelled',
      updated_at = NOW()
  WHERE status IN ('slot_offered', 'checking_availability', 'collecting_info')
  AND expires_at IS NULL
  AND created_at < NOW() - INTERVAL '1 hour';
  
  GET DIAGNOSTICS v_cancelled_count = ROW_COUNT;
  
  RETURN json_build_object(
    'success', true,
    'expired_count', v_expired_count,
    'cancelled_count', v_cancelled_count,
    'total_cleaned', v_expired_count + v_cancelled_count,
    'timestamp', NOW()
  );
END;
$function$;;
