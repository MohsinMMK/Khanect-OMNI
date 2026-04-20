-- Index to speed up due-report queries for the cron scheduler
CREATE INDEX idx_scheduled_reports_due ON scheduled_reports(is_active, next_run_at);
