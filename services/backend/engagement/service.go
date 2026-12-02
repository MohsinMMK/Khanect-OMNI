// Package engagement provides patient engagement operations.
package engagement

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"encore.dev/beta/errs"
	"encore.dev/rlog"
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

// Service provides engagement operations.
//
//encore:service
type Service struct {
	db dbQueryExecutor
}

var dbEngagement = sqldb.NewDatabase("engagement", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

func initService() (*Service, error) {
	return &Service{db: sqldbExecutor{db: dbEngagement}}, nil
}

// HealthTimelineEvent represents a single event in a patient's health timeline.
type HealthTimelineEvent struct {
	ID          uuid.UUID         `json:"id"`
	TenantID    uuid.UUID         `json:"tenant_id"`
	PatientID   uuid.UUID         `json:"patient_id"`
	EventType   string            `json:"type"`
	EventDate   time.Time         `json:"date"`
	Title       string            `json:"title"`
	Description string            `json:"description,omitempty"`
	Provider    string            `json:"provider,omitempty"`
	Department  string            `json:"department,omitempty"`
	Metadata    map[string]string `json:"metadata,omitempty"`
	CreatedAt   time.Time         `json:"created_at"`
}

// Reminder represents an appointment reminder.
type Reminder struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	PatientID     uuid.UUID  `json:"patient_id"`
	AppointmentID *uuid.UUID `json:"appointment_id,omitempty"`
	Type          string     `json:"type"`
	Status        string     `json:"status"`
	ScheduledAt   time.Time  `json:"scheduled_at"`
	SentAt        *time.Time `json:"sent_at,omitempty"`
	Content       string     `json:"content"`
	CreatedAt     time.Time  `json:"created_at"`
}

// HealthEducationArticle represents a health education article.
type HealthEducationArticle struct {
	ID              uuid.UUID `json:"id"`
	TenantID        uuid.UUID `json:"tenant_id"`
	Title           string    `json:"title"`
	Content         string    `json:"content"`
	Language        string    `json:"language"`
	Category        string    `json:"category"`
	Tags            []string  `json:"tags,omitempty"`
	Author          string    `json:"author,omitempty"`
	PublishedAt     time.Time `json:"published_at"`
	ReadTimeMinutes int       `json:"read_time_minutes,omitempty"`
	IsActive        bool      `json:"is_active"`
	CreatedAt       time.Time `json:"created_at"`
}

// GetHealthTimelineRequest is the request for GetHealthTimeline.
type GetHealthTimelineRequest struct {
	PatientID string `json:"patient_id"`
}

// GetHealthTimelineResponse is the response for GetHealthTimeline.
type GetHealthTimelineResponse struct {
	PatientID string                `json:"patient_id"`
	Events    []HealthTimelineEvent `json:"events"`
}

// GetHealthTimeline returns the health timeline for a patient.
//
//encore:api auth method=GET path=/engagement/timeline/:patientID
func (s *Service) GetHealthTimeline(ctx context.Context, patientID string) (*GetHealthTimelineResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	pid, err := uuid.Parse(patientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}

	rows, err := s.db.Query(ctx, `
		SELECT id, tenant_id, patient_id, event_type, event_date, title, description, provider_name, department, metadata, created_at
		FROM health_timeline_events
		WHERE tenant_id = $1 AND patient_id = $2
		ORDER BY event_date DESC
		LIMIT 200
	`, tenantID, pid)
	if err != nil {
		return nil, dbError("query timeline", err)
	}
	defer rows.Close()

	var events []HealthTimelineEvent
	for rows.Next() {
		var ev HealthTimelineEvent
		var metaBytes []byte
		err := rows.Scan(&ev.ID, &ev.TenantID, &ev.PatientID, &ev.EventType, &ev.EventDate, &ev.Title, &ev.Description, &ev.Provider, &ev.Department, &metaBytes, &ev.CreatedAt)
		if err != nil {
			return nil, dbError("scan timeline event", err)
		}
		if len(metaBytes) > 0 {
			_ = metaBytes // TODO: parse JSON
		}
		events = append(events, ev)
	}

	return &GetHealthTimelineResponse{
		PatientID: patientID,
		Events:    events,
	}, nil
}

// CreateTimelineEventRequest is the request for CreateTimelineEvent.
type CreateTimelineEventRequest struct {
	PatientID   string            `json:"patient_id"`
	EventType   string            `json:"type"`
	EventDate   time.Time         `json:"date"`
	Title       string            `json:"title"`
	Description string            `json:"description,omitempty"`
	Provider    string            `json:"provider,omitempty"`
	Department  string            `json:"department,omitempty"`
	Metadata    map[string]string `json:"metadata,omitempty"`
}

// CreateTimelineEvent creates a new health timeline event.
//
//encore:api auth method=POST path=/engagement/timeline
func (s *Service) CreateTimelineEvent(ctx context.Context, req *CreateTimelineEventRequest) (*HealthTimelineEvent, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	pid, err := uuid.Parse(req.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}

	ev := &HealthTimelineEvent{
		ID:          uuid.New(),
		TenantID:    tenantID,
		PatientID:   pid,
		EventType:   req.EventType,
		EventDate:   req.EventDate,
		Title:       req.Title,
		Description: req.Description,
		Provider:    req.Provider,
		Department:  req.Department,
		CreatedAt:   time.Now(),
	}

	_, err = s.db.Exec(ctx, `
		INSERT INTO health_timeline_events (id, tenant_id, patient_id, event_type, event_date, title, description, provider_name, department, metadata, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
	`, ev.ID, ev.TenantID, ev.PatientID, ev.EventType, ev.EventDate, ev.Title, ev.Description, ev.Provider, ev.Department, "{}", ev.CreatedAt)
	if err != nil {
		return nil, dbError("insert timeline event", err)
	}

	return ev, nil
}

// ListRemindersRequest is the request for ListReminders.
type ListRemindersRequest struct {
	PatientID string `json:"patient_id"`
}

// ListRemindersResponse is the response for ListReminders.
type ListRemindersResponse struct {
	Reminders []Reminder `json:"reminders"`
}

// ListReminders returns reminders for a patient.
//
//encore:api auth method=GET path=/engagement/reminders/:patientID
func (s *Service) ListReminders(ctx context.Context, patientID string) (*ListRemindersResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	pid, err := uuid.Parse(patientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}

	rows, err := s.db.Query(ctx, `
		SELECT id, tenant_id, patient_id, appointment_id, reminder_type, status, scheduled_at, sent_at, content, created_at
		FROM appointment_reminders
		WHERE tenant_id = $1 AND patient_id = $2
		ORDER BY scheduled_at DESC
		LIMIT 100
	`, tenantID, pid)
	if err != nil {
		return nil, dbError("query reminders", err)
	}
	defer rows.Close()

	var reminders []Reminder
	for rows.Next() {
		var r Reminder
		var aptID sql.NullString
		var sentAt sql.NullTime
		err := rows.Scan(&r.ID, &r.TenantID, &r.PatientID, &aptID, &r.Type, &r.Status, &r.ScheduledAt, &sentAt, &r.Content, &r.CreatedAt)
		if err != nil {
			return nil, dbError("scan reminder", err)
		}
		if aptID.Valid {
			id, _ := uuid.Parse(aptID.String)
			r.AppointmentID = &id
		}
		if sentAt.Valid {
			r.SentAt = &sentAt.Time
		}
		reminders = append(reminders, r)
	}

	return &ListRemindersResponse{Reminders: reminders}, nil
}

// CreateReminderRequest is the request for CreateReminder.
type CreateReminderRequest struct {
	PatientID     string    `json:"patient_id"`
	AppointmentID *string   `json:"appointment_id,omitempty"`
	Type          string    `json:"type"`
	ScheduledAt   time.Time `json:"scheduled_at"`
	Content       string    `json:"content"`
}

// CreateReminder creates a new reminder.
//
//encore:api auth method=POST path=/engagement/reminders
func (s *Service) CreateReminder(ctx context.Context, req *CreateReminderRequest) (*Reminder, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	pid, err := uuid.Parse(req.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}

	r := &Reminder{
		ID:          uuid.New(),
		TenantID:    tenantID,
		PatientID:   pid,
		Type:        req.Type,
		Status:      "scheduled",
		ScheduledAt: req.ScheduledAt,
		Content:     req.Content,
		CreatedAt:   time.Now(),
	}

	var aptID interface{}
	if req.AppointmentID != nil {
		id, err := uuid.Parse(*req.AppointmentID)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid appointment_id"}
		}
		aptID = id
	} else {
		aptID = sql.NullString{}
	}

	_, err = s.db.Exec(ctx, `
		INSERT INTO appointment_reminders (id, tenant_id, patient_id, appointment_id, reminder_type, status, scheduled_at, content, created_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
	`, r.ID, r.TenantID, r.PatientID, aptID, r.Type, r.Status, r.ScheduledAt, r.Content, r.CreatedAt)
	if err != nil {
		return nil, dbError("insert reminder", err)
	}

	return r, nil
}

// UpdateReminderRequest is the request for UpdateReminder.
type UpdateReminderRequest struct {
	ID     string `json:"id"`
	Status string `json:"status,omitempty"`
}

// UpdateReminder updates a reminder.
//
//encore:api auth method=PATCH path=/engagement/reminders/:id
func (s *Service) UpdateReminder(ctx context.Context, id string, req *UpdateReminderRequest) (*Reminder, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	rid, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid id"}
	}

	_, err = s.db.Exec(ctx, `
		UPDATE appointment_reminders
		SET status = COALESCE($1, status), updated_at = NOW()
		WHERE id = $2 AND tenant_id = $3
	`, req.Status, rid, tenantID)
	if err != nil {
		return nil, dbError("update reminder", err)
	}

	return s.getReminderByID(ctx, tenantID, rid)
}

func (s *Service) getReminderByID(ctx context.Context, tenantID, id uuid.UUID) (*Reminder, error) {
	var r Reminder
	var aptID sql.NullString
	var sentAt sql.NullTime
	err := s.db.QueryRow(ctx, `
		SELECT id, tenant_id, patient_id, appointment_id, reminder_type, status, scheduled_at, sent_at, content, created_at
		FROM appointment_reminders
		WHERE id = $1 AND tenant_id = $2
	`, id, tenantID).Scan(&r.ID, &r.TenantID, &r.PatientID, &aptID, &r.Type, &r.Status, &r.ScheduledAt, &sentAt, &r.Content, &r.CreatedAt)
	if err != nil {
		return nil, dbError("get reminder", err)
	}
	if aptID.Valid {
		id, _ := uuid.Parse(aptID.String)
		r.AppointmentID = &id
	}
	if sentAt.Valid {
		r.SentAt = &sentAt.Time
	}
	return &r, nil
}

// ListAllRemindersResponse is the response for ListAllReminders.
type ListAllRemindersResponse struct {
	Reminders []Reminder `json:"reminders"`
}

// ListAllReminders returns all reminders for a tenant (admin view).
//
//encore:api auth method=GET path=/engagement/reminders
func (s *Service) ListAllReminders(ctx context.Context) (*ListAllRemindersResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	rows, err := s.db.Query(ctx, `
		SELECT id, tenant_id, patient_id, appointment_id, reminder_type, status, scheduled_at, sent_at, content, created_at
		FROM appointment_reminders
		WHERE tenant_id = $1
		ORDER BY scheduled_at DESC
		LIMIT 200
	`, tenantID)
	if err != nil {
		return nil, dbError("query reminders", err)
	}
	defer rows.Close()

	var reminders []Reminder
	for rows.Next() {
		var r Reminder
		var aptID sql.NullString
		var sentAt sql.NullTime
		err := rows.Scan(&r.ID, &r.TenantID, &r.PatientID, &aptID, &r.Type, &r.Status, &r.ScheduledAt, &sentAt, &r.Content, &r.CreatedAt)
		if err != nil {
			return nil, dbError("scan reminder", err)
		}
		if aptID.Valid {
			id, _ := uuid.Parse(aptID.String)
			r.AppointmentID = &id
		}
		if sentAt.Valid {
			r.SentAt = &sentAt.Time
		}
		reminders = append(reminders, r)
	}

	return &ListAllRemindersResponse{Reminders: reminders}, nil
}

// DeleteReminder deletes a reminder.
//
//encore:api auth method=DELETE path=/engagement/reminders/:id
func (s *Service) DeleteReminder(ctx context.Context, id string) error {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return err
	}

	rid, err := uuid.Parse(id)
	if err != nil {
		return &errs.Error{Code: errs.InvalidArgument, Message: "invalid id"}
	}

	_, err = s.db.Exec(ctx, `DELETE FROM appointment_reminders WHERE id = $1 AND tenant_id = $2`, rid, tenantID)
	if err != nil {
		return dbError("delete reminder", err)
	}
	return nil
}

// ListHealthEducationRequest is the request for ListHealthEducation.
type ListHealthEducationRequest struct {
	Language string `json:"language,omitempty"`
	Category string `json:"category,omitempty"`
}

// ListHealthEducationResponse is the response for ListHealthEducation.
type ListHealthEducationResponse struct {
	Articles []HealthEducationArticle `json:"articles"`
}

// ListHealthEducation returns health education articles.
//
//encore:api auth method=GET path=/engagement/education
func (s *Service) ListHealthEducation(ctx context.Context, req *ListHealthEducationRequest) (*ListHealthEducationResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	query := `
		SELECT id, tenant_id, title, content, language, category, tags, author, published_at, read_time_minutes, is_active, created_at
		FROM health_education_articles
		WHERE tenant_id = $1 AND is_active = TRUE
	`
	args := []interface{}{tenantID}
	argCount := 1

	if req.Language != "" {
		argCount++
		query += fmt.Sprintf(` AND language = $%d`, argCount)
		args = append(args, req.Language)
	}
	if req.Category != "" {
		argCount++
		query += fmt.Sprintf(` AND category = $%d`, argCount)
		args = append(args, req.Category)
	}

	query += ` ORDER BY published_at DESC LIMIT 100`

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, dbError("query articles", err)
	}
	defer rows.Close()

	var articles []HealthEducationArticle
	for rows.Next() {
		var a HealthEducationArticle
		var tags []string
		err := rows.Scan(&a.ID, &a.TenantID, &a.Title, &a.Content, &a.Language, &a.Category, &tags, &a.Author, &a.PublishedAt, &a.ReadTimeMinutes, &a.IsActive, &a.CreatedAt)
		if err != nil {
			return nil, dbError("scan article", err)
		}
		a.Tags = tags
		articles = append(articles, a)
	}

	return &ListHealthEducationResponse{Articles: articles}, nil
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	return resolveTenant(ctx)
}

// resolveTenant is swappable in tests.
var resolveTenant = requestctx.RequireTenantUUID

// dbError turns a database failure into a SafeMessage error. Engagement
// endpoints are exposed to the internet, so driver and SQL text must never
// reach the client: it is logged server-side only. A missing row is NotFound.
func dbError(op string, err error) error {
	if errors.Is(err, sql.ErrNoRows) {
		return &errs.Error{Code: errs.NotFound, Message: "not found"}
	}
	rlog.Error("engagement database operation failed", "op", op, "error", err.Error())
	return &errs.Error{Code: errs.Internal, Message: "engagement request failed"}
}
