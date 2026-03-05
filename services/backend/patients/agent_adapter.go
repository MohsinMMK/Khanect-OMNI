package patients

import "context"

func GetPatient(ctx context.Context, id string) (*Patient, error) {
	service, err := getDefaultService()
	if err != nil {
		return nil, err
	}
	return service.GetPatient(ctx, id)
}
