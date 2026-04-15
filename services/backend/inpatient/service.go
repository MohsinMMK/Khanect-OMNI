package inpatient

import (
	"context"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/auditlog"
	"backend/rbac"
	"backend/tenant"
)

// Service provides inpatient operations.
//
//encore:service
type Service struct {
	db     *sqldb.Database
	logger *auditlog.Logger
}

var dbInpatient = sqldb.NewDatabase("inpatient", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

func initService() (*Service, error) {
	return &Service{
		db:     dbInpatient,
		logger: auditlog.NewLogger(dbInpatient),
	}, nil
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "tenant context required"}
	}
	return uuid.Parse(tenantID)
}

func getUserID(ctx context.Context) uuid.UUID {
	if uc, ok := bauth.UserContextFrom(ctx); ok && uc.UserID != "" {
		uid, _ := uuid.Parse(uc.UserID)
		return uid
	}
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}

func getRole(ctx context.Context) rbac.Role {
	if uc, ok := bauth.UserContextFrom(ctx); ok && uc.Role != "" {
		return rbac.ParseRole(uc.Role)
	}
	if claims := bauth.GetClaims(ctx); claims != nil && claims.Role != "" {
		return rbac.ParseRole(claims.Role)
	}
	return rbac.RoleUnknown
}

func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal interface{}) {
	if s.logger == nil {
		return
	}
	if oldVal == nil && newVal != nil {
		s.logger.LogCreate(ctx, action, resourceType, entityID, newVal)
	} else if oldVal != nil && newVal == nil {
		s.logger.LogDelete(ctx, action, resourceType, entityID, oldVal)
	} else {
		s.logger.LogUpdate(ctx, action, resourceType, entityID, oldVal, newVal)
	}
}
