package auth

import (
	"context"
	"fmt"
	"os"
	"time"

	"backend/auditlog"
	"encore.dev/beta/errs"
	"encore.dev/rlog"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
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
	Error func(msg string, keysAndValues ...interface{})
	Warn  func(msg string, keysAndValues ...interface{})
	Info  func(msg string, keysAndValues ...interface{})
}{
	Error: rlog.Error,
	Warn:  rlog.Warn,
	Info:  rlog.Info,
}

// getEmergencyJWTSecret returns the secret used to sign emergency JWTs.
func getEmergencyJWTSecret() string {
	if secret := os.Getenv("EMERGENCY_JWT_SECRET"); secret != "" {
		return secret
	}
	if secrets.SupabaseJWTSecret != "" {
		return secrets.SupabaseJWTSecret
	}
	return os.Getenv("SUPABASE_JWT_SECRET")
}

// encore:api public path=/auth/emergency/access
// ActivateEmergencyAccess validates the emergency token and returns a short-lived emergency JWT.
func ActivateEmergencyAccess(ctx context.Context, req *EmergencyAccessRequest) (*EmergencyAccessResponse, error) {
	expectedToken := getEmergencyToken()
	if expectedToken == "" {
		emergencyLogger.Error("emergency access token not configured")
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "emergency access not configured",
		}
	}

	if req.Token != expectedToken {
		emergencyLogger.Warn("invalid emergency token attempt")
		return nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "invalid emergency token",
		}
	}

	if req.UserID == "" {
		return nil, &errs.Error{
			Code:    errs.InvalidArgument,
			Message: "user_id is required",
		}
	}

	secret := getEmergencyJWTSecret()
	if secret == "" {
		emergencyLogger.Error("emergency JWT secret not configured")
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "emergency JWT secret not configured",
		}
	}

	expiresAt := time.Now().Add(15 * time.Minute)
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub":       req.UserID,
		"emergency": true,
		"role":      "super_admin",
		"exp":       expiresAt.Unix(),
		"iat":       time.Now().Unix(),
	})

	accessToken, err := token.SignedString([]byte(secret))
	if err != nil {
		emergencyLogger.Error("failed to sign emergency token", "error", err.Error())
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "failed to generate emergency token",
		}
	}

	// Audit log
	userUUID, _ := uuid.Parse(req.UserID)
	_ = emergencyAuditLogFn(ctx, auditlog.Entry{
		UserID:       userUUID,
		Action:       "EMERGENCY_ACCESS_ACTIVATED",
		ResourceType: "auth",
		ResourceID:   userUUID,
		NewValues:    []byte(`{"source":"emergency_access"}`),
	})

	emergencyLogger.Info("emergency access activated",
		"user_id", maskString(req.UserID, 8),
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

	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(secret), nil
	})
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
