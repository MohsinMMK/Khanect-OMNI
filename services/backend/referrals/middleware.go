package referrals

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

//encore:middleware target=all
func ReferralsAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireClinicalMiddleware(req, next)
}
