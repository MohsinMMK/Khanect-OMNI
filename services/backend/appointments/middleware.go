package appointments

import (
	"net/http"

	"encore.dev/middleware"

	bauth "backend/auth"
	"backend/rbac"
	"backend/tenant"
)

// AppointmentsAuthMiddleware ensures tenant context and allows both patients and staff.
//
//encore:middleware
func AppointmentsAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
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

	// Ensure user is authenticated
	uc, ok := bauth.UserContextFrom(ctx)
	if !ok || uc == nil {
		res := middleware.Response{
			HTTPStatus: http.StatusUnauthorized,
			Err:        bauth.ErrMissingToken,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	}

	// Allow both patient and staff roles
	role := rbac.ParseRole(uc.Role)
	if !role.IsValid() {
		res := middleware.Response{
			HTTPStatus: http.StatusForbidden,
			Err:        rbac.ErrInsufficientPrivileges,
		}
		res.Header().Set("Content-Type", "application/json")
		return res
	}

	return next(req)
}
