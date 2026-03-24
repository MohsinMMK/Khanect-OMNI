// Package abdm provides ABDM integration service.
package abdm

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"sync"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/tenant"
)

// Service provides ABDM operations.
//
//encore:service
type Service struct {
	client           *Client
	repo             abhaRepository
	security         *SecurityManager
	config           *ABDMConfig
	linkTransactions map[string]*linkTransaction
	linkMu           sync.Mutex
}

func newABDMDatabase() *sqldb.Database {
	return sqldb.NewDatabase("abdm", sqldb.DatabaseConfig{
		Migrations: "./migrations",
	})
}

// initService initializes the ABDM service.
var secrets struct {
	ABDMClientID     string
	ABDMClientSecret string
	ABDMCallbackKey  string
}

// initService is called on service startup.
func initService() (*Service, error) {
	config := &ABDMConfig{
		GatewayURL:           getEnv("ABDM_GATEWAY_URL", "https://dev.abdm.gov.in/api"),
		ClientID:             secrets.ABDMClientID,
		ClientSecret:         secrets.ABDMClientSecret,
		CMSuffix:             getEnv("ABDM_CM_SUFFIX", "@sbx"),
		EnableCallbackVerify: getEnv("ABDM_ENABLE_CALLBACK_VERIFY", "true") == "true",
		HIPID:                getEnv("ABDM_HIP_ID", ""),
		HIUID:                getEnv("ABDM_HIU_ID", ""),
		CallbackBaseURL:      getEnv("ABDM_CALLBACK_BASE_URL", ""),
		RequestTimeout:       30 * time.Second,
		MaxRetries:           3,
	}

	client, err := NewClient(config)
	if err != nil {
		return nil, fmt.Errorf("failed to create ABDM client: %w", err)
	}

	security := NewSecurityManager(secrets.ABDMClientSecret, config.EnableCallbackVerify)
	if secrets.ABDMCallbackKey != "" {
		if err := security.SetCallbackPublicKey(secrets.ABDMCallbackKey); err != nil {
			safeWarn("failed to set callback public key", "error", err)
		}
	}

	return &Service{
		client:           client,
		repo:             NewRepository(newABDMDatabase()),
		security:         security,
		config:           config,
		linkTransactions: make(map[string]*linkTransaction),
	}, nil
}

var defaultABDMService = sync.OnceValues(initService)

func getDefaultABDMService() (*Service, error) {
	return defaultABDMService()
}

func writeABDMJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeABDMRawError(w http.ResponseWriter, err error) {
	var encoreErr *errs.Error
	if errors.As(err, &encoreErr) {
		writeABDMJSON(w, encoreErr.Code.HTTPStatus(), map[string]any{
			"code":    encoreErr.Code.String(),
			"message": encoreErr.Message,
			"details": encoreErr.Details,
		})
		return
	}

	safeError("unexpected ABDM raw handler error", "error", err)
	writeABDMJSON(w, http.StatusInternalServerError, map[string]any{
		"code":    errs.Internal.String(),
		"message": "internal error",
		"details": nil,
	})
}

func getDefaultABDMServiceForRaw(w http.ResponseWriter) (*Service, bool) {
	service, err := getDefaultABDMService()
	if err != nil {
		safeError("failed to initialize ABDM service", "error", err)
		writeABDMRawError(w, &errs.Error{
			Code:    errs.Internal,
			Message: "failed to initialize ABDM service",
		})
		return nil, false
	}
	return service, true
}

// Helper methods

func (s *Service) extractTenantFromConsent(ctx context.Context, patientID string) uuid.UUID {
	if patientID == "" {
		return uuid.Nil
	}

	tenantID, err := s.repo.ResolveTenantByPatientReference(ctx, patientID)
	if err != nil {
		safeError("failed to resolve tenant from consent", "patient_id", patientID, "error", err)
		return uuid.Nil
	}
	return tenantID
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{
			Code:    errs.PermissionDenied,
			Message: "tenant context required",
		}
	}
	return uuid.Parse(tenantID)
}

func getUserID(ctx context.Context) uuid.UUID {
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}

func getEnv(key, defaultValue string) string {
	if value, ok := os.LookupEnv(key); ok && value != "" {
		return value
	}
	return defaultValue
}

func derefKeyMaterial(keyMaterial *KeyMaterial) KeyMaterial {
	if keyMaterial == nil {
		return KeyMaterial{}
	}
	return *keyMaterial
}

// InitService is exported for Encore service initialization.
var _ = initService
