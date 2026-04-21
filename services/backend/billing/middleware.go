package billing

import (
	"encore.dev/middleware"

	bauth "backend/auth"
	"backend/rbac"
)

// BillingAuthMiddleware applies staff auth to all billing endpoints except
// the public report export path.
var BillingAuthMiddleware = rbac.SkipPathMiddleware(
	[]string{"/billing/reports/export"},
	bauth.RequireAuthMiddleware,
)

//encore:middleware
func billingMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return BillingAuthMiddleware(req, next)
}
