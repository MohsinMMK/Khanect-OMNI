package agent

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

// AgentAuthMiddleware guards every agent endpoint. Today all agent endpoints
// are public (handlers authorize through resolveIdentity), which the guard
// passes through after putting the authenticated user, if any, on the context;
// any auth or private endpoint added later is staff-only by default.
//
//encore:middleware target=all
func AgentAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	return bauth.RequireAuthMiddleware(req, next)
}
