package mobile

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"encore.dev/beta/errs"
	"github.com/go-playground/validator/v10"
	"github.com/google/uuid"

	"backend/rbac"
)

// LogBiometricAttempt logs a biometric authentication attempt.
//
//encore:api method=POST path=/mobile/auth/biometric-log auth
func (s *Service) LogBiometricAttempt(ctx context.Context, req *LogBiometricAttemptRequest) (*LogBiometricAttemptResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermUserView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	if req.UserID != userID {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID mismatch"}
	}
	if req.HospitalID != tenantID {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "hospital ID mismatch"}
	}

	id := uuid.New()
	now := time.Now()

	_, err = s.db.Exec(ctx,
		`INSERT INTO mobile_audit_logs (id, user_id, hospital_id, event_type, device_id, success, metadata, created_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
		id, userID, tenantID, req.EventType, req.DeviceID, req.Success, req.Metadata, now)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to log biometric attempt"}
	}

	return &LogBiometricAttemptResponse{
		ID:        id,
		CreatedAt: now,
	}, nil
}

// ExchangeDeviceToken validates a device token hash.
//
//encore:api method=POST path=/mobile/auth/device-token auth
func (s *Service) ExchangeDeviceToken(ctx context.Context, req *ExchangeDeviceTokenRequest) (*ExchangeDeviceTokenResponse, error) {
	// Rate limiting deferred to v0.9 (see roadmap).
	if err := validate.Struct(req); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: ValidationErrors(err.(validator.ValidationErrors))}
	}
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "user ID required"}
	}

	role := getRole(ctx)
	if role == rbac.RoleUnknown {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "role not found in context"}
	}

	checker := rbac.NewChecker()
	if err := checker.Require(role, rbac.PermUserView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}

	var tokenUserID uuid.UUID
	var expiresAt time.Time
	err = s.db.QueryRow(ctx,
		`SELECT user_id, expires_at FROM mobile_device_tokens
		 WHERE token_hash = $1 AND hospital_id = $2 AND revoked_at IS NULL AND expires_at > now()`,
		req.TokenHash, tenantID).Scan(&tokenUserID, &expiresAt)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return &ExchangeDeviceTokenResponse{Valid: false}, nil
		}
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to validate device token"}
	}

	if tokenUserID != userID {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "token does not belong to user"}
	}

	return &ExchangeDeviceTokenResponse{
		Valid:     true,
		ExpiresAt: &expiresAt,
	}, nil
}
