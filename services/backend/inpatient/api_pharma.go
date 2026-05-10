package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

//encore:api method=GET path=/inpatient/pharmacy-stock auth
func (s *Service) ListPharmacyStock(ctx context.Context) (*PharmacyStockListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, drug_id, batch_number, quantity, expiry_date, unit_price, location, status, created_at, updated_at FROM pharmacy_stock WHERE tenant_id = $1`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list pharmacy stock"}
	}
	defer rows.Close()
	var items []PharmacyStock
	for rows.Next() {
		var i PharmacyStock
		var up sql.Null[float64]
		var loc sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DrugID, &i.BatchNumber, &i.Quantity, &i.ExpiryDate, &up, &loc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan pharmacy stock"}
		}
		if up.Valid {
			i.UnitPrice = &up.V
		}
		if loc.Valid {
			i.Location = &loc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate pharmacy stock"}
	}
	return &PharmacyStockListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/drug-formulary auth
func (s *Service) ListDrugFormulary(ctx context.Context) (*DrugFormularyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, generic_name, brand_names, dosage_forms, strengths, category, controlled, created_at, updated_at FROM drug_formulary WHERE tenant_id = $1`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list drug formulary"}
	}
	defer rows.Close()
	var items []DrugFormulary
	for rows.Next() {
		var i DrugFormulary
		var cat sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.GenericName, &i.BrandNames, &i.DosageForms, &i.Strengths, &cat, &i.Controlled, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan drug formulary"}
		}
		if cat.Valid {
			i.Category = &cat.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate drug formulary"}
	}
	return &DrugFormularyListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/prescriptions auth
func (s *Service) ListPrescriptions(ctx context.Context) (*PrescriptionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, prescribed_by, status, prescribed_at, created_at, updated_at FROM prescriptions WHERE tenant_id = $1 ORDER BY prescribed_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list prescriptions"}
	}
	defer rows.Close()
	var items []Prescription
	for rows.Next() {
		var i Prescription
		var pb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &pb, &i.Status, &i.PrescribedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan prescription"}
		}
		if pb.Valid {
			i.PrescribedBy = &pb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate prescription"}
	}
	return &PrescriptionListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/external-lab-requests auth
func (s *Service) ListExternalLabRequests(ctx context.Context) (*ExternalLabRequestListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, lab_provider, test_code, test_name, external_order_id, status, created_at, updated_at FROM external_lab_requests WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list external lab requests"}
	}
	defer rows.Close()
	var items []ExternalLabRequest
	for rows.Next() {
		var i ExternalLabRequest
		var eoid sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.LabProvider, &i.TestCode, &i.TestName, &eoid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan external lab request"}
		}
		if eoid.Valid {
			i.ExternalOrderID = &eoid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate external lab request"}
	}
	return &ExternalLabRequestListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/pacs-studies auth
func (s *Service) ListPACSStudies(ctx context.Context) (*PACSStudyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, accession_number, study_uid, modality, study_date, status, created_at, updated_at FROM pacs_studies WHERE tenant_id = $1 ORDER BY study_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list PACS studies"}
	}
	defer rows.Close()
	var items []PACSStudy
	for rows.Next() {
		var i PACSStudy
		var sd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.AccessionNumber, &i.StudyUID, &i.Modality, &sd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan PACS study"}
		}
		if sd.Valid {
			i.StudyDate = &sd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate pacs study"}
	}
	return &PACSStudyListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/equipment-maintenance auth
func (s *Service) ListEquipmentMaintenance(ctx context.Context) (*EquipmentMaintenanceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, equipment_name, equipment_type, serial_number, maintenance_type, scheduled_date, completed_date, status, technician_name, notes, created_at, updated_at FROM equipment_maintenance WHERE tenant_id = $1 ORDER BY scheduled_date`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list equipment maintenance"}
	}
	defer rows.Close()
	var items []EquipmentMaintenance
	for rows.Next() {
		var i EquipmentMaintenance
		var sn, tn, notes sql.Null[string]
		var cd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EquipmentName, &i.EquipmentType, &sn, &i.MaintenanceType, &i.ScheduledDate, &cd, &i.Status, &tn, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan equipment maintenance"}
		}
		if sn.Valid {
			i.SerialNumber = &sn.V
		}
		if cd.Valid {
			i.CompletedDate = &cd.V
		}
		if tn.Valid {
			i.TechnicianName = &tn.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate equipment maintenance"}
	}
	return &EquipmentMaintenanceListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/vendors auth
func (s *Service) ListVendors(ctx context.Context) (*VendorListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, name, contact_person, phone, email, address, gst_number, status, created_at, updated_at FROM vendors WHERE tenant_id = $1 ORDER BY name`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list vendors"}
	}
	defer rows.Close()
	var items []Vendor
	for rows.Next() {
		var i Vendor
		var cp, phone, email, addr, gst sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Name, &cp, &phone, &email, &addr, &gst, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan vendor"}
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
		if gst.Valid {
			i.GSTNumber = &gst.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate vendor"}
	}
	return &VendorListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/purchase-orders auth
func (s *Service) ListPurchaseOrders(ctx context.Context) (*PurchaseOrderListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, vendor_id, po_number, total_amount, status, created_by, created_at, updated_at FROM purchase_orders WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list purchase orders"}
	}
	defer rows.Close()
	var items []PurchaseOrder
	for rows.Next() {
		var i PurchaseOrder
		var cb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.VendorID, &i.PONumber, &i.TotalAmount, &i.Status, &cb, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan purchase order"}
		}
		if cb.Valid {
			i.CreatedBy = &cb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate purchase order"}
	}
	return &PurchaseOrderListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/stock-transfers auth
func (s *Service) ListStockTransfers(ctx context.Context) (*StockTransferListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, from_hospital_id, to_hospital_id, item_name, quantity, status, created_at, updated_at FROM stock_transfers WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list stock transfers"}
	}
	defer rows.Close()
	var items []StockTransfer
	for rows.Next() {
		var i StockTransfer
		if err := rows.Scan(&i.ID, &i.TenantID, &i.FromHospitalID, &i.ToHospitalID, &i.ItemName, &i.Quantity, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan stock transfer"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate stock transfer"}
	}
	return &StockTransferListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/barcode-scans auth
func (s *Service) ListBarcodeScans(ctx context.Context) (*BarcodeScanListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, barcode_data, scan_type, entity_id, scanned_by, scanned_at, created_at FROM barcode_scans WHERE tenant_id = $1 ORDER BY scanned_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list barcode scans"}
	}
	defer rows.Close()
	var items []BarcodeScan
	for rows.Next() {
		var i BarcodeScan
		var eid, sb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.BarcodeData, &i.ScanType, &eid, &sb, &i.ScannedAt, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan barcode scan"}
		}
		if eid.Valid {
			i.EntityID = &eid.V
		}
		if sb.Valid {
			i.ScannedBy = &sb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate barcode scan"}
	}
	return &BarcodeScanListResponse{Data: items}, nil
}
