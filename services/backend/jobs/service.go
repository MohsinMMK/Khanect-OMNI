package jobs

import (
	"context"
	"time"

	"encore.dev/storage/sqldb"
)

// Service provides job queue operations.
//
//encore:service
type Service struct {
	repo   *Repository
	worker *Worker
}

var defaultService *Service

func initService() (*Service, error) {
	db := sqldb.NewDatabase("jobs", sqldb.DatabaseConfig{
		Migrations: "./migrations",
	})

	repo := NewRepository(db)
	worker := NewWorker(repo, 2*time.Second)
	worker.RegisterQueue("default")
	worker.Start(context.Background())

	service := &Service{
		repo:   repo,
		worker: worker,
	}
	setDefaultService(service)
	return service, nil
}

// RegisterHandler allows other services to register job handlers.
func (s *Service) RegisterHandler(jobName string, handler HandlerFunc) {
	s.worker.RegisterHandler(jobName, handler)
}

func setDefaultService(service *Service) {
	defaultService = service
}

func getDefaultService() (*Service, error) {
	if defaultService != nil {
		return defaultService, nil
	}
	return initService()
}
