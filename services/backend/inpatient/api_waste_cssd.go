package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Bio-waste Tracking ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-bio-waste auth
func (s *Service) ListWasteBioWaste(ctx context.Context) (*WasteBioWasteListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, waste_category, waste_type, quantity_kg, generating_department, room_number, collection_time, collected_by, segregation_correct, color_code, disposal_method, manifest_number, disposal_vendor, disposal_date, status, created_at, updated_at FROM waste_bio_waste WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list bio-waste"}
	}
	defer rows.Close()
	var items []WasteBioWaste
	for rows.Next() {
		var i WasteBioWaste
		var qk sql.Null[float64]
		var gd, rn, cb, cc, dm, mn, dv sql.Null[string]
		var ct, dd sql.Null[time.Time]
		var sc sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.WasteCategory, &i.WasteType, &qk, &gd, &rn, &ct, &cb, &sc, &cc, &dm, &mn, &dv, &dd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan bio-waste"}
		}
		if qk.Valid {
			i.QuantityKg = &qk.V
		}
		if gd.Valid {
			i.GeneratingDept = &gd.V
		}
		if rn.Valid {
			i.RoomNumber = &rn.V
		}
		if ct.Valid {
			i.CollectionTime = &ct.V
		}
		if cb.Valid {
			i.CollectedBy = &cb.V
		}
		if sc.Valid {
			i.SegregationCorrect = &sc.V
		}
		if cc.Valid {
			i.ColorCode = &cc.V
		}
		if dm.Valid {
			i.DisposalMethod = &dm.V
		}
		if mn.Valid {
			i.ManifestNumber = &mn.V
		}
		if dv.Valid {
			i.DisposalVendor = &dv.V
		}
		if dd.Valid {
			i.DisposalDate = &dd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate bio-waste"}
	}
	return &WasteBioWasteListResponse{Data: items}, nil
}

// ── 02 CSSD Workflow ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-cssd-workflow auth
func (s *Service) ListWasteCssdWorkflow(ctx context.Context) (*WasteCssdWorkflowListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, instrument_set, batch_number, received_from, received_by, received_time, cleaning_start, cleaning_end, sterilization_start, sterilization_end, sterilization_method, cycle_number, biological_indicator_passed, chemical_indicator_passed, dispatched_to, dispatch_time, status, created_at, updated_at FROM waste_cssd_workflow WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list CSSD workflow"}
	}
	defer rows.Close()
	var items []WasteCssdWorkflow
	for rows.Next() {
		var i WasteCssdWorkflow
		var rf, sm, cn, dt sql.Null[string]
		var rb sql.Null[uuid.UUID]
		var rt, cs, ce, ss, se, dpt sql.Null[time.Time]
		var bip, cip sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.InstrumentSet, &i.BatchNumber, &rf, &rb, &rt, &cs, &ce, &ss, &se, &sm, &cn, &bip, &cip, &dt, &dpt, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan CSSD workflow"}
		}
		if rf.Valid {
			i.ReceivedFrom = &rf.V
		}
		if rb.Valid {
			i.ReceivedBy = &rb.V
		}
		if rt.Valid {
			i.ReceivedTime = &rt.V
		}
		if cs.Valid {
			i.CleaningStart = &cs.V
		}
		if ce.Valid {
			i.CleaningEnd = &ce.V
		}
		if ss.Valid {
			i.SterilizationStart = &ss.V
		}
		if se.Valid {
			i.SterilizationEnd = &se.V
		}
		if sm.Valid {
			i.SterilizationMethod = &sm.V
		}
		if cn.Valid {
			i.CycleNumber = &cn.V
		}
		if bip.Valid {
			i.BiologicalIndicatorPassed = &bip.V
		}
		if cip.Valid {
			i.ChemicalIndicatorPassed = &cip.V
		}
		if dt.Valid {
			i.DispatchedTo = &dt.V
		}
		if dpt.Valid {
			i.DispatchTime = &dpt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate CSSD workflow"}
	}
	return &WasteCssdWorkflowListResponse{Data: items}, nil
}

// ── 03 Sterilization Tracking ──────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-sterilization auth
func (s *Service) ListWasteSterilization(ctx context.Context) (*WasteSterilizationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, autoclave_id, cycle_number, sterilization_method, temperature_c, pressure_kpa, duration_minutes, load_description, operator_id, start_time, end_time, biological_indicator_result, chemical_indicator_result, status, created_at, updated_at FROM waste_sterilization WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list sterilization"}
	}
	defer rows.Close()
	var items []WasteSterilization
	for rows.Next() {
		var i WasteSterilization
		var tc, pk sql.Null[float64]
		var dm sql.Null[int]
		var ld, bir, cir sql.Null[string]
		var oid sql.Null[uuid.UUID]
		var st, et sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AutoclaveID, &i.CycleNumber, &i.SterilizationMethod, &tc, &pk, &dm, &ld, &oid, &st, &et, &bir, &cir, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan sterilization"}
		}
		if tc.Valid {
			i.TemperatureC = &tc.V
		}
		if pk.Valid {
			i.PressureKpa = &pk.V
		}
		if dm.Valid {
			i.DurationMinutes = &dm.V
		}
		if ld.Valid {
			i.LoadDescription = &ld.V
		}
		if oid.Valid {
			i.OperatorID = &oid.V
		}
		if st.Valid {
			i.StartTime = &st.V
		}
		if et.Valid {
			i.EndTime = &et.V
		}
		if bir.Valid {
			i.BiologicalIndicatorResult = &bir.V
		}
		if cir.Valid {
			i.ChemicalIndicatorResult = &cir.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate sterilization"}
	}
	return &WasteSterilizationListResponse{Data: items}, nil
}

// ── 04 Instrument Traceability ─────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-instrument-trace auth
func (s *Service) ListWasteInstrumentTrace(ctx context.Context) (*WasteInstrumentTraceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, instrument_name, instrument_code, serial_number, cssd_batch_id, sterilization_cycle_id, last_used_patient_id, last_used_procedure, last_used_time, current_location, next_maintenance, status, created_at, updated_at FROM waste_instrument_trace WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list instrument trace"}
	}
	defer rows.Close()
	var items []WasteInstrumentTrace
	for rows.Next() {
		var i WasteInstrumentTrace
		var ic, sn, lp, cl sql.Null[string]
		var cbid, scid, lupid sql.Null[uuid.UUID]
		var lut, nm sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.InstrumentName, &ic, &sn, &cbid, &scid, &lupid, &lp, &lut, &cl, &nm, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan instrument trace"}
		}
		if ic.Valid {
			i.InstrumentCode = &ic.V
		}
		if sn.Valid {
			i.SerialNumber = &sn.V
		}
		if cbid.Valid {
			i.CssdBatchID = &cbid.V
		}
		if scid.Valid {
			i.SterilizationCycleID = &scid.V
		}
		if lupid.Valid {
			i.LastUsedPatientID = &lupid.V
		}
		if lp.Valid {
			i.LastUsedProcedure = &lp.V
		}
		if lut.Valid {
			i.LastUsedTime = &lut.V
		}
		if cl.Valid {
			i.CurrentLocation = &cl.V
		}
		if nm.Valid {
			i.NextMaintenance = &nm.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate instrument trace"}
	}
	return &WasteInstrumentTraceListResponse{Data: items}, nil
}

// ── 05 Autoclave Monitoring ────────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-autoclave-monitoring auth
func (s *Service) ListWasteAutoclaveMonitoring(ctx context.Context) (*WasteAutoclaveMonitoringListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, autoclave_name, autoclave_model, location, last_calibration, next_calibration, total_cycles, failed_cycles, maintenance_due, technician_id, alert_threshold, status, created_at, updated_at FROM waste_autoclave_monitoring WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list autoclave monitoring"}
	}
	defer rows.Close()
	var items []WasteAutoclaveMonitoring
	for rows.Next() {
		var i WasteAutoclaveMonitoring
		var am, l sql.Null[string]
		var lc, nc, md sql.Null[time.Time]
		var tc, fc, at sql.Null[int]
		var tid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AutoclaveName, &am, &l, &lc, &nc, &tc, &fc, &md, &tid, &at, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan autoclave monitoring"}
		}
		if am.Valid {
			i.AutoclaveModel = &am.V
		}
		if l.Valid {
			i.Location = &l.V
		}
		if lc.Valid {
			i.LastCalibration = &lc.V
		}
		if nc.Valid {
			i.NextCalibration = &nc.V
		}
		if tc.Valid {
			i.TotalCycles = &tc.V
		}
		if fc.Valid {
			i.FailedCycles = &fc.V
		}
		if md.Valid {
			i.MaintenanceDue = &md.V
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
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate autoclave monitoring"}
	}
	return &WasteAutoclaveMonitoringListResponse{Data: items}, nil
}

// ── 06 Sterility Indicators ────────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-sterility-indicators auth
func (s *Service) ListWasteSterilityIndicators(ctx context.Context) (*WasteSterilityIndicatorsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, indicator_type, batch_number, sterilization_cycle_id, test_result, test_time, tested_by, expiry_date, supplier, status, created_at, updated_at FROM waste_sterility_indicators WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list sterility indicators"}
	}
	defer rows.Close()
	var items []WasteSterilityIndicators
	for rows.Next() {
		var i WasteSterilityIndicators
		var tr, s sql.Null[string]
		var scid, tb sql.Null[uuid.UUID]
		var tt, ed sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.IndicatorType, &i.BatchNumber, &scid, &tr, &tt, &tb, &ed, &s, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan sterility indicators"}
		}
		if scid.Valid {
			i.SterilizationCycleID = &scid.V
		}
		if tr.Valid {
			i.TestResult = &tr.V
		}
		if tt.Valid {
			i.TestTime = &tt.V
		}
		if tb.Valid {
			i.TestedBy = &tb.V
		}
		if ed.Valid {
			i.ExpiryDate = &ed.V
		}
		if s.Valid {
			i.Supplier = &s.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate sterility indicators"}
	}
	return &WasteSterilityIndicatorsListResponse{Data: items}, nil
}

// ── 07 Segregation Audit ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-segregation-audit auth
func (s *Service) ListWasteSegregationAudit(ctx context.Context) (*WasteSegregationAuditListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, audit_date, auditor, department, color_code, waste_category, segregation_correct, labeling_correct, container_condition, issues_found, corrective_actions, score, status, created_at, updated_at FROM waste_segregation_audit WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list segregation audit"}
	}
	defer rows.Close()
	var items []WasteSegregationAudit
	for rows.Next() {
		var i WasteSegregationAudit
		var ad sql.Null[time.Time]
		var a, d, cc, wc, ccnd sql.Null[string]
		var sc, lc sql.Null[bool]
		var s sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &ad, &a, &d, &cc, &wc, &sc, &lc, &ccnd, &i.IssuesFound, &i.CorrectiveActions, &s, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan segregation audit"}
		}
		if ad.Valid {
			i.AuditDate = &ad.V
		}
		if a.Valid {
			i.Auditor = &a.V
		}
		if d.Valid {
			i.Department = &d.V
		}
		if cc.Valid {
			i.ColorCode = &cc.V
		}
		if wc.Valid {
			i.WasteCategory = &wc.V
		}
		if sc.Valid {
			i.SegregationCorrect = &sc.V
		}
		if lc.Valid {
			i.LabelingCorrect = &lc.V
		}
		if ccnd.Valid {
			i.ContainerCondition = &ccnd.V
		}
		if s.Valid {
			i.Score = &s.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate segregation audit"}
	}
	return &WasteSegregationAuditListResponse{Data: items}, nil
}

// ── 08 CSSD Quality Control ────────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-cssd-quality auth
func (s *Service) ListWasteCssdQuality(ctx context.Context) (*WasteCssdQualityListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, batch_id, test_type, test_date, tested_by, result, parameters, acceptable_limits, deviation_notes, supervisor_review, supervisor_id, status, created_at, updated_at FROM waste_cssd_quality WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list CSSD quality"}
	}
	defer rows.Close()
	var items []WasteCssdQuality
	for rows.Next() {
		var i WasteCssdQuality
		var bid, tb, sid sql.Null[uuid.UUID]
		var td sql.Null[time.Time]
		var r, al, dn sql.Null[string]
		var sr sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &bid, &i.TestType, &td, &tb, &r, &i.Parameters, &al, &dn, &sr, &sid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan CSSD quality"}
		}
		if bid.Valid {
			i.BatchID = &bid.V
		}
		if td.Valid {
			i.TestDate = &td.V
		}
		if tb.Valid {
			i.TestedBy = &tb.V
		}
		if r.Valid {
			i.Result = &r.V
		}
		if al.Valid {
			i.AcceptableLimits = &al.V
		}
		if dn.Valid {
			i.DeviationNotes = &dn.V
		}
		if sr.Valid {
			i.SupervisorReview = &sr.V
		}
		if sid.Valid {
			i.SupervisorID = &sid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate CSSD quality"}
	}
	return &WasteCssdQualityListResponse{Data: items}, nil
}

// ── 09 Disposal Vendor ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-disposal-vendor auth
func (s *Service) ListWasteDisposalVendor(ctx context.Context) (*WasteDisposalVendorListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, vendor_name, contact_person, phone, email, license_number, license_expiry, service_areas, waste_categories, contract_start, contract_end, rating, status, created_at, updated_at FROM waste_disposal_vendor WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list disposal vendors"}
	}
	defer rows.Close()
	var items []WasteDisposalVendor
	for rows.Next() {
		var i WasteDisposalVendor
		var cp, p, e, ln sql.Null[string]
		var le, cs, ce sql.Null[time.Time]
		var r sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.VendorName, &cp, &p, &e, &ln, &le, &i.ServiceAreas, &i.WasteCategories, &cs, &ce, &r, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan disposal vendor"}
		}
		if cp.Valid {
			i.ContactPerson = &cp.V
		}
		if p.Valid {
			i.Phone = &p.V
		}
		if e.Valid {
			i.Email = &e.V
		}
		if ln.Valid {
			i.LicenseNumber = &ln.V
		}
		if le.Valid {
			i.LicenseExpiry = &le.V
		}
		if cs.Valid {
			i.ContractStart = &cs.V
		}
		if ce.Valid {
			i.ContractEnd = &ce.V
		}
		if r.Valid {
			i.Rating = &r.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate disposal vendors"}
	}
	return &WasteDisposalVendorListResponse{Data: items}, nil
}

// ── 10 Incinerator Log ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-incinerator-log auth
func (s *Service) ListWasteIncineratorLog(ctx context.Context) (*WasteIncineratorLogListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, incinerator_id, burn_date, operator_id, waste_category, quantity_kg, burn_temperature_c, burn_duration_minutes, ash_weight_kg, emission_readings, manifest_numbers, status, created_at, updated_at FROM waste_incinerator_log WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list incinerator logs"}
	}
	defer rows.Close()
	var items []WasteIncineratorLog
	for rows.Next() {
		var i WasteIncineratorLog
		var bd sql.Null[time.Time]
		var oid sql.Null[uuid.UUID]
		var wc sql.Null[string]
		var qk, btc, awk sql.Null[float64]
		var bdm sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.IncineratorID, &bd, &oid, &wc, &qk, &btc, &bdm, &awk, &i.EmissionReadings, &i.ManifestNumbers, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan incinerator log"}
		}
		if bd.Valid {
			i.BurnDate = &bd.V
		}
		if oid.Valid {
			i.OperatorID = &oid.V
		}
		if wc.Valid {
			i.WasteCategory = &wc.V
		}
		if qk.Valid {
			i.QuantityKg = &qk.V
		}
		if btc.Valid {
			i.BurnTemperatureC = &btc.V
		}
		if bdm.Valid {
			i.BurnDurationMinutes = &bdm.V
		}
		if awk.Valid {
			i.AshWeightKg = &awk.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate incinerator logs"}
	}
	return &WasteIncineratorLogListResponse{Data: items}, nil
}

// ── 11 CSSD Staff Training ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-cssd-training auth
func (s *Service) ListWasteCssdTraining(ctx context.Context) (*WasteCssdTrainingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, staff_id, staff_name, training_type, training_date, trainer, competency_assessed, assessment_score, next_training_due, certificate_number, status, created_at, updated_at FROM waste_cssd_training WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list CSSD training"}
	}
	defer rows.Close()
	var items []WasteCssdTraining
	for rows.Next() {
		var i WasteCssdTraining
		var sid sql.Null[uuid.UUID]
		var td, ntd sql.Null[time.Time]
		var t, cn sql.Null[string]
		var ca sql.Null[bool]
		var as sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &sid, &i.StaffName, &i.TrainingType, &td, &t, &ca, &as, &ntd, &cn, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan CSSD training"}
		}
		if sid.Valid {
			i.StaffID = &sid.V
		}
		if td.Valid {
			i.TrainingDate = &td.V
		}
		if t.Valid {
			i.Trainer = &t.V
		}
		if ca.Valid {
			i.CompetencyAssessed = &ca.V
		}
		if as.Valid {
			i.AssessmentScore = &as.V
		}
		if ntd.Valid {
			i.NextTrainingDue = &ntd.V
		}
		if cn.Valid {
			i.CertificateNumber = &cn.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate CSSD training"}
	}
	return &WasteCssdTrainingListResponse{Data: items}, nil
}

// ── 12 Waste Reports ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/waste-reports auth
func (s *Service) ListWasteReports(ctx context.Context) (*WasteReportsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, report_name, report_period, report_type, total_waste_kg, waste_by_category, disposal_cost, compliance_score, findings, recommendations, generated_by, status, created_at, updated_at FROM waste_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list waste reports"}
	}
	defer rows.Close()
	var items []WasteReports
	for rows.Next() {
		var i WasteReports
		var rp, rt sql.Null[string]
		var twk, dc, cs sql.Null[float64]
		var gb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ReportName, &rp, &rt, &twk, &i.WasteByCategory, &dc, &cs, &i.Findings, &i.Recommendations, &gb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan waste report"}
		}
		if rp.Valid {
			i.ReportPeriod = &rp.V
		}
		if rt.Valid {
			i.ReportType = &rt.V
		}
		if twk.Valid {
			i.TotalWasteKg = &twk.V
		}
		if dc.Valid {
			i.DisposalCost = &dc.V
		}
		if cs.Valid {
			i.ComplianceScore = &cs.V
		}
		if gb.Valid {
			i.GeneratedBy = &gb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate waste reports"}
	}
	return &WasteReportsListResponse{Data: items}, nil
}
