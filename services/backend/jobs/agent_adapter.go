package jobs

import "context"

func EnqueueJob(ctx context.Context, req *EnqueueRequest) (*EnqueueResponse, error) {
	service, err := getDefaultService()
	if err != nil {
		return nil, err
	}
	return service.Enqueue(ctx, req)
}

func RegisterJobHandler(jobName string, handler HandlerFunc) error {
	service, err := getDefaultService()
	if err != nil {
		return err
	}
	service.RegisterHandler(jobName, handler)
	return nil
}
