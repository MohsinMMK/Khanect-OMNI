package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

//encore:api method=GET path=/inpatient/portal-registrations auth
func (s *Service) ListPortalRegistrations(ctx context.Context) (*PortalRegistrationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, email, phone, name, date_of_birth, gender, status, verification_code, created_at, updated_at FROM portal_registrations WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list portal registrations"}
	}
	defer rows.Close()
	var items []PortalRegistration
	for rows.Next() {
		var i PortalRegistration
		var phone, gender, vc sql.Null[string]
		var dob sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Email, &phone, &i.Name, &dob, &gender, &i.Status, &vc, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan portal registration"}
		}
		if phone.Valid {
			i.Phone = &phone.V
		}
		if dob.Valid {
			i.DateOfBirth = &dob.V
		}
		if gender.Valid {
			i.Gender = &gender.V
		}
		if vc.Valid {
			i.VerificationCode = &vc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal registration"}
	}
	return &PortalRegistrationListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-bookings auth
func (s *Service) ListPortalBookings(ctx context.Context) (*PortalBookingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, doctor_id, department, booking_date, booking_time, status, created_at, updated_at FROM portal_bookings WHERE tenant_id = $1 ORDER BY booking_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list portal bookings"}
	}
	defer rows.Close()
	var items []PortalBooking
	for rows.Next() {
		var i PortalBooking
		var did, dept, bt sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &did, &dept, &i.BookingDate, &bt, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan portal booking"}
		}
		if did.Valid {
			u, err := uuid.Parse(did.V)
			if err != nil {
				return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid doctor_id UUID"}
			}
			i.DoctorID = &u
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if bt.Valid {
			i.BookingTime = &bt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal booking"}
	}
	return &PortalBookingListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-payments auth
func (s *Service) ListPortalPayments(ctx context.Context) (*PortalPaymentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, amount, currency, gateway, gateway_transaction_id, status, paid_at, created_at FROM portal_payments WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list portal payments"}
	}
	defer rows.Close()
	var items []PortalPayment
	for rows.Next() {
		var i PortalPayment
		var gtwID sql.Null[string]
		var paid sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.Amount, &i.Currency, &i.Gateway, &gtwID, &i.Status, &paid, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan portal payment"}
		}
		if gtwID.Valid {
			i.GatewayTransactionID = &gtwID.V
		}
		if paid.Valid {
			i.PaidAt = &paid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal payment"}
	}
	return &PortalPaymentListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-records auth
func (s *Service) ListPortalRecords(ctx context.Context) (*PortalRecordListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, record_type, record_date, description, document_url, created_at FROM portal_records WHERE tenant_id = $1 ORDER BY record_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list portal records"}
	}
	defer rows.Close()
	var items []PortalRecord
	for rows.Next() {
		var i PortalRecord
		var desc, doc sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.RecordType, &i.RecordDate, &desc, &doc, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan portal record"}
		}
		if desc.Valid {
			i.Description = &desc.V
		}
		if doc.Valid {
			i.DocumentURL = &doc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal record"}
	}
	return &PortalRecordListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-prescription-renewals auth
func (s *Service) ListPortalPrescriptionRenewals(ctx context.Context) (*PortalPrescriptionRenewalListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, prescription_id, requested_at, status, approved_by, approved_at, created_at, updated_at FROM portal_prescription_renewals WHERE tenant_id = $1 ORDER BY requested_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list prescription renewals"}
	}
	defer rows.Close()
	var items []PortalPrescriptionRenewal
	for rows.Next() {
		var i PortalPrescriptionRenewal
		var ab sql.Null[uuid.UUID]
		var aa sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.PrescriptionID, &i.RequestedAt, &i.Status, &ab, &aa, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan prescription renewal"}
		}
		if ab.Valid {
			i.ApprovedBy = &ab.V
		}
		if aa.Valid {
			i.ApprovedAt = &aa.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal prescription renewal"}
	}
	return &PortalPrescriptionRenewalListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-lab-notifications auth
func (s *Service) ListPortalLabNotifications(ctx context.Context) (*PortalLabNotificationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, lab_request_id, test_name, result_status, is_read, created_at FROM portal_lab_notifications WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list lab notifications"}
	}
	defer rows.Close()
	var items []PortalLabNotification
	for rows.Next() {
		var i PortalLabNotification
		var lid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &lid, &i.TestName, &i.ResultStatus, &i.IsRead, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan lab notification"}
		}
		if lid.Valid {
			i.LabRequestID = &lid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal lab notification"}
	}
	return &PortalLabNotificationListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-health-timeline auth
func (s *Service) ListPortalHealthTimeline(ctx context.Context) (*PortalHealthTimelineListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, event_type, event_date, title, description, metadata, created_at FROM portal_health_timeline WHERE tenant_id = $1 ORDER BY event_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list health timeline"}
	}
	defer rows.Close()
	var items []PortalHealthTimeline
	for rows.Next() {
		var i PortalHealthTimeline
		var desc sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.EventType, &i.EventDate, &i.Title, &desc, &i.Metadata, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan health timeline"}
		}
		if desc.Valid {
			i.Description = &desc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal health timeline"}
	}
	return &PortalHealthTimelineListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-dependents auth
func (s *Service) ListPortalDependents(ctx context.Context) (*PortalDependentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, primary_patient_id, name, relationship, date_of_birth, gender, status, created_at, updated_at FROM portal_dependents WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list dependents"}
	}
	defer rows.Close()
	var items []PortalDependent
	for rows.Next() {
		var i PortalDependent
		var dob sql.Null[time.Time]
		var gender sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PrimaryPatientID, &i.Name, &i.Relationship, &dob, &gender, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan portal dependent"}
		}
		if dob.Valid {
			i.DateOfBirth = &dob.V
		}
		if gender.Valid {
			i.Gender = &gender.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal dependent"}
	}
	return &PortalDependentListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-consents auth
func (s *Service) ListPortalConsents(ctx context.Context) (*PortalConsentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, consent_type, consent_text, is_given, given_at, revoked_at, created_at, updated_at FROM portal_consents WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list consents"}
	}
	defer rows.Close()
	var items []PortalConsent
	for rows.Next() {
		var i PortalConsent
		var ga, ra sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ConsentType, &i.ConsentText, &i.IsGiven, &ga, &ra, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan portal consent"}
		}
		if ga.Valid {
			i.GivenAt = &ga.V
		}
		if ra.Valid {
			i.RevokedAt = &ra.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal consent"}
	}
	return &PortalConsentListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-feedback auth
func (s *Service) ListPortalFeedback(ctx context.Context) (*PortalFeedbackListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, rating, feedback_text, department, doctor_id, is_public, created_at FROM portal_feedback WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list feedback"}
	}
	defer rows.Close()
	var items []PortalFeedback
	for rows.Next() {
		var i PortalFeedback
		var ft, dept sql.Null[string]
		var did sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.Rating, &ft, &dept, &did, &i.IsPublic, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan portal feedback"}
		}
		if ft.Valid {
			i.FeedbackText = &ft.V
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if did.Valid {
			i.DoctorID = &did.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal feedback"}
	}
	return &PortalFeedbackListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-health-articles auth
func (s *Service) ListPortalHealthArticles(ctx context.Context) (*PortalHealthArticleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, title, content, category, author, is_published, published_at, created_at, updated_at FROM portal_health_articles WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list health articles"}
	}
	defer rows.Close()
	var items []PortalHealthArticle
	for rows.Next() {
		var i PortalHealthArticle
		var cat, auth sql.Null[string]
		var pa sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Title, &i.Content, &cat, &auth, &i.IsPublished, &pa, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan health article"}
		}
		if cat.Valid {
			i.Category = &cat.V
		}
		if auth.Valid {
			i.Author = &auth.V
		}
		if pa.Valid {
			i.PublishedAt = &pa.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal health article"}
	}
	return &PortalHealthArticleListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/portal-analytics auth
func (s *Service) ListPortalAnalytics(ctx context.Context) (*PortalAnalyticsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, metric_name, metric_value, metric_period, recorded_at FROM portal_analytics WHERE tenant_id = $1 ORDER BY recorded_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list portal analytics"}
	}
	defer rows.Close()
	var items []PortalAnalytics
	for rows.Next() {
		var i PortalAnalytics
		var mv sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MetricName, &mv, &i.MetricPeriod, &i.RecordedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan portal analytics"}
		}
		if mv.Valid {
			i.MetricValue = &mv.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate portal analytics"}
	}
	return &PortalAnalyticsListResponse{Data: items}, nil
}
