-- Function to expire old booking intents
CREATE OR REPLACE FUNCTION expire_old_booking_intents()
RETURNS INTEGER AS $$
DECLARE
  affected_rows INTEGER;
BEGIN
  UPDATE booking_intents
  SET status = 'cancelled',
      updated_at = NOW()
  WHERE status IN ('slot_offered', 'checking_availability', 'collecting_info')
  AND expires_at IS NOT NULL
  AND expires_at < NOW();
  
  GET DIAGNOSTICS affected_rows = ROW_COUNT;
  RETURN affected_rows;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;;
