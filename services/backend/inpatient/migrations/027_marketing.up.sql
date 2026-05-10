-- v0.28 Marketing & Patient Acquisition

-- 01 Campaigns
CREATE TABLE IF NOT EXISTS marketing_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    campaign_name TEXT NOT NULL,
    campaign_type TEXT NOT NULL CHECK (campaign_type IN ('email', 'sms', 'social_media', 'display', 'search', 'referral', 'event', 'content')),
    description TEXT,
    target_audience JSONB NOT NULL DEFAULT '{}',
    start_date DATE NOT NULL,
    end_date DATE,
    budget NUMERIC(14,2) NOT NULL DEFAULT 0,
    spent NUMERIC(14,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'active', 'paused', 'completed', 'cancelled')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Leads
CREATE TABLE IF NOT EXISTS marketing_leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    lead_source TEXT NOT NULL CHECK (lead_source IN ('website', 'referral', 'social_media', 'paid_ad', 'event', 'walk_in', 'phone', 'other')),
    first_name TEXT NOT NULL,
    last_name TEXT,
    email TEXT,
    phone TEXT,
    interested_service TEXT,
    campaign_id UUID,
    assigned_to UUID,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost', 'nurturing')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Referral Programs
CREATE TABLE IF NOT EXISTS marketing_referral_programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    program_name TEXT NOT NULL,
    referrer_reward_type TEXT NOT NULL CHECK (referrer_reward_type IN ('cash', 'discount', 'service_credit', 'gift', 'points')),
    referrer_reward_value NUMERIC(10,2) NOT NULL DEFAULT 0,
    referred_reward_type TEXT CHECK (referred_reward_type IN ('cash', 'discount', 'service_credit', 'gift', 'points')),
    referred_reward_value NUMERIC(10,2),
    terms_conditions TEXT,
    start_date DATE,
    end_date DATE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Referrals
CREATE TABLE IF NOT EXISTS marketing_referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    program_id UUID NOT NULL,
    referrer_patient_id UUID,
    referrer_name TEXT NOT NULL,
    referrer_contact TEXT,
    referred_name TEXT,
    referred_contact TEXT,
    referred_patient_id UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'converted', 'rewarded', 'expired')),
    reward_given BOOLEAN NOT NULL DEFAULT FALSE,
    reward_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Health Packages
CREATE TABLE IF NOT EXISTS marketing_health_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    package_name TEXT NOT NULL,
    package_type TEXT NOT NULL CHECK (package_type IN ('preventive', 'diagnostic', 'wellness', 'maternity', 'senior', 'corporate', 'custom')),
    description TEXT,
    included_services JSONB NOT NULL DEFAULT '[]',
    original_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    discounted_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    validity_days INT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Online Widgets
CREATE TABLE IF NOT EXISTS marketing_online_widgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    widget_name TEXT NOT NULL,
    widget_type TEXT NOT NULL CHECK (widget_type IN ('appointment_booking', 'chat', 'feedback', 'health_package', 'doctor_search', 'symptom_checker')),
    embed_code TEXT,
    configuration JSONB NOT NULL DEFAULT '{}',
    page_url TEXT,
    impressions INT NOT NULL DEFAULT 0,
    clicks INT NOT NULL DEFAULT 0,
    conversions INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Patient CRM
CREATE TABLE IF NOT EXISTS marketing_patient_crm (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    lifecycle_stage TEXT NOT NULL DEFAULT 'lead' CHECK (lifecycle_stage IN ('lead', 'prospect', 'patient', 'loyal', 'churned')),
    lead_score INT NOT NULL DEFAULT 0,
    last_interaction TIMESTAMPTZ,
    interaction_count INT NOT NULL DEFAULT 0,
    preferred_channel TEXT CHECK (preferred_channel IN ('email', 'sms', 'phone', 'portal', 'whatsapp')),
    tags TEXT[],
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Marketing Analytics
CREATE TABLE IF NOT EXISTS marketing_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    campaign_id UUID,
    metric_name TEXT NOT NULL,
    metric_value NUMERIC(10,2) NOT NULL DEFAULT 0,
    metric_unit TEXT,
    channel TEXT,
    period TEXT NOT NULL,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Landing Pages
CREATE TABLE IF NOT EXISTS marketing_landing_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    page_title TEXT NOT NULL,
    slug TEXT NOT NULL,
    page_content JSONB NOT NULL DEFAULT '{}',
    meta_description TEXT,
    campaign_id UUID,
    views INT NOT NULL DEFAULT 0,
    conversions INT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Email Campaigns
CREATE TABLE IF NOT EXISTS marketing_email_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    campaign_id UUID NOT NULL,
    email_subject TEXT NOT NULL,
    email_body TEXT NOT NULL,
    sender_name TEXT,
    sender_email TEXT,
    recipient_count INT NOT NULL DEFAULT 0,
    open_count INT NOT NULL DEFAULT 0,
    click_count INT NOT NULL DEFAULT 0,
    bounce_count INT NOT NULL DEFAULT 0,
    unsubscribe_count INT NOT NULL DEFAULT 0,
    sent_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'sending', 'sent', 'paused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Social Media Posts
CREATE TABLE IF NOT EXISTS marketing_social_media_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    campaign_id UUID,
    platform TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram', 'twitter', 'linkedin', 'youtube', 'whatsapp')),
    post_content TEXT NOT NULL,
    media_urls TEXT[],
    scheduled_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    likes INT NOT NULL DEFAULT 0,
    shares INT NOT NULL DEFAULT 0,
    comments INT NOT NULL DEFAULT 0,
    clicks INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Performance Tracking
CREATE TABLE IF NOT EXISTS marketing_performance_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tracking_period TEXT NOT NULL,
    total_leads INT NOT NULL DEFAULT 0,
    total_conversions INT NOT NULL DEFAULT 0,
    total_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
    total_spend NUMERIC(14,2) NOT NULL DEFAULT 0,
    roi_percent NUMERIC(6,2),
    cpa NUMERIC(10,2),
    conversion_rate NUMERIC(5,2),
    top_channel TEXT,
    top_campaign TEXT,
    insights TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_marketing_campaigns ON marketing_campaigns(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_leads ON marketing_leads(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_referral_programs ON marketing_referral_programs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_referrals ON marketing_referrals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_health_packages ON marketing_health_packages(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_online_widgets ON marketing_online_widgets(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_patient_crm ON marketing_patient_crm(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_analytics ON marketing_analytics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_landing_pages ON marketing_landing_pages(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_email_campaigns ON marketing_email_campaigns(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_social_posts ON marketing_social_media_posts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_marketing_performance ON marketing_performance_tracking(tenant_id);

-- Enable Row Level Security
ALTER TABLE marketing_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_campaigns FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_leads FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_referral_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_referral_programs FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_referrals FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_health_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_health_packages FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_online_widgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_online_widgets FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_patient_crm ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_patient_crm FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_analytics FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_landing_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_landing_pages FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_email_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_email_campaigns FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_social_media_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_social_media_posts FORCE ROW LEVEL SECURITY;
ALTER TABLE marketing_performance_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketing_performance_tracking FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON marketing_campaigns USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_leads USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_referral_programs USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_referrals USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_health_packages USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_online_widgets USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_patient_crm USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_analytics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_landing_pages USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_email_campaigns USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_social_media_posts USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON marketing_performance_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_marketing_campaigns_updated_at BEFORE UPDATE ON marketing_campaigns FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_leads_updated_at BEFORE UPDATE ON marketing_leads FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_referral_programs_updated_at BEFORE UPDATE ON marketing_referral_programs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_referrals_updated_at BEFORE UPDATE ON marketing_referrals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_health_packages_updated_at BEFORE UPDATE ON marketing_health_packages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_online_widgets_updated_at BEFORE UPDATE ON marketing_online_widgets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_patient_crm_updated_at BEFORE UPDATE ON marketing_patient_crm FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_landing_pages_updated_at BEFORE UPDATE ON marketing_landing_pages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_email_campaigns_updated_at BEFORE UPDATE ON marketing_email_campaigns FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_social_posts_updated_at BEFORE UPDATE ON marketing_social_media_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_marketing_performance_updated_at BEFORE UPDATE ON marketing_performance_tracking FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
