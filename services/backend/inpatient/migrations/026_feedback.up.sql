-- v0.27 Patient Feedback & Satisfaction

-- 01 Surveys
CREATE TABLE IF NOT EXISTS feedback_surveys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    survey_title TEXT NOT NULL,
    survey_type TEXT NOT NULL CHECK (survey_type IN ('nps', 'csat', 'ces', 'custom')),
    description TEXT,
    questions JSONB NOT NULL DEFAULT '[]',
    target_audience TEXT CHECK (target_audience IN ('all_patients', 'inpatients', 'outpatients', 'specific_department')),
    start_date DATE,
    end_date DATE,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'closed')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Survey Responses
CREATE TABLE IF NOT EXISTS feedback_survey_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    survey_id UUID NOT NULL,
    respondent_id UUID,
    respondent_type TEXT NOT NULL CHECK (respondent_type IN ('patient', 'visitor', 'staff', 'anonymous')),
    response_data JSONB NOT NULL DEFAULT '{}',
    overall_score INT CHECK (overall_score >= 0 AND overall_score <= 10),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ip_address INET,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 NPS Scores
CREATE TABLE IF NOT EXISTS feedback_nps_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    department_id UUID,
    doctor_id UUID,
    score INT NOT NULL CHECK (score >= 0 AND score <= 10),
    category TEXT GENERATED ALWAYS AS (
        CASE
            WHEN score >= 9 THEN 'promoter'
            WHEN score >= 7 THEN 'passive'
            ELSE 'detractor'
        END
    ) STORED,
    response_id UUID,
    period TEXT NOT NULL,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Department Ratings
CREATE TABLE IF NOT EXISTS feedback_department_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    department TEXT NOT NULL,
    rating_category TEXT NOT NULL CHECK (rating_category IN ('cleanliness', 'staff_behavior', 'wait_time', 'facilities', 'communication', 'overall')),
    rating_value NUMERIC(3,2) NOT NULL CHECK (rating_value >= 1 AND rating_value <= 5),
    review_count INT NOT NULL DEFAULT 0,
    period TEXT NOT NULL,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Doctor Ratings
CREATE TABLE IF NOT EXISTS feedback_doctor_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    doctor_id UUID NOT NULL,
    rating_category TEXT NOT NULL CHECK (rating_category IN ('communication', 'knowledge', 'punctuality', 'empathy', 'treatment_outcome', 'overall')),
    rating_value NUMERIC(3,2) NOT NULL CHECK (rating_value >= 1 AND rating_value <= 5),
    review_count INT NOT NULL DEFAULT 0,
    period TEXT NOT NULL,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Complaints
CREATE TABLE IF NOT EXISTS feedback_complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    complaint_number TEXT NOT NULL,
    complainant_name TEXT NOT NULL,
    complainant_contact TEXT,
    complaint_type TEXT NOT NULL CHECK (complaint_type IN ('service_quality', 'staff_behavior', 'billing', 'facilities', 'wait_time', 'medical_care', 'other')),
    description TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_investigation', 'resolved', 'escalated', 'closed')),
    assigned_to UUID,
    resolution_notes TEXT,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Sentiment Analysis
CREATE TABLE IF NOT EXISTS feedback_sentiment_analysis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    source_type TEXT NOT NULL CHECK (source_type IN ('survey', 'complaint', 'review', 'social_media', 'call_transcript')),
    source_id UUID NOT NULL,
    text_content TEXT NOT NULL,
    sentiment_score NUMERIC(4,3) NOT NULL CHECK (sentiment_score >= -1 AND sentiment_score <= 1),
    sentiment_label TEXT NOT NULL CHECK (sentiment_label IN ('positive', 'negative', 'neutral', 'mixed')),
    confidence NUMERIC(4,3) NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
    keywords TEXT[],
    analyzed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Improvement Tracking
CREATE TABLE IF NOT EXISTS feedback_improvement_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    improvement_title TEXT NOT NULL,
    description TEXT,
    source_feedback_id UUID,
    category TEXT NOT NULL CHECK (category IN ('process', 'facility', 'staff_training', 'technology', 'communication', 'other')),
    priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'identified' CHECK (status IN ('identified', 'planned', 'in_progress', 'implemented', 'verified', 'closed')),
    assigned_to UUID,
    target_date DATE,
    completed_date DATE,
    impact_score INT CHECK (impact_score >= 1 AND impact_score <= 10),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Feedback Forms
CREATE TABLE IF NOT EXISTS feedback_forms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    form_name TEXT NOT NULL,
    form_type TEXT NOT NULL CHECK (form_type IN ('discharge', 'outpatient', 'inpatient', 'emergency', 'telemedicine', 'generic')),
    form_schema JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Response Management
CREATE TABLE IF NOT EXISTS feedback_response_management (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    feedback_id UUID NOT NULL,
    feedback_type TEXT NOT NULL CHECK (feedback_type IN ('survey', 'complaint', 'review')),
    response_text TEXT NOT NULL,
    responded_by UUID,
    response_channel TEXT CHECK (response_channel IN ('email', 'phone', 'sms', 'portal', 'in_person')),
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    responded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Escalation Workflows
CREATE TABLE IF NOT EXISTS feedback_escalation_workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    escalation_name TEXT NOT NULL,
    trigger_condition TEXT NOT NULL,
    trigger_threshold INT,
    escalation_levels INT NOT NULL DEFAULT 1,
    notify_roles TEXT[],
    auto_assign BOOLEAN NOT NULL DEFAULT FALSE,
    sla_hours INT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Satisfaction Reports
CREATE TABLE IF NOT EXISTS feedback_satisfaction_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    report_name TEXT NOT NULL,
    report_type TEXT NOT NULL CHECK (report_type IN ('nps_summary', 'department_comparison', 'doctor_comparison', 'trend_analysis', 'benchmarking', 'custom')),
    report_config JSONB NOT NULL DEFAULT '{}',
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    generated_by UUID,
    file_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'generating', 'completed', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_feedback_surveys ON feedback_surveys(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_survey_responses ON feedback_survey_responses(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_nps ON feedback_nps_scores(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_dept_ratings ON feedback_department_ratings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_doctor_ratings ON feedback_doctor_ratings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_complaints ON feedback_complaints(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_sentiment ON feedback_sentiment_analysis(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_improvement ON feedback_improvement_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_forms ON feedback_forms(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_responses ON feedback_response_management(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_escalation ON feedback_escalation_workflows(tenant_id);
CREATE INDEX IF NOT EXISTS idx_feedback_reports ON feedback_satisfaction_reports(tenant_id);

-- Enable Row Level Security
ALTER TABLE feedback_surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_surveys FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_survey_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_survey_responses FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_nps_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_nps_scores FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_department_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_department_ratings FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_doctor_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_doctor_ratings FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_complaints FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_sentiment_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_sentiment_analysis FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_improvement_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_improvement_tracking FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_forms FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_response_management ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_response_management FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_escalation_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_escalation_workflows FORCE ROW LEVEL SECURITY;
ALTER TABLE feedback_satisfaction_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_satisfaction_reports FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON feedback_surveys USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_survey_responses USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_nps_scores USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_department_ratings USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_doctor_ratings USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_complaints USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_sentiment_analysis USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_improvement_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_forms USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_response_management USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_escalation_workflows USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON feedback_satisfaction_reports USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_feedback_surveys_updated_at BEFORE UPDATE ON feedback_surveys FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_feedback_complaints_updated_at BEFORE UPDATE ON feedback_complaints FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_feedback_improvement_updated_at BEFORE UPDATE ON feedback_improvement_tracking FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_feedback_forms_updated_at BEFORE UPDATE ON feedback_forms FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_feedback_escalation_updated_at BEFORE UPDATE ON feedback_escalation_workflows FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_feedback_reports_updated_at BEFORE UPDATE ON feedback_satisfaction_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
