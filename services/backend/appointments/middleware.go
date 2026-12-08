package appointments

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

// AppointmentsAuthMiddleware admits any authenticated tenant member, patients
// included; handlers scope patient callers to their own appointments.
//
//encore:middleware target=all
func AppointmentsAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireTenantMemberMiddleware(req, next)
}
