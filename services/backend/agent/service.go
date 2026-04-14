package agent

import (
	"context"
	"os"
	"time"

	"backend/auditlog"
	"backend/observability/agent"
	"encore.dev/storage/sqldb"
)

// Service provides AI compatibility and deep-work orchestration endpoints.
//
//encore:service
type Service struct {
	db                  *sqldb.Database
	repo                AgentStore
	featureFlags        FeatureFlags
	toolCatalog         *ToolCatalog
	triage              *TriageEngine
	appointmentAdapter  AppointmentService
	queryRuntime        QueryRuntime
	notificationBridge  NotificationDispatcher
	notificationQueue   NotificationQueue
	livekitConfig       *LiveKitConfig
	livekitAgent        *LiveKitAgent
	voiceSessionManager *VoiceSessionManager
	auditWriter         AgentAuditWriter
	auditLogger         *auditlog.Logger
	startedAt           time.Time
}

var dbAgent = sqldb.NewDatabase("agent", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

func initService() (*Service, error) {
	repo := NewRepository(dbAgent)
	dispatcher := NewHTTPNotificationDispatcher(nil)
	notificationQueue := NewNotificationQueueProcessor(JobsServiceScheduler{}, BackendNotificationRecipientResolver{}, dispatcher)
	if err := notificationQueue.Register(); err != nil {
		return nil, err
	}

	// Initialize metrics collector when Prometheus is enabled
	var metricsCollector MetricsCollector
	var livekitMetrics LiveKitMetricsCollector
	if os.Getenv("AGENT_PROMETHEUS_ENABLED") == "true" {
		collector := agent.NewPrometheusMetricsCollector()
		metricsCollector = collector
		livekitMetrics = collector
	} else {
		livekitMetrics = noopLiveKitMetrics{}
	}

	breakers := NewCircuitBreakers(LoadCircuitBreakerConfig(), metricsCollector)
	featureFlags := LoadFeatureFlagsFromEnv()
	sttConfig, err := LoadSTTConfigFromEnv()
	if err != nil {
		return nil, err
	}
	ttsConfig := LoadTTSConfigFromEnv()
	sessionManager := NewVoiceSessionManager(repo).WithAuditLogger(auditlog.NewLogger(dbAgent))
	queryRuntime := NewDefaultQueryRuntime(context.Background())
	triageEngine := NewTriageEngine()
	appointmentAdapter := NewAppointmentAdapter(nil)

	// Initialize LiveKit voice gateway (optional — runs without it if env vars not set)
	livekitConfig, err := LoadLiveKitConfigFromEnv()
	if err != nil {
		return nil, err
	}

	sttClient := NewSTTClient(sttConfig, breakers.STT)
	ttsClient := NewTTSClient(ttsConfig, breakers.TTS)

	var livekitAgent *LiveKitAgent
	if livekitConfig != nil {
		pipeline := NewVoiceFlowPipeline(queryRuntime, triageEngine, appointmentAdapter)
		livekitAgent = NewLiveKitAgent(livekitConfig, sessionManager, sttClient, ttsClient, pipeline, livekitMetrics)
	}

	return &Service{
		db:                  dbAgent,
		repo:                repo,
		featureFlags:        featureFlags,
		toolCatalog:         NewToolCatalog(featureFlags),
		triage:              triageEngine,
		appointmentAdapter:  appointmentAdapter,
		queryRuntime:        queryRuntime,
		notificationBridge:  dispatcher,
		notificationQueue:   notificationQueue,
		livekitConfig:       livekitConfig,
		livekitAgent:        livekitAgent,
		voiceSessionManager: sessionManager,
		auditWriter:         NewAgentAuditWriter(dbAgent),
		auditLogger:         auditlog.NewLogger(dbAgent),
		startedAt:           time.Now().UTC(),
	}, nil
}
