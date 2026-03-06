package jobs

import (
	"context"
	"sync"
	"time"

	"encore.dev/rlog"
	"github.com/google/uuid"
)

// HandlerFunc is the function signature for job handlers.
type HandlerFunc func(ctx context.Context, job *Job) error

var (
	logInfo  = rlog.Info
	logError = rlog.Error
)

type workerRepository interface {
	Dequeue(ctx context.Context, queue string) (*Job, error)
	Complete(ctx context.Context, jobID uuid.UUID) error
	Fail(ctx context.Context, job *Job, errMsg string) error
}

// Worker polls for and dispatches jobs.
type Worker struct {
	repo         workerRepository
	handlers     map[string]HandlerFunc
	mu           sync.RWMutex
	pollInterval time.Duration
	queues       []string
	stopCh       chan struct{}
}

// NewWorker creates a new job worker.
func NewWorker(repo workerRepository, pollInterval time.Duration) *Worker {
	return &Worker{
		repo:         repo,
		handlers:     make(map[string]HandlerFunc),
		pollInterval: pollInterval,
		stopCh:       make(chan struct{}),
	}
}

// RegisterHandler registers a handler for a job name.
func (w *Worker) RegisterHandler(jobName string, handler HandlerFunc) {
	w.mu.Lock()
	defer w.mu.Unlock()
	w.handlers[jobName] = handler
}

// RegisterQueue adds a queue to poll.
func (w *Worker) RegisterQueue(queue string) {
	w.queues = append(w.queues, queue)
}

// Start begins the worker polling loop.
func (w *Worker) Start(ctx context.Context) {
	go w.run(ctx)
}

// Stop signals the worker to stop.
func (w *Worker) Stop() {
	close(w.stopCh)
}

func (w *Worker) run(ctx context.Context) {
	ticker := time.NewTicker(w.pollInterval)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			return
		case <-w.stopCh:
			return
		case <-ticker.C:
			w.poll(ctx)
		}
	}
}

func (w *Worker) poll(ctx context.Context) {
	for _, queue := range w.queues {
		job, err := w.repo.Dequeue(ctx, queue)
		if err != nil {
			logError("failed to dequeue job", "queue", queue, "error", err)
			continue
		}
		if job == nil {
			continue
		}

		w.dispatch(ctx, job)
	}
}

func (w *Worker) dispatch(ctx context.Context, job *Job) {
	w.mu.RLock()
	handler, ok := w.handlers[job.JobName]
	w.mu.RUnlock()

	if !ok {
		errMsg := "no handler registered for job: " + job.JobName
		logError(errMsg, "job_id", job.ID, "job_name", job.JobName)
		if err := w.repo.Fail(ctx, job, errMsg); err != nil {
			logError("failed to mark job as failed", "job_id", job.ID, "error", err)
		}
		return
	}

	logInfo("dispatching job", "job_id", job.ID, "job_name", job.JobName, "attempt", job.Attempt)

	if err := handler(ctx, job); err != nil {
		logError("job handler failed", "job_id", job.ID, "job_name", job.JobName, "error", err)
		if failErr := w.repo.Fail(ctx, job, err.Error()); failErr != nil {
			logError("failed to mark job as failed", "job_id", job.ID, "error", failErr)
		}
		return
	}

	if err := w.repo.Complete(ctx, job.ID); err != nil {
		logError("failed to mark job as completed", "job_id", job.ID, "error", err)
	}

	logInfo("job completed", "job_id", job.ID, "job_name", job.JobName)
}
