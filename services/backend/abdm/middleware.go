package abdm

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

// ABDMAuthMiddleware restricts abdm endpoints to authenticated staff (ABHA
// and consent operations are staff workflows). The public ABDM gateway
// callbacks and health check pass through; callbacks verify their own
// gateway signatures.
//
//encore:middleware target=all
func ABDMAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireAuthMiddleware(req, next)
}
