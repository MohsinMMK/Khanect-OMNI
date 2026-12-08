package patients

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

//encore:middleware target=all
func PatientsAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireClinicalMiddleware(req, next)
}
