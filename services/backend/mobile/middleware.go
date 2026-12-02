package mobile

import (
	"encore.dev/middleware"

	bauth "backend/auth"
)

// patientAccessTag marks mobile endpoints that patients may call (their own
// vitals, labs and timeline, plus device registration). Handlers scope those
// to the caller's own patient record.
const patientAccessTag = "patient_access"

// MobileAuthMiddleware authorizes mobile requests: endpoints tagged
// patient_access admit any authenticated tenant member, every other endpoint is
// staff-only. It runs inside ErrorMiddleware (error_middleware.go sorts first),
// so auth errors are enveloped as ProblemDetails.
//
//encore:middleware target=all
func MobileAuthMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	if data := req.Data(); data != nil && data.API != nil && data.API.Tags.Has(patientAccessTag) {
		return bauth.RequireTenantMemberMiddleware(req, next)
	}
	return bauth.RequireAuthMiddleware(req, next)
}
