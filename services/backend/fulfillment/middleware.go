package fulfillment

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

//encore:middleware
func FulfillmentAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireAuthMiddleware(req, next)
}
