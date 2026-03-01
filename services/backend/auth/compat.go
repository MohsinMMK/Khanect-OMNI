package auth

import (
	"context"
	"time"
)

// Claims contains normalized JWT claims used by verifier/service/API code.
type Claims struct {
	Subject   string
	Issuer    string
	Audience  []string
	ExpiresAt time.Time
	IssuedAt  time.Time
	NotBefore time.Time
	TokenID   string
	UserID    string
	TenantID  string
	Role      string
	Email     string
}

// IsExpired reports whether the token has expired.
func (c *Claims) IsExpired() bool {
	if c == nil {
		return true
	}
	if c.ExpiresAt.IsZero() {
		return false
	}
	return !time.Now().Before(c.ExpiresAt)
}

// IsValid reports whether the token is currently valid for time-based claims.
func (c *Claims) IsValid() bool {
	if c == nil {
		return false
	}
	now := time.Now()
	if !c.NotBefore.IsZero() && now.Before(c.NotBefore) {
		return false
	}
	if !c.ExpiresAt.IsZero() && !now.Before(c.ExpiresAt) {
		return false
	}
	return true
}

// Middleware is a minimal compatibility type used by TokenService.
type Middleware struct {
	config *AuthGatewayConfig
}

type claimsContextKey struct{}

// ContextWithClaims stores claims in context.
func ContextWithClaims(ctx context.Context, claims *Claims) context.Context {
	return context.WithValue(ctx, claimsContextKey{}, claims)
}

// GetClaims reads claims from context.
func GetClaims(ctx context.Context) *Claims {
	claims, _ := ctx.Value(claimsContextKey{}).(*Claims)
	return claims
}

// GetUserContext is a compatibility helper for existing handlers.
func GetUserContext(ctx context.Context) *UserContext {
	uc, _ := UserContextFrom(ctx)
	return uc
}

// maskString returns the first visible characters plus a fixed mask.
func maskString(value string, visible int) string {
	if value == "" {
		return ""
	}
	if visible <= 0 {
		return "***"
	}
	if len(value) <= visible {
		return value
	}
	return value[:visible] + "***"
}
