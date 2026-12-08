package auth

import (
	"context"

	"net/http"

	"encore.dev"
	"encore.dev/beta/errs"
	"encore.dev/middleware"

	"backend/rbac"
	"backend/tenant"
)

// Service-level authorization middleware.
//
// Each Encore service declares its own middleware with an explicit target and
// delegates to one of the Require*Middleware functions below:
//
//	//encore:middleware target=all
//	func BillingAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
//	    return bauth.RequireAuthMiddleware(req, next)
//	}
//
// A bare //encore:middleware (no target=) is applied to no endpoint at all, so
// every declaration must name its target.
//
// The guard derives the tenant from the authenticated user (EncoreAuthHandler's
// *UserContext), never from request headers, and puts both the user and the
// tenant on the request context for handlers. What happens per endpoint kind:
//
//   - auth endpoints: the user must be authenticated, belong to a tenant and
//     hold a role the policy allows (emergency break-glass users skip the role
//     check, but still need a tenant).
//   - private endpoints called on behalf of a user (service-to-service with the
//     caller's auth data propagated): same checks as auth endpoints.
//   - private endpoints called without a user (cron jobs, internal system
//     calls): passed through; they are unreachable from outside the app and the
//     handler still has to establish its own tenant.
//   - public endpoints: passed through; handlers authorize the caller
//     themselves. When a valid token was sent, the user and tenant are still
//     put on the context.

// RolePolicy reports whether a (non-emergency) caller role may use an endpoint.
type RolePolicy func(rbac.Role) bool

// AnyValidRole admits every recognised role, patients included.
func AnyValidRole(role rbac.Role) bool { return role.IsValid() }

// StaffRoles admits every non-patient role.
func StaffRoles(role rbac.Role) bool { return role.IsStaff() }

// ClinicalRoles admits clinical staff and administrators.
func ClinicalRoles(role rbac.Role) bool { return role.IsClinical() || role.IsAdmin() }

// AdminRoles admits administrators only.
func AdminRoles(role rbac.Role) bool { return role.IsAdmin() }

// RequireTenantMemberMiddleware admits any authenticated tenant member,
// patients included. Handlers must still scope patient callers to their own
// records.
func RequireTenantMemberMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return Guard(req, next, AnyValidRole)
}

// RequireAuthMiddleware admits authenticated staff (any non-patient role).
func RequireAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return Guard(req, next, StaffRoles)
}

// RequireClinicalMiddleware admits clinical staff and administrators.
func RequireClinicalMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return Guard(req, next, ClinicalRoles)
}

// RequireAdminMiddleware admits administrators only.
func RequireAdminMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return Guard(req, next, AdminRoles)
}

// Guard enforces authentication, tenant membership and the role policy, then
// calls next with the user and tenant on the request context.
func Guard(req middleware.Request, next middleware.Next, allowed RolePolicy) middleware.Response {
	ctx := req.Context()
	uc, authenticated := UserContextFrom(ctx)

	if api := endpointDesc(req); api != nil && !api.AuthRequired {
		if api.Exposed {
			// Public endpoint: the handler authorizes; only enrich the context.
			if authenticated {
				ctx = withIdentity(ctx, uc)
			}
			return next(req.WithContext(ctx))
		}
		if !authenticated {
			// Private endpoint invoked by the system, not on behalf of a user.
			return next(req)
		}
	}

	if !authenticated {
		return denied(http.StatusUnauthorized, errs.Unauthenticated, "authentication required")
	}
	if uc.TenantID == "" {
		return denied(http.StatusForbidden, errs.PermissionDenied, "tenant context required")
	}
	if !uc.IsEmergency && !allowed(rbac.ParseRole(uc.Role)) {
		return denied(http.StatusForbidden, errs.PermissionDenied, rbac.ErrInsufficientPrivileges.Error())
	}

	return next(req.WithContext(withIdentity(ctx, uc)))
}

// withIdentity stores the user and, when known, their tenant on ctx. The
// tenant always comes from the authenticated user, replacing anything already
// on the context.
func withIdentity(ctx context.Context, uc *UserContext) context.Context {
	ctx = WithUserContext(ctx, uc)
	if uc.TenantID != "" {
		ctx = tenant.WithTenantContext(ctx, &tenant.TenantContext{TenantID: uc.TenantID})
	}
	return ctx
}

// endpointDesc returns the metadata of the endpoint being called, or nil when
// unavailable (in which case the guard treats the endpoint as requiring auth).
func endpointDesc(req middleware.Request) *encore.APIDesc {
	data := req.Data()
	if data == nil {
		return nil
	}
	return data.API
}

func denied(status int, code errs.ErrCode, message string) middleware.Response {
	res := middleware.Response{
		HTTPStatus: status,
		Err:        &errs.Error{Code: code, Message: message},
	}
	res.Header().Set("Content-Type", "application/json")
	return res
}
