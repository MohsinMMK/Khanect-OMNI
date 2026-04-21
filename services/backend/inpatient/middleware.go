package inpatient

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

//encore:middleware
func InpatientAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireClinicalMiddleware(req, next)
}
