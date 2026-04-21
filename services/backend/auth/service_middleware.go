package auth

import (
	"net/http"

	"encore.dev/middleware"

	"backend/rbac"
	"backend/tenant"
)

// RequireAuthMiddleware chains tenant validation + staff role requirement.
// Use this as service-level middleware for backend services that should
// only be accessible to authenticated staff members.
//
// Example:
//
//	//encore:middleware target=billing
//	func BillingAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
//	    return RequireAuthMiddleware(req, next)
//	}
func RequireAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	ctx := req.Context()

	// Ensure tenant context exists
	if tc, err := tenant.ExtractTenantFromAuth(ctx); err != nil {
		res := middleware.Response{
			HTTPStatus: http.StatusForbidden,
			Err:        err,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	} else {
		ctx = tenant.WithTenantContext(ctx, tc)
		req = req.WithContext(ctx)
	}

	// Ensure user has a staff role (non-patient)
	uc, ok := UserContextFrom(ctx)
	if !ok || uc == nil {
		res := middleware.Response{
			HTTPStatus: http.StatusUnauthorized,
			Err:        ErrMissingToken,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	}

	if uc.IsEmergency {
		return next(req)
	}

	role := rbac.ParseRole(uc.Role)
	if !role.IsStaff() {
		res := middleware.Response{
			HTTPStatus: http.StatusForbidden,
			Err:        rbac.ErrInsufficientPrivileges,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	}

	return next(req)
}

// RequireClinicalMiddleware chains tenant validation + clinical role requirement.
// Use for services that handle clinical data (patients, inpatient, referrals, etc.)
func RequireClinicalMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	ctx := req.Context()

	if tc, err := tenant.ExtractTenantFromAuth(ctx); err != nil {
		res := middleware.Response{
			HTTPStatus: http.StatusForbidden,
			Err:        err,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	} else {
		ctx = tenant.WithTenantContext(ctx, tc)
		req = req.WithContext(ctx)
	}

	uc, ok := UserContextFrom(ctx)
	if !ok || uc == nil {
		res := middleware.Response{
			HTTPStatus: http.StatusUnauthorized,
			Err:        ErrMissingToken,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	}

	if uc.IsEmergency {
		return next(req)
	}

	role := rbac.ParseRole(uc.Role)
	if !role.IsClinical() && !role.IsAdmin() {
		res := middleware.Response{
			HTTPStatus: http.StatusForbidden,
			Err:        rbac.ErrInsufficientPrivileges,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	}

	return next(req)
}

// RequireAdminMiddleware chains tenant validation + admin role requirement.
// Use for services that should only be accessible to admins.
func RequireAdminMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	ctx := req.Context()

	if tc, err := tenant.ExtractTenantFromAuth(ctx); err != nil {
		res := middleware.Response{
			HTTPStatus: http.StatusForbidden,
			Err:        err,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	} else {
		ctx = tenant.WithTenantContext(ctx, tc)
		req = req.WithContext(ctx)
	}

	uc, ok := UserContextFrom(ctx)
	if !ok || uc == nil {
		res := middleware.Response{
			HTTPStatus: http.StatusUnauthorized,
			Err:        ErrMissingToken,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	}

	if uc.IsEmergency {
		return next(req)
	}

	role := rbac.ParseRole(uc.Role)
	if !role.IsAdmin() {
		res := middleware.Response{
			HTTPStatus: http.StatusForbidden,
			Err:        rbac.ErrInsufficientPrivileges,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	}

	return next(req)
}
