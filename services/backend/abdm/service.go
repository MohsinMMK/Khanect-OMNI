// Package abdm provides ABDM integration service.
package abdm

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"encore.dev"
	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/internal/requestctx"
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

var dbABDM = sqldb.NewDatabase("abdm", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// initService initializes the ABDM service.
var secrets struct {
	ABDMClientID     string
	ABDMClientSecret string
	ABDMCallbackKey  string
}

// initService is called on service startup.
func initService() (*Service, error) {
	production := isProductionEnvironment(encore.Meta().Environment.Type)
	config := &ABDMConfig{
		GatewayURL:               getEnv("ABDM_GATEWAY_URL", "https://dev.abdm.gov.in/api"),
		ClientID:                 secrets.ABDMClientID,
		ClientSecret:             secrets.ABDMClientSecret,
		CMSuffix:                 getEnv("ABDM_CM_SUFFIX", "@sbx"),
		EnableCallbackVerify:     resolveCallbackVerification(getEnv("ABDM_ENABLE_CALLBACK_VERIFY", "true"), production),
		HIPID:                    getEnv("ABDM_HIP_ID", ""),
		HIUID:                    getEnv("ABDM_HIU_ID", ""),
		CallbackBaseURL:          getEnv("ABDM_CALLBACK_BASE_URL", ""),
		RequestTimeout:           30 * time.Second,
		MaxRetries:               3,
		DataPushAllowedHosts:     ParseDataPushAllowedHosts(getEnv("ABDM_DATA_PUSH_ALLOWED_HOSTS", "")),
		RequireDataPushAllowlist: production,
	}
	if production && len(config.DataPushAllowedHosts) == 0 {
		safeError("ABDM_DATA_PUSH_ALLOWED_HOSTS is not set; HIP data pushes will be rejected")
	}

	client, err := NewClient(config)
	if err != nil {
		return nil, fmt.Errorf("failed to create ABDM client: %w", err)
	}

	security := NewSecurityManager(secrets.ABDMClientSecret, config.EnableCallbackVerify)
	if config.EnableCallbackVerify && secrets.ABDMCallbackKey != "" {
		if err := security.SetCallbackPublicKey(secrets.ABDMCallbackKey); err != nil {
			safeError("failed to set callback public key", "error", err)
		}
	}
	if config.EnableCallbackVerify && !security.HasVerificationKey() {
		safeError("no ABDM callback verification key configured; callbacks will be rejected")
	}

	return &Service{
		client:           client,
		repo:             NewRepository(dbABDM),
		security:         security,
		config:           config,
		linkTransactions: make(map[string]*linkTransaction),
	}, nil
}

// isProductionEnvironment reports whether the Encore environment is production.
func isProductionEnvironment(envType encore.EnvironmentType) bool {
	return envType == encore.EnvProduction
}

// resolveCallbackVerification decides whether ABDM callback signatures are
// verified. Anything other than an explicit "false" keeps verification on, and
// production never allows it to be disabled.
func resolveCallbackVerification(rawSetting string, production bool) bool {
	requested := !strings.EqualFold(strings.TrimSpace(rawSetting), "false")
	if !requested && production {
		safeError("ABDM_ENABLE_CALLBACK_VERIFY=false is ignored in production; callback verification stays enabled")
		return true
	}
	return requested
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

// HealthCheck returns the ABDM integration health status.
//
//encore:api public method=GET path=/abdm/health
func (s *Service) HealthCheck(ctx context.Context) (*ABDMHealthResponse, error) {
	service, err := getDefaultABDMService()
	if err != nil {
		return nil, &errs.Error{
			Code:    errs.Internal,
			Message: "failed to initialize ABDM service",
		}
	}

	return &ABDMHealthResponse{
		Status:               "healthy",
		GatewayURL:           service.config.GatewayURL,
		CallbackVerify:       service.config.EnableCallbackVerify,
		CallbackPublicKeySet: service.security.callbackPublicKey != nil,
		HIPID:                service.config.HIPID,
		HIUID:                service.config.HIUID,
		CallbackBaseURL:      service.config.CallbackBaseURL,
	}, nil
}

// ABDMHealthResponse represents the health check response.
type ABDMHealthResponse struct {
	Status               string `json:"status"`
	GatewayURL           string `json:"gateway_url"`
	CallbackVerify       bool   `json:"callback_verify"`
	CallbackPublicKeySet bool   `json:"callback_public_key_set"`
	HIPID                string `json:"hip_id,omitempty"`
	HIUID                string `json:"hiu_id,omitempty"`
	CallbackBaseURL      string `json:"callback_base_url,omitempty"`
}

// Helper methods

func (s *Service) extractTenantFromConsent(ctx context.Context, patientID string) uuid.UUID {
	if patientID == "" {
		return uuid.Nil
	}

	tenantID, err := s.repo.ResolveTenantByPatientReference(ctx, patientID)
	if err != nil {
		safeError("failed to resolve tenant from consent", "patient_ref_hash", HashSensitiveData(patientID), "error", err)
		return uuid.Nil
	}
	return tenantID
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	return requestctx.RequireTenantUUID(ctx)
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
