package auth

import (
	"context"
	"os"
	"testing"
	"time"

	"backend/auditlog"
	"encore.dev/beta/errs"
	"github.com/golang-jwt/jwt/v5"
)

func init() {
	// Disable Encore-specific logging outside runtime so go test works.
	emergencyAuditLogFn = func(ctx context.Context, entry auditlog.Entry) error {
		return nil
	}
	emergencyLogger.Error = func(string, ...interface{}) {}
	emergencyLogger.Warn = func(string, ...interface{}) {}
	emergencyLogger.Info = func(string, ...interface{}) {}
}

func TestActivateEmergencyAccess(t *testing.T) {
	_ = os.Setenv("EMERGENCY_ACCESS_TOKEN", "test-emergency-token")
	_ = os.Setenv("EMERGENCY_JWT_SECRET", "test-secret")
	defer os.Unsetenv("EMERGENCY_ACCESS_TOKEN")
	defer os.Unsetenv("EMERGENCY_JWT_SECRET")

	t.Run("valid token returns access token", func(t *testing.T) {
		resp, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
			Token:  "test-emergency-token",
			UserID: "user-123",
		})
		if err != nil {
			t.Fatalf("expected no error, got %v", err)
		}
		if resp.AccessToken == "" {
			t.Fatal("expected access token")
		}
		if time.Until(resp.ExpiresAt) > 16*time.Minute || time.Until(resp.ExpiresAt) < 14*time.Minute {
			t.Fatalf("unexpected expiration: %v", resp.ExpiresAt)
		}

		claims, err := ValidateEmergencyToken(resp.AccessToken)
		if err != nil {
			t.Fatalf("expected valid emergency token, got %v", err)
		}
		if claims.Sub != "user-123" {
			t.Fatalf("expected user-123, got %s", claims.Sub)
		}
		if claims.Role != "super_admin" {
			t.Fatalf("expected super_admin, got %s", claims.Role)
		}
		if !claims.IsEmergency {
			t.Fatal("expected emergency claim")
		}
	})

	t.Run("invalid token returns permission denied", func(t *testing.T) {
		_, err := ActivateEmergencyAccess(context.Background(), &EmergencyAccessRequest{
			Token:  "wrong-token",
			UserID: "user-123",
		})
		if err == nil {
			t.Fatal("expected error")
		}
		apiErr, ok := err.(*errs.Error)
		if !ok || apiErr.Code != errs.PermissionDenied {
			t.Fatalf("expected permission denied, got %v", err)
		}
	})

	t.Run("expired token is rejected by ValidateEmergencyToken", func(t *testing.T) {
		expiredToken := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
			"sub":       "user-123",
			"emergency": true,
			"role":      "super_admin",
			"exp":       time.Now().Add(-1 * time.Hour).Unix(),
			"iat":       time.Now().Add(-2 * time.Hour).Unix(),
		})
		tokenString, err := expiredToken.SignedString([]byte("test-secret"))
		if err != nil {
			t.Fatalf("failed to sign expired token: %v", err)
		}

		_, err = ValidateEmergencyToken(tokenString)
		if err == nil {
			t.Fatal("expected error for expired token")
		}
	})
}
