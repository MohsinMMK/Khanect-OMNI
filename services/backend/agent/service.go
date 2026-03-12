package agent

import (
	"context"
	"time"

	"encore.dev/storage/sqldb"
)

// Service provides AI compatibility and deep-work orchestration endpoints.
//
//encore:service
type Service struct {
	db                 *sqldb.Database
	repo               AgentStore
	toolCatalog        *ToolCatalog
	triage             *TriageEngine
	appointmentAdapter AppointmentService
	queryRuntime       QueryRuntime
	notificationBridge NotificationDispatcher
	notificationQueue  NotificationQueue
	voiceGateway       *VoiceGateway
	startedAt          time.Time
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
	breakers := NewCircuitBreakers(LoadCircuitBreakerConfig(), nil)
	sttConfig, err := LoadSTTConfigFromEnv()
	if err != nil {
		return nil, err
	}
	ttsConfig := LoadTTSConfigFromEnv()
	sessionManager := NewVoiceSessionManager(repo)
	return &Service{
		db:                 dbAgent,
		repo:               repo,
		toolCatalog:        NewToolCatalog(),
		triage:             NewTriageEngine(),
		appointmentAdapter: NewAppointmentAdapter(),
		queryRuntime:       NewDefaultQueryRuntime(context.Background()),
		notificationBridge: dispatcher,
		notificationQueue:  notificationQueue,
		voiceGateway: NewVoiceGateway(
			sessionManager,
			NewSTTClient(sttConfig, breakers.STT),
			NewTTSClient(ttsConfig, breakers.TTS),
			newVoiceGatewayDecoder,
		),
		startedAt:          time.Now().UTC(),
	}, nil
}
