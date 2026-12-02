package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Meal Orders ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-meal-orders auth
func (s *Service) ListCafeteriaMealOrders(ctx context.Context) (*CafeteriaMealOrderListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, order_date, meal_type, diet_type, items, special_instructions, status, created_at, updated_at FROM cafeteria_meal_orders WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list meal orders"}
	}
	defer rows.Close()
	var items []CafeteriaMealOrder
	for rows.Next() {
		var i CafeteriaMealOrder
		var dt, si sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.OrderDate, &i.MealType, &dt, &i.Items, &si, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan meal order"}
		}
		if dt.Valid {
			i.DietType = &dt.V
		}
		if si.Valid {
			i.SpecialInstructions = &si.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate meal orders"}
	}
	return &CafeteriaMealOrderListResponse{Data: items}, nil
}

// ── 02 Diet Prescriptions ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-diet-prescriptions auth
func (s *Service) ListCafeteriaDietPrescriptions(ctx context.Context) (*CafeteriaDietPrescriptionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, diet_name, diet_category, calories_per_day, protein_grams, carbohydrate_grams, fat_grams, sodium_mg, restrictions, start_date, end_date, prescribed_by, status, created_at, updated_at FROM cafeteria_diet_prescriptions WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list diet prescriptions"}
	}
	defer rows.Close()
	var items []CafeteriaDietPrescription
	for rows.Next() {
		var i CafeteriaDietPrescription
		var cpd, pg, cg, fg, sm sql.Null[int]
		var ed sql.Null[time.Time]
		var pb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.DietName, &i.DietCategory, &cpd, &pg, &cg, &fg, &sm, &i.Restrictions, &i.StartDate, &ed, &pb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan diet prescription"}
		}
		if cpd.Valid {
			i.CaloriesPerDay = &cpd.V
		}
		if pg.Valid {
			i.ProteinGrams = &pg.V
		}
		if cg.Valid {
			i.CarbohydrateGrams = &cg.V
		}
		if fg.Valid {
			i.FatGrams = &fg.V
		}
		if sm.Valid {
			i.SodiumMg = &sm.V
		}
		if ed.Valid {
			i.EndDate = &ed.V
		}
		if pb.Valid {
			i.PrescribedBy = &pb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate diet prescriptions"}
	}
	return &CafeteriaDietPrescriptionListResponse{Data: items}, nil
}

// ── 03 Kitchen Inventory ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-kitchen-inventory auth
func (s *Service) ListCafeteriaKitchenInventory(ctx context.Context) (*CafeteriaKitchenInventoryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, item_name, item_category, quantity, unit, supplier, cost_per_unit, expiry_date, reorder_level, location, status, created_at, updated_at FROM cafeteria_kitchen_inventory WHERE tenant_id = $1 ORDER BY item_name ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list kitchen inventory"}
	}
	defer rows.Close()
	var items []CafeteriaKitchenInventory
	for rows.Next() {
		var i CafeteriaKitchenInventory
		var sup, loc sql.Null[string]
		var cpu, rl sql.Null[float64]
		var ed sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ItemName, &i.ItemCategory, &i.Quantity, &i.Unit, &sup, &cpu, &ed, &rl, &loc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan kitchen inventory"}
		}
		if sup.Valid {
			i.Supplier = &sup.V
		}
		if cpu.Valid {
			i.CostPerUnit = &cpu.V
		}
		if ed.Valid {
			i.ExpiryDate = &ed.V
		}
		if rl.Valid {
			i.ReorderLevel = &rl.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate kitchen inventory"}
	}
	return &CafeteriaKitchenInventoryListResponse{Data: items}, nil
}

// ── 04 Allergy Alerts ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-allergy-alerts auth
func (s *Service) ListCafeteriaAllergyAlerts(ctx context.Context) (*CafeteriaAllergyAlertListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, allergen, severity, reaction_description, alert_date, alerted_staff, status, created_at, updated_at FROM cafeteria_allergy_alerts WHERE tenant_id = $1 ORDER BY alert_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list allergy alerts"}
	}
	defer rows.Close()
	var items []CafeteriaAllergyAlert
	for rows.Next() {
		var i CafeteriaAllergyAlert
		var rd sql.Null[string]
		var ast sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.Allergen, &i.Severity, &rd, &i.AlertDate, &ast, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan allergy alert"}
		}
		if rd.Valid {
			i.ReactionDescription = &rd.V
		}
		if ast.Valid {
			i.AlertedStaff = &ast.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate allergy alerts"}
	}
	return &CafeteriaAllergyAlertListResponse{Data: items}, nil
}

// ── 05 Nutrition Counseling ────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-nutrition-counseling auth
func (s *Service) ListCafeteriaNutritionCounseling(ctx context.Context) (*CafeteriaNutritionCounselingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, counselor_id, session_date, session_type, notes, recommendations, follow_up_required, follow_up_date, status, created_at, updated_at FROM cafeteria_nutrition_counseling WHERE tenant_id = $1 ORDER BY session_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list nutrition counseling"}
	}
	defer rows.Close()
	var items []CafeteriaNutritionCounseling
	for rows.Next() {
		var i CafeteriaNutritionCounseling
		var cid sql.Null[uuid.UUID]
		var notes sql.Null[string]
		var fud sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &cid, &i.SessionDate, &i.SessionType, &notes, &i.Recommendations, &i.FollowUpRequired, &fud, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan nutrition counseling"}
		}
		if cid.Valid {
			i.CounselorID = &cid.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		if fud.Valid {
			i.FollowUpDate = &fud.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate nutrition counseling"}
	}
	return &CafeteriaNutritionCounselingListResponse{Data: items}, nil
}

// ── 06 Menu Planning ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-menu-planning auth
func (s *Service) ListCafeteriaMenuPlanning(ctx context.Context) (*CafeteriaMenuPlanningListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, menu_date, meal_type, menu_items, diet_compatibility, estimated_cost, prepared_by, approved_by, status, created_at, updated_at FROM cafeteria_menu_planning WHERE tenant_id = $1 ORDER BY menu_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list menu planning"}
	}
	defer rows.Close()
	var items []CafeteriaMenuPlanning
	for rows.Next() {
		var i CafeteriaMenuPlanning
		var ec sql.Null[float64]
		var pb, ab sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MenuDate, &i.MealType, &i.MenuItems, &i.DietCompatibility, &ec, &pb, &ab, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan menu planning"}
		}
		if ec.Valid {
			i.EstimatedCost = &ec.V
		}
		if pb.Valid {
			i.PreparedBy = &pb.V
		}
		if ab.Valid {
			i.ApprovedBy = &ab.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate menu planning"}
	}
	return &CafeteriaMenuPlanningListResponse{Data: items}, nil
}

// ── 07 Food Preparation ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-food-preparation auth
func (s *Service) ListCafeteriaFoodPreparation(ctx context.Context) (*CafeteriaFoodPreparationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, preparation_date, meal_type, menu_id, chef_id, meals_prepared, meals_delivered, wastage_kg, hygiene_check_passed, temperature_check_passed, status, created_at, updated_at FROM cafeteria_food_preparation WHERE tenant_id = $1 ORDER BY preparation_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list food preparation"}
	}
	defer rows.Close()
	var items []CafeteriaFoodPreparation
	for rows.Next() {
		var i CafeteriaFoodPreparation
		var mid, cid sql.Null[uuid.UUID]
		var wk sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PreparationDate, &i.MealType, &mid, &cid, &i.MealsPrepared, &i.MealsDelivered, &wk, &i.HygieneCheckPassed, &i.TemperatureCheckPassed, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan food preparation"}
		}
		if mid.Valid {
			i.MenuID = &mid.V
		}
		if cid.Valid {
			i.ChefID = &cid.V
		}
		if wk.Valid {
			i.WastageKg = &wk.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate food preparation"}
	}
	return &CafeteriaFoodPreparationListResponse{Data: items}, nil
}

// ── 08 Suppliers ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-suppliers auth
func (s *Service) ListCafeteriaSuppliers(ctx context.Context) (*CafeteriaSupplierListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, supplier_name, contact_person, phone, email, address, supply_category, contract_start, contract_end, rating, status, created_at, updated_at FROM cafeteria_suppliers WHERE tenant_id = $1 ORDER BY supplier_name ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list suppliers"}
	}
	defer rows.Close()
	var items []CafeteriaSupplier
	for rows.Next() {
		var i CafeteriaSupplier
		var cp, phone, email, addr sql.Null[string]
		var cs, ce sql.Null[time.Time]
		var r sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.SupplierName, &cp, &phone, &email, &addr, &i.SupplyCategory, &cs, &ce, &r, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan supplier"}
		}
		if cp.Valid {
			i.ContactPerson = &cp.V
		}
		if phone.Valid {
			i.Phone = &phone.V
		}
		if email.Valid {
			i.Email = &email.V
		}
		if addr.Valid {
			i.Address = &addr.V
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
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate suppliers"}
	}
	return &CafeteriaSupplierListResponse{Data: items}, nil
}

// ── 09 Meal Delivery ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-meal-delivery auth
func (s *Service) ListCafeteriaMealDelivery(ctx context.Context) (*CafeteriaMealDeliveryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, order_id, patient_id, delivery_time, delivered_by, ward, bed_number, temperature_at_delivery, patient_accepted, rejection_reason, status, created_at, updated_at FROM cafeteria_meal_delivery WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list meal delivery"}
	}
	defer rows.Close()
	var items []CafeteriaMealDelivery
	for rows.Next() {
		var i CafeteriaMealDelivery
		var dt sql.Null[time.Time]
		var dbid sql.Null[uuid.UUID]
		var w, bn, rr sql.Null[string]
		var tad sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.OrderID, &i.PatientID, &dt, &dbid, &w, &bn, &tad, &i.PatientAccepted, &rr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan meal delivery"}
		}
		if dt.Valid {
			i.DeliveryTime = &dt.V
		}
		if dbid.Valid {
			i.DeliveredBy = &dbid.V
		}
		if w.Valid {
			i.Ward = &w.V
		}
		if bn.Valid {
			i.BedNumber = &bn.V
		}
		if tad.Valid {
			i.TemperatureAtDelivery = &tad.V
		}
		if rr.Valid {
			i.RejectionReason = &rr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate meal delivery"}
	}
	return &CafeteriaMealDeliveryListResponse{Data: items}, nil
}

// ── 10 Dietary Compliance ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-dietary-compliance auth
func (s *Service) ListCafeteriaDietaryCompliance(ctx context.Context) (*CafeteriaDietaryComplianceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, prescription_id, compliance_date, meals_ordered, meals_consumed, compliance_score, deviations, reviewed_by, status, created_at, updated_at FROM cafeteria_dietary_compliance WHERE tenant_id = $1 ORDER BY compliance_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list dietary compliance"}
	}
	defer rows.Close()
	var items []CafeteriaDietaryCompliance
	for rows.Next() {
		var i CafeteriaDietaryCompliance
		var pid, rb sql.Null[uuid.UUID]
		var cs sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &pid, &i.ComplianceDate, &i.MealsOrdered, &i.MealsConsumed, &cs, &i.Deviations, &rb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan dietary compliance"}
		}
		if pid.Valid {
			i.PrescriptionID = &pid.V
		}
		if cs.Valid {
			i.ComplianceScore = &cs.V
		}
		if rb.Valid {
			i.ReviewedBy = &rb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate dietary compliance"}
	}
	return &CafeteriaDietaryComplianceListResponse{Data: items}, nil
}

// ── 11 Food Safety ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-food-safety auth
func (s *Service) ListCafeteriaFoodSafety(ctx context.Context) (*CafeteriaFoodSafetyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, audit_date, auditor, audit_type, areas_checked, findings, corrective_actions, score, next_audit_date, status, created_at, updated_at FROM cafeteria_food_safety WHERE tenant_id = $1 ORDER BY audit_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list food safety"}
	}
	defer rows.Close()
	var items []CafeteriaFoodSafety
	for rows.Next() {
		var i CafeteriaFoodSafety
		var findings sql.Null[string]
		var score sql.Null[float64]
		var nad sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AuditDate, &i.Auditor, &i.AuditType, &i.AreasChecked, &findings, &i.CorrectiveActions, &score, &nad, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan food safety"}
		}
		if findings.Valid {
			i.Findings = &findings.V
		}
		if score.Valid {
			i.Score = &score.V
		}
		if nad.Valid {
			i.NextAuditDate = &nad.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate food safety"}
	}
	return &CafeteriaFoodSafetyListResponse{Data: items}, nil
}

// ── 12 Event Catering ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/cafeteria-event-catering auth
func (s *Service) ListCafeteriaEventCatering(ctx context.Context) (*CafeteriaEventCateringListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, event_name, event_date, event_type, expected_guests, menu_items, budget, coordinator, special_requirements, status, created_at, updated_at FROM cafeteria_event_catering WHERE tenant_id = $1 ORDER BY event_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list event catering"}
	}
	defer rows.Close()
	var items []CafeteriaEventCatering
	for rows.Next() {
		var i CafeteriaEventCatering
		var b sql.Null[float64]
		var c sql.Null[uuid.UUID]
		var sr sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EventName, &i.EventDate, &i.EventType, &i.ExpectedGuests, &i.MenuItems, &b, &c, &sr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan event catering"}
		}
		if b.Valid {
			i.Budget = &b.V
		}
		if c.Valid {
			i.Coordinator = &c.V
		}
		if sr.Valid {
			i.SpecialRequirements = &sr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate event catering"}
	}
	return &CafeteriaEventCateringListResponse{Data: items}, nil
}
