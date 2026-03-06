package jobs

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/google/uuid"
)

type fakeWorkerRepository struct {
	dequeuedJobs []*Job
	dequeueErr   error
	completedIDs []uuid.UUID
	failedJobs   []*Job
	failedErrs   []string
}

func (r *fakeWorkerRepository) Dequeue(_ context.Context, _ string) (*Job, error) {
	if r.dequeueErr != nil {
		return nil, r.dequeueErr
	}
	if len(r.dequeuedJobs) == 0 {
		return nil, nil
	}
	job := r.dequeuedJobs[0]
	r.dequeuedJobs = r.dequeuedJobs[1:]
	return job, nil
}

func (r *fakeWorkerRepository) Complete(_ context.Context, jobID uuid.UUID) error {
	r.completedIDs = append(r.completedIDs, jobID)
	return nil
}

func (r *fakeWorkerRepository) Fail(_ context.Context, job *Job, errMsg string) error {
	r.failedJobs = append(r.failedJobs, job)
	r.failedErrs = append(r.failedErrs, errMsg)
	return nil
}

func TestWorkerDispatchFailsWhenHandlerIsMissing(t *testing.T) {
	stubWorkerLogging(t)

	repo := &fakeWorkerRepository{}
	worker := NewWorker(repo, time.Second)
	job := makeTestJob()

	worker.dispatch(context.Background(), job)

	if len(repo.failedJobs) != 1 {
		t.Fatalf("failedJobs = %d, want 1", len(repo.failedJobs))
	}
	if repo.failedJobs[0] != job {
		t.Fatal("expected original job to be marked failed")
	}
	if len(repo.completedIDs) != 0 {
		t.Fatalf("completedIDs = %d, want 0", len(repo.completedIDs))
	}
}

func TestWorkerDispatchCompletesSuccessfulHandler(t *testing.T) {
	stubWorkerLogging(t)

	repo := &fakeWorkerRepository{}
	worker := NewWorker(repo, time.Second)
	job := makeTestJob()
	handlerCalled := false
	worker.RegisterHandler(job.JobName, func(ctx context.Context, queuedJob *Job) error {
		handlerCalled = true
		if queuedJob != job {
			t.Fatal("handler received unexpected job")
		}
		return nil
	})

	worker.dispatch(context.Background(), job)

	if !handlerCalled {
		t.Fatal("expected handler to run")
	}
	if len(repo.completedIDs) != 1 || repo.completedIDs[0] != job.ID {
		t.Fatalf("completedIDs = %#v, want [%s]", repo.completedIDs, job.ID)
	}
	if len(repo.failedJobs) != 0 {
		t.Fatalf("failedJobs = %d, want 0", len(repo.failedJobs))
	}
}

func TestWorkerDispatchMarksHandlerFailuresForRetry(t *testing.T) {
	stubWorkerLogging(t)

	repo := &fakeWorkerRepository{}
	worker := NewWorker(repo, time.Second)
	job := makeTestJob()
	expectedErr := errors.New("handler boom")
	worker.RegisterHandler(job.JobName, func(context.Context, *Job) error {
		return expectedErr
	})

	worker.dispatch(context.Background(), job)

	if len(repo.failedJobs) != 1 {
		t.Fatalf("failedJobs = %d, want 1", len(repo.failedJobs))
	}
	if got := repo.failedErrs[0]; got != expectedErr.Error() {
		t.Fatalf("failedErrs[0] = %q, want %q", got, expectedErr.Error())
	}
	if len(repo.completedIDs) != 0 {
		t.Fatalf("completedIDs = %d, want 0", len(repo.completedIDs))
	}
}

func stubWorkerLogging(t *testing.T) {
	t.Helper()

	originalLogInfo := logInfo
	originalLogError := logError
	logInfo = func(string, ...interface{}) {}
	logError = func(string, ...interface{}) {}
	t.Cleanup(func() {
		logInfo = originalLogInfo
		logError = originalLogError
	})
}
