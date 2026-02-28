// Package tenant provides middleware for tenant isolation.
package tenant

import (
	"context"
	"encoding/json"
	"net/http"

	"encore.dev/middleware"
)

// TenantHeaderKey is the HTTP header for tenant ID (used internally).
const TenantHeaderKey = "X-Tenant-ID"

// TenantMiddleware enforces tenant context on requests.
func TenantMiddleware() middleware.Middleware {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()

		// Try to extract tenant from auth context
		tc, err := ExtractTenantFromAuth(ctx)
		if err != nil {
			return middleware.Response{
				StatusCode: http.StatusForbidden,
				Body:       []byte(`{"error": "forbidden", "message": "tenant context required"}`),
			}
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
func RequireTenant() middleware.Middleware {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()

		tc, ok := TenantContextFrom(ctx)
		if !ok || !tc.IsValid() {
			return middleware.Response{
				StatusCode: http.StatusForbidden,
				Body:       []byte(`{"error": "forbidden", "message": "valid tenant required"}`),
			}
		}

		return next(req)
	}
}

// TenantInjector middleware injects tenant context from header (for service-to-service).
func TenantInjector() middleware.Middleware {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()

		// Get tenant ID from header
		tenantID := req.Header.Get(TenantHeaderKey)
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
func TenantResponse(tc *TenantContext) middleware.Middleware {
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
