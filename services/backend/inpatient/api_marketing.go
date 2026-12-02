package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Marketing Campaigns ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-campaigns auth
func (s *Service) ListMarketingCampaigns(ctx context.Context) (*MarketingCampaignListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, campaign_name, campaign_type, description, target_audience, start_date, end_date, budget, spent, status, created_by, created_at, updated_at FROM marketing_campaigns WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list marketing campaigns"}
	}
	defer rows.Close()
	var items []MarketingCampaign
	for rows.Next() {
		var i MarketingCampaign
		var description sql.Null[string]
		var endDate sql.Null[time.Time]
		var createdBy sql.Null[uuid.UUID]
		var targetAudience []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.CampaignName, &i.CampaignType, &description, &targetAudience, &i.StartDate, &endDate, &i.Budget, &i.Spent, &i.Status, &createdBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan marketing campaign"}
		}
		if description.Valid {
			i.Description = &description.V
		}
		if len(targetAudience) > 0 {
			i.TargetAudience = targetAudience
		}
		if endDate.Valid {
			i.EndDate = &endDate.V
		}
		if createdBy.Valid {
			i.CreatedBy = &createdBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate marketing campaigns"}
	}
	return &MarketingCampaignListResponse{Data: items}, nil
}

// ── 02 Marketing Leads ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-leads auth
func (s *Service) ListMarketingLeads(ctx context.Context) (*MarketingLeadListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, lead_source, first_name, last_name, email, phone, interested_service, campaign_id, assigned_to, status, notes, created_at, updated_at FROM marketing_leads WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list marketing leads"}
	}
	defer rows.Close()
	var items []MarketingLead
	for rows.Next() {
		var i MarketingLead
		var lastName, email, phone, interestedService, notes sql.Null[string]
		var campaignID, assignedTo sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.LeadSource, &i.FirstName, &lastName, &email, &phone, &interestedService, &campaignID, &assignedTo, &i.Status, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan marketing lead"}
		}
		if lastName.Valid {
			i.LastName = &lastName.V
		}
		if email.Valid {
			i.Email = &email.V
		}
		if phone.Valid {
			i.Phone = &phone.V
		}
		if interestedService.Valid {
			i.InterestedService = &interestedService.V
		}
		if campaignID.Valid {
			i.CampaignID = &campaignID.V
		}
		if assignedTo.Valid {
			i.AssignedTo = &assignedTo.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate marketing leads"}
	}
	return &MarketingLeadListResponse{Data: items}, nil
}

// ── 03 Marketing Referral Programs ───────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-referral-programs auth
func (s *Service) ListMarketingReferralPrograms(ctx context.Context) (*MarketingReferralProgramListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, program_name, referrer_reward_type, referrer_reward_value, referred_reward_type, referred_reward_value, terms_conditions, start_date, end_date, is_active, created_at, updated_at FROM marketing_referral_programs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list referral programs"}
	}
	defer rows.Close()
	var items []MarketingReferralProgram
	for rows.Next() {
		var i MarketingReferralProgram
		var referredRewardType, termsConditions sql.Null[string]
		var referredRewardValue sql.Null[float64]
		var startDate, endDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ProgramName, &i.ReferrerRewardType, &i.ReferrerRewardValue, &referredRewardType, &referredRewardValue, &termsConditions, &startDate, &endDate, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan referral program"}
		}
		if referredRewardType.Valid {
			i.ReferredRewardType = &referredRewardType.V
		}
		if referredRewardValue.Valid {
			i.ReferredRewardValue = &referredRewardValue.V
		}
		if termsConditions.Valid {
			i.TermsConditions = &termsConditions.V
		}
		if startDate.Valid {
			i.StartDate = &startDate.V
		}
		if endDate.Valid {
			i.EndDate = &endDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate referral programs"}
	}
	return &MarketingReferralProgramListResponse{Data: items}, nil
}

// ── 04 Marketing Referrals ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-referrals auth
func (s *Service) ListMarketingReferrals(ctx context.Context) (*MarketingReferralListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, program_id, referrer_patient_id, referrer_name, referrer_contact, referred_name, referred_contact, referred_patient_id, status, reward_given, reward_date, created_at, updated_at FROM marketing_referrals WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list referrals"}
	}
	defer rows.Close()
	var items []MarketingReferral
	for rows.Next() {
		var i MarketingReferral
		var referrerPatientID, referredPatientID sql.Null[uuid.UUID]
		var referrerContact, referredName, referredContact sql.Null[string]
		var rewardDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ProgramID, &referrerPatientID, &i.ReferrerName, &referrerContact, &referredName, &referredContact, &referredPatientID, &i.Status, &i.RewardGiven, &rewardDate, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan referral"}
		}
		if referrerPatientID.Valid {
			i.ReferrerPatientID = &referrerPatientID.V
		}
		if referrerContact.Valid {
			i.ReferrerContact = &referrerContact.V
		}
		if referredName.Valid {
			i.ReferredName = &referredName.V
		}
		if referredContact.Valid {
			i.ReferredContact = &referredContact.V
		}
		if referredPatientID.Valid {
			i.ReferredPatientID = &referredPatientID.V
		}
		if rewardDate.Valid {
			i.RewardDate = &rewardDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate referrals"}
	}
	return &MarketingReferralListResponse{Data: items}, nil
}

// ── 05 Marketing Health Packages ─────────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-health-packages auth
func (s *Service) ListMarketingHealthPackages(ctx context.Context) (*MarketingHealthPackageListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, package_name, package_type, description, included_services, original_price, discounted_price, validity_days, is_active, featured, created_at, updated_at FROM marketing_health_packages WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list health packages"}
	}
	defer rows.Close()
	var items []MarketingHealthPackage
	for rows.Next() {
		var i MarketingHealthPackage
		var description sql.Null[string]
		var validityDays sql.Null[int]
		var includedServices []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PackageName, &i.PackageType, &description, &includedServices, &i.OriginalPrice, &i.DiscountedPrice, &validityDays, &i.IsActive, &i.Featured, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan health package"}
		}
		if description.Valid {
			i.Description = &description.V
		}
		if len(includedServices) > 0 {
			i.IncludedServices = includedServices
		}
		if validityDays.Valid {
			i.ValidityDays = &validityDays.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate health packages"}
	}
	return &MarketingHealthPackageListResponse{Data: items}, nil
}

// ── 06 Marketing Online Widgets ──────────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-online-widgets auth
func (s *Service) ListMarketingOnlineWidgets(ctx context.Context) (*MarketingOnlineWidgetListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, widget_name, widget_type, embed_code, configuration, page_url, impressions, clicks, conversions, is_active, created_at, updated_at FROM marketing_online_widgets WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list online widgets"}
	}
	defer rows.Close()
	var items []MarketingOnlineWidget
	for rows.Next() {
		var i MarketingOnlineWidget
		var embedCode, pageURL sql.Null[string]
		var configuration []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.WidgetName, &i.WidgetType, &embedCode, &configuration, &pageURL, &i.Impressions, &i.Clicks, &i.Conversions, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan online widget"}
		}
		if embedCode.Valid {
			i.EmbedCode = &embedCode.V
		}
		if len(configuration) > 0 {
			i.Configuration = configuration
		}
		if pageURL.Valid {
			i.PageURL = &pageURL.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate online widgets"}
	}
	return &MarketingOnlineWidgetListResponse{Data: items}, nil
}

// ── 07 Marketing Patient CRM ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-patient-crm auth
func (s *Service) ListMarketingPatientCRM(ctx context.Context) (*MarketingPatientCRMListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, lifecycle_stage, lead_score, last_interaction, interaction_count, preferred_channel, tags, notes, created_at, updated_at FROM marketing_patient_crm WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list patient CRM"}
	}
	defer rows.Close()
	var items []MarketingPatientCRM
	for rows.Next() {
		var i MarketingPatientCRM
		var lastInteraction sql.Null[time.Time]
		var preferredChannel, notes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.LifecycleStage, &i.LeadScore, &lastInteraction, &i.InteractionCount, &preferredChannel, &i.Tags, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan patient CRM"}
		}
		if lastInteraction.Valid {
			i.LastInteraction = &lastInteraction.V
		}
		if preferredChannel.Valid {
			i.PreferredChannel = &preferredChannel.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate patient CRM"}
	}
	return &MarketingPatientCRMListResponse{Data: items}, nil
}

// ── 08 Marketing Analytics ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-analytics auth
func (s *Service) ListMarketingAnalytics(ctx context.Context) (*MarketingAnalyticListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, campaign_id, metric_name, metric_value, metric_unit, channel, period, calculated_at, created_at FROM marketing_analytics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list marketing analytics"}
	}
	defer rows.Close()
	var items []MarketingAnalytic
	for rows.Next() {
		var i MarketingAnalytic
		var campaignID, metricUnit, channel sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &campaignID, &i.MetricName, &i.MetricValue, &metricUnit, &channel, &i.Period, &i.CalculatedAt, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan marketing analytic"}
		}
		if campaignID.Valid {
			i.CampaignID = &campaignID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate marketing analytics"}
	}
	return &MarketingAnalyticListResponse{Data: items}, nil
}

// ── 09 Marketing Landing Pages ───────────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-landing-pages auth
func (s *Service) ListMarketingLandingPages(ctx context.Context) (*MarketingLandingPageListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, page_title, slug, page_content, meta_description, campaign_id, views, conversions, is_published, published_at, created_at, updated_at FROM marketing_landing_pages WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list landing pages"}
	}
	defer rows.Close()
	var items []MarketingLandingPage
	for rows.Next() {
		var i MarketingLandingPage
		var metaDescription sql.Null[string]
		var campaignID sql.Null[uuid.UUID]
		var publishedAt sql.Null[time.Time]
		var pageContent []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PageTitle, &i.Slug, &pageContent, &metaDescription, &campaignID, &i.Views, &i.Conversions, &i.IsPublished, &publishedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan landing page"}
		}
		if len(pageContent) > 0 {
			i.PageContent = pageContent
		}
		if metaDescription.Valid {
			i.MetaDescription = &metaDescription.V
		}
		if campaignID.Valid {
			i.CampaignID = &campaignID.V
		}
		if publishedAt.Valid {
			i.PublishedAt = &publishedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate landing pages"}
	}
	return &MarketingLandingPageListResponse{Data: items}, nil
}

// ── 10 Marketing Email Campaigns ─────────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-email-campaigns auth
func (s *Service) ListMarketingEmailCampaigns(ctx context.Context) (*MarketingEmailCampaignListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, campaign_id, email_subject, email_body, sender_name, sender_email, recipient_count, open_count, click_count, bounce_count, unsubscribe_count, sent_at, status, created_at, updated_at FROM marketing_email_campaigns WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list email campaigns"}
	}
	defer rows.Close()
	var items []MarketingEmailCampaign
	for rows.Next() {
		var i MarketingEmailCampaign
		var senderName, senderEmail sql.Null[string]
		var sentAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.CampaignID, &i.EmailSubject, &i.EmailBody, &senderName, &senderEmail, &i.RecipientCount, &i.OpenCount, &i.ClickCount, &i.BounceCount, &i.UnsubscribeCount, &sentAt, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan email campaign"}
		}
		if senderName.Valid {
			i.SenderName = &senderName.V
		}
		if senderEmail.Valid {
			i.SenderEmail = &senderEmail.V
		}
		if sentAt.Valid {
			i.SentAt = &sentAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate email campaigns"}
	}
	return &MarketingEmailCampaignListResponse{Data: items}, nil
}

// ── 11 Marketing Social Media Posts ──────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-social-media-posts auth
func (s *Service) ListMarketingSocialMediaPosts(ctx context.Context) (*MarketingSocialMediaPostListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, campaign_id, platform, post_content, media_urls, scheduled_at, published_at, likes, shares, comments, clicks, status, created_at, updated_at FROM marketing_social_media_posts WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list social media posts"}
	}
	defer rows.Close()
	var items []MarketingSocialMediaPost
	for rows.Next() {
		var i MarketingSocialMediaPost
		var campaignID sql.Null[uuid.UUID]
		var scheduledAt, publishedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &campaignID, &i.Platform, &i.PostContent, &i.MediaURLs, &scheduledAt, &publishedAt, &i.Likes, &i.Shares, &i.Comments, &i.Clicks, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan social media post"}
		}
		if campaignID.Valid {
			i.CampaignID = &campaignID.V
		}
		if scheduledAt.Valid {
			i.ScheduledAt = &scheduledAt.V
		}
		if publishedAt.Valid {
			i.PublishedAt = &publishedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate social media posts"}
	}
	return &MarketingSocialMediaPostListResponse{Data: items}, nil
}

// ── 12 Marketing Performance Tracking ────────────────────────────────

//encore:api method=GET path=/inpatient/marketing-performance-tracking auth
func (s *Service) ListMarketingPerformanceTracking(ctx context.Context) (*MarketingPerformanceTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, tracking_period, total_leads, total_conversions, total_revenue, total_spend, roi_percent, cpa, conversion_rate, top_channel, top_campaign, insights, created_at, updated_at FROM marketing_performance_tracking WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list performance tracking"}
	}
	defer rows.Close()
	var items []MarketingPerformanceTracking
	for rows.Next() {
		var i MarketingPerformanceTracking
		var roiPercent, cpa, conversionRate sql.Null[float64]
		var topChannel, topCampaign, insights sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TrackingPeriod, &i.TotalLeads, &i.TotalConversions, &i.TotalRevenue, &i.TotalSpend, &roiPercent, &cpa, &conversionRate, &topChannel, &topCampaign, &insights, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan performance tracking"}
		}
		if roiPercent.Valid {
			i.ROIPercent = &roiPercent.V
		}
		if cpa.Valid {
			i.CPA = &cpa.V
		}
		if conversionRate.Valid {
			i.ConversionRate = &conversionRate.V
		}
		if topChannel.Valid {
			i.TopChannel = &topChannel.V
		}
		if topCampaign.Valid {
			i.TopCampaign = &topCampaign.V
		}
		if insights.Valid {
			i.Insights = &insights.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate performance tracking"}
	}
	return &MarketingPerformanceTrackingListResponse{Data: items}, nil
}
