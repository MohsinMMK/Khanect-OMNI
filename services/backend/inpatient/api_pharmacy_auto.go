package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Automated Dispensing ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-dispensing auth
func (s *Service) ListPharmAutoDispensing(ctx context.Context) (*PharmAutoDispensingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, machine_id, machine_location, drug_name, generic_name, stock_quantity, dispensed_quantity, prescription_id, patient_id, pharmacist_id, dispense_time, status, created_at, updated_at FROM pharmacy_auto_dispensing WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list dispensing"}
	}
	defer rows.Close()
	var items []PharmAutoDispensing
	for rows.Next() {
		var i PharmAutoDispensing
		var ml, gn sql.Null[string]
		var pid, patid, phid sql.Null[uuid.UUID]
		var dt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MachineID, &ml, &i.DrugName, &gn, &i.StockQuantity, &i.DispensedQuantity, &pid, &patid, &phid, &dt, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan dispensing"}
		}
		if ml.Valid {
			i.MachineLocation = &ml.V
		}
		if gn.Valid {
			i.GenericName = &gn.V
		}
		if pid.Valid {
			i.PrescriptionID = &pid.V
		}
		if patid.Valid {
			i.PatientID = &patid.V
		}
		if phid.Valid {
			i.PharmacistID = &phid.V
		}
		if dt.Valid {
			i.DispenseTime = &dt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate dispensing"}
	}
	return &PharmAutoDispensingListResponse{Data: items}, nil
}

// ── 02 Robot Integration ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-robots auth
func (s *Service) ListPharmAutoRobots(ctx context.Context) (*PharmAutoRobotListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, robot_name, robot_model, serial_number, location, capabilities, last_maintenance_date, next_maintenance_date, status, created_at, updated_at FROM pharmacy_auto_robots WHERE tenant_id = $1 ORDER BY robot_name ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list robots"}
	}
	defer rows.Close()
	var items []PharmAutoRobot
	for rows.Next() {
		var i PharmAutoRobot
		var rm, sn, loc sql.Null[string]
		var lmd, nmd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RobotName, &rm, &sn, &loc, &i.Capabilities, &lmd, &nmd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan robot"}
		}
		if rm.Valid {
			i.RobotModel = &rm.V
		}
		if sn.Valid {
			i.SerialNumber = &sn.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		if lmd.Valid {
			i.LastMaintenanceDate = &lmd.V
		}
		if nmd.Valid {
			i.NextMaintenanceDate = &nmd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate robots"}
	}
	return &PharmAutoRobotListResponse{Data: items}, nil
}

// ── 03 Compounding ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-compounding auth
func (s *Service) ListPharmAutoCompounding(ctx context.Context) (*PharmAutoCompoundingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, compound_name, formula, ingredients, batch_size, prepared_by, preparation_date, expiry_date, quality_check_passed, status, created_at, updated_at FROM pharmacy_auto_compounding WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list compounding"}
	}
	defer rows.Close()
	var items []PharmAutoCompounding
	for rows.Next() {
		var i PharmAutoCompounding
		var f sql.Null[string]
		var pb sql.Null[uuid.UUID]
		var pd, ed sql.Null[time.Time]
		var qcp sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.CompoundName, &f, &i.Ingredients, &i.BatchSize, &pb, &pd, &ed, &qcp, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan compounding"}
		}
		if f.Valid {
			i.Formula = &f.V
		}
		if pb.Valid {
			i.PreparedBy = &pb.V
		}
		if pd.Valid {
			i.PreparationDate = &pd.V
		}
		if ed.Valid {
			i.ExpiryDate = &ed.V
		}
		if qcp.Valid {
			i.QualityCheckPassed = &qcp.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate compounding"}
	}
	return &PharmAutoCompoundingListResponse{Data: items}, nil
}

// ── 04 IV Admixture ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-iv-admixture auth
func (s *Service) ListPharmAutoIVAdmixture(ctx context.Context) (*PharmAutoIVAdmixtureListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, order_id, drug_name, concentration, diluent, volume_ml, prepared_by, checked_by, preparation_time, expiry_time, administration_route, status, created_at, updated_at FROM pharmacy_auto_iv_admixture WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list IV admixture"}
	}
	defer rows.Close()
	var items []PharmAutoIVAdmixture
	for rows.Next() {
		var i PharmAutoIVAdmixture
		var pid, oid, pb, cb sql.Null[uuid.UUID]
		var c, d, ar sql.Null[string]
		var vm sql.Null[int]
		var pt, et sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &oid, &i.DrugName, &c, &d, &vm, &pb, &cb, &pt, &et, &ar, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan IV admixture"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if oid.Valid {
			i.OrderID = &oid.V
		}
		if c.Valid {
			i.Concentration = &c.V
		}
		if d.Valid {
			i.Diluent = &d.V
		}
		if vm.Valid {
			i.VolumeML = &vm.V
		}
		if pb.Valid {
			i.PreparedBy = &pb.V
		}
		if cb.Valid {
			i.CheckedBy = &cb.V
		}
		if pt.Valid {
			i.PreparationTime = &pt.V
		}
		if et.Valid {
			i.ExpiryTime = &et.V
		}
		if ar.Valid {
			i.AdministrationRoute = &ar.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate IV admixture"}
	}
	return &PharmAutoIVAdmixtureListResponse{Data: items}, nil
}

// ── 05 Antimicrobial Stewardship ─────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-antimicrobial auth
func (s *Service) ListPharmAutoAntimicrobial(ctx context.Context) (*PharmAutoAntimicrobialListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, drug_name, indication, start_date, end_date, days_of_therapy, microbiology_results, de_escalation_recommended, pharmacist_review, status, created_at, updated_at FROM pharmacy_auto_antimicrobial WHERE tenant_id = $1 ORDER BY start_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list antimicrobial"}
	}
	defer rows.Close()
	var items []PharmAutoAntimicrobial
	for rows.Next() {
		var i PharmAutoAntimicrobial
		var pid sql.Null[uuid.UUID]
		var ind, mr, pr sql.Null[string]
		var ed sql.Null[time.Time]
		var dot sql.Null[int]
		var der sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &i.DrugName, &ind, &i.StartDate, &ed, &dot, &mr, &der, &pr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan antimicrobial"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if ind.Valid {
			i.Indication = &ind.V
		}
		if ed.Valid {
			i.EndDate = &ed.V
		}
		if dot.Valid {
			i.DaysOfTherapy = &dot.V
		}
		if mr.Valid {
			i.MicrobiologyResults = &mr.V
		}
		if der.Valid {
			i.DeEscalationRecommended = &der.V
		}
		if pr.Valid {
			i.PharmacistReview = &pr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate antimicrobial"}
	}
	return &PharmAutoAntimicrobialListResponse{Data: items}, nil
}

// ── 06 Narcotics Control ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-narcotics auth
func (s *Service) ListPharmAutoNarcotics(ctx context.Context) (*PharmAutoNarcoticListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, drug_name, schedule, stock_quantity, dispensed_quantity, remaining_balance, patient_id, prescribing_physician_id, dispensing_pharmacist_id, witness_id, dispense_date, status, created_at, updated_at FROM pharmacy_auto_narcotics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list narcotics"}
	}
	defer rows.Close()
	var items []PharmAutoNarcotic
	for rows.Next() {
		var i PharmAutoNarcotic
		var pid, ppid, dpid, wid sql.Null[uuid.UUID]
		var dd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DrugName, &i.Schedule, &i.StockQuantity, &i.DispensedQuantity, &i.RemainingBalance, &pid, &ppid, &dpid, &wid, &dd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan narcotic"}
		}
		if pid.Valid {
			i.PatientID = &pid.V
		}
		if ppid.Valid {
			i.PrescribingPhysicianID = &ppid.V
		}
		if dpid.Valid {
			i.DispensingPharmacistID = &dpid.V
		}
		if wid.Valid {
			i.WitnessID = &wid.V
		}
		if dd.Valid {
			i.DispenseDate = &dd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate narcotics"}
	}
	return &PharmAutoNarcoticListResponse{Data: items}, nil
}

// ── 07 24/7 Operations ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-operations auth
func (s *Service) ListPharmAutoOperations(ctx context.Context) (*PharmAutoOperationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, shift_date, shift_type, pharmacist_id, technician_id, orders_processed, orders_verified, emergencies_handled, stockouts, notes, status, created_at, updated_at FROM pharmacy_auto_operations WHERE tenant_id = $1 ORDER BY shift_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list operations"}
	}
	defer rows.Close()
	var items []PharmAutoOperation
	for rows.Next() {
		var i PharmAutoOperation
		var phid, tid sql.Null[uuid.UUID]
		var notes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ShiftDate, &i.ShiftType, &phid, &tid, &i.OrdersProcessed, &i.OrdersVerified, &i.EmergenciesHandled, &i.Stockouts, &notes, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan operation"}
		}
		if phid.Valid {
			i.PharmacistID = &phid.V
		}
		if tid.Valid {
			i.TechnicianID = &tid.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate operations"}
	}
	return &PharmAutoOperationListResponse{Data: items}, nil
}

// ── 08 Inventory Tracking ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-inventory auth
func (s *Service) ListPharmAutoInventory(ctx context.Context) (*PharmAutoInventoryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, drug_name, generic_name, sku, batch_number, stock_quantity, reorder_level, reorder_quantity, supplier_id, cost_per_unit, expiry_date, location, status, created_at, updated_at FROM pharmacy_auto_inventory WHERE tenant_id = $1 ORDER BY drug_name ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list inventory"}
	}
	defer rows.Close()
	var items []PharmAutoInventory
	for rows.Next() {
		var i PharmAutoInventory
		var gn, sku, bn, loc sql.Null[string]
		var rl, rq sql.Null[int]
		var sid sql.Null[uuid.UUID]
		var cpu sql.Null[float64]
		var ed sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DrugName, &gn, &sku, &bn, &i.StockQuantity, &rl, &rq, &sid, &cpu, &ed, &loc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan inventory"}
		}
		if gn.Valid {
			i.GenericName = &gn.V
		}
		if sku.Valid {
			i.SKU = &sku.V
		}
		if bn.Valid {
			i.BatchNumber = &bn.V
		}
		if rl.Valid {
			i.ReorderLevel = &rl.V
		}
		if rq.Valid {
			i.ReorderQuantity = &rq.V
		}
		if sid.Valid {
			i.SupplierID = &sid.V
		}
		if cpu.Valid {
			i.CostPerUnit = &cpu.V
		}
		if ed.Valid {
			i.ExpiryDate = &ed.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate inventory"}
	}
	return &PharmAutoInventoryListResponse{Data: items}, nil
}

// ── 09 Prescription Validation ───────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-validation auth
func (s *Service) ListPharmAutoValidation(ctx context.Context) (*PharmAutoValidationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, prescription_id, patient_id, drug_name, dose, frequency, duration_days, allergies_checked, drug_interactions_checked, contraindications_checked, pharmacist_id, validation_result, rejection_reason, status, created_at, updated_at FROM pharmacy_auto_validation WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list validation"}
	}
	defer rows.Close()
	var items []PharmAutoValidation
	for rows.Next() {
		var i PharmAutoValidation
		var pid, patid, phid sql.Null[uuid.UUID]
		var d, f, vr, rr sql.Null[string]
		var dd sql.Null[int]
		var ac, dic, cc sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &pid, &patid, &i.DrugName, &d, &f, &dd, &ac, &dic, &cc, &phid, &vr, &rr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan validation"}
		}
		if pid.Valid {
			i.PrescriptionID = &pid.V
		}
		if patid.Valid {
			i.PatientID = &patid.V
		}
		if d.Valid {
			i.Dose = &d.V
		}
		if f.Valid {
			i.Frequency = &f.V
		}
		if dd.Valid {
			i.DurationDays = &dd.V
		}
		if ac.Valid {
			i.AllergiesChecked = &ac.V
		}
		if dic.Valid {
			i.DrugInteractionsChecked = &dic.V
		}
		if cc.Valid {
			i.ContraindicationsChecked = &cc.V
		}
		if phid.Valid {
			i.PharmacistID = &phid.V
		}
		if vr.Valid {
			i.ValidationResult = &vr.V
		}
		if rr.Valid {
			i.RejectionReason = &rr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate validation"}
	}
	return &PharmAutoValidationListResponse{Data: items}, nil
}

// ── 10 Batch Processing ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-batch auth
func (s *Service) ListPharmAutoBatch(ctx context.Context) (*PharmAutoBatchListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, batch_name, batch_type, drug_name, batch_size, prepared_by, preparation_date, expiry_date, quality_control_result, released_by, release_date, status, created_at, updated_at FROM pharmacy_auto_batch WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list batch"}
	}
	defer rows.Close()
	var items []PharmAutoBatch
	for rows.Next() {
		var i PharmAutoBatch
		var pb, rb sql.Null[uuid.UUID]
		var pd, ed, rd sql.Null[time.Time]
		var qcr sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.BatchName, &i.BatchType, &i.DrugName, &i.BatchSize, &pb, &pd, &ed, &qcr, &rb, &rd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan batch"}
		}
		if pb.Valid {
			i.PreparedBy = &pb.V
		}
		if pd.Valid {
			i.PreparationDate = &pd.V
		}
		if ed.Valid {
			i.ExpiryDate = &ed.V
		}
		if qcr.Valid {
			i.QualityControlResult = &qcr.V
		}
		if rb.Valid {
			i.ReleasedBy = &rb.V
		}
		if rd.Valid {
			i.ReleaseDate = &rd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate batch"}
	}
	return &PharmAutoBatchListResponse{Data: items}, nil
}

// ── 11 Quality Control ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-quality auth
func (s *Service) ListPharmAutoQuality(ctx context.Context) (*PharmAutoQualityListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, batch_id, drug_name, test_type, test_result, test_date, tested_by, approved_by, specification_range, deviation_notes, status, created_at, updated_at FROM pharmacy_auto_quality WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list quality"}
	}
	defer rows.Close()
	var items []PharmAutoQuality
	for rows.Next() {
		var i PharmAutoQuality
		var bid, tb, ab sql.Null[uuid.UUID]
		var tr, sr, dn sql.Null[string]
		var td sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &bid, &i.DrugName, &i.TestType, &tr, &td, &tb, &ab, &sr, &dn, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan quality"}
		}
		if bid.Valid {
			i.BatchID = &bid.V
		}
		if tr.Valid {
			i.TestResult = &tr.V
		}
		if td.Valid {
			i.TestDate = &td.V
		}
		if tb.Valid {
			i.TestedBy = &tb.V
		}
		if ab.Valid {
			i.ApprovedBy = &ab.V
		}
		if sr.Valid {
			i.SpecificationRange = &sr.V
		}
		if dn.Valid {
			i.DeviationNotes = &dn.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate quality"}
	}
	return &PharmAutoQualityListResponse{Data: items}, nil
}

// ── 12 Compliance Reporting ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/pharmacy-auto-compliance auth
func (s *Service) ListPharmAutoCompliance(ctx context.Context) (*PharmAutoComplianceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, report_name, report_period, report_type, drug_schedule, total_transactions, discrepancies_found, compliance_score, reviewed_by, review_date, action_items, status, created_at, updated_at FROM pharmacy_auto_compliance WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list compliance"}
	}
	defer rows.Close()
	var items []PharmAutoCompliance
	for rows.Next() {
		var i PharmAutoCompliance
		var ds sql.Null[string]
		var rb sql.Null[uuid.UUID]
		var rd sql.Null[time.Time]
		var cs sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ReportName, &i.ReportPeriod, &i.ReportType, &ds, &i.TotalTransactions, &i.DiscrepanciesFound, &cs, &rb, &rd, &i.ActionItems, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan compliance"}
		}
		if ds.Valid {
			i.DrugSchedule = &ds.V
		}
		if cs.Valid {
			i.ComplianceScore = &cs.V
		}
		if rb.Valid {
			i.ReviewedBy = &rb.V
		}
		if rd.Valid {
			i.ReviewDate = &rd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate compliance"}
	}
	return &PharmAutoComplianceListResponse{Data: items}, nil
}
