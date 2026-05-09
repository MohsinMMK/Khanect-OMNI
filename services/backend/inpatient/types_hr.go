package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type HREmployee struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	EmployeeCode    string     `json:"employee_code"`
	FullName        string     `json:"full_name"`
	Email           *string    `json:"email,omitempty"`
	Phone           *string    `json:"phone,omitempty"`
	Department      *string    `json:"department,omitempty"`
	Designation     *string    `json:"designation,omitempty"`
	DateOfJoining   *time.Time `json:"date_of_joining,omitempty"`
	EmploymentType  *string    `json:"employment_type,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type HRAttendance struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	EmployeeID      uuid.UUID  `json:"employee_id"`
	AttendanceDate  time.Time  `json:"attendance_date"`
	CheckIn         *time.Time `json:"check_in,omitempty"`
	CheckOut        *time.Time `json:"check_out,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
}

type HRLeaveRequest struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	EmployeeID  uuid.UUID  `json:"employee_id"`
	LeaveType   string     `json:"leave_type"`
	StartDate   time.Time  `json:"start_date"`
	EndDate     time.Time  `json:"end_date"`
	Reason      *string    `json:"reason,omitempty"`
	Status      string     `json:"status"`
	ApprovedBy  *uuid.UUID `json:"approved_by,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type HRPayrollRun struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PayrollPeriod  string     `json:"payroll_period"`
	TotalAmount    float64    `json:"total_amount"`
	Status         string     `json:"status"`
	ProcessedAt    *time.Time `json:"processed_at,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type HRShiftRoster struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	EmployeeID   uuid.UUID  `json:"employee_id"`
	ShiftDate    time.Time  `json:"shift_date"`
	ShiftType    string     `json:"shift_type"`
	StartTime    *string    `json:"start_time,omitempty"`
	EndTime      *string    `json:"end_time,omitempty"`
	Department   *string    `json:"department,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type HRSkillMatrix struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	EmployeeID        uuid.UUID  `json:"employee_id"`
	SkillName         string     `json:"skill_name"`
	ProficiencyLevel  int        `json:"proficiency_level"`
	Certified         bool       `json:"certified"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type HRTrainingRecord struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	EmployeeID     uuid.UUID  `json:"employee_id"`
	TrainingName   string     `json:"training_name"`
	TrainingType   *string    `json:"training_type,omitempty"`
	CompletionDate *time.Time `json:"completion_date,omitempty"`
	ExpiryDate     *time.Time `json:"expiry_date,omitempty"`
	CertificateURL *string    `json:"certificate_url,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type HRPerformanceReview struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	EmployeeID     uuid.UUID  `json:"employee_id"`
	ReviewPeriod   string     `json:"review_period"`
	OverallRating  *int       `json:"overall_rating,omitempty"`
	ReviewerID     *uuid.UUID `json:"reviewer_id,omitempty"`
	ReviewDate     *time.Time `json:"review_date,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type HRRecruitmentJob struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	JobTitle    string     `json:"job_title"`
	Department  *string    `json:"department,omitempty"`
	Vacancies   int        `json:"vacancies"`
	Status      string     `json:"status"`
	PostedAt    *time.Time `json:"posted_at,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type HRExitOffboarding struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	EmployeeID      uuid.UUID  `json:"employee_id"`
	ResignationDate *time.Time `json:"resignation_date,omitempty"`
	LastWorkingDate *time.Time `json:"last_working_date,omitempty"`
	ExitReason      *string    `json:"exit_reason,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type HRPayrollDeduction struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	EmployeeID     uuid.UUID  `json:"employee_id"`
	DeductionType  string     `json:"deduction_type"`
	Amount         float64    `json:"amount"`
	EffectiveFrom  time.Time  `json:"effective_from"`
	EffectiveTo    *time.Time `json:"effective_to,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type HRAnalytics struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	MetricName   string    `json:"metric_name"`
	MetricValue  *float64  `json:"metric_value,omitempty"`
	MetricPeriod string    `json:"metric_period"`
	RecordedAt   time.Time `json:"recorded_at"`
}

// Response wrappers
type HREmployeeListResponse struct{ Data []HREmployee `json:"data"` }
type HRAttendanceListResponse struct{ Data []HRAttendance `json:"data"` }
type HRLeaveRequestListResponse struct{ Data []HRLeaveRequest `json:"data"` }
type HRPayrollRunListResponse struct{ Data []HRPayrollRun `json:"data"` }
type HRShiftRosterListResponse struct{ Data []HRShiftRoster `json:"data"` }
type HRSkillMatrixListResponse struct{ Data []HRSkillMatrix `json:"data"` }
type HRTrainingRecordListResponse struct{ Data []HRTrainingRecord `json:"data"` }
type HRPerformanceReviewListResponse struct{ Data []HRPerformanceReview `json:"data"` }
type HRRecruitmentJobListResponse struct{ Data []HRRecruitmentJob `json:"data"` }
type HRExitOffboardingListResponse struct{ Data []HRExitOffboarding `json:"data"` }
type HRPayrollDeductionListResponse struct{ Data []HRPayrollDeduction `json:"data"` }
type HRAnalyticsListResponse struct{ Data []HRAnalytics `json:"data"` }
