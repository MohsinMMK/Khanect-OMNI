package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

//encore:api method=GET path=/inpatient/supply-chain/inventory auth
func (s *Service) ListInventoryMaster(ctx context.Context) (*InventoryMasterListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, item_code, item_name, category, sub_category, unit_of_measure, current_stock, reorder_level, reorder_quantity, storage_location, barcode, status, created_at, updated_at FROM inventory_master WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list inventory"}
	}
	defer rows.Close()
	var items []InventoryMaster
	for rows.Next() {
		var i InventoryMaster
		var subCat, loc, bc sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ItemCode, &i.ItemName, &i.Category, &subCat, &i.UnitOfMeasure, &i.CurrentStock, &i.ReorderLevel, &i.ReorderQuantity, &loc, &bc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan inventory"}
		}
		if subCat.Valid {
			i.SubCategory = &subCat.V
		}
		if loc.Valid {
			i.StorageLocation = &loc.V
		}
		if bc.Valid {
			i.Barcode = &bc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate inventory"}
	}
	return &InventoryMasterListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/reorder-rules auth
func (s *Service) ListReorderRules(ctx context.Context) (*ReorderRuleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, inventory_item_id, min_stock_level, max_stock_level, reorder_point, reorder_quantity, lead_time_days, auto_reorder, preferred_vendor_id, created_at, updated_at FROM reorder_rules WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list reorder rules"}
	}
	defer rows.Close()
	var items []ReorderRule
	for rows.Next() {
		var i ReorderRule
		var pvid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.InventoryItemID, &i.MinStockLevel, &i.MaxStockLevel, &i.ReorderPoint, &i.ReorderQuantity, &i.LeadTimeDays, &i.AutoReorder, &pvid, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan reorder rule"}
		}
		if pvid.Valid {
			i.PreferredVendorID = &pvid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate reorder rules"}
	}
	return &ReorderRuleListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/vendors auth
func (s *Service) ListVendorContracts(ctx context.Context) (*VendorContractListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, vendor_name, vendor_code, contact_person, email, phone, address, contract_start, contract_end, payment_terms, delivery_terms, status, created_at, updated_at FROM vendor_contracts WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list vendors"}
	}
	defer rows.Close()
	var items []VendorContract
	for rows.Next() {
		var i VendorContract
		var cp, em, ph, ad, pt, dt sql.Null[string]
		var cs, ce sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.VendorName, &i.VendorCode, &cp, &em, &ph, &ad, &cs, &ce, &pt, &dt, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan vendor"}
		}
		if cp.Valid {
			i.ContactPerson = &cp.V
		}
		if em.Valid {
			i.Email = &em.V
		}
		if ph.Valid {
			i.Phone = &ph.V
		}
		if ad.Valid {
			i.Address = &ad.V
		}
		if cs.Valid {
			i.ContractStart = &cs.V
		}
		if ce.Valid {
			i.ContractEnd = &ce.V
		}
		if pt.Valid {
			i.PaymentTerms = &pt.V
		}
		if dt.Valid {
			i.DeliveryTerms = &dt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate vendors"}
	}
	return &VendorContractListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/purchase-requisitions auth
func (s *Service) ListPurchaseRequisitions(ctx context.Context) (*PurchaseRequisitionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, pr_number, requested_by, department, priority, status, total_amount, required_date, remarks, created_at, updated_at FROM purchase_requisitions WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list purchase requisitions"}
	}
	defer rows.Close()
	var items []PurchaseRequisition
	for rows.Next() {
		var i PurchaseRequisition
		var dept, rem sql.Null[string]
		var rd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PRNumber, &i.RequestedBy, &dept, &i.Priority, &i.Status, &i.TotalAmount, &rd, &rem, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan purchase requisition"}
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if rd.Valid {
			i.RequiredDate = &rd.V
		}
		if rem.Valid {
			i.Remarks = &rem.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate purchase requisitions"}
	}
	return &PurchaseRequisitionListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/goods-receipt-notes auth
func (s *Service) ListGoodsReceiptNotes(ctx context.Context) (*GoodsReceiptNoteListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, grn_number, po_reference, vendor_id, received_by, receipt_date, total_items, total_amount, status, remarks, created_at, updated_at FROM goods_receipt_notes WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list GRNs"}
	}
	defer rows.Close()
	var items []GoodsReceiptNote
	for rows.Next() {
		var i GoodsReceiptNote
		var po, rem sql.Null[string]
		var vid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.GRNNumber, &po, &vid, &i.ReceivedBy, &i.ReceiptDate, &i.TotalItems, &i.TotalAmount, &i.Status, &rem, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan GRN"}
		}
		if po.Valid {
			i.POReference = &po.V
		}
		if vid.Valid {
			i.VendorID = &vid.V
		}
		if rem.Valid {
			i.Remarks = &rem.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate GRNs"}
	}
	return &GoodsReceiptNoteListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/stock-valuations auth
func (s *Service) ListStockValuations(ctx context.Context) (*StockValuationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, inventory_item_id, valuation_method, unit_cost, total_value, valuation_date, created_at FROM stock_valuations WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list stock valuations"}
	}
	defer rows.Close()
	var items []StockValuation
	for rows.Next() {
		var i StockValuation
		if err := rows.Scan(&i.ID, &i.TenantID, &i.InventoryItemID, &i.ValuationMethod, &i.UnitCost, &i.TotalValue, &i.ValuationDate, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan stock valuation"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate stock valuations"}
	}
	return &StockValuationListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/consumption-tracking auth
func (s *Service) ListConsumptionTracking(ctx context.Context) (*ConsumptionTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, inventory_item_id, department, consumed_quantity, consumed_by, consumption_date, reference_type, reference_id, remarks, created_at FROM consumption_tracking WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list consumption"}
	}
	defer rows.Close()
	var items []ConsumptionTracking
	for rows.Next() {
		var i ConsumptionTracking
		var dept, rt, rem sql.Null[string]
		var cb, rid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.InventoryItemID, &dept, &i.ConsumedQuantity, &cb, &i.ConsumptionDate, &rt, &rid, &rem, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan consumption"}
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if cb.Valid {
			i.ConsumedBy = &cb.V
		}
		if rt.Valid {
			i.ReferenceType = &rt.V
		}
		if rid.Valid {
			i.ReferenceID = &rid.V
		}
		if rem.Valid {
			i.Remarks = &rem.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate consumption"}
	}
	return &ConsumptionTrackingListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/expiry-alerts auth
func (s *Service) ListExpiryAlerts(ctx context.Context) (*ExpiryAlertListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, inventory_item_id, batch_number, expiry_date, alert_threshold_days, status, created_at, updated_at FROM expiry_alerts WHERE tenant_id = $1 ORDER BY expiry_date ASC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list expiry alerts"}
	}
	defer rows.Close()
	var items []ExpiryAlert
	for rows.Next() {
		var i ExpiryAlert
		var bn sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.InventoryItemID, &bn, &i.ExpiryDate, &i.AlertThresholdDays, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan expiry alert"}
		}
		if bn.Valid {
			i.BatchNumber = &bn.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate expiry alerts"}
	}
	return &ExpiryAlertListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/assets auth
func (s *Service) ListAssetTracking(ctx context.Context) (*AssetTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, asset_tag, asset_name, asset_category, serial_number, manufacturer, model, purchase_date, warranty_expiry, location, assigned_to, status, created_at, updated_at FROM asset_tracking WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list assets"}
	}
	defer rows.Close()
	var items []AssetTracking
	for rows.Next() {
		var i AssetTracking
		var sn, mf, md, loc sql.Null[string]
		var pd, we sql.Null[time.Time]
		var at sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AssetTag, &i.AssetName, &i.AssetCategory, &sn, &mf, &md, &pd, &we, &loc, &at, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan asset"}
		}
		if sn.Valid {
			i.SerialNumber = &sn.V
		}
		if mf.Valid {
			i.Manufacturer = &mf.V
		}
		if md.Valid {
			i.Model = &md.V
		}
		if pd.Valid {
			i.PurchaseDate = &pd.V
		}
		if we.Valid {
			i.WarrantyExpiry = &we.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		if at.Valid {
			i.AssignedTo = &at.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate assets"}
	}
	return &AssetTrackingListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/indents auth
func (s *Service) ListIndentManagement(ctx context.Context) (*IndentManagementListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, indent_number, requesting_department, requested_by, priority, status, required_date, remarks, created_at, updated_at FROM indent_management WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list indents"}
	}
	defer rows.Close()
	var items []IndentManagement
	for rows.Next() {
		var i IndentManagement
		var rd sql.Null[time.Time]
		var rem sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.IndentNumber, &i.RequestingDepartment, &i.RequestedBy, &i.Priority, &i.Status, &rd, &rem, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan indent"}
		}
		if rd.Valid {
			i.RequiredDate = &rd.V
		}
		if rem.Valid {
			i.Remarks = &rem.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate indents"}
	}
	return &IndentManagementListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/inventory-audits auth
func (s *Service) ListInventoryAudits(ctx context.Context) (*InventoryAuditListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, audit_number, audit_type, conducted_by, audit_date, total_items, matched_items, discrepancy_items, status, remarks, created_at, updated_at FROM inventory_audits WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list audits"}
	}
	defer rows.Close()
	var items []InventoryAudit
	for rows.Next() {
		var i InventoryAudit
		var rem sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AuditNumber, &i.AuditType, &i.ConductedBy, &i.AuditDate, &i.TotalItems, &i.MatchedItems, &i.DiscrepancyItems, &i.Status, &rem, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan audit"}
		}
		if rem.Valid {
			i.Remarks = &rem.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate audits"}
	}
	return &InventoryAuditListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/supply-chain/analytics auth
func (s *Service) ListSupplyChainAnalytics(ctx context.Context) (*SupplyChainAnalyticsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSupplyChainView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, metric_name, metric_value, metric_unit, period, department, created_at FROM supply_chain_analytics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list supply chain analytics"}
	}
	defer rows.Close()
	var items []SupplyChainAnalytics
	for rows.Next() {
		var i SupplyChainAnalytics
		var mu, dept sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MetricName, &i.MetricValue, &mu, &i.Period, &dept, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan supply chain analytics"}
		}
		if mu.Valid {
			i.MetricUnit = &mu.V
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate supply chain analytics"}
	}
	return &SupplyChainAnalyticsListResponse{Data: items}, nil
}
