// Package abdm provides ABDM API client implementation.
package abdm

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"
)

var logRetryAttempt = func(attempt int, backoff time.Duration, err error) {
	safeInfo("retrying ABDM request",
		"attempt", attempt,
		"backoff", backoff,
		"error", err,
	)
}

// Client provides HTTP client for ABDM Gateway API.
type Client struct {
	config     *ABDMConfig
	httpClient *http.Client
	baseURL    *url.URL
}

// NewClient creates a new ABDM API client.
func NewClient(config *ABDMConfig) (*Client, error) {
	if config.GatewayURL == "" {
		return nil, fmt.Errorf("gateway URL is required")
	}
	if config.ClientID == "" || config.ClientSecret == "" {
		return nil, fmt.Errorf("client credentials are required")
	}

	baseURL, err := url.Parse(config.GatewayURL)
	if err != nil {
		return nil, fmt.Errorf("invalid gateway URL: %w", err)
	}

	timeout := config.RequestTimeout
	if timeout == 0 {
		timeout = 30 * time.Second
	}

	return &Client{
		config: config,
		httpClient: &http.Client{
			Timeout: timeout,
		},
		baseURL: baseURL,
	}, nil
}

// RequestOption is a functional option for API requests.
type RequestOption func(*requestConfig)

type requestConfig struct {
	headers map[string]string
	retries int
}

// WithHeader adds a custom header.
func WithHeader(key, value string) RequestOption {
	return func(cfg *requestConfig) {
		if cfg.headers == nil {
			cfg.headers = make(map[string]string)
		}
		cfg.headers[key] = value
	}
}

// WithRetries sets retry count for this request.
func WithRetries(n int) RequestOption {
	return func(cfg *requestConfig) {
		cfg.retries = n
	}
}

// doRequest performs an HTTP request against the ABDM gateway with retries and
// exponential backoff.
func (c *Client) doRequest(ctx context.Context, method, path string, body any, result any, opts ...RequestOption) error {
	return c.doRequestURL(ctx, method, c.baseURL.ResolveReference(&url.URL{Path: path}), body, result, opts...)
}

// doRequestURL performs an HTTP request to an absolute URL with retries and
// exponential backoff. It never mutates shared client state, so concurrent
// gateway calls and direct HIU pushes cannot be routed to each other's host.
func (c *Client) doRequestURL(ctx context.Context, method string, u *url.URL, body any, result any, opts ...RequestOption) error {
	cfg := &requestConfig{
		retries: c.config.MaxRetries,
	}
	if cfg.retries == 0 {
		cfg.retries = 3
	}
	for _, opt := range opts {
		opt(cfg)
	}

	var bodyBytes []byte
	if body != nil {
		var err error
		bodyBytes, err = json.Marshal(body)
		if err != nil {
			return fmt.Errorf("failed to marshal request body: %w", err)
		}
	}

	var lastErr error
	backoff := time.Second

	for attempt := 0; attempt <= cfg.retries; attempt++ {
		if attempt > 0 {
			logRetryAttempt(attempt, backoff, lastErr)
			select {
			case <-ctx.Done():
				return ctx.Err()
			case <-time.After(backoff):
			}
			backoff *= 2
			if backoff > 30*time.Second {
				backoff = 30 * time.Second
			}
		}

		// Fresh reader per attempt: a failed attempt may have consumed the previous one.
		var bodyReader io.Reader
		if bodyBytes != nil {
			bodyReader = bytes.NewReader(bodyBytes)
		}
		req, err := http.NewRequestWithContext(ctx, method, u.String(), bodyReader)
		if err != nil {
			return fmt.Errorf("failed to create request: %w", err)
		}

		// Set headers
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Accept", "application/json")
		req.Header.Set("X-Client-ID", c.config.ClientID)

		// Sign request if we have a body
		if bodyBytes != nil {
			signature := c.signRequest(bodyBytes)
			req.Header.Set("X-Signature", signature)
		}

		// Apply custom headers
		for k, v := range cfg.headers {
			req.Header.Set(k, v)
		}

		resp, err := c.httpClient.Do(req)
		if err != nil {
			lastErr = fmt.Errorf("request failed: %w", err)
			continue
		}

		respBody, err := io.ReadAll(resp.Body)
		_ = resp.Body.Close()
		if err != nil {
			lastErr = fmt.Errorf("failed to read response: %w", err)
			continue
		}

		// Success
		if resp.StatusCode >= 200 && resp.StatusCode < 300 {
			if result != nil && len(respBody) > 0 {
				if err := json.Unmarshal(respBody, result); err != nil {
					return fmt.Errorf("failed to unmarshal response: %w", err)
				}
			}
			return nil
		}

		// Response bodies can echo ABHA numbers, names or other PHI, so errors
		// carry only the status code; they are logged and must never reach clients.
		apiErr := &APIError{StatusCode: resp.StatusCode}

		// Don't retry certain status codes
		if resp.StatusCode == http.StatusBadRequest ||
			resp.StatusCode == http.StatusUnauthorized ||
			resp.StatusCode == http.StatusForbidden {
			return apiErr
		}

		lastErr = apiErr
	}

	return fmt.Errorf("max retries exceeded: %w", lastErr)
}

// APIError is a non-2xx ABDM response. It deliberately excludes the response
// body, which may contain PHI.
type APIError struct {
	StatusCode int
}

func (e *APIError) Error() string {
	return fmt.Sprintf("ABDM API error: status %d", e.StatusCode)
}

// signRequest creates HMAC signature for request authentication.
func (c *Client) signRequest(body []byte) string {
	h := hmac.New(sha256.New, []byte(c.config.ClientSecret))
	h.Write(body)
	return base64.StdEncoding.EncodeToString(h.Sum(nil))
}

// ABHA Operations

// CreateABHA initiates ABHA creation via ABDM gateway.
func (c *Client) CreateABHA(ctx context.Context, req *CreateABHARequest) (*CreateABHAResponse, error) {
	payload := map[string]any{
		"aadhaarNumber": req.AadhaarNumber,
		"mobile":        req.Mobile,
		"name":          req.Name,
		"gender":        req.Gender,
		"yearOfBirth":   req.YearOfBirth,
	}

	var result struct {
		TXNID       string `json:"txnId"`
		ABHANumber  string `json:"healthIdNumber,omitempty"`
		ABHAAddress string `json:"healthId,omitempty"`
		Status      string `json:"status,omitempty"`
	}

	if err := c.doRequest(ctx, http.MethodPost, "/v1/registration/aadhaar/create", payload, &result); err != nil {
		return nil, err
	}

	return &CreateABHAResponse{
		ABHANumber:  result.ABHANumber,
		ABHAAddress: result.ABHAAddress,
		Status:      result.Status,
		TXNID:       result.TXNID,
	}, nil
}

// SearchABHA searches for ABHA by mobile or ABHA number.
func (c *Client) SearchABHA(ctx context.Context, req *SearchABHARequest) (*SearchABHAResponse, error) {
	var path string
	var payload any

	switch {
	case req.ABHANumber != "":
		path = "/v1/search/exists"
		payload = map[string]string{
			"healthId": req.ABHANumber,
		}
	case req.Mobile != "":
		path = "/v1/search/byMobile"
		payload = map[string]string{
			"mobile": req.Mobile,
		}
	default:
		return nil, fmt.Errorf("either abha_number or mobile must be provided")
	}

	var result struct {
		Profiles []struct {
			HealthID       string `json:"healthId"`
			HealthIDNumber string `json:"healthIdNumber"`
			Name           string `json:"name"`
			Gender         string `json:"gender"`
			YearOfBirth    int    `json:"yearOfBirth"`
			Mobile         string `json:"mobile"`
			Email          string `json:"email,omitempty"`
			KYCVerified    bool   `json:"kycVerified"`
			Photo          string `json:"profilePhoto,omitempty"`
		} `json:"users,omitempty"`
		Exists bool `json:"exists,omitempty"`
	}

	if err := c.doRequest(ctx, http.MethodPost, path, payload, &result); err != nil {
		return nil, err
	}

	var profiles []ABHAProfile
	for _, p := range result.Profiles {
		profiles = append(profiles, ABHAProfile{
			ABHANumber:  p.HealthIDNumber,
			Name:        p.Name,
			Gender:      p.Gender,
			Mobile:      p.Mobile,
			Email:       strPtr(p.Email),
			PhotoURL:    strPtr(p.Photo),
			KYCVerified: p.KYCVerified,
		})
	}

	// Single result from exists check
	if len(profiles) == 0 && result.Exists && req.ABHANumber != "" {
		profiles = append(profiles, ABHAProfile{
			ABHANumber: req.ABHANumber,
		})
	}

	return &SearchABHAResponse{
		Profiles: profiles,
		Count:    len(profiles),
	}, nil
}

// GetABHAStatus checks the status of an ABHA.
func (c *Client) GetABHAStatus(ctx context.Context, abhaNumber string) (*ABHAStatusResponse, error) {
	var result struct {
		Status    string `json:"status"`
		KYCStatus string `json:"kycStatus"`
	}

	path := fmt.Sprintf("/v1/search/exists?healthId=%s", url.QueryEscape(abhaNumber))
	if err := c.doRequest(ctx, http.MethodGet, path, nil, &result); err != nil {
		return nil, err
	}

	return &ABHAStatusResponse{
		ABHANumber: abhaNumber,
		Status:     result.Status,
		KYCStatus:  result.KYCStatus,
	}, nil
}

// Consent Operations

// RequestConsent sends a consent request to ABDM gateway.
func (c *Client) RequestConsent(ctx context.Context, req *ConsentRequest) (*ConsentResponse, error) {
	requestID := generateRequestID()

	payload := map[string]any{
		"requestId": requestID,
		"timestamp": time.Now().UTC().Format(time.RFC3339),
		"consent": map[string]any{
			"purpose": map[string]any{
				"code":   req.Purpose.Code,
				"text":   req.Purpose.Text,
				"refUri": req.Purpose.RefURI,
			},
			"patient": map[string]string{
				"id": req.PatientID + c.config.CMSuffix,
			},
			"hiu": map[string]any{
				"id":   c.config.HIUID,
				"name": req.RequesterName,
			},
			"requester": map[string]any{
				"name": req.RequesterName,
				"identifier": map[string]string{
					"type":   "HIU",
					"value":  c.config.HIUID,
					"system": "https://abdm.gov.in",
				},
			},
			"hiTypes": req.HiTypes,
			"permission": map[string]any{
				"accessMode": req.AccessMode,
				"dateRange": map[string]string{
					"from": req.FromDate.UTC().Format(time.RFC3339),
					"to":   req.ToDate.UTC().Format(time.RFC3339),
				},
				"dataEraseAt": req.DataEraseAt.UTC().Format(time.RFC3339),
				"frequency": map[string]any{
					"unit":    req.Frequency.Unit,
					"value":   req.Frequency.Value,
					"repeats": req.Frequency.Repeats,
				},
			},
		},
	}

	var result struct {
		RequestID string `json:"requestId"`
	}

	if err := c.doRequest(ctx, http.MethodPost, "/v0.5/consent-requests/init", payload, &result); err != nil {
		return nil, err
	}

	return &ConsentResponse{
		RequestID: result.RequestID,
		Status:    ConsentStatusRequested,
	}, nil
}

// GetConsentStatus queries the status of a consent request from ABDM.
func (c *Client) GetConsentStatus(ctx context.Context, consentID string) (*ConsentStatusResponse, error) {
	requestID := generateRequestID()

	payload := map[string]any{
		"requestId": requestID,
		"timestamp": time.Now().UTC().Format(time.RFC3339),
		"consentId": consentID,
	}

	var result struct {
		RequestID      string `json:"requestId"`
		ConsentRequest struct {
			ConsentID string `json:"consentId"`
			Status    string `json:"status"`
		} `json:"consentRequest,omitempty"`
	}

	if err := c.doRequest(ctx, http.MethodPost, "/v0.5/consents/status", payload, &result); err != nil {
		return nil, err
	}

	status := ConsentStatus(result.ConsentRequest.Status)
	return &ConsentStatusResponse{
		Status:     status,
		ABDMStatus: result.ConsentRequest.Status,
	}, nil
}

// RevokeConsent sends a consent revocation request to ABDM.
func (c *Client) RevokeConsent(ctx context.Context, consentID string) error {
	requestID := generateRequestID()

	payload := map[string]any{
		"requestId": requestID,
		"timestamp": time.Now().UTC().Format(time.RFC3339),
		"consentId": consentID,
	}

	return c.doRequest(ctx, http.MethodPost, "/v0.5/consents/revoke", payload, nil)
}

// ConsentResponse represents the response from a consent request.
type ConsentResponse struct {
	RequestID string        `json:"request_id"`
	ConsentID string        `json:"consent_id,omitempty"`
	Status    ConsentStatus `json:"status"`
}

// HIP Data Push Operations

// PushHIPData sends encrypted health data directly to the HIU data push URL.
func (c *Client) PushHIPData(ctx context.Context, req HIPDataPushRequest) error {
	if req.TransactionID == "" {
		return fmt.Errorf("transaction ID is required")
	}
	if req.DataPushURL == "" {
		return fmt.Errorf("data push URL is required")
	}
	if err := ValidateDataPushURL(req.DataPushURL, c.config.DataPushAllowedHosts, c.config.RequireDataPushAllowlist); err != nil {
		return err
	}
	if len(req.Document) == 0 {
		return fmt.Errorf("document payload is required")
	}
	if req.KeyMaterial.DHPublicKey.KeyValue == "" || req.KeyMaterial.Nonce == "" {
		return fmt.Errorf("remote key material is required")
	}

	encryptedPayload, outboundKeyMaterial, err := EncryptHIPPayload(req.Document, req.KeyMaterial)
	if err != nil {
		return fmt.Errorf("failed to encrypt HIP payload: %w", err)
	}

	payload := map[string]any{
		"transactionId": req.TransactionID,
		"entries": []map[string]any{
			{
				"content":  base64.StdEncoding.EncodeToString(encryptedPayload.Ciphertext),
				"media":    "application/fhir+json",
				"checksum": encodeSHA256(req.Document),
			},
		},
		"keyMaterial": map[string]any{
			"cryptoAlg": outboundKeyMaterial.CryptoAlg,
			"curve":     outboundKeyMaterial.Curve,
			"dhPublicKey": map[string]any{
				"expiry":     outboundKeyMaterial.DHPublicKey.Expiry.UTC().Format(time.RFC3339),
				"parameters": outboundKeyMaterial.DHPublicKey.Parameters,
				"keyValue":   outboundKeyMaterial.DHPublicKey.KeyValue,
			},
			"nonce": outboundKeyMaterial.Nonce,
		},
	}

	return c.doDirectRequest(ctx, http.MethodPost, req.DataPushURL, payload, nil)
}

// Helper functions

func generateRequestID() string {
	return fmt.Sprintf("%d-%s", time.Now().UnixNano(), generateRandomString(8))
}

func generateRandomString(n int) string {
	const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	b := make([]byte, n)
	for i := range b {
		b[i] = letters[time.Now().UnixNano()%int64(len(letters))]
	}
	return string(b)
}

func (c *Client) doDirectRequest(ctx context.Context, method, rawURL string, body any, result any, opts ...RequestOption) error {
	targetURL, err := url.Parse(rawURL)
	if err != nil {
		return fmt.Errorf("invalid direct request URL: %w", err)
	}

	return c.doRequestURL(ctx, method, targetURL, body, result, opts...)
}

func encodeSHA256(data []byte) string {
	sum := sha256.Sum256(data)
	return base64.StdEncoding.EncodeToString(sum[:])
}

func strPtr(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}
