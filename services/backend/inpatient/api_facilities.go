package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Housekeeping Roster ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-housekeeping-roster auth
func (s *Service) ListFacilitiesHousekeepingRoster(ctx context.Context) (*FacilitiesHousekeepingRosterListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, staff_id, staff_name, designation, shift, assigned_floor, assigned_wards, contact_number, status, created_at, updated_at FROM facilities_housekeeping_roster WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list housekeeping roster"}
	}
	defer rows.Close()
	var items []FacilitiesHousekeepingRoster
	for rows.Next() {
		var i FacilitiesHousekeepingRoster
		var sid sql.Null[uuid.UUID]
		var af, cn sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &sid, &i.StaffName, &i.Designation, &i.Shift, &af, &i.AssignedWards, &cn, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan housekeeping roster"}
		}
		if sid.Valid {
			i.StaffID = &sid.V
		}
		if af.Valid {
			i.AssignedFloor = &af.V
		}
		if cn.Valid {
			i.ContactNumber = &cn.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate housekeeping roster"}
	}
	return &FacilitiesHousekeepingRosterListResponse{Data: items}, nil
}

// ── 02 Room Cleaning ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-room-cleaning auth
func (s *Service) ListFacilitiesRoomCleaning(ctx context.Context) (*FacilitiesRoomCleaningListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, room_number, ward, cleaning_type, cleaned_by, cleaning_start, cleaning_end, checklist_items, supervisor_id, status, created_at, updated_at FROM facilities_room_cleaning WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list room cleaning"}
	}
	defer rows.Close()
	var items []FacilitiesRoomCleaning
	for rows.Next() {
		var i FacilitiesRoomCleaning
		var w sql.Null[string]
		var cb, sid sql.Null[uuid.UUID]
		var cs, ce sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RoomNumber, &w, &i.CleaningType, &cb, &cs, &ce, &i.ChecklistItems, &sid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan room cleaning"}
		}
		if w.Valid {
			i.Ward = &w.V
		}
		if cb.Valid {
			i.CleanedBy = &cb.V
		}
		if cs.Valid {
			i.CleaningStart = &cs.V
		}
		if ce.Valid {
			i.CleaningEnd = &ce.V
		}
		if sid.Valid {
			i.SupervisorID = &sid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate room cleaning"}
	}
	return &FacilitiesRoomCleaningListResponse{Data: items}, nil
}

// ── 03 Infection Control ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-infection-control auth
func (s *Service) ListFacilitiesInfectionControl(ctx context.Context) (*FacilitiesInfectionControlListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, room_number, isolation_type, cleaning_agent, cleaned_by, cleaning_date, swab_result, swab_date, supervisor_id, status, created_at, updated_at FROM facilities_infection_control WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list infection control"}
	}
	defer rows.Close()
	var items []FacilitiesInfectionControl
	for rows.Next() {
		var i FacilitiesInfectionControl
		var ca, sr sql.Null[string]
		var cb, sid sql.Null[uuid.UUID]
		var cd, sd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RoomNumber, &i.IsolationType, &ca, &cb, &cd, &sr, &sd, &sid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan infection control"}
		}
		if ca.Valid {
			i.CleaningAgent = &ca.V
		}
		if cb.Valid {
			i.CleanedBy = &cb.V
		}
		if cd.Valid {
			i.CleaningDate = &cd.V
		}
		if sr.Valid {
			i.SwabResult = &sr.V
		}
		if sd.Valid {
			i.SwabDate = &sd.V
		}
		if sid.Valid {
			i.SupervisorID = &sid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate infection control"}
	}
	return &FacilitiesInfectionControlListResponse{Data: items}, nil
}

// ── 04 Linen Management ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-linen-management auth
func (s *Service) ListFacilitiesLinenManagement(ctx context.Context) (*FacilitiesLinenManagementListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, linen_type, quantity, ward, room_number, change_date, changed_by, collected_by, laundry_status, status, created_at, updated_at FROM facilities_linen_management WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list linen management"}
	}
	defer rows.Close()
	var items []FacilitiesLinenManagement
	for rows.Next() {
		var i FacilitiesLinenManagement
		var w, rn sql.Null[string]
		var cd sql.Null[time.Time]
		var cb, colb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.LinenType, &i.Quantity, &w, &rn, &cd, &cb, &colb, &i.LaundryStatus, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan linen management"}
		}
		if w.Valid {
			i.Ward = &w.V
		}
		if rn.Valid {
			i.RoomNumber = &rn.V
		}
		if cd.Valid {
			i.ChangeDate = &cd.V
		}
		if cb.Valid {
			i.ChangedBy = &cb.V
		}
		if colb.Valid {
			i.CollectedBy = &colb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate linen management"}
	}
	return &FacilitiesLinenManagementListResponse{Data: items}, nil
}

// ── 05 HVAC Monitoring ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-hvac-monitoring auth
func (s *Service) ListFacilitiesHvacMonitoring(ctx context.Context) (*FacilitiesHvacMonitoringListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, zone_name, temperature, humidity, air_quality_index, filter_status, last_serviced, next_service_due, technician_id, alert_threshold, status, created_at, updated_at FROM facilities_hvac_monitoring WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list HVAC monitoring"}
	}
	defer rows.Close()
	var items []FacilitiesHvacMonitoring
	for rows.Next() {
		var i FacilitiesHvacMonitoring
		var t, h, at sql.Null[float64]
		var aqi sql.Null[int]
		var fs sql.Null[string]
		var ls, nsd sql.Null[time.Time]
		var tid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ZoneName, &t, &h, &aqi, &fs, &ls, &nsd, &tid, &at, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan HVAC monitoring"}
		}
		if t.Valid {
			i.Temperature = &t.V
		}
		if h.Valid {
			i.Humidity = &h.V
		}
		if aqi.Valid {
			i.AirQualityIndex = &aqi.V
		}
		if fs.Valid {
			i.FilterStatus = &fs.V
		}
		if ls.Valid {
			i.LastServiced = &ls.V
		}
		if nsd.Valid {
			i.NextServiceDue = &nsd.V
		}
		if tid.Valid {
			i.TechnicianID = &tid.V
		}
		if at.Valid {
			i.AlertThreshold = &at.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate HVAC monitoring"}
	}
	return &FacilitiesHvacMonitoringListResponse{Data: items}, nil
}

// ── 06 Fire Safety ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-fire-safety auth
func (s *Service) ListFacilitiesFireSafety(ctx context.Context) (*FacilitiesFireSafetyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, equipment_type, location, installation_date, last_inspection, next_inspection, inspected_by, expiry_date, maintenance_history, status, created_at, updated_at FROM facilities_fire_safety WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list fire safety"}
	}
	defer rows.Close()
	var items []FacilitiesFireSafety
	for rows.Next() {
		var i FacilitiesFireSafety
		var id, li, ni, ed sql.Null[time.Time]
		var ib sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EquipmentType, &i.Location, &id, &li, &ni, &ib, &ed, &i.MaintenanceHistory, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan fire safety"}
		}
		if id.Valid {
			i.InstallationDate = &id.V
		}
		if li.Valid {
			i.LastInspection = &li.V
		}
		if ni.Valid {
			i.NextInspection = &ni.V
		}
		if ib.Valid {
			i.InspectedBy = &ib.V
		}
		if ed.Valid {
			i.ExpiryDate = &ed.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate fire safety"}
	}
	return &FacilitiesFireSafetyListResponse{Data: items}, nil
}

// ── 07 Visitor Management ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-visitor-management auth
func (s *Service) ListFacilitiesVisitorManagement(ctx context.Context) (*FacilitiesVisitorManagementListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, visitor_name, visitor_phone, visitor_id_type, visitor_id_number, patient_id, visit_purpose, check_in, check_out, accompanied_by, ward, room_number, status, created_at, updated_at FROM facilities_visitor_management WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list visitor management"}
	}
	defer rows.Close()
	var items []FacilitiesVisitorManagement
	for rows.Next() {
		var i FacilitiesVisitorManagement
		var vp, vit, vin, vpup, w, rn sql.Null[string]
		var pid, ab sql.Null[uuid.UUID]
		var ci, co sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.VisitorName, &vp, &vit, &vin, &pid, &vpup, &ci, &co, &ab, &w, &rn, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan visitor management"}
		}
		if vp.Valid {
			i.VisitorPhone = &vp.V
		}
		if vit.Valid {
			i.VisitorIDType = &vit.V
		}
		if vin.Valid {
			i.VisitorIDNumber = &vin.V
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if vpup.Valid {
			i.VisitPurpose = &vpup.V
		}
		if ci.Valid {
			i.CheckIn = &ci.V
		}
		if co.Valid {
			i.CheckOut = &co.V
		}
		if ab.Valid {
			i.AccompaniedBy = &ab.V
		}
		if w.Valid {
			i.Ward = &w.V
		}
		if rn.Valid {
			i.RoomNumber = &rn.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate visitor management"}
	}
	return &FacilitiesVisitorManagementListResponse{Data: items}, nil
}

// ── 08 Pest Control ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-pest-control auth
func (s *Service) ListFacilitiesPestControl(ctx context.Context) (*FacilitiesPestControlListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, area, pest_type, treatment_date, treated_by, chemicals_used, follow_up_date, effectiveness_rating, supervisor_id, status, created_at, updated_at FROM facilities_pest_control WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list pest control"}
	}
	defer rows.Close()
	var items []FacilitiesPestControl
	for rows.Next() {
		var i FacilitiesPestControl
		var pt sql.Null[string]
		var td, fud sql.Null[time.Time]
		var tb, sid sql.Null[uuid.UUID]
		var er sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Area, &pt, &td, &tb, &i.ChemicalsUsed, &fud, &er, &sid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan pest control"}
		}
		if pt.Valid {
			i.PestType = &pt.V
		}
		if td.Valid {
			i.TreatmentDate = &td.V
		}
		if tb.Valid {
			i.TreatedBy = &tb.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		if er.Valid {
			i.EffectivenessRating = &er.V
		}
		if sid.Valid {
			i.SupervisorID = &sid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate pest control"}
	}
	return &FacilitiesPestControlListResponse{Data: items}, nil
}

// ── 09 Landscaping ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-landscaping auth
func (s *Service) ListFacilitiesLandscaping(ctx context.Context) (*FacilitiesLandscapingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, area_name, task_type, scheduled_date, completed_date, assigned_staff, materials_used, supervisor_id, status, created_at, updated_at FROM facilities_landscaping WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list landscaping"}
	}
	defer rows.Close()
	var items []FacilitiesLandscaping
	for rows.Next() {
		var i FacilitiesLandscaping
		var sd, cd sql.Null[time.Time]
		var ast, sid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AreaName, &i.TaskType, &sd, &cd, &ast, &i.MaterialsUsed, &sid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan landscaping"}
		}
		if sd.Valid {
			i.ScheduledDate = &sd.V
		}
		if cd.Valid {
			i.CompletedDate = &cd.V
		}
		if ast.Valid {
			i.AssignedStaff = &ast.V
		}
		if sid.Valid {
			i.SupervisorID = &sid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate landscaping"}
	}
	return &FacilitiesLandscapingListResponse{Data: items}, nil
}

// ── 10 Equipment Maintenance ───────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-equipment-maintenance auth
func (s *Service) ListFacilitiesEquipmentMaintenance(ctx context.Context) (*FacilitiesEquipmentMaintenanceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, equipment_name, equipment_type, serial_number, location, purchase_date, warranty_expiry, last_maintenance, next_maintenance, maintenance_type, maintained_by, cost, status, created_at, updated_at FROM facilities_equipment_maintenance WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list equipment maintenance"}
	}
	defer rows.Close()
	var items []FacilitiesEquipmentMaintenance
	for rows.Next() {
		var i FacilitiesEquipmentMaintenance
		var sn, loc, mt sql.Null[string]
		var pd, we, lm, nm sql.Null[time.Time]
		var mb sql.Null[uuid.UUID]
		var c sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EquipmentName, &i.EquipmentType, &sn, &loc, &pd, &we, &lm, &nm, &mt, &mb, &c, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan equipment maintenance"}
		}
		if sn.Valid {
			i.SerialNumber = &sn.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		if pd.Valid {
			i.PurchaseDate = &pd.V
		}
		if we.Valid {
			i.WarrantyExpiry = &we.V
		}
		if lm.Valid {
			i.LastMaintenance = &lm.V
		}
		if nm.Valid {
			i.NextMaintenance = &nm.V
		}
		if mt.Valid {
			i.MaintenanceType = &mt.V
		}
		if mb.Valid {
			i.MaintainedBy = &mb.V
		}
		if c.Valid {
			i.Cost = &c.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate equipment maintenance"}
	}
	return &FacilitiesEquipmentMaintenanceListResponse{Data: items}, nil
}

// ── 11 Safety Inspections ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-safety-inspections auth
func (s *Service) ListFacilitiesSafetyInspections(ctx context.Context) (*FacilitiesSafetyInspectionsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, inspection_type, area, inspection_date, inspected_by, findings, recommendations, corrective_actions, score, next_inspection, status, created_at, updated_at FROM facilities_safety_inspections WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list safety inspections"}
	}
	defer rows.Close()
	var items []FacilitiesSafetyInspections
	for rows.Next() {
		var i FacilitiesSafetyInspections
		var id, ni sql.Null[time.Time]
		var ib sql.Null[uuid.UUID]
		var s sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.InspectionType, &i.Area, &id, &ib, &i.Findings, &i.Recommendations, &i.CorrectiveActions, &s, &ni, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan safety inspection"}
		}
		if id.Valid {
			i.InspectionDate = &id.V
		}
		if ib.Valid {
			i.InspectedBy = &ib.V
		}
		if s.Valid {
			i.Score = &s.V
		}
		if ni.Valid {
			i.NextInspection = &ni.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate safety inspections"}
	}
	return &FacilitiesSafetyInspectionsListResponse{Data: items}, nil
}

// ── 12 Staff Schedules ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/facilities-staff-schedules auth
func (s *Service) ListFacilitiesStaffSchedules(ctx context.Context) (*FacilitiesStaffSchedulesListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, staff_id, staff_name, shift_date, shift_start, shift_end, role, assigned_area, supervisor_id, attendance_status, notes, status, created_at, updated_at FROM facilities_staff_schedules WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list staff schedules"}
	}
	defer rows.Close()
	var items []FacilitiesStaffSchedules
	for rows.Next() {
		var i FacilitiesStaffSchedules
		var ss, se sql.Null[time.Time]
		var aa, notes sql.Null[string]
		var sid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StaffID, &i.StaffName, &i.ShiftDate, &ss, &se, &i.Role, &aa, &sid, &i.AttendanceStatus, &notes, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan staff schedule"}
		}
		if ss.Valid {
			i.ShiftStart = &ss.V
		}
		if se.Valid {
			i.ShiftEnd = &se.V
		}
		if aa.Valid {
			i.AssignedArea = &aa.V
		}
		if sid.Valid {
			i.SupervisorID = &sid.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate staff schedules"}
	}
	return &FacilitiesStaffSchedulesListResponse{Data: items}, nil
}
