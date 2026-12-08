package reports

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

//encore:middleware target=all
func ReportsAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireAuthMiddleware(req, next)
}
