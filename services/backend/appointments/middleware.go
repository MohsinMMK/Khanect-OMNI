package appointments

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

//encore:middleware
func AppointmentsAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireAuthMiddleware(req, next)
}
