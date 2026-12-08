package engagement

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

// EngagementAuthMiddleware restricts engagement endpoints to authenticated staff (patient engagement data is managed by staff through the web app).
//
//encore:middleware target=all
func EngagementAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireAuthMiddleware(req, next)
}
