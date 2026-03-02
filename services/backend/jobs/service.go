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

func initService() (*Service, error) {
	db := sqldb.NewDatabase("jobs", sqldb.DatabaseConfig{
		Migrations: "./migrations",
	})

	repo := NewRepository(db)
	worker := NewWorker(repo, 2*time.Second)
	worker.RegisterQueue("default")
	worker.Start(context.Background())

	return &Service{
		repo:   repo,
		worker: worker,
	}, nil
}

// RegisterHandler allows other services to register job handlers.
func (s *Service) RegisterHandler(jobName string, handler HandlerFunc) {
	s.worker.RegisterHandler(jobName, handler)
}
