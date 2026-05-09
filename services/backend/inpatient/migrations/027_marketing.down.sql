-- Drop triggers first
DROP TRIGGER IF EXISTS update_marketing_campaigns_updated_at ON marketing_campaigns;
DROP TRIGGER IF EXISTS update_marketing_leads_updated_at ON marketing_leads;
DROP TRIGGER IF EXISTS update_marketing_referral_programs_updated_at ON marketing_referral_programs;
DROP TRIGGER IF EXISTS update_marketing_referrals_updated_at ON marketing_referrals;
DROP TRIGGER IF EXISTS update_marketing_health_packages_updated_at ON marketing_health_packages;
DROP TRIGGER IF EXISTS update_marketing_online_widgets_updated_at ON marketing_online_widgets;
DROP TRIGGER IF EXISTS update_marketing_patient_crm_updated_at ON marketing_patient_crm;
DROP TRIGGER IF EXISTS update_marketing_landing_pages_updated_at ON marketing_landing_pages;
DROP TRIGGER IF EXISTS update_marketing_email_campaigns_updated_at ON marketing_email_campaigns;
DROP TRIGGER IF EXISTS update_marketing_social_posts_updated_at ON marketing_social_media_posts;
DROP TRIGGER IF EXISTS update_marketing_performance_updated_at ON marketing_performance_tracking;

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_campaigns;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_leads;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_referral_programs;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_referrals;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_health_packages;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_online_widgets;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_patient_crm;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_analytics;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_landing_pages;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_email_campaigns;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_social_media_posts;
DROP POLICY IF EXISTS tenant_isolation_policy ON marketing_performance_tracking;

-- Drop tables
DROP TABLE IF EXISTS marketing_performance_tracking;
DROP TABLE IF EXISTS marketing_social_media_posts;
DROP TABLE IF EXISTS marketing_email_campaigns;
DROP TABLE IF EXISTS marketing_landing_pages;
DROP TABLE IF EXISTS marketing_analytics;
DROP TABLE IF EXISTS marketing_patient_crm;
DROP TABLE IF EXISTS marketing_online_widgets;
DROP TABLE IF EXISTS marketing_health_packages;
DROP TABLE IF EXISTS marketing_referrals;
DROP TABLE IF EXISTS marketing_referral_programs;
DROP TABLE IF EXISTS marketing_leads;
DROP TABLE IF EXISTS marketing_campaigns;