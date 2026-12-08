// Package compliance provides compliance operations.
package compliance

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/internal/requestctx"
)

type rowScanner interface {
	Scan(dest ...any) error
}

type rowIterator interface {
	Close()
	Next() bool
	Scan(dest ...any) error
	Err() error
}

type dbQueryExecutor interface {
	Exec(ctx context.Context, query string, args ...any) (sqldb.ExecResult, error)
	QueryRow(ctx context.Context, query string, args ...any) rowScanner
	Query(ctx context.Context, query string, args ...any) (rowIterator, error)
}

type sqldbExecutor struct {
	db *sqldb.Database
}

func (e sqldbExecutor) Exec(ctx context.Context, query string, args ...any) (sqldb.ExecResult, error) {
	return e.db.Exec(ctx, query, args...)
}

func (e sqldbExecutor) QueryRow(ctx context.Context, query string, args ...any) rowScanner {
	return e.db.QueryRow(ctx, query, args...)
}

func (e sqldbExecutor) Query(ctx context.Context, query string, args ...any) (rowIterator, error) {
	return e.db.Query(ctx, query, args...)
}

// Service provides compliance operations.
//
//encore:service
type Service struct {
	db dbQueryExecutor
}

var dbCompliance = sqldb.NewDatabase("compliance", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

func initService() (*Service, error) {
	return &Service{db: sqldbExecutor{db: dbCompliance}}, nil
}

// ComplianceReport represents a compliance report.
type ComplianceReport struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	ReportType  string     `json:"report_type"`
	PeriodStart string     `json:"period_start"`
	PeriodEnd   string     `json:"period_end"`
	Status      string     `json:"status"`
	DownloadURL *string    `json:"download_url,omitempty"`
	GeneratedAt *time.Time `json:"generated_at,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
}

// AnonymizationJob represents an anonymization job.
type AnonymizationJob struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	PatientIDs   []string   `json:"patient_ids"`
	Purpose      string     `json:"purpose"`
	Status       string     `json:"status"`
	RecordCount  *int       `json:"record_count,omitempty"`
	DownloadURL  *string    `json:"download_url,omitempty"`
	ErrorMessage *string    `json:"error_message,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	CompletedAt  *time.Time `json:"completed_at,omitempty"`
}

// PatientConsent represents a patient consent record.
type PatientConsent struct {
	ID        uuid.UUID `json:"id"`
	PatientID uuid.UUID `json:"patient_id"`
	Purpose   string    `json:"purpose"`
	Status    string    `json:"status"`
	GrantedAt time.Time `json:"granted_at"`
	Version   string    `json:"version"`
}

// AuditLogEntry represents an audit log entry.
type AuditLogEntry struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	UserID       uuid.UUID `json:"user_id"`
	EventType    string    `json:"event_type"`
	ResourceType string    `json:"resource_type"`
	ResourceID   string    `json:"resource_id"`
	Action       string    `json:"action"`
	IPAddress    *string   `json:"ip_address,omitempty"`
	CreatedAt    time.Time `json:"created_at"`
}

// GetPatientConsentsRequest is the request for GetPatientConsents.
type GetPatientConsentsRequest struct {
	PatientID string `json:"patient_id"`
}

// GetPatientConsentsResponse is the response for GetPatientConsents.
type GetPatientConsentsResponse struct {
	Consents []PatientConsent `json:"consents"`
}

// GetPatientConsents returns consents for a patient.
//
//encore:api method=GET path=/compliance/consents/:patientID
func (s *Service) GetPatientConsents(ctx context.Context, patientID string) (*GetPatientConsentsResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	pid, err := uuid.Parse(patientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}

	// Query from abdm_consent_artifacts table which already exists
	rows, err := s.db.Query(ctx, `
		SELECT id, patient_id, purpose, status, created_at, version
		FROM abdm_consent_artifacts
		WHERE tenant_id = $1 AND patient_id = $2
		ORDER BY created_at DESC
		LIMIT 50
	`, tenantID, pid)
	if err != nil {
		return nil, fmt.Errorf("query consents: %w", err)
	}
	defer rows.Close()

	var consents []PatientConsent
	for rows.Next() {
		var c PatientConsent
		var status sql.NullString
		var version sql.NullString
		err := rows.Scan(&c.ID, &c.PatientID, &c.Purpose, &status, &c.GrantedAt, &version)
		if err != nil {
			return nil, fmt.Errorf("scan consent: %w", err)
		}
		if status.Valid {
			c.Status = status.String
		} else {
			c.Status = "pending"
		}
		if version.Valid {
			c.Version = version.String
		} else {
			c.Version = "1.0"
		}
		consents = append(consents, c)
	}

	return &GetPatientConsentsResponse{Consents: consents}, nil
}

// ListAllConsentsResponse is the response for ListAllConsents.
type ListAllConsentsResponse struct {
	Consents []PatientConsent `json:"consents"`
}

// ListAllConsents returns all consents for a tenant (admin view).
//
//encore:api method=GET path=/compliance/consents
func (s *Service) ListAllConsents(ctx context.Context) (*ListAllConsentsResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	rows, err := s.db.Query(ctx, `
		SELECT id, patient_id, purpose, status, created_at, version
		FROM abdm_consent_artifacts
		WHERE tenant_id = $1
		ORDER BY created_at DESC
		LIMIT 200
	`, tenantID)
	if err != nil {
		return nil, fmt.Errorf("query consents: %w", err)
	}
	defer rows.Close()

	var consents []PatientConsent
	for rows.Next() {
		var c PatientConsent
		var status sql.NullString
		var version sql.NullString
		err := rows.Scan(&c.ID, &c.PatientID, &c.Purpose, &status, &c.GrantedAt, &version)
		if err != nil {
			return nil, fmt.Errorf("scan consent: %w", err)
		}
		if status.Valid {
			c.Status = status.String
		} else {
			c.Status = "pending"
		}
		if version.Valid {
			c.Version = version.String
		} else {
			c.Version = "1.0"
		}
		consents = append(consents, c)
	}

	return &ListAllConsentsResponse{Consents: consents}, nil
}

// GetAuditLogsRequest is the request for GetAuditLogs.
type GetAuditLogsRequest struct {
	StartDate string `json:"start_date,omitempty"`
	EndDate   string `json:"end_date,omitempty"`
	EventType string `json:"event_type,omitempty"`
	UserID    string `json:"user_id,omitempty"`
}

// GetAuditLogsResponse is the response for GetAuditLogs.
type GetAuditLogsResponse struct {
	Entries []AuditLogEntry `json:"entries"`
	Total   int             `json:"total"`
}

// GetAuditLogs returns audit logs for a tenant.
//
//encore:api method=GET path=/compliance/audit-logs
func (s *Service) GetAuditLogs(ctx context.Context, req *GetAuditLogsRequest) (*GetAuditLogsResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	query := `
		SELECT id, tenant_id, user_id, event_type, resource_type, resource_id, action, ip_address, created_at
		FROM audit_logs
		WHERE tenant_id = $1
	`
	args := []interface{}{tenantID}
	argCount := 1

	if req.StartDate != "" {
		argCount++
		query += fmt.Sprintf(` AND created_at >= $%d::date`, argCount)
		args = append(args, req.StartDate)
	}
	if req.EndDate != "" {
		argCount++
		query += fmt.Sprintf(` AND created_at < $%d::date + interval '1 day'`, argCount)
		args = append(args, req.EndDate)
	}
	if req.EventType != "" {
		argCount++
		query += fmt.Sprintf(` AND event_type = $%d`, argCount)
		args = append(args, req.EventType)
	}
	if req.UserID != "" {
		argCount++
		query += fmt.Sprintf(` AND user_id = $%d::uuid`, argCount)
		args = append(args, req.UserID)
	}

	query += ` ORDER BY created_at DESC LIMIT 200`

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query audit logs: %w", err)
	}
	defer rows.Close()

	var entries []AuditLogEntry
	for rows.Next() {
		var e AuditLogEntry
		var ip sql.NullString
		err := rows.Scan(&e.ID, &e.TenantID, &e.UserID, &e.EventType, &e.ResourceType, &e.ResourceID, &e.Action, &ip, &e.CreatedAt)
		if err != nil {
			return nil, fmt.Errorf("scan audit log: %w", err)
		}
		if ip.Valid {
			e.IPAddress = &ip.String
		}
		entries = append(entries, e)
	}

	return &GetAuditLogsResponse{Entries: entries, Total: len(entries)}, nil
}

// GetComplianceReportsResponse is the response for GetComplianceReports.
type GetComplianceReportsResponse struct {
	Reports []ComplianceReport `json:"reports"`
}

// GetComplianceReports returns compliance reports for a tenant.
//
//encore:api method=GET path=/compliance/reports
func (s *Service) GetComplianceReports(ctx context.Context) (*GetComplianceReportsResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	rows, err := s.db.Query(ctx, `
		SELECT id, tenant_id, report_type, period_start, period_end, status, download_url, generated_at, created_at
		FROM compliance_reports
		WHERE tenant_id = $1
		ORDER BY created_at DESC
		LIMIT 50
	`, tenantID)
	if err != nil {
		return nil, fmt.Errorf("query reports: %w", err)
	}
	defer rows.Close()

	var reports []ComplianceReport
	for rows.Next() {
		var r ComplianceReport
		var dl sql.NullString
		var genAt sql.NullTime
		err := rows.Scan(&r.ID, &r.TenantID, &r.ReportType, &r.PeriodStart, &r.PeriodEnd, &r.Status, &dl, &genAt, &r.CreatedAt)
		if err != nil {
			return nil, fmt.Errorf("scan report: %w", err)
		}
		if dl.Valid {
			r.DownloadURL = &dl.String
		}
		if genAt.Valid {
			r.GeneratedAt = &genAt.Time
		}
		reports = append(reports, r)
	}

	return &GetComplianceReportsResponse{Reports: reports}, nil
}

// CreateComplianceReportRequest is the request for CreateComplianceReport.
type CreateComplianceReportRequest struct {
	ReportType  string `json:"report_type"`
	PeriodStart string `json:"period_start"`
	PeriodEnd   string `json:"period_end"`
}

// CreateComplianceReport creates a new compliance report.
//
//encore:api method=POST path=/compliance/reports
func (s *Service) CreateComplianceReport(ctx context.Context, req *CreateComplianceReportRequest) (*ComplianceReport, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	r := &ComplianceReport{
		ID:          uuid.New(),
		TenantID:    tenantID,
		ReportType:  req.ReportType,
		PeriodStart: req.PeriodStart,
		PeriodEnd:   req.PeriodEnd,
		Status:      "draft",
		CreatedAt:   time.Now(),
	}

	_, err = s.db.Exec(ctx, `
		INSERT INTO compliance_reports (id, tenant_id, report_type, period_start, period_end, status, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
	`, r.ID, r.TenantID, r.ReportType, r.PeriodStart, r.PeriodEnd, r.Status, r.CreatedAt)
	if err != nil {
		return nil, fmt.Errorf("insert report: %w", err)
	}

	return r, nil
}

// GetAnonymizationJobsResponse is the response for GetAnonymizationJobs.
type GetAnonymizationJobsResponse struct {
	Jobs []AnonymizationJob `json:"jobs"`
}

// GetAnonymizationJobs returns anonymization jobs for a tenant.
//
//encore:api method=GET path=/compliance/anonymization
func (s *Service) GetAnonymizationJobs(ctx context.Context) (*GetAnonymizationJobsResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	rows, err := s.db.Query(ctx, `
		SELECT id, tenant_id, patient_ids, purpose, status, record_count, download_url, error_message, created_at, completed_at
		FROM anonymization_jobs
		WHERE tenant_id = $1
		ORDER BY created_at DESC
		LIMIT 50
	`, tenantID)
	if err != nil {
		return nil, fmt.Errorf("query jobs: %w", err)
	}
	defer rows.Close()

	var jobs []AnonymizationJob
	for rows.Next() {
		var j AnonymizationJob
		var patientIDs []uuid.UUID
		var rc sql.NullInt32
		var dl sql.NullString
		var errMsg sql.NullString
		var completedAt sql.NullTime
		err := rows.Scan(&j.ID, &j.TenantID, &patientIDs, &j.Purpose, &j.Status, &rc, &dl, &errMsg, &j.CreatedAt, &completedAt)
		if err != nil {
			return nil, fmt.Errorf("scan job: %w", err)
		}
		for _, pid := range patientIDs {
			j.PatientIDs = append(j.PatientIDs, pid.String())
		}
		if rc.Valid {
			v := int(rc.Int32)
			j.RecordCount = &v
		}
		if dl.Valid {
			j.DownloadURL = &dl.String
		}
		if errMsg.Valid {
			j.ErrorMessage = &errMsg.String
		}
		if completedAt.Valid {
			j.CompletedAt = &completedAt.Time
		}
		jobs = append(jobs, j)
	}

	return &GetAnonymizationJobsResponse{Jobs: jobs}, nil
}

// CreateAnonymizationJobRequest is the request for CreateAnonymizationJob.
type CreateAnonymizationJobRequest struct {
	PatientIDs []string `json:"patient_ids"`
	Purpose    string   `json:"purpose"`
}

// CreateAnonymizationJob creates a new anonymization job.
//
//encore:api method=POST path=/compliance/anonymization
func (s *Service) CreateAnonymizationJob(ctx context.Context, req *CreateAnonymizationJobRequest) (*AnonymizationJob, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	var pids []uuid.UUID
	for _, pid := range req.PatientIDs {
		id, err := uuid.Parse(pid)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id: " + pid}
		}
		pids = append(pids, id)
	}

	j := &AnonymizationJob{
		ID:         uuid.New(),
		TenantID:   tenantID,
		PatientIDs: req.PatientIDs,
		Purpose:    req.Purpose,
		Status:     "pending",
		CreatedAt:  time.Now(),
	}

	_, err = s.db.Exec(ctx, `
		INSERT INTO anonymization_jobs (id, tenant_id, patient_ids, purpose, status, created_at)
		VALUES ($1, $2, $3, $4, $5, $6)
	`, j.ID, j.TenantID, pids, j.Purpose, j.Status, j.CreatedAt)
	if err != nil {
		return nil, fmt.Errorf("insert job: %w", err)
	}

	return j, nil
}

// UpdateAnonymizationJobRequest is the request for UpdateAnonymizationJob.
type UpdateAnonymizationJobRequest struct {
	Status string `json:"status"`
}

// UpdateAnonymizationJob updates an anonymization job status.
//
//encore:api method=PATCH path=/compliance/anonymization/:id
func (s *Service) UpdateAnonymizationJob(ctx context.Context, id string, req *UpdateAnonymizationJobRequest) (*AnonymizationJob, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	jid, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid id"}
	}

	_, err = s.db.Exec(ctx, `
		UPDATE anonymization_jobs
		SET status = $1, updated_at = NOW()
		WHERE id = $2 AND tenant_id = $3
	`, req.Status, jid, tenantID)
	if err != nil {
		return nil, fmt.Errorf("update job: %w", err)
	}

	return s.getAnonymizationJobByID(ctx, tenantID, jid)
}

func (s *Service) getAnonymizationJobByID(ctx context.Context, tenantID, id uuid.UUID) (*AnonymizationJob, error) {
	var j AnonymizationJob
	var patientIDs []uuid.UUID
	var rc sql.NullInt32
	var dl sql.NullString
	var errMsg sql.NullString
	var completedAt sql.NullTime
	err := s.db.QueryRow(ctx, `
		SELECT id, tenant_id, patient_ids, purpose, status, record_count, download_url, error_message, created_at, completed_at
		FROM anonymization_jobs
		WHERE id = $1 AND tenant_id = $2
	`, id, tenantID).Scan(&j.ID, &j.TenantID, &patientIDs, &j.Purpose, &j.Status, &rc, &dl, &errMsg, &j.CreatedAt, &completedAt)
	if err != nil {
		return nil, fmt.Errorf("get job: %w", err)
	}
	for _, pid := range patientIDs {
		j.PatientIDs = append(j.PatientIDs, pid.String())
	}
	if rc.Valid {
		v := int(rc.Int32)
		j.RecordCount = &v
	}
	if dl.Valid {
		j.DownloadURL = &dl.String
	}
	if errMsg.Valid {
		j.ErrorMessage = &errMsg.String
	}
	if completedAt.Valid {
		j.CompletedAt = &completedAt.Time
	}
	return &j, nil
}

// UpdateConsentRequest is the request for UpdateConsent.
type UpdateConsentRequest struct {
	ID     string `json:"id"`
	Status string `json:"status"`
}

// UpdateConsent updates a consent status.
//
//encore:api method=PATCH path=/compliance/consents/:id
func (s *Service) UpdateConsent(ctx context.Context, id string, req *UpdateConsentRequest) (*PatientConsent, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	cid, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid id"}
	}

	_, err = s.db.Exec(ctx, `
		UPDATE abdm_consent_artifacts
		SET status = $1, updated_at = NOW()
		WHERE id = $2 AND tenant_id = $3
	`, req.Status, cid, tenantID)
	if err != nil {
		return nil, fmt.Errorf("update consent: %w", err)
	}

	return s.getConsentByID(ctx, tenantID, cid)
}

func (s *Service) getConsentByID(ctx context.Context, tenantID, id uuid.UUID) (*PatientConsent, error) {
	var c PatientConsent
	var status sql.NullString
	var version sql.NullString
	err := s.db.QueryRow(ctx, `
		SELECT id, patient_id, purpose, status, created_at, version
		FROM abdm_consent_artifacts
		WHERE id = $1 AND tenant_id = $2
	`, id, tenantID).Scan(&c.ID, &c.PatientID, &c.Purpose, &status, &c.GrantedAt, &version)
	if err != nil {
		return nil, fmt.Errorf("get consent: %w", err)
	}
	if status.Valid {
		c.Status = status.String
	} else {
		c.Status = "pending"
	}
	if version.Valid {
		c.Version = version.String
	} else {
		c.Version = "1.0"
	}
	return &c, nil
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	return resolveTenant(ctx)
}

// resolveTenant is swappable in tests.
var resolveTenant = requestctx.RequireTenantUUID
