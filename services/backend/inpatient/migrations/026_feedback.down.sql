-- Drop triggers first
DROP TRIGGER IF EXISTS update_feedback_surveys_updated_at ON feedback_surveys;
DROP TRIGGER IF EXISTS update_feedback_complaints_updated_at ON feedback_complaints;
DROP TRIGGER IF EXISTS update_feedback_improvement_updated_at ON feedback_improvement_tracking;
DROP TRIGGER IF EXISTS update_feedback_forms_updated_at ON feedback_forms;
DROP TRIGGER IF EXISTS update_feedback_escalation_updated_at ON feedback_escalation_workflows;
DROP TRIGGER IF EXISTS update_feedback_reports_updated_at ON feedback_satisfaction_reports;

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_surveys;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_survey_responses;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_nps_scores;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_department_ratings;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_doctor_ratings;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_complaints;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_sentiment_analysis;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_improvement_tracking;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_forms;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_response_management;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_escalation_workflows;
DROP POLICY IF EXISTS tenant_isolation_policy ON feedback_satisfaction_reports;

-- Drop tables
DROP TABLE IF EXISTS feedback_satisfaction_reports;
DROP TABLE IF EXISTS feedback_escalation_workflows;
DROP TABLE IF EXISTS feedback_response_management;
DROP TABLE IF EXISTS feedback_forms;
DROP TABLE IF EXISTS feedback_improvement_tracking;
DROP TABLE IF EXISTS feedback_sentiment_analysis;
DROP TABLE IF EXISTS feedback_complaints;
DROP TABLE IF EXISTS feedback_doctor_ratings;
DROP TABLE IF EXISTS feedback_department_ratings;
DROP TABLE IF EXISTS feedback_nps_scores;
DROP TABLE IF EXISTS feedback_survey_responses;
DROP TABLE IF EXISTS feedback_surveys;