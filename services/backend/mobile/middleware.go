package mobile

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

// MobileAuthMiddleware authenticates mobile requests.
// It runs inside ErrorMiddleware (registered globally with target=all), so
// auth errors are automatically enveloped as ProblemDetails.
//
//encore:middleware
func MobileAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireAuthMiddleware(req, next)
}
