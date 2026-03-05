package appointments

import "context"

var defaultService *Service

func setDefaultService(service *Service) {
	defaultService = service
}

func getDefaultService() (*Service, error) {
	if defaultService != nil {
		return defaultService, nil
	}
	return initService()
}

func CreateAppointment(ctx context.Context, req *CreateAppointmentRequest) (*Appointment, error) {
	service, err := getDefaultService()
	if err != nil {
		return nil, err
	}
	return service.CreateAppointment(ctx, req)
}

func GetAppointment(ctx context.Context, id string) (*Appointment, error) {
	service, err := getDefaultService()
	if err != nil {
		return nil, err
	}
	return service.GetAppointment(ctx, id)
}

func UpdateAppointment(ctx context.Context, id string, req *UpdateAppointmentRequest) (*Appointment, error) {
	service, err := getDefaultService()
	if err != nil {
		return nil, err
	}
	return service.UpdateAppointment(ctx, id, req)
}

func CancelAppointment(ctx context.Context, id string) error {
	service, err := getDefaultService()
	if err != nil {
		return err
	}
	return service.CancelAppointment(ctx, id)
}

func ListAppointments(ctx context.Context, criteria *AppointmentListCriteria) (*AppointmentListResponse, error) {
	service, err := getDefaultService()
	if err != nil {
		return nil, err
	}
	return service.ListAppointments(ctx, criteria)
}

func GetProviderAvailability(ctx context.Context, id string) (*AvailabilityResponse, error) {
	service, err := getDefaultService()
	if err != nil {
		return nil, err
	}
	return service.GetProviderAvailability(ctx, id)
}

func CheckMultiProviderAvailability(ctx context.Context, req *MultiProviderAvailabilityRequest) ([]AvailabilityResponse, error) {
	service, err := getDefaultService()
	if err != nil {
		return nil, err
	}
	return service.CheckMultiProviderAvailability(ctx, req)
}
