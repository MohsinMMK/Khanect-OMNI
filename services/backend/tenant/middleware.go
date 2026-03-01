// Package tenant provides middleware for tenant isolation.
package tenant

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"

	"encore.dev/middleware"
)

// TenantHeaderKey is the HTTP header for tenant ID (used internally).
const TenantHeaderKey = "X-Tenant-ID"

// TenantMiddleware enforces tenant context on requests.
func TenantMiddleware() middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()

		// Try to extract tenant from auth context
		tc, err := ExtractTenantFromAuth(ctx)
		if err != nil {
			res := middleware.Response{
				HTTPStatus: http.StatusForbidden,
				Err:        errors.New("tenant context required"),
			}
			res.Header().Set("Content-Type", "application/json")
			return res
		}

		// Inject tenant context into request
		newCtx := WithTenantContext(ctx, tc)
		newReq := req.WithContext(newCtx)

		// Add tenant header for downstream services
		res := next(newReq)

		// Log tenant access for audit (sanitized)
		// TODO: Send to audit service

		return res
	}
}

// RequireTenant middleware ensures a valid tenant context exists.
func RequireTenant() middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()

		tc, ok := TenantContextFrom(ctx)
		if !ok || !tc.IsValid() {
			res := middleware.Response{
				HTTPStatus: http.StatusForbidden,
				Err:        errors.New("valid tenant required"),
			}
			res.Header().Set("Content-Type", "application/json")
			return res
		}

		return next(req)
	}
}

// TenantInjector middleware injects tenant context from header (for service-to-service).
func TenantInjector() middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()

		// Get tenant ID from header
		tenantID := req.Data().Headers.Get(TenantHeaderKey)
		if tenantID != "" {
			tc := &TenantContext{
				TenantID: tenantID,
			}
			ctx = WithTenantContext(ctx, tc)
			req = req.WithContext(ctx)
		}

		return next(req)
	}
}

// GetTenantID extracts tenant ID from context or returns empty string.
func GetTenantID(ctx context.Context) string {
	tc, ok := TenantContextFrom(ctx)
	if !ok {
		return ""
	}
	return tc.TenantID
}

// TenantResponse adds tenant info to response headers (for debugging).
func TenantResponse(tc *TenantContext) middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		res := next(req)

		if tc != nil && tc.TenantID != "" {
			// Add tenant ID to response headers for debugging
			// This is safe as it's the tenant's own ID
			res.Header().Set("X-Tenant-ID", tc.TenantID)
		}

		return res
	}
}

// ErrorResponse returns a JSON error response.
func ErrorResponse(w http.ResponseWriter, status int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]string{
		"error":   http.StatusText(status),
		"message": message,
	})
}
