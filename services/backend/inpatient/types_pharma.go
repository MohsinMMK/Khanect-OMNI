package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type PharmacyStock struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	DrugID       uuid.UUID `json:"drug_id"`
	BatchNumber  string    `json:"batch_number"`
	Quantity     int       `json:"quantity"`
	ExpiryDate   time.Time `json:"expiry_date"`
	UnitPrice    *float64  `json:"unit_price,omitempty"`
	Location     *string   `json:"location,omitempty"`
	Status       string    `json:"status"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type DrugFormulary struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	GenericName  string    `json:"generic_name"`
	BrandNames   []string  `json:"brand_names,omitempty"`
	DosageForms  []string  `json:"dosage_forms,omitempty"`
	Strengths    []string  `json:"strengths,omitempty"`
	Category     *string   `json:"category,omitempty"`
	Controlled   bool      `json:"controlled"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Prescription struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	PatientID    uuid.UUID `json:"patient_id"`
	PrescribedBy *uuid.UUID `json:"prescribed_by,omitempty"`
	Status       string    `json:"status"`
	PrescribedAt time.Time `json:"prescribed_at"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type ExternalLabRequest struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	PatientID      uuid.UUID `json:"patient_id"`
	LabProvider    string    `json:"lab_provider"`
	TestCode       string    `json:"test_code"`
	TestName       string    `json:"test_name"`
	ExternalOrderID *string  `json:"external_order_id,omitempty"`
	Status         string    `json:"status"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type PACSStudy struct {
	ID                uuid.UUID `json:"id"`
	TenantID          uuid.UUID `json:"tenant_id"`
	PatientID         uuid.UUID `json:"patient_id"`
	AccessionNumber   string    `json:"accession_number"`
	StudyUID          string    `json:"study_uid"`
	Modality          string    `json:"modality"`
	StudyDate         *time.Time `json:"study_date,omitempty"`
	Status            string    `json:"status"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}

type EquipmentMaintenance struct {
	ID               uuid.UUID `json:"id"`
	TenantID         uuid.UUID `json:"tenant_id"`
	EquipmentName    string    `json:"equipment_name"`
	EquipmentType    string    `json:"equipment_type"`
	SerialNumber     *string   `json:"serial_number,omitempty"`
	MaintenanceType  string    `json:"maintenance_type"`
	ScheduledDate    time.Time `json:"scheduled_date"`
	CompletedDate    *time.Time `json:"completed_date,omitempty"`
	Status           string    `json:"status"`
	TechnicianName   *string   `json:"technician_name,omitempty"`
	Notes            *string   `json:"notes,omitempty"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

type Vendor struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	Name           string    `json:"name"`
	ContactPerson  *string   `json:"contact_person,omitempty"`
	Phone          *string   `json:"phone,omitempty"`
	Email          *string   `json:"email,omitempty"`
	Address        *string   `json:"address,omitempty"`
	GSTNumber      *string   `json:"gst_number,omitempty"`
	Status         string    `json:"status"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type PurchaseOrder struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	VendorID     uuid.UUID `json:"vendor_id"`
	PONumber     string    `json:"po_number"`
	TotalAmount  float64   `json:"total_amount"`
	Status       string    `json:"status"`
	CreatedBy    *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type StockTransfer struct {
	ID              uuid.UUID `json:"id"`
	TenantID        uuid.UUID `json:"tenant_id"`
	FromHospitalID  uuid.UUID `json:"from_hospital_id"`
	ToHospitalID    uuid.UUID `json:"to_hospital_id"`
	ItemName        string    `json:"item_name"`
	Quantity        int       `json:"quantity"`
	Status          string    `json:"status"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

type BarcodeScan struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	BarcodeData  string    `json:"barcode_data"`
	ScanType     string    `json:"scan_type"`
	EntityID     *uuid.UUID `json:"entity_id,omitempty"`
	ScannedBy    *uuid.UUID `json:"scanned_by,omitempty"`
	ScannedAt    time.Time `json:"scanned_at"`
	CreatedAt    time.Time `json:"created_at"`
}

// Response wrappers
type PharmacyStockListResponse struct{ Data []PharmacyStock `json:"data"` }
type DrugFormularyListResponse struct{ Data []DrugFormulary `json:"data"` }
type PrescriptionListResponse struct{ Data []Prescription `json:"data"` }
type ExternalLabRequestListResponse struct{ Data []ExternalLabRequest `json:"data"` }
type PACSStudyListResponse struct{ Data []PACSStudy `json:"data"` }
type EquipmentMaintenanceListResponse struct{ Data []EquipmentMaintenance `json:"data"` }
type VendorListResponse struct{ Data []Vendor `json:"data"` }
type PurchaseOrderListResponse struct{ Data []PurchaseOrder `json:"data"` }
type StockTransferListResponse struct{ Data []StockTransfer `json:"data"` }
type BarcodeScanListResponse struct{ Data []BarcodeScan `json:"data"` }
