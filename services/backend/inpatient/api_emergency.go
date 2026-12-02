package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 ER Triage ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-triage auth
func (s *Service) ListEmergencyTriage(ctx context.Context) (*ERTriageListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, triage_level, chief_complaint, vitals, nurse_id, status, created_at, updated_at FROM er_triage WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list emergency triage"}
	}
	defer rows.Close()
	var items []ERTriage
	for rows.Next() {
		var i ERTriage
		var nurseID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.TriageLevel, &i.ChiefComplaint, &i.Vitals, &nurseID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan emergency triage"}
		}
		if nurseID.Valid {
			i.NurseID = &nurseID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate emergency triage"}
	}
	return &ERTriageListResponse{Data: items}, nil
}

// ── 02 Trauma Workflows ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-trauma-workflows auth
func (s *Service) ListEmergencyTraumaWorkflows(ctx context.Context) (*ERTraumaWorkflowListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, trauma_type, severity, team_leader_id, status, started_at, completed_at, created_at, updated_at FROM er_trauma_workflows WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list trauma workflows"}
	}
	defer rows.Close()
	var items []ERTraumaWorkflow
	for rows.Next() {
		var i ERTraumaWorkflow
		var teamLeaderID sql.Null[uuid.UUID]
		var completedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.TraumaType, &i.Severity, &teamLeaderID, &i.Status, &i.StartedAt, &completedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan trauma workflow"}
		}
		if teamLeaderID.Valid {
			i.TeamLeaderID = &teamLeaderID.V
		}
		if completedAt.Valid {
			i.CompletedAt = &completedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate trauma workflows"}
	}
	return &ERTraumaWorkflowListResponse{Data: items}, nil
}

// ── 03 Mass Casualty ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-mass-casualty auth
func (s *Service) ListEmergencyMassCasualty(ctx context.Context) (*ERMassCasualtyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, incident_name, incident_type, location, total_patients, critical_count, status, declared_at, resolved_at, created_at, updated_at FROM er_mass_casualty WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list mass casualty incidents"}
	}
	defer rows.Close()
	var items []ERMassCasualty
	for rows.Next() {
		var i ERMassCasualty
		var location sql.Null[string]
		var resolvedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.IncidentName, &i.IncidentType, &location, &i.TotalPatients, &i.CriticalCount, &i.Status, &i.DeclaredAt, &resolvedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan mass casualty incident"}
		}
		if location.Valid {
			i.Location = &location.V
		}
		if resolvedAt.Valid {
			i.ResolvedAt = &resolvedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate mass casualty incidents"}
	}
	return &ERMassCasualtyListResponse{Data: items}, nil
}

// ── 04 Bed Allocation ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-bed-allocation auth
func (s *Service) ListEmergencyBedAllocation(ctx context.Context) (*ERBedAllocationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, bed_number, ward_type, status, current_patient_id, allocated_at, created_at, updated_at FROM er_bed_allocation WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list bed allocations"}
	}
	defer rows.Close()
	var items []ERBedAllocation
	for rows.Next() {
		var i ERBedAllocation
		var currentPatientID sql.Null[uuid.UUID]
		var allocatedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.BedNumber, &i.WardType, &i.Status, &currentPatientID, &allocatedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan bed allocation"}
		}
		if currentPatientID.Valid {
			i.CurrentPatientID = &currentPatientID.V
		}
		if allocatedAt.Valid {
			i.AllocatedAt = &allocatedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate bed allocations"}
	}
	return &ERBedAllocationListResponse{Data: items}, nil
}

// ── 05 Blood Emergency ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-blood-emergency auth
func (s *Service) ListEmergencyBloodEmergency(ctx context.Context) (*ERBloodEmergencyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, blood_group, units_required, units_available, urgency, status, requested_by, created_at, updated_at FROM er_blood_emergency WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list blood emergencies"}
	}
	defer rows.Close()
	var items []ERBloodEmergency
	for rows.Next() {
		var i ERBloodEmergency
		var requestedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.BloodGroup, &i.UnitsRequired, &i.UnitsAvailable, &i.Urgency, &i.Status, &requestedBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan blood emergency"}
		}
		if requestedBy.Valid {
			i.RequestedBy = &requestedBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate blood emergencies"}
	}
	return &ERBloodEmergencyListResponse{Data: items}, nil
}

// ── 06 Medico-Legal ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-medico-legal auth
func (s *Service) ListEmergencyMedicoLegal(ctx context.Context) (*ERMedicoLegalListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, case_number, incident_type, police_station, fir_number, examining_doctor_id, status, created_at, updated_at FROM er_medico_legal WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medico-legal cases"}
	}
	defer rows.Close()
	var items []ERMedicoLegal
	for rows.Next() {
		var i ERMedicoLegal
		var policeStation, firNumber sql.Null[string]
		var examiningDoctorID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.CaseNumber, &i.IncidentType, &policeStation, &firNumber, &examiningDoctorID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medico-legal case"}
		}
		if policeStation.Valid {
			i.PoliceStation = &policeStation.V
		}
		if firNumber.Valid {
			i.FIRNumber = &firNumber.V
		}
		if examiningDoctorID.Valid {
			i.ExaminingDoctorID = &examiningDoctorID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medico-legal cases"}
	}
	return &ERMedicoLegalListResponse{Data: items}, nil
}

// ── 07 Ambulance Handoff ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-ambulance-handoff auth
func (s *Service) ListEmergencyAmbulanceHandoff(ctx context.Context) (*ERAmbulanceHandoffListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, ambulance_id, paramedic_name, handoff_time, vital_signs, treatment_given, receiving_nurse_id, created_at, updated_at FROM er_ambulance_handoff WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ambulance handoffs"}
	}
	defer rows.Close()
	var items []ERAmbulanceHandoff
	for rows.Next() {
		var i ERAmbulanceHandoff
		var paramedicName, treatmentGiven sql.Null[string]
		var receivingNurseID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AmbulanceID, &paramedicName, &i.HandoffTime, &i.VitalSigns, &treatmentGiven, &receivingNurseID, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ambulance handoff"}
		}
		if paramedicName.Valid {
			i.ParamedicName = &paramedicName.V
		}
		if treatmentGiven.Valid {
			i.TreatmentGiven = &treatmentGiven.V
		}
		if receivingNurseID.Valid {
			i.ReceivingNurseID = &receivingNurseID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ambulance handoffs"}
	}
	return &ERAmbulanceHandoffListResponse{Data: items}, nil
}

// ── 08 Patient Tracking ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-patient-tracking auth
func (s *Service) ListEmergencyPatientTracking(ctx context.Context) (*ERPatientTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, current_location, status, entered_at, exited_at, created_at, updated_at FROM er_patient_tracking WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list patient tracking"}
	}
	defer rows.Close()
	var items []ERPatientTracking
	for rows.Next() {
		var i ERPatientTracking
		var exitedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.CurrentLocation, &i.Status, &i.EnteredAt, &exitedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan patient tracking"}
		}
		if exitedAt.Valid {
			i.ExitedAt = &exitedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate patient tracking"}
	}
	return &ERPatientTrackingListResponse{Data: items}, nil
}

// ── 09 Staff Roster ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-staff-roster auth
func (s *Service) ListEmergencyStaffRoster(ctx context.Context) (*ERStaffRosterListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, staff_id, role, shift_start, shift_end, is_on_call, status, created_at, updated_at FROM er_staff_roster WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list staff roster"}
	}
	defer rows.Close()
	var items []ERStaffRoster
	for rows.Next() {
		var i ERStaffRoster
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StaffID, &i.Role, &i.ShiftStart, &i.ShiftEnd, &i.IsOnCall, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan staff roster"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate staff roster"}
	}
	return &ERStaffRosterListResponse{Data: items}, nil
}

// ── 10 Equipment ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-equipment auth
func (s *Service) ListEmergencyEquipment(ctx context.Context) (*EREquipmentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, equipment_name, equipment_type, serial_number, location, status, last_maintenance, next_maintenance, created_at, updated_at FROM er_equipment WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list emergency equipment"}
	}
	defer rows.Close()
	var items []EREquipment
	for rows.Next() {
		var i EREquipment
		var serialNumber, location sql.Null[string]
		var lastMaintenance, nextMaintenance sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EquipmentName, &i.EquipmentType, &serialNumber, &location, &i.Status, &lastMaintenance, &nextMaintenance, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan emergency equipment"}
		}
		if serialNumber.Valid {
			i.SerialNumber = &serialNumber.V
		}
		if location.Valid {
			i.Location = &location.V
		}
		if lastMaintenance.Valid {
			i.LastMaintenance = &lastMaintenance.V
		}
		if nextMaintenance.Valid {
			i.NextMaintenance = &nextMaintenance.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate emergency equipment"}
	}
	return &EREquipmentListResponse{Data: items}, nil
}

// ── 11 Protocols ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-protocols auth
func (s *Service) ListEmergencyProtocols(ctx context.Context) (*ERProtocolListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, protocol_name, protocol_type, description, steps, status, created_by, created_at, updated_at FROM er_protocols WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list emergency protocols"}
	}
	defer rows.Close()
	var items []ERProtocol
	for rows.Next() {
		var i ERProtocol
		var description sql.Null[string]
		var createdBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ProtocolName, &i.ProtocolType, &description, &i.Steps, &i.Status, &createdBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan emergency protocol"}
		}
		if description.Valid {
			i.Description = &description.V
		}
		if createdBy.Valid {
			i.CreatedBy = &createdBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate emergency protocols"}
	}
	return &ERProtocolListResponse{Data: items}, nil
}

// ── 12 Statistics ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emergency-statistics auth
func (s *Service) ListEmergencyStatistics(ctx context.Context) (*ERStatisticListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermEmergencyView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, period, total_visits, avg_wait_time_minutes, admission_rate, mortality_rate, ambulance_arrivals, created_at, updated_at FROM er_statistics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list emergency statistics"}
	}
	defer rows.Close()
	var items []ERStatistic
	for rows.Next() {
		var i ERStatistic
		var avgWaitTime sql.Null[int]
		var admissionRate, mortalityRate sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Period, &i.TotalVisits, &avgWaitTime, &admissionRate, &mortalityRate, &i.AmbulanceArrivals, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan emergency statistic"}
		}
		if avgWaitTime.Valid {
			i.AvgWaitTimeMinutes = &avgWaitTime.V
		}
		if admissionRate.Valid {
			i.AdmissionRate = &admissionRate.V
		}
		if mortalityRate.Valid {
			i.MortalityRate = &mortalityRate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate emergency statistics"}
	}
	return &ERStatisticListResponse{Data: items}, nil
}
