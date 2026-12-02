package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type CafeteriaMealOrder struct {
	ID                  uuid.UUID `json:"id"`
	TenantID            uuid.UUID `json:"tenant_id"`
	PatientID           uuid.UUID `json:"patient_id"`
	OrderDate           time.Time `json:"order_date"`
	MealType            string    `json:"meal_type"`
	DietType            *string   `json:"diet_type,omitempty"`
	Items               []string  `json:"items"`
	SpecialInstructions *string   `json:"special_instructions,omitempty"`
	Status              string    `json:"status"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}

type CafeteriaDietPrescription struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	DietName          string     `json:"diet_name"`
	DietCategory      string     `json:"diet_category"`
	CaloriesPerDay    *int       `json:"calories_per_day,omitempty"`
	ProteinGrams      *int       `json:"protein_grams,omitempty"`
	CarbohydrateGrams *int       `json:"carbohydrate_grams,omitempty"`
	FatGrams          *int       `json:"fat_grams,omitempty"`
	SodiumMg          *int       `json:"sodium_mg,omitempty"`
	Restrictions      []string   `json:"restrictions"`
	StartDate         time.Time  `json:"start_date"`
	EndDate           *time.Time `json:"end_date,omitempty"`
	PrescribedBy      *uuid.UUID `json:"prescribed_by,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type CafeteriaKitchenInventory struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	ItemName     string     `json:"item_name"`
	ItemCategory string     `json:"item_category"`
	Quantity     float64    `json:"quantity"`
	Unit         string     `json:"unit"`
	Supplier     *string    `json:"supplier,omitempty"`
	CostPerUnit  *float64   `json:"cost_per_unit,omitempty"`
	ExpiryDate   *time.Time `json:"expiry_date,omitempty"`
	ReorderLevel *float64   `json:"reorder_level,omitempty"`
	Location     *string    `json:"location,omitempty"`
	Status       string     `json:"status"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type CafeteriaAllergyAlert struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	Allergen            string     `json:"allergen"`
	Severity            string     `json:"severity"`
	ReactionDescription *string    `json:"reaction_description,omitempty"`
	AlertDate           time.Time  `json:"alert_date"`
	AlertedStaff        *uuid.UUID `json:"alerted_staff,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type CafeteriaNutritionCounseling struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	CounselorID      *uuid.UUID `json:"counselor_id,omitempty"`
	SessionDate      time.Time  `json:"session_date"`
	SessionType      string     `json:"session_type"`
	Notes            *string    `json:"notes,omitempty"`
	Recommendations  []string   `json:"recommendations"`
	FollowUpRequired bool       `json:"follow_up_required"`
	FollowUpDate     *time.Time `json:"follow_up_date,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type CafeteriaMenuPlanning struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	MenuDate          time.Time  `json:"menu_date"`
	MealType          string     `json:"meal_type"`
	MenuItems         []string   `json:"menu_items"`
	DietCompatibility []string   `json:"diet_compatibility"`
	EstimatedCost     *float64   `json:"estimated_cost,omitempty"`
	PreparedBy        *uuid.UUID `json:"prepared_by,omitempty"`
	ApprovedBy        *uuid.UUID `json:"approved_by,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type CafeteriaFoodPreparation struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PreparationDate        time.Time  `json:"preparation_date"`
	MealType               string     `json:"meal_type"`
	MenuID                 *uuid.UUID `json:"menu_id,omitempty"`
	ChefID                 *uuid.UUID `json:"chef_id,omitempty"`
	MealsPrepared          int        `json:"meals_prepared"`
	MealsDelivered         int        `json:"meals_delivered"`
	WastageKg              *float64   `json:"wastage_kg,omitempty"`
	HygieneCheckPassed     bool       `json:"hygiene_check_passed"`
	TemperatureCheckPassed bool       `json:"temperature_check_passed"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type CafeteriaSupplier struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	SupplierName   string     `json:"supplier_name"`
	ContactPerson  *string    `json:"contact_person,omitempty"`
	Phone          *string    `json:"phone,omitempty"`
	Email          *string    `json:"email,omitempty"`
	Address        *string    `json:"address,omitempty"`
	SupplyCategory []string   `json:"supply_category"`
	ContractStart  *time.Time `json:"contract_start,omitempty"`
	ContractEnd    *time.Time `json:"contract_end,omitempty"`
	Rating         *float64   `json:"rating,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type CafeteriaMealDelivery struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	OrderID               uuid.UUID  `json:"order_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	DeliveryTime          *time.Time `json:"delivery_time,omitempty"`
	DeliveredBy           *uuid.UUID `json:"delivered_by,omitempty"`
	Ward                  *string    `json:"ward,omitempty"`
	BedNumber             *string    `json:"bed_number,omitempty"`
	TemperatureAtDelivery *float64   `json:"temperature_at_delivery,omitempty"`
	PatientAccepted       bool       `json:"patient_accepted"`
	RejectionReason       *string    `json:"rejection_reason,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type CafeteriaDietaryCompliance struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	PrescriptionID  *uuid.UUID `json:"prescription_id,omitempty"`
	ComplianceDate  time.Time  `json:"compliance_date"`
	MealsOrdered    int        `json:"meals_ordered"`
	MealsConsumed   int        `json:"meals_consumed"`
	ComplianceScore *float64   `json:"compliance_score,omitempty"`
	Deviations      []string   `json:"deviations"`
	ReviewedBy      *uuid.UUID `json:"reviewed_by,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type CafeteriaFoodSafety struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	AuditDate         time.Time  `json:"audit_date"`
	Auditor           string     `json:"auditor"`
	AuditType         string     `json:"audit_type"`
	AreasChecked      []string   `json:"areas_checked"`
	Findings          *string    `json:"findings,omitempty"`
	CorrectiveActions []string   `json:"corrective_actions"`
	Score             *float64   `json:"score,omitempty"`
	NextAuditDate     *time.Time `json:"next_audit_date,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type CafeteriaEventCatering struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	EventName           string     `json:"event_name"`
	EventDate           time.Time  `json:"event_date"`
	EventType           string     `json:"event_type"`
	ExpectedGuests      int        `json:"expected_guests"`
	MenuItems           []string   `json:"menu_items"`
	Budget              *float64   `json:"budget,omitempty"`
	Coordinator         *uuid.UUID `json:"coordinator,omitempty"`
	SpecialRequirements *string    `json:"special_requirements,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// Response wrappers
type CafeteriaMealOrderListResponse struct {
	Data []CafeteriaMealOrder `json:"data"`
}
type CafeteriaDietPrescriptionListResponse struct {
	Data []CafeteriaDietPrescription `json:"data"`
}
type CafeteriaKitchenInventoryListResponse struct {
	Data []CafeteriaKitchenInventory `json:"data"`
}
type CafeteriaAllergyAlertListResponse struct {
	Data []CafeteriaAllergyAlert `json:"data"`
}
type CafeteriaNutritionCounselingListResponse struct {
	Data []CafeteriaNutritionCounseling `json:"data"`
}
type CafeteriaMenuPlanningListResponse struct {
	Data []CafeteriaMenuPlanning `json:"data"`
}
type CafeteriaFoodPreparationListResponse struct {
	Data []CafeteriaFoodPreparation `json:"data"`
}
type CafeteriaSupplierListResponse struct {
	Data []CafeteriaSupplier `json:"data"`
}
type CafeteriaMealDeliveryListResponse struct {
	Data []CafeteriaMealDelivery `json:"data"`
}
type CafeteriaDietaryComplianceListResponse struct {
	Data []CafeteriaDietaryCompliance `json:"data"`
}
type CafeteriaFoodSafetyListResponse struct {
	Data []CafeteriaFoodSafety `json:"data"`
}
type CafeteriaEventCateringListResponse struct {
	Data []CafeteriaEventCatering `json:"data"`
}
