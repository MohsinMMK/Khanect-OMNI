package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type MarketingCampaign struct {
	ID             uuid.UUID       `json:"id"`
	TenantID       uuid.UUID       `json:"tenant_id"`
	CampaignName   string          `json:"campaign_name"`
	CampaignType   string          `json:"campaign_type"`
	Description    *string         `json:"description,omitempty"`
	TargetAudience json.RawMessage `json:"target_audience,omitempty"`
	StartDate      time.Time       `json:"start_date"`
	EndDate        *time.Time      `json:"end_date,omitempty"`
	Budget         float64         `json:"budget"`
	Spent          float64         `json:"spent"`
	Status         string          `json:"status"`
	CreatedBy      *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt      time.Time       `json:"created_at"`
	UpdatedAt      time.Time       `json:"updated_at"`
}

type MarketingLead struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	LeadSource        string     `json:"lead_source"`
	FirstName         string     `json:"first_name"`
	LastName          *string    `json:"last_name,omitempty"`
	Email             *string    `json:"email,omitempty"`
	Phone             *string    `json:"phone,omitempty"`
	InterestedService *string    `json:"interested_service,omitempty"`
	CampaignID        *uuid.UUID `json:"campaign_id,omitempty"`
	AssignedTo        *uuid.UUID `json:"assigned_to,omitempty"`
	Status            string     `json:"status"`
	Notes             *string    `json:"notes,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type MarketingReferralProgram struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	ProgramName         string     `json:"program_name"`
	ReferrerRewardType  string     `json:"referrer_reward_type"`
	ReferrerRewardValue float64    `json:"referrer_reward_value"`
	ReferredRewardType  *string    `json:"referred_reward_type,omitempty"`
	ReferredRewardValue *float64   `json:"referred_reward_value,omitempty"`
	TermsConditions     *string    `json:"terms_conditions,omitempty"`
	StartDate           *time.Time `json:"start_date,omitempty"`
	EndDate             *time.Time `json:"end_date,omitempty"`
	IsActive            bool       `json:"is_active"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type MarketingReferral struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	ProgramID          uuid.UUID  `json:"program_id"`
	ReferrerPatientID  *uuid.UUID `json:"referrer_patient_id,omitempty"`
	ReferrerName       string     `json:"referrer_name"`
	ReferrerContact    *string    `json:"referrer_contact,omitempty"`
	ReferredName       *string    `json:"referred_name,omitempty"`
	ReferredContact    *string    `json:"referred_contact,omitempty"`
	ReferredPatientID  *uuid.UUID `json:"referred_patient_id,omitempty"`
	Status             string     `json:"status"`
	RewardGiven        bool       `json:"reward_given"`
	RewardDate         *time.Time `json:"reward_date,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type MarketingHealthPackage struct {
	ID                uuid.UUID       `json:"id"`
	TenantID          uuid.UUID       `json:"tenant_id"`
	PackageName       string          `json:"package_name"`
	PackageType       string          `json:"package_type"`
	Description       *string         `json:"description,omitempty"`
	IncludedServices  json.RawMessage `json:"included_services,omitempty"`
	OriginalPrice     float64         `json:"original_price"`
	DiscountedPrice   float64         `json:"discounted_price"`
	ValidityDays      *int            `json:"validity_days,omitempty"`
	IsActive          bool            `json:"is_active"`
	Featured          bool            `json:"featured"`
	CreatedAt         time.Time       `json:"created_at"`
	UpdatedAt         time.Time       `json:"updated_at"`
}

type MarketingOnlineWidget struct {
	ID            uuid.UUID       `json:"id"`
	TenantID      uuid.UUID       `json:"tenant_id"`
	WidgetName    string          `json:"widget_name"`
	WidgetType    string          `json:"widget_type"`
	EmbedCode     *string         `json:"embed_code,omitempty"`
	Configuration json.RawMessage `json:"configuration,omitempty"`
	PageURL       *string         `json:"page_url,omitempty"`
	Impressions   int             `json:"impressions"`
	Clicks        int             `json:"clicks"`
	Conversions   int             `json:"conversions"`
	IsActive      bool            `json:"is_active"`
	CreatedAt     time.Time       `json:"created_at"`
	UpdatedAt     time.Time       `json:"updated_at"`
}

type MarketingPatientCRM struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	LifecycleStage    string     `json:"lifecycle_stage"`
	LeadScore         int        `json:"lead_score"`
	LastInteraction   *time.Time `json:"last_interaction,omitempty"`
	InteractionCount  int        `json:"interaction_count"`
	PreferredChannel  *string    `json:"preferred_channel,omitempty"`
	Tags              []string   `json:"tags,omitempty"`
	Notes             *string    `json:"notes,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type MarketingAnalytic struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	CampaignID   *uuid.UUID `json:"campaign_id,omitempty"`
	MetricName   string     `json:"metric_name"`
	MetricValue  float64    `json:"metric_value"`
	MetricUnit   *string    `json:"metric_unit,omitempty"`
	Channel      *string    `json:"channel,omitempty"`
	Period       string     `json:"period"`
	CalculatedAt time.Time  `json:"calculated_at"`
	CreatedAt    time.Time  `json:"created_at"`
}

type MarketingLandingPage struct {
	ID             uuid.UUID       `json:"id"`
	TenantID       uuid.UUID       `json:"tenant_id"`
	PageTitle      string          `json:"page_title"`
	Slug           string          `json:"slug"`
	PageContent    json.RawMessage `json:"page_content,omitempty"`
	MetaDescription *string        `json:"meta_description,omitempty"`
	CampaignID     *uuid.UUID      `json:"campaign_id,omitempty"`
	Views          int             `json:"views"`
	Conversions    int             `json:"conversions"`
	IsPublished    bool            `json:"is_published"`
	PublishedAt    *time.Time      `json:"published_at,omitempty"`
	CreatedAt      time.Time       `json:"created_at"`
	UpdatedAt      time.Time       `json:"updated_at"`
}

type MarketingEmailCampaign struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	CampaignID           uuid.UUID  `json:"campaign_id"`
	EmailSubject         string     `json:"email_subject"`
	EmailBody            string     `json:"email_body"`
	SenderName           *string    `json:"sender_name,omitempty"`
	SenderEmail          *string    `json:"sender_email,omitempty"`
	RecipientCount       int        `json:"recipient_count"`
	OpenCount            int        `json:"open_count"`
	ClickCount           int        `json:"click_count"`
	BounceCount          int        `json:"bounce_count"`
	UnsubscribeCount     int        `json:"unsubscribe_count"`
	SentAt               *time.Time `json:"sent_at,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type MarketingSocialMediaPost struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	CampaignID   *uuid.UUID `json:"campaign_id,omitempty"`
	Platform     string     `json:"platform"`
	PostContent  string     `json:"post_content"`
	MediaURLs    []string   `json:"media_urls,omitempty"`
	ScheduledAt  *time.Time `json:"scheduled_at,omitempty"`
	PublishedAt  *time.Time `json:"published_at,omitempty"`
	Likes        int        `json:"likes"`
	Shares       int        `json:"shares"`
	Comments     int        `json:"comments"`
	Clicks       int        `json:"clicks"`
	Status       string     `json:"status"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type MarketingPerformanceTracking struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	TrackingPeriod    string     `json:"tracking_period"`
	TotalLeads        int        `json:"total_leads"`
	TotalConversions  int        `json:"total_conversions"`
	TotalRevenue      float64    `json:"total_revenue"`
	TotalSpend        float64    `json:"total_spend"`
	ROIPercent        *float64   `json:"roi_percent,omitempty"`
	CPA               *float64   `json:"cpa,omitempty"`
	ConversionRate    *float64   `json:"conversion_rate,omitempty"`
	TopChannel        *string    `json:"top_channel,omitempty"`
	TopCampaign       *string    `json:"top_campaign,omitempty"`
	Insights          *string    `json:"insights,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

// Response wrappers
type MarketingCampaignListResponse struct{ Data []MarketingCampaign `json:"data"` }
type MarketingLeadListResponse struct{ Data []MarketingLead `json:"data"` }
type MarketingReferralProgramListResponse struct{ Data []MarketingReferralProgram `json:"data"` }
type MarketingReferralListResponse struct{ Data []MarketingReferral `json:"data"` }
type MarketingHealthPackageListResponse struct{ Data []MarketingHealthPackage `json:"data"` }
type MarketingOnlineWidgetListResponse struct{ Data []MarketingOnlineWidget `json:"data"` }
type MarketingPatientCRMListResponse struct{ Data []MarketingPatientCRM `json:"data"` }
type MarketingAnalyticListResponse struct{ Data []MarketingAnalytic `json:"data"` }
type MarketingLandingPageListResponse struct{ Data []MarketingLandingPage `json:"data"` }
type MarketingEmailCampaignListResponse struct{ Data []MarketingEmailCampaign `json:"data"` }
type MarketingSocialMediaPostListResponse struct{ Data []MarketingSocialMediaPost `json:"data"` }
type MarketingPerformanceTrackingListResponse struct{ Data []MarketingPerformanceTracking `json:"data"` }
