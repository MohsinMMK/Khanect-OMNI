package mobile

import (
	"context"
	"net/http"

	"encore.dev/beta/errs"
	"encore.dev/middleware"
)

// ErrorMiddleware intercepts API errors and enriches them as ProblemDetails.
// It sets Content-Type: application/problem+json and injects correlation IDs.
//
// Encore serializes error responses itself; the final JSON shape will be
// Encore's standard envelope {code, message, details} with ProblemDetails
// nested inside the "details" field. The Content-Type and status code are
// set correctly on the HTTP response.
//
//encore:middleware target=all
func ErrorMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	resp := next(req)

	if resp.Err == nil {
		return resp
	}

	correlationID := extractCorrelationID(req.Context())

	if encErr, ok := resp.Err.(*errs.Error); ok {
		pd := NewProblemDetails(encErr, correlationID)

		wrapped := &errs.Error{
			Code:    encErr.Code,
			Message: encErr.Message,
			Details: pd,
		}

		newResp := middleware.Response{
			HTTPStatus: pd.Status,
			Err:        wrapped,
		}
		newResp.Header().Set("Content-Type", "application/problem+json")
		if correlationID != "" {
			newResp.Header().Set("X-Correlation-ID", correlationID)
		}
		return newResp
	}

	// Generic error — wrap as internal with retryable=true.
	wrapped := &errs.Error{
		Code:    errs.Internal,
		Message: "internal error",
	}
	pd := NewProblemDetails(wrapped, correlationID)
	pd.Retryable = true
	wrapped.Details = pd

	newResp := middleware.Response{
		HTTPStatus: http.StatusInternalServerError,
		Err:        wrapped,
	}
	newResp.Header().Set("Content-Type", "application/problem+json")
	if correlationID != "" {
		newResp.Header().Set("X-Correlation-ID", correlationID)
	}
	return newResp
}

func extractCorrelationID(ctx context.Context) string {
	if ctx == nil {
		return ""
	}

	// Match the context key used in backend/rbac/middleware.go and backend/auth.
	type authContextKey int
	const contextKeyCorrelationID authContextKey = 2

	if v := ctx.Value(contextKeyCorrelationID); v != nil {
		if id, ok := v.(string); ok {
			return id
		}
	}
	return ""
}
