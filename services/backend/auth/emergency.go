package auth

import (
	"context"
	"crypto/sha256"
	"crypto/subtle"
	"fmt"
	"os"
	"time"

	"backend/auditlog"
	"encore.dev/beta/errs"
	"encore.dev/rlog"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"golang.org/x/time/rate"
)

// EmergencyAccessRequest represents an emergency access activation request.
type EmergencyAccessRequest struct {
	Token  string `json:"token"`
	UserID string `json:"user_id"`
}

// EmergencyAccessResponse represents the response with the emergency JWT.
type EmergencyAccessResponse struct {
	AccessToken string    `json:"access_token"`
	ExpiresAt   time.Time `json:"expires_at"`
}

const (
	// emergencyTokenTTL bounds the lifetime of a break-glass JWT.
	emergencyTokenTTL = 15 * time.Minute

	// minEmergencyJWTSecretLength is the minimum HS256 key length (256 bits).
	minEmergencyJWTSecretLength = 32
)

// emergencyAttemptLimiter caps break-glass attempts per process. It is shared
// by every caller on purpose: the endpoint is public and pre-auth, so a
// per-caller key could be rotated by an attacker. Legitimate use is rare.
var emergencyAttemptLimiter = newEmergencyAttemptLimiter()

func newEmergencyAttemptLimiter() *rate.Limiter {
	// Five immediate attempts, then one every 12 seconds.
	return rate.NewLimiter(rate.Every(12*time.Second), 5)
}

// getEmergencyToken returns the pre-shared emergency token from environment.
func getEmergencyToken() string {
	if token := os.Getenv("EMERGENCY_ACCESS_TOKEN"); token != "" {
		return token
	}
	return os.Getenv("EMERGENCY_TOKEN")
}

// emergencyAuditLogFn is swappable for testing.
var emergencyAuditLogFn = func(ctx context.Context, entry auditlog.Entry) error {
	return auditlog.NewLogger(nil).Log(ctx, entry)
}

// emergencyLogger is swappable for testing.
var emergencyLogger = struct {
	Error func(msg string, keysAndValues ...any)
	Warn  func(msg string, keysAndValues ...any)
	Info  func(msg string, keysAndValues ...any)
}{
	Error: rlog.Error,
	Warn:  rlog.Warn,
	Info:  rlog.Info,
}

// getEmergencyJWTSecret returns the dedicated secret used to sign emergency JWTs.
//
// There is deliberately no fallback to the Supabase JWT secret: sharing that key
// would let anyone holding it mint super_admin break-glass tokens. The secret
// must be at least 256 bits and must differ from the Supabase secret; otherwise
// emergency access is disabled (empty string).
func getEmergencyJWTSecret() string {
	secret := os.Getenv("EMERGENCY_JWT_SECRET")
	if len(secret) < minEmergencyJWTSecretLength {
		return ""
	}
	if secret == secrets.SupabaseJWTSecret || secret == os.Getenv("SUPABASE_JWT_SECRET") {
		return ""
	}
	return secret
}

// constantTimeTokenEqual compares two secrets without leaking their contents
// or lengths through timing (both sides are hashed to a fixed size first).
func constantTimeTokenEqual(provided, expected string) bool {
	providedSum := sha256.Sum256([]byte(provided))
	expectedSum := sha256.Sum256([]byte(expected))
	return subtle.ConstantTimeCompare(providedSum[:], expectedSum[:]) == 1
}

// ActivateEmergencyAccess validates the emergency token and returns a short-lived emergency JWT.
//
// NOT EXPOSED: this function is not registered as an Encore endpoint (it never
// was; an earlier "// encore:api" comment was not a directive). Exposing it is
// a security decision, and emergency tokens carry no tenant, so the service
// guards would refuse them on every tenant-scoped endpoint until the
// break-glass flow decides how a tenant is chosen.
func ActivateEmergencyAccess(ctx context.Context, req *EmergencyAccessRequest) (*EmergencyAccessResponse, error) {
	if !emergencyAttemptLimiter.Allow() {
		emergencyLogger.Warn("emergency access rate limit exceeded")
		return nil, &errs.Error{
			Code:    errs.ResourceExhausted,
			Message: "too many emergency access attempts; retry later",
		}
	}

	expectedToken := getEmergencyToken()
	if expectedToken == "" {
		emergencyLogger.Error("emergency access token not configured")
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "emergency access not configured",
		}
	}

	if req == nil || !constantTimeTokenEqual(req.Token, expectedToken) {
		emergencyLogger.Warn("invalid emergency token attempt")
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "invalid emergency token",
		}
	}

	userUUID, err := uuid.Parse(req.UserID)
	if err != nil || userUUID == uuid.Nil {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "user_id must be a valid UUID",
		}
	}

	secret := getEmergencyJWTSecret()
	if secret == "" {
		emergencyLogger.Error("emergency JWT secret not configured (EMERGENCY_JWT_SECRET missing, too short, or reused)")
		return nil, &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: "emergency access not configured",
		}
	}

	now := time.Now()
	expiresAt := now.Add(emergencyTokenTTL)
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub":       userUUID.String(),
		"emergency": true,
		"role":      "super_admin",
		"exp":       expiresAt.Unix(),
		"iat":       now.Unix(),
	})

	accessToken, err := token.SignedString([]byte(secret))
	if err != nil {
		emergencyLogger.Error("failed to sign emergency token", "error", err.Error())
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "failed to generate emergency token",
		}
	}

	// Break-glass access without an audit trail is not allowed: if the audit
	// write fails the token is discarded.
	if err := emergencyAuditLogFn(ctx, auditlog.Entry{
		UserID:       userUUID,
		Action:       "EMERGENCY_ACCESS_ACTIVATED",
		ResourceType: "auth",
		ResourceID:   userUUID,
		NewValues:    []byte(`{"source":"emergency_access"}`),
	}); err != nil {
		emergencyLogger.Error("emergency access audit write failed; token withheld", "error", err.Error())
		return nil, &errs.Error{
			Code:    errs.Unavailable,
			Message: "emergency access temporarily unavailable",
		}
	}

	emergencyLogger.Info("emergency access activated",
		"user_id", maskString(userUUID.String(), 8),
	)

	return &EmergencyAccessResponse{
		AccessToken: accessToken,
		ExpiresAt:   expiresAt,
	}, nil
}

// ValidateEmergencyToken validates an emergency JWT and returns its claims.
func ValidateEmergencyToken(tokenString string) (*JWTClaims, error) {
	secret := getEmergencyJWTSecret()
	if secret == "" {
		return nil, fmt.Errorf("emergency JWT secret not configured")
	}

	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (any, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(secret), nil
	}, jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Alg()}))
	if err != nil {
		return nil, fmt.Errorf("invalid emergency token: %w", err)
	}
	if !token.Valid {
		return nil, fmt.Errorf("invalid emergency token")
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return nil, fmt.Errorf("invalid emergency claims")
	}

	emergency, _ := claims["emergency"].(bool)
	if !emergency {
		return nil, fmt.Errorf("not an emergency token")
	}

	exp, err := claims.GetExpirationTime()
	if err != nil {
		return nil, fmt.Errorf("invalid expiration claim: %w", err)
	}
	if exp == nil || exp.Before(time.Now()) {
		return nil, fmt.Errorf("emergency token has expired")
	}

	userID := getStringClaim(claims, "sub")
	if _, err := uuid.Parse(userID); err != nil {
		return nil, fmt.Errorf("invalid emergency subject")
	}
	role := getStringClaim(claims, "role")
	if role == "" {
		role = "super_admin"
	}

	return &JWTClaims{
		Sub:         userID,
		Role:        role,
		Exp:         exp.Unix(),
		TenantID:    "",
		IsEmergency: true,
	}, nil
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
