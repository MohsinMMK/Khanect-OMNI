package compliance

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

// ComplianceAuthMiddleware restricts compliance endpoints to authenticated staff (consents, audit logs and anonymization are staff tools).
//
//encore:middleware target=all
func ComplianceAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireAuthMiddleware(req, next)
}
