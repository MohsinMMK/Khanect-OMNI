package billing

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

// BillingAuthMiddleware applies staff auth to all billing endpoints,
// including report export.
var BillingAuthMiddleware = bauth.RequireAuthMiddleware

//encore:middleware target=all
func billingMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return BillingAuthMiddleware(req, next)
}
