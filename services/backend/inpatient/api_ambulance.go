package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Ambulance Fleet ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-fleet auth
func (s *Service) ListAmbulanceFleet(ctx context.Context) (*AmbulanceFleetListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, vehicle_number, vehicle_type, make, model, year, registration_number, insurance_expiry, fitness_certificate_expiry, status, current_location, fuel_capacity, created_at, updated_at FROM ambulance_fleet WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance fleet"}
	}
	defer rows.Close()
	var items []AmbulanceFleet
	for rows.Next() {
		var i AmbulanceFleet
		var make, model, currentLocation sql.Null[string]
		var year sql.Null[int]
		var insuranceExpiry, fitnessCertificateExpiry sql.Null[time.Time]
		var fuelCapacity sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.VehicleNumber, &i.VehicleType, &make, &model, &year, &i.RegistrationNumber, &insuranceExpiry, &fitnessCertificateExpiry, &i.Status, &currentLocation, &fuelCapacity, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance fleet"}
		}
		if make.Valid {
			i.Make = &make.V
		}
		if model.Valid {
			i.Model = &model.V
		}
		if year.Valid {
			i.Year = &year.V
		}
		if insuranceExpiry.Valid {
			i.InsuranceExpiry = &insuranceExpiry.V
		}
		if fitnessCertificateExpiry.Valid {
			i.FitnessCertificateExpiry = &fitnessCertificateExpiry.V
		}
		if currentLocation.Valid {
			i.CurrentLocation = &currentLocation.V
		}
		if fuelCapacity.Valid {
			i.FuelCapacity = &fuelCapacity.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance fleet"}
	}
	return &AmbulanceFleetListResponse{Data: items}, nil
}

// ── 02 Ambulance GPS Tracking ────────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-gps-tracking auth
func (s *Service) ListAmbulanceGPSTracking(ctx context.Context) (*AmbulanceGPSTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, ambulance_id, latitude, longitude, speed, heading, recorded_at, created_at FROM ambulance_gps_tracking WHERE tenant_id = $1 ORDER BY recorded_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance GPS tracking"}
	}
	defer rows.Close()
	var items []AmbulanceGPSTracking
	for rows.Next() {
		var i AmbulanceGPSTracking
		var speed, heading sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AmbulanceID, &i.Latitude, &i.Longitude, &speed, &heading, &i.RecordedAt, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance GPS tracking"}
		}
		if speed.Valid {
			i.Speed = &speed.V
		}
		if heading.Valid {
			i.Heading = &heading.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance GPS tracking"}
	}
	return &AmbulanceGPSTrackingListResponse{Data: items}, nil
}

// ── 03 Ambulance Dispatch ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-dispatch auth
func (s *Service) ListAmbulanceDispatch(ctx context.Context) (*AmbulanceDispatchListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, dispatch_code, ambulance_id, patient_id, pickup_address, pickup_latitude, pickup_longitude, destination_address, destination_latitude, destination_longitude, priority, status, dispatched_at, arrived_at, completed_at, dispatcher_id, crew_members, remarks, created_at, updated_at FROM ambulance_dispatch WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance dispatch"}
	}
	defer rows.Close()
	var items []AmbulanceDispatch
	for rows.Next() {
		var i AmbulanceDispatch
		var ambulanceID, patientID sql.Null[uuid.UUID]
		var pickupLatitude, pickupLongitude, destinationLatitude, destinationLongitude sql.Null[float64]
		var destinationAddress, remarks sql.Null[string]
		var arrivedAt, completedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DispatchCode, &ambulanceID, &patientID, &i.PickupAddress, &pickupLatitude, &pickupLongitude, &destinationAddress, &destinationLatitude, &destinationLongitude, &i.Priority, &i.Status, &i.DispatchedAt, &arrivedAt, &completedAt, &i.DispatcherID, &i.CrewMembers, &remarks, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance dispatch"}
		}
		if ambulanceID.Valid {
			i.AmbulanceID = &ambulanceID.V
		}
		if patientID.Valid {
			i.PatientID = &patientID.V
		}
		if pickupLatitude.Valid {
			i.PickupLatitude = &pickupLatitude.V
		}
		if pickupLongitude.Valid {
			i.PickupLongitude = &pickupLongitude.V
		}
		if destinationAddress.Valid {
			i.DestinationAddress = &destinationAddress.V
		}
		if destinationLatitude.Valid {
			i.DestinationLatitude = &destinationLatitude.V
		}
		if destinationLongitude.Valid {
			i.DestinationLongitude = &destinationLongitude.V
		}
		if arrivedAt.Valid {
			i.ArrivedAt = &arrivedAt.V
		}
		if completedAt.Valid {
			i.CompletedAt = &completedAt.V
		}
		if remarks.Valid {
			i.Remarks = &remarks.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance dispatch"}
	}
	return &AmbulanceDispatchListResponse{Data: items}, nil
}

// ── 04 Ambulance Patient Handoff ─────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-patient-handoff auth
func (s *Service) ListAmbulancePatientHandoff(ctx context.Context) (*AmbulancePatientHandoffListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, dispatch_id, patient_id, handoff_from, handoff_to, vital_signs, treatment_given, medications_administered, handoff_time, receiving_facility, receiving_department, signature_from, signature_to, created_at FROM ambulance_patient_handoff WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance patient handoff"}
	}
	defer rows.Close()
	var items []AmbulancePatientHandoff
	for rows.Next() {
		var i AmbulancePatientHandoff
		var patientID sql.Null[uuid.UUID]
		var treatmentGiven, medicationsAdministered, receivingFacility, receivingDepartment, signatureFrom, signatureTo sql.Null[string]
		var vitalSigns []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DispatchID, &patientID, &i.HandoffFrom, &i.HandoffTo, &vitalSigns, &treatmentGiven, &medicationsAdministered, &i.HandoffTime, &receivingFacility, &receivingDepartment, &signatureFrom, &signatureTo, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance patient handoff"}
		}
		if patientID.Valid {
			i.PatientID = &patientID.V
		}
		if len(vitalSigns) > 0 {
			i.VitalSigns = vitalSigns
		}
		if treatmentGiven.Valid {
			i.TreatmentGiven = &treatmentGiven.V
		}
		if medicationsAdministered.Valid {
			i.MedicationsAdministered = &medicationsAdministered.V
		}
		if receivingFacility.Valid {
			i.ReceivingFacility = &receivingFacility.V
		}
		if receivingDepartment.Valid {
			i.ReceivingDepartment = &receivingDepartment.V
		}
		if signatureFrom.Valid {
			i.SignatureFrom = &signatureFrom.V
		}
		if signatureTo.Valid {
			i.SignatureTo = &signatureTo.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance patient handoff"}
	}
	return &AmbulancePatientHandoffListResponse{Data: items}, nil
}

// ── 05 Ambulance Maintenance ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-maintenance auth
func (s *Service) ListAmbulanceMaintenance(ctx context.Context) (*AmbulanceMaintenanceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, ambulance_id, maintenance_type, description, scheduled_date, completed_date, cost, service_provider, status, next_due_date, created_by, created_at, updated_at FROM ambulance_maintenance WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance maintenance"}
	}
	defer rows.Close()
	var items []AmbulanceMaintenance
	for rows.Next() {
		var i AmbulanceMaintenance
		var description, serviceProvider sql.Null[string]
		var completedDate, nextDueDate sql.Null[time.Time]
		var createdBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AmbulanceID, &i.MaintenanceType, &description, &i.ScheduledDate, &completedDate, &i.Cost, &serviceProvider, &i.Status, &nextDueDate, &createdBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance maintenance"}
		}
		if description.Valid {
			i.Description = &description.V
		}
		if completedDate.Valid {
			i.CompletedDate = &completedDate.V
		}
		if serviceProvider.Valid {
			i.ServiceProvider = &serviceProvider.V
		}
		if nextDueDate.Valid {
			i.NextDueDate = &nextDueDate.V
		}
		if createdBy.Valid {
			i.CreatedBy = &createdBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance maintenance"}
	}
	return &AmbulanceMaintenanceListResponse{Data: items}, nil
}

// ── 06 Ambulance Fuel Tracking ───────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-fuel-tracking auth
func (s *Service) ListAmbulanceFuelTracking(ctx context.Context) (*AmbulanceFuelTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, ambulance_id, fuel_date, fuel_type, quantity_liters, cost_per_liter, total_cost, odometer_reading, fuel_station, payment_method, recorded_by, created_at FROM ambulance_fuel_tracking WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance fuel tracking"}
	}
	defer rows.Close()
	var items []AmbulanceFuelTracking
	for rows.Next() {
		var i AmbulanceFuelTracking
		var odometerReading sql.Null[float64]
		var fuelStation sql.Null[string]
		var recordedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AmbulanceID, &i.FuelDate, &i.FuelType, &i.QuantityLiters, &i.CostPerLiter, &i.TotalCost, &odometerReading, &fuelStation, &i.PaymentMethod, &recordedBy, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance fuel tracking"}
		}
		if odometerReading.Valid {
			i.OdometerReading = &odometerReading.V
		}
		if fuelStation.Valid {
			i.FuelStation = &fuelStation.V
		}
		if recordedBy.Valid {
			i.RecordedBy = &recordedBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance fuel tracking"}
	}
	return &AmbulanceFuelTrackingListResponse{Data: items}, nil
}

// ── 07 Ambulance Response Analytics ──────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-response-analytics auth
func (s *Service) ListAmbulanceResponseAnalytics(ctx context.Context) (*AmbulanceResponseAnalyticsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, dispatch_id, response_time_seconds, scene_time_seconds, transport_time_seconds, total_time_seconds, distance_km, priority, outcome, created_at FROM ambulance_response_analytics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance response analytics"}
	}
	defer rows.Close()
	var items []AmbulanceResponseAnalytics
	for rows.Next() {
		var i AmbulanceResponseAnalytics
		var dispatchID sql.Null[uuid.UUID]
		var responseTimeSeconds, sceneTimeSeconds, transportTimeSeconds, totalTimeSeconds sql.Null[int]
		var distanceKm sql.Null[float64]
		var outcome sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &dispatchID, &responseTimeSeconds, &sceneTimeSeconds, &transportTimeSeconds, &totalTimeSeconds, &distanceKm, &i.Priority, &outcome, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance response analytics"}
		}
		if dispatchID.Valid {
			i.DispatchID = &dispatchID.V
		}
		if responseTimeSeconds.Valid {
			i.ResponseTimeSeconds = &responseTimeSeconds.V
		}
		if sceneTimeSeconds.Valid {
			i.SceneTimeSeconds = &sceneTimeSeconds.V
		}
		if transportTimeSeconds.Valid {
			i.TransportTimeSeconds = &transportTimeSeconds.V
		}
		if totalTimeSeconds.Valid {
			i.TotalTimeSeconds = &totalTimeSeconds.V
		}
		if distanceKm.Valid {
			i.DistanceKm = &distanceKm.V
		}
		if outcome.Valid {
			i.Outcome = &outcome.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance response analytics"}
	}
	return &AmbulanceResponseAnalyticsListResponse{Data: items}, nil
}

// ── 08 Ambulance Staff ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-staff auth
func (s *Service) ListAmbulanceStaff(ctx context.Context) (*AmbulanceStaffListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, staff_id, role, certification_number, certification_expiry, shift_preference, status, assigned_ambulance_id, created_at, updated_at FROM ambulance_staff WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance staff"}
	}
	defer rows.Close()
	var items []AmbulanceStaff
	for rows.Next() {
		var i AmbulanceStaff
		var certificationNumber, shiftPreference sql.Null[string]
		var certificationExpiry sql.Null[time.Time]
		var assignedAmbulanceID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StaffID, &i.Role, &certificationNumber, &certificationExpiry, &shiftPreference, &i.Status, &assignedAmbulanceID, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance staff"}
		}
		if certificationNumber.Valid {
			i.CertificationNumber = &certificationNumber.V
		}
		if certificationExpiry.Valid {
			i.CertificationExpiry = &certificationExpiry.V
		}
		if shiftPreference.Valid {
			i.ShiftPreference = &shiftPreference.V
		}
		if assignedAmbulanceID.Valid {
			i.AssignedAmbulanceID = &assignedAmbulanceID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance staff"}
	}
	return &AmbulanceStaffListResponse{Data: items}, nil
}

// ── 09 Ambulance Equipment ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-equipment auth
func (s *Service) ListAmbulanceEquipment(ctx context.Context) (*AmbulanceEquipmentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, ambulance_id, equipment_name, equipment_type, serial_number, quantity, condition, expiry_date, last_checked_date, next_check_date, status, created_at, updated_at FROM ambulance_equipment WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance equipment"}
	}
	defer rows.Close()
	var items []AmbulanceEquipment
	for rows.Next() {
		var i AmbulanceEquipment
		var serialNumber sql.Null[string]
		var expiryDate, lastCheckedDate, nextCheckDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AmbulanceID, &i.EquipmentName, &i.EquipmentType, &serialNumber, &i.Quantity, &i.Condition, &expiryDate, &lastCheckedDate, &nextCheckDate, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance equipment"}
		}
		if serialNumber.Valid {
			i.SerialNumber = &serialNumber.V
		}
		if expiryDate.Valid {
			i.ExpiryDate = &expiryDate.V
		}
		if lastCheckedDate.Valid {
			i.LastCheckedDate = &lastCheckedDate.V
		}
		if nextCheckDate.Valid {
			i.NextCheckDate = &nextCheckDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance equipment"}
	}
	return &AmbulanceEquipmentListResponse{Data: items}, nil
}

// ── 10 Ambulance Routes ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-routes auth
func (s *Service) ListAmbulanceRoutes(ctx context.Context) (*AmbulanceRouteListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, route_name, start_location, end_location, waypoints, estimated_distance_km, estimated_duration_minutes, route_type, status, created_at, updated_at FROM ambulance_routes WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance routes"}
	}
	defer rows.Close()
	var items []AmbulanceRoute
	for rows.Next() {
		var i AmbulanceRoute
		var estimatedDistanceKm sql.Null[float64]
		var estimatedDurationMinutes sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RouteName, &i.StartLocation, &i.EndLocation, &i.Waypoints, &estimatedDistanceKm, &estimatedDurationMinutes, &i.RouteType, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance route"}
		}
		if estimatedDistanceKm.Valid {
			i.EstimatedDistanceKm = &estimatedDistanceKm.V
		}
		if estimatedDurationMinutes.Valid {
			i.EstimatedDurationMinutes = &estimatedDurationMinutes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance routes"}
	}
	return &AmbulanceRouteListResponse{Data: items}, nil
}

// ── 11 Ambulance Incidents ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-incidents auth
func (s *Service) ListAmbulanceIncidents(ctx context.Context) (*AmbulanceIncidentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, incident_number, ambulance_id, dispatch_id, incident_type, description, severity, occurred_at, reported_by, status, resolution_notes, created_at, updated_at FROM ambulance_incidents WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance incidents"}
	}
	defer rows.Close()
	var items []AmbulanceIncident
	for rows.Next() {
		var i AmbulanceIncident
		var ambulanceID, dispatchID, reportedBy sql.Null[uuid.UUID]
		var description, resolutionNotes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.IncidentNumber, &ambulanceID, &dispatchID, &i.IncidentType, &description, &i.Severity, &i.OccurredAt, &reportedBy, &i.Status, &resolutionNotes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance incident"}
		}
		if ambulanceID.Valid {
			i.AmbulanceID = &ambulanceID.V
		}
		if dispatchID.Valid {
			i.DispatchID = &dispatchID.V
		}
		if description.Valid {
			i.Description = &description.V
		}
		if reportedBy.Valid {
			i.ReportedBy = &reportedBy.V
		}
		if resolutionNotes.Valid {
			i.ResolutionNotes = &resolutionNotes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance incidents"}
	}
	return &AmbulanceIncidentListResponse{Data: items}, nil
}

// ── 12 Ambulance Schedules ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/ambulance-schedules auth
func (s *Service) ListAmbulanceSchedules(ctx context.Context) (*AmbulanceScheduleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermAmbulanceView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, ambulance_id, schedule_date, shift_start, shift_end, crew_members, route_id, status, notes, created_at, updated_at FROM ambulance_schedules WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance schedules"}
	}
	defer rows.Close()
	var items []AmbulanceSchedule
	for rows.Next() {
		var i AmbulanceSchedule
		var routeID sql.Null[uuid.UUID]
		var notes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AmbulanceID, &i.ScheduleDate, &i.ShiftStart, &i.ShiftEnd, &i.CrewMembers, &routeID, &i.Status, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance schedule"}
		}
		if routeID.Valid {
			i.RouteID = &routeID.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance schedules"}
	}
	return &AmbulanceScheduleListResponse{Data: items}, nil
}
