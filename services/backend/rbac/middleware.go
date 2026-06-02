// Package rbac provides Role-Based Access Control for the Khanect backend.
package rbac

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"encore.dev/middleware"
)

// contextKey is a custom type for context keys to avoid collisions.
type contextKey int

// authContextKey matches the context key type used in auth package tests.
// Defined at package level so tests and helpers use the same type.
type authContextKey int

const (
	contextKeyUserID          authContextKey = 0
	contextKeyTenantID        authContextKey = 1
	contextKeyCorrelationID   authContextKey = 2
	contextKeyClaims          authContextKey = 3
	contextKeyTokenID         authContextKey = 4
	contextKeyAuthenticatedAt authContextKey = 5
)

const (
	// contextKeyRole stores the user's role in context.
	contextKeyRole contextKey = iota

	// contextKeyPermissionSet stores the user's permission set in context.
	contextKeyPermissionSet

	// contextKeyRBACChecker stores the RBAC checker in context.
	contextKeyRBACChecker
)

// MiddlewareConfig holds configuration for the RBAC middleware.
type MiddlewareConfig struct {
	// StrictMode enforces strict role validation
	StrictMode bool

	// DefaultRole is assigned when no role is found (empty = reject)
	DefaultRole Role

	// OnForbidden is called when access is denied (optional)
	OnForbidden func(w http.ResponseWriter, r *http.Request, err error)
}

// DefaultMiddlewareConfig returns a default middleware configuration.
func DefaultMiddlewareConfig() *MiddlewareConfig {
	return &MiddlewareConfig{
		StrictMode:  true,
		DefaultRole: RoleUnknown,
	}
}

// Middleware provides RBAC middleware functionality.
type Middleware struct {
	config  *MiddlewareConfig
	checker *Checker
}

// NewMiddleware creates a new RBAC middleware.
func NewMiddleware(config *MiddlewareConfig) *Middleware {
	if config == nil {
		config = DefaultMiddlewareConfig()
	}

	checker := NewChecker()
	if config.StrictMode {
		checker = NewStrictChecker()
	}

	return &Middleware{
		config:  config,
		checker: checker,
	}
}

// RoleExtractor extracts a role from the request context.
type RoleExtractor func(ctx context.Context) (Role, error)

// RoleFromContextExtractor extracts role from the auth context.
// This should be used when the auth middleware has already populated the context.
func RoleFromContextExtractor(ctx context.Context) (Role, error) {
	// Try to get role from claims first
	claims := GetClaimsFromContext(ctx)
	if claims != nil && claims.Role != "" {
		return ParseRole(claims.Role), nil
	}

	// Try to get from user context
	userCtx := GetUserContextFromContext(ctx)
	if userCtx != nil && userCtx.Role != "" {
		return ParseRole(userCtx.Role), nil
	}

	return RoleUnknown, nil
}

// RoleFromHeaderExtractor extracts role from a header.
func RoleFromHeaderExtractor(headerName string) RoleExtractor {
	return func(ctx context.Context) (Role, error) {
		// This requires access to the request, which we don't have in this context
		// Use RoleFromRequestHeaderExtractor instead for HTTP middleware
		return RoleUnknown, nil
	}
}

// RoleFromRequestHeaderExtractor extracts role from request headers.
func RoleFromRequestHeaderExtractor(req middleware.Request, headerName string) Role {
	value := req.Data().Headers.Get(headerName)
	if value == "" {
		return RoleUnknown
	}
	return ParseRole(value)
}

// RBACMiddleware is the Encore middleware function for RBAC.
// This should be applied after the authentication middleware.
func (m *Middleware) RBACMiddleware(req middleware.Request, next middleware.Next) middleware.Response {
	ctx := req.Context()

	// Extract role from context (set by auth middleware)
	role, err := m.extractRole(ctx)
	if err != nil {
		return m.handleForbidden(ctx, err)
	}

	// If no role found, use default or reject
	if role == RoleUnknown {
		if m.config.DefaultRole != RoleUnknown && m.config.DefaultRole != "" {
			role = m.config.DefaultRole
		} else if m.config.StrictMode {
			return m.handleForbidden(ctx, &RBACError{
				Role:    RoleUnknown,
				Message: "role required but not found in token",
			})
		}
	}

	// Inject role and permission set into context
	ctx = ContextWithRole(ctx, role)
	ctx = ContextWithPermissionSet(ctx, NewPermissionSet(role))
	ctx = ContextWithChecker(ctx, m.checker)

	// Continue to handler
	return next(req.WithContext(ctx))
}

// extractRole extracts the role from the request context.
func (m *Middleware) extractRole(ctx context.Context) (Role, error) {
	return RoleFromContextExtractor(ctx)
}

// handleForbidden handles forbidden access attempts.
func (m *Middleware) handleForbidden(ctx context.Context, err error) middleware.Response {
	if m.config.OnForbidden != nil {
		// For Encore middleware, we need to convert to HTTP handler
		// This is a simplified version
	}

	correlationID := GetCorrelationIDFromContext(ctx)

	message := "Access denied"
	if rbacErr := GetRBACError(err); rbacErr != nil {
		message = rbacErr.Message
	}

	response := middleware.Response{
		HTTPStatus: http.StatusForbidden,
		Err:        errors.New(message),
	}
	response.Header().Set("Content-Type", "application/json")
	if correlationID != "" {
		response.Header().Set("X-Correlation-ID", correlationID)
	}
	return response
}

// RequirePermission creates middleware that requires a specific permission.
func RequirePermission(permission Permission) middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()
		role := GetRoleFromContext(ctx)
		if role == RoleUnknown {
			return forbiddenResponse(ctx, "role not found in context")
		}

		checker := NewChecker()
		if err := checker.Require(role, permission); err != nil {
			return forbiddenResponse(ctx, err.Error())
		}

		return next(req)
	}
}

// RequireAnyPermission creates middleware that requires any of the specified permissions.
func RequireAnyPermission(permissions ...Permission) middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()
		role := GetRoleFromContext(ctx)
		if role == RoleUnknown {
			return forbiddenResponse(ctx, "role not found in context")
		}

		checker := NewChecker()
		if err := checker.RequireAny(role, permissions...); err != nil {
			return forbiddenResponse(ctx, err.Error())
		}

		return next(req)
	}
}

// RequireAllPermissions creates middleware that requires all of the specified permissions.
func RequireAllPermissions(permissions ...Permission) middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()
		role := GetRoleFromContext(ctx)
		if role == RoleUnknown {
			return forbiddenResponse(ctx, "role not found in context")
		}

		checker := NewChecker()
		if err := checker.RequireAll(role, permissions...); err != nil {
			return forbiddenResponse(ctx, err.Error())
		}

		return next(req)
	}
}

// RequireRole creates middleware that requires at least a specific role level.
func RequireRole(minRole Role) middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()
		role := GetRoleFromContext(ctx)
		if role == RoleUnknown {
			return forbiddenResponse(ctx, "role not found in context")
		}

		if !role.IsAtLeast(minRole) {
			return forbiddenResponse(ctx, "insufficient role level")
		}

		return next(req)
	}
}

// RequireStaff creates middleware that requires a staff role (non-patient).
func RequireStaff() middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()
		role := GetRoleFromContext(ctx)
		if role == RoleUnknown {
			return forbiddenResponse(ctx, "role not found in context")
		}

		if !role.IsStaff() {
			return forbiddenResponse(ctx, "staff access required")
		}

		return next(req)
	}
}

// RequireClinical creates middleware that requires a clinical role.
func RequireClinical() middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()
		role := GetRoleFromContext(ctx)
		if role == RoleUnknown {
			return forbiddenResponse(ctx, "role not found in context")
		}

		if !role.IsClinical() {
			return forbiddenResponse(ctx, "clinical access required")
		}

		return next(req)
	}
}

// RequireAdmin creates middleware that requires an admin role.
func RequireAdmin() middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		ctx := req.Context()
		role := GetRoleFromContext(ctx)
		if role == RoleUnknown {
			return forbiddenResponse(ctx, "role not found in context")
		}

		if !role.IsAdmin() {
			return forbiddenResponse(ctx, "admin access required")
		}

		return next(req)
	}
}

// forbiddenResponse creates a forbidden response.
func forbiddenResponse(ctx context.Context, message string) middleware.Response {
	correlationID := GetCorrelationIDFromContext(ctx)

	response := middleware.Response{
		HTTPStatus: http.StatusForbidden,
		Err:        errors.New(message),
	}
	response.Header().Set("Content-Type", "application/json")
	if correlationID != "" {
		response.Header().Set("X-Correlation-ID", correlationID)
	}
	return response
}

// Context functions for injecting/extracting RBAC data.

// ContextWithRole injects a role into the context.
func ContextWithRole(ctx context.Context, role Role) context.Context {
	return context.WithValue(ctx, contextKeyRole, role)
}

// ContextWithPermissionSet injects a permission set into the context.
func ContextWithPermissionSet(ctx context.Context, ps *PermissionSet) context.Context {
	return context.WithValue(ctx, contextKeyPermissionSet, ps)
}

// ContextWithChecker injects an RBAC checker into the context.
func ContextWithChecker(ctx context.Context, checker *Checker) context.Context {
	return context.WithValue(ctx, contextKeyRBACChecker, checker)
}

// GetRoleFromContext extracts the role from context.
func GetRoleFromContext(ctx context.Context) Role {
	if v := ctx.Value(contextKeyRole); v != nil {
		if role, ok := v.(Role); ok {
			return role
		}
	}
	return RoleUnknown
}

// GetPermissionSetFromContext extracts the permission set from context.
func GetPermissionSetFromContext(ctx context.Context) *PermissionSet {
	if v := ctx.Value(contextKeyPermissionSet); v != nil {
		if ps, ok := v.(*PermissionSet); ok {
			return ps
		}
	}
	return nil
}

// GetCheckerFromContext extracts the RBAC checker from context.
func GetCheckerFromContext(ctx context.Context) *Checker {
	if v := ctx.Value(contextKeyRBACChecker); v != nil {
		if checker, ok := v.(*Checker); ok {
			return checker
		}
	}
	return nil
}

// HasPermissionInContext checks if the context has a specific permission.
func HasPermissionInContext(ctx context.Context, permission Permission) bool {
	ps := GetPermissionSetFromContext(ctx)
	if ps != nil {
		return ps.Has(permission)
	}

	role := GetRoleFromContext(ctx)
	if role != RoleUnknown {
		return HasPermission(role, permission)
	}

	return false
}

// Helper types to avoid circular dependencies with auth package.

// GetClaimsFromContext extracts claims from the auth context.
// This should be defined in the auth package, we're providing a placeholder here.
type claimsContextKey int

const claimsKey claimsContextKey = 0

// ClaimsHolder holds JWT claims - mirrors auth.Claims.
type ClaimsHolder struct {
	UserID   string
	TenantID string
	Role     string
	TokenID  string
}

// GetClaimsFromContext extracts claims from context.
// Note: This should integrate with the actual auth.GetClaims function.
func GetClaimsFromContext(ctx context.Context) *ClaimsHolder {
	// Try to get from auth context keys (matching auth package)
	// These keys must match the ones in services/backend/auth/context.go
	if v := ctx.Value(contextKeyClaims); v != nil {
		// Try to extract as a map (raw JWT claims)
		if claims, ok := v.(map[string]any); ok {
			ch := &ClaimsHolder{}
			if uid, ok := claims["x-user-id"].(string); ok {
				ch.UserID = uid
			}
			if tid, ok := claims["x-tenant-id"].(string); ok {
				ch.TenantID = tid
			}
			if role, ok := claims["x-role"].(string); ok {
				ch.Role = role
			}
			if jti, ok := claims["jti"].(string); ok {
				ch.TokenID = jti
			}
			return ch
		}
	}

	return nil
}

// UserContextHolder holds user context - mirrors auth.UserContext.
type UserContextHolder struct {
	UserID        string
	TenantID      string
	Role          string
	TokenID       string
	CorrelationID string
}

// GetUserContextFromContext extracts user context.
func GetUserContextFromContext(ctx context.Context) *UserContextHolder {
	// Try to get from auth context keys
	userID := ""
	if v := ctx.Value(contextKeyUserID); v != nil {
		if id, ok := v.(string); ok {
			userID = id
		}
	}

	if userID == "" {
		return nil
	}

	uch := &UserContextHolder{UserID: userID}

	if v := ctx.Value(contextKeyTenantID); v != nil {
		if id, ok := v.(string); ok {
			uch.TenantID = id
		}
	}
	if v := ctx.Value(contextKeyTokenID); v != nil {
		if id, ok := v.(string); ok {
			uch.TokenID = id
		}
	}
	if v := ctx.Value(contextKeyCorrelationID); v != nil {
		if id, ok := v.(string); ok {
			uch.CorrelationID = id
		}
	}

	return uch
}

// GetCorrelationIDFromContext extracts correlation ID.
func GetCorrelationIDFromContext(ctx context.Context) string {
	if v := ctx.Value(contextKeyCorrelationID); v != nil {
		if id, ok := v.(string); ok {
			return id
		}
	}
	return ""
}

// HTTPMiddleware provides HTTP-compatible RBAC middleware.
type HTTPMiddleware struct {
	config  *MiddlewareConfig
	checker *Checker
}

// NewHTTPMiddleware creates an HTTP-compatible RBAC middleware.
func NewHTTPMiddleware(config *MiddlewareConfig) func(http.Handler) http.Handler {
	if config == nil {
		config = DefaultMiddlewareConfig()
	}

	checker := NewChecker()
	if config.StrictMode {
		checker = NewStrictChecker()
	}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ctx := r.Context()

			// Extract role from header or context
			role := extractRoleFromRequest(r)

			if role == RoleUnknown && config.DefaultRole != RoleUnknown && config.DefaultRole != "" {
				role = config.DefaultRole
			}

			if role == RoleUnknown && config.StrictMode {
				http.Error(w, `{"error":{"code":"Forbidden","message":"role required"}}`, http.StatusForbidden)
				return
			}

			// Inject RBAC data into context
			ctx = ContextWithRole(ctx, role)
			ctx = ContextWithPermissionSet(ctx, NewPermissionSet(role))
			ctx = ContextWithChecker(ctx, checker)

			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

// extractRoleFromRequest extracts role from trusted auth context.
// X-User-Role is accepted only for explicitly marked internal requests; public
// callers must not be able to choose their RBAC role through headers.
func extractRoleFromRequest(r *http.Request) Role {
	ctx := r.Context()

	claims := GetClaimsFromContext(ctx)
	if claims != nil && claims.Role != "" {
		return ParseRole(claims.Role)
	}

	userCtx := GetUserContextFromContext(ctx)
	if userCtx != nil && userCtx.Role != "" {
		return ParseRole(userCtx.Role)
	}

	if strings.EqualFold(r.Header.Get("X-Internal-Service"), "true") {
		roleHeader := r.Header.Get("X-User-Role")
		if roleHeader != "" {
			return ParseRole(roleHeader)
		}
	}

	return RoleUnknown
}

// PermissionMiddlewareHTTP creates HTTP middleware that requires a permission.
func PermissionMiddlewareHTTP(permission Permission) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ctx := r.Context()
			role := GetRoleFromContext(ctx)

			if role == RoleUnknown {
				writeForbidden(w, "role not found")
				return
			}

			if !HasPermission(role, permission) {
				writeForbidden(w, "permission denied")
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

// RoleMiddlewareHTTP creates HTTP middleware that requires a minimum role.
func RoleMiddlewareHTTP(minRole Role) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ctx := r.Context()
			role := GetRoleFromContext(ctx)

			if role == RoleUnknown {
				writeForbidden(w, "role not found")
				return
			}

			if !role.IsAtLeast(minRole) {
				writeForbidden(w, "insufficient role level")
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

// writeForbidden writes a forbidden response.
func writeForbidden(w http.ResponseWriter, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusForbidden)
	response := map[string]any{
		"error": map[string]any{
			"code":    "Forbidden",
			"message": message,
		},
	}
	json.NewEncoder(w).Encode(response)
}

// Chain combines multiple middlewares into one.
func Chain(middlewares ...middleware.Signature) middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		chained := next
		// Apply in reverse order so the first middleware is the outermost.
		for i := len(middlewares) - 1; i >= 0; i-- {
			mw := middlewares[i]
			nextInChain := chained
			chained = func(r middleware.Request) middleware.Response {
				return mw(r, nextInChain)
			}
		}
		return chained(req)
	}
}

// ChainHTTP combines multiple HTTP middlewares into one.
func ChainHTTP(middlewares ...func(http.Handler) http.Handler) func(http.Handler) http.Handler {
	return func(final http.Handler) http.Handler {
		// Apply in reverse order
		for i := len(middlewares) - 1; i >= 0; i-- {
			final = middlewares[i](final)
		}
		return final
	}
}

// SkipPathMiddleware creates middleware that skips RBAC for certain paths.
func SkipPathMiddleware(paths []string, rbacMiddleware middleware.Signature) middleware.Signature {
	return func(req middleware.Request, next middleware.Next) middleware.Response {
		reqPath := req.Data().Path
		// Check if path should be skipped.
		for _, path := range paths {
			if reqPath == path || strings.HasPrefix(reqPath, path+"/") {
				return next(req)
			}
		}
		// Apply RBAC middleware.
		return rbacMiddleware(req, next)
	}
}
