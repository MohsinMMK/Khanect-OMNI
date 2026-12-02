package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

//encore:api method=GET path=/inpatient/hr-employees auth
func (s *Service) ListHREmployees(ctx context.Context) (*HREmployeeListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, employee_code, full_name, email, phone, department, designation, date_of_joining, employment_type, status, created_at, updated_at FROM hr_employees WHERE tenant_id = $1 ORDER BY full_name`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list employees"}
	}
	defer rows.Close()
	var items []HREmployee
	for rows.Next() {
		var i HREmployee
		var email, phone, dept, desig, etype sql.Null[string]
		var doj sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EmployeeCode, &i.FullName, &email, &phone, &dept, &desig, &doj, &etype, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr employee"}
		}
		if email.Valid {
			i.Email = &email.V
		}
		if phone.Valid {
			i.Phone = &phone.V
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if desig.Valid {
			i.Designation = &desig.V
		}
		if doj.Valid {
			i.DateOfJoining = &doj.V
		}
		if etype.Valid {
			i.EmploymentType = &etype.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr employee"}
	}
	return &HREmployeeListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-attendance auth
func (s *Service) ListHRAttendance(ctx context.Context) (*HRAttendanceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, employee_id, attendance_date, check_in, check_out, status, created_at FROM hr_attendance WHERE tenant_id = $1 ORDER BY attendance_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list attendance"}
	}
	defer rows.Close()
	var items []HRAttendance
	for rows.Next() {
		var i HRAttendance
		var ci, co sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EmployeeID, &i.AttendanceDate, &ci, &co, &i.Status, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr attendance"}
		}
		if ci.Valid {
			i.CheckIn = &ci.V
		}
		if co.Valid {
			i.CheckOut = &co.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr attendance"}
	}
	return &HRAttendanceListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-leave-requests auth
func (s *Service) ListHRLeaveRequests(ctx context.Context) (*HRLeaveRequestListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, employee_id, leave_type, start_date, end_date, reason, status, approved_by, created_at, updated_at FROM hr_leave_requests WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list leave requests"}
	}
	defer rows.Close()
	var items []HRLeaveRequest
	for rows.Next() {
		var i HRLeaveRequest
		var reason sql.Null[string]
		var ab sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EmployeeID, &i.LeaveType, &i.StartDate, &i.EndDate, &reason, &i.Status, &ab, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr leave request"}
		}
		if reason.Valid {
			i.Reason = &reason.V
		}
		if ab.Valid {
			i.ApprovedBy = &ab.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr leave request"}
	}
	return &HRLeaveRequestListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-payroll-runs auth
func (s *Service) ListHRPayrollRuns(ctx context.Context) (*HRPayrollRunListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, payroll_period, total_amount, status, processed_at, created_at, updated_at FROM hr_payroll_runs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list payroll runs"}
	}
	defer rows.Close()
	var items []HRPayrollRun
	for rows.Next() {
		var i HRPayrollRun
		var pa sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PayrollPeriod, &i.TotalAmount, &i.Status, &pa, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr payroll run"}
		}
		if pa.Valid {
			i.ProcessedAt = &pa.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr payroll run"}
	}
	return &HRPayrollRunListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-shift-rosters auth
func (s *Service) ListHRShiftRosters(ctx context.Context) (*HRShiftRosterListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, employee_id, shift_date, shift_type, start_time, end_time, department, created_at, updated_at FROM hr_shift_rosters WHERE tenant_id = $1 ORDER BY shift_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list shift rosters"}
	}
	defer rows.Close()
	var items []HRShiftRoster
	for rows.Next() {
		var i HRShiftRoster
		var st, et, dept sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EmployeeID, &i.ShiftDate, &i.ShiftType, &st, &et, &dept, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr shift roster"}
		}
		if st.Valid {
			i.StartTime = &st.V
		}
		if et.Valid {
			i.EndTime = &et.V
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr shift roster"}
	}
	return &HRShiftRosterListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-skill-matrices auth
func (s *Service) ListHRSkillMatrices(ctx context.Context) (*HRSkillMatrixListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, employee_id, skill_name, proficiency_level, certified, created_at, updated_at FROM hr_skill_matrices WHERE tenant_id = $1 ORDER BY skill_name`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list skill matrices"}
	}
	defer rows.Close()
	var items []HRSkillMatrix
	for rows.Next() {
		var i HRSkillMatrix
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EmployeeID, &i.SkillName, &i.ProficiencyLevel, &i.Certified, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr skill matrix"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr skill matrix"}
	}
	return &HRSkillMatrixListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-training-records auth
func (s *Service) ListHRTrainingRecords(ctx context.Context) (*HRTrainingRecordListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, employee_id, training_name, training_type, completion_date, expiry_date, certificate_url, status, created_at, updated_at FROM hr_training_records WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list training records"}
	}
	defer rows.Close()
	var items []HRTrainingRecord
	for rows.Next() {
		var i HRTrainingRecord
		var tt, cert sql.Null[string]
		var cd, ed sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EmployeeID, &i.TrainingName, &tt, &cd, &ed, &cert, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr training record"}
		}
		if tt.Valid {
			i.TrainingType = &tt.V
		}
		if cd.Valid {
			i.CompletionDate = &cd.V
		}
		if ed.Valid {
			i.ExpiryDate = &ed.V
		}
		if cert.Valid {
			i.CertificateURL = &cert.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr training record"}
	}
	return &HRTrainingRecordListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-performance-reviews auth
func (s *Service) ListHRPerformanceReviews(ctx context.Context) (*HRPerformanceReviewListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, employee_id, review_period, overall_rating, reviewer_id, review_date, status, created_at, updated_at FROM hr_performance_reviews WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list performance reviews"}
	}
	defer rows.Close()
	var items []HRPerformanceReview
	for rows.Next() {
		var i HRPerformanceReview
		var or sql.Null[int]
		var rid sql.Null[uuid.UUID]
		var rd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EmployeeID, &i.ReviewPeriod, &or, &rid, &rd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr performance review"}
		}
		if or.Valid {
			i.OverallRating = &or.V
		}
		if rid.Valid {
			i.ReviewerID = &rid.V
		}
		if rd.Valid {
			i.ReviewDate = &rd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr performance review"}
	}
	return &HRPerformanceReviewListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-recruitment-jobs auth
func (s *Service) ListHRRecruitmentJobs(ctx context.Context) (*HRRecruitmentJobListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, job_title, department, vacancies, status, posted_at, created_at, updated_at FROM hr_recruitment_jobs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list recruitment jobs"}
	}
	defer rows.Close()
	var items []HRRecruitmentJob
	for rows.Next() {
		var i HRRecruitmentJob
		var dept sql.Null[string]
		var pa sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.JobTitle, &dept, &i.Vacancies, &i.Status, &pa, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr recruitment job"}
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if pa.Valid {
			i.PostedAt = &pa.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr recruitment job"}
	}
	return &HRRecruitmentJobListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-exit-offboarding auth
func (s *Service) ListHRExitOffboarding(ctx context.Context) (*HRExitOffboardingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, employee_id, resignation_date, last_working_date, exit_reason, status, created_at, updated_at FROM hr_exit_offboarding WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list exit offboarding"}
	}
	defer rows.Close()
	var items []HRExitOffboarding
	for rows.Next() {
		var i HRExitOffboarding
		var rd, lwd sql.Null[time.Time]
		var reason sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EmployeeID, &rd, &lwd, &reason, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr exit offboarding"}
		}
		if rd.Valid {
			i.ResignationDate = &rd.V
		}
		if lwd.Valid {
			i.LastWorkingDate = &lwd.V
		}
		if reason.Valid {
			i.ExitReason = &reason.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr exit offboarding"}
	}
	return &HRExitOffboardingListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-payroll-deductions auth
func (s *Service) ListHRPayrollDeductions(ctx context.Context) (*HRPayrollDeductionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, employee_id, deduction_type, amount, effective_from, effective_to, status, created_at, updated_at FROM hr_payroll_deductions WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list payroll deductions"}
	}
	defer rows.Close()
	var items []HRPayrollDeduction
	for rows.Next() {
		var i HRPayrollDeduction
		var eto sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EmployeeID, &i.DeductionType, &i.Amount, &i.EffectiveFrom, &eto, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr payroll deduction"}
		}
		if eto.Valid {
			i.EffectiveTo = &eto.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr payroll deduction"}
	}
	return &HRPayrollDeductionListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hr-analytics auth
func (s *Service) ListHRAnalytics(ctx context.Context) (*HRAnalyticsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, metric_name, metric_value, metric_period, recorded_at FROM hr_analytics WHERE tenant_id = $1 ORDER BY recorded_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list hr analytics"}
	}
	defer rows.Close()
	var items []HRAnalytics
	for rows.Next() {
		var i HRAnalytics
		var mv sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MetricName, &mv, &i.MetricPeriod, &i.RecordedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hr analytics"}
		}
		if mv.Valid {
			i.MetricValue = &mv.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hr analytics"}
	}
	return &HRAnalyticsListResponse{Data: items}, nil
}
