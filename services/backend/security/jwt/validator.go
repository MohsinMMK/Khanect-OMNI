// Package jwt provides JWT security validation for the Khanect backend.
package jwt

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

// ValidationError represents a specific validation failure.
type ValidationError struct {
	Field   string
	Reason  string
	Details string
}

// Error implements the error interface.
func (e *ValidationError) Error() string {
	return fmt.Sprintf("validation failed for %s: %s", e.Field, e.Reason)
}

// TokenHeader represents the JWT header.
type TokenHeader struct {
	Algorithm   string `json:"alg"`
	Type        string `json:"typ"`
	KeyID       string `json:"kid"`
	ContentType string `json:"cty,omitempty"`
}

// SecurityValidator handles JWT security claim validation.
type SecurityValidator struct {
	config      *SecurityConfig
	replayCache ReplayCache
	eventLogger SecurityEventLogger
}

// NewSecurityValidator creates a new security validator.
func NewSecurityValidator(config *SecurityConfig, cache ReplayCache, logger SecurityEventLogger) (*SecurityValidator, error) {
	if config == nil {
		return nil, fmt.Errorf("security config is required")
	}
	if err := config.Validate(); err != nil {
		return nil, fmt.Errorf("invalid security config: %w", err)
	}
	if cache == nil {
		return nil, fmt.Errorf("replay cache is required")
	}
	if logger == nil {
		logger = &NoOpEventLogger{}
	}

	return &SecurityValidator{
		config:      config,
		replayCache: cache,
		eventLogger: logger,
	}, nil
}

// ValidationResult contains the outcome of token validation.
type ValidationResult struct {
	Valid           bool
	Claims          map[string]interface{}
	Header          *TokenHeader
	TokenID         string
	ValidationError *ValidationError
}

// ValidateToken performs comprehensive security validation on a JWT.
func (v *SecurityValidator) ValidateToken(ctx context.Context, token string, correlationID string) (*ValidationResult, error) {
	result := &ValidationResult{
		Valid:  false,
		Claims: make(map[string]interface{}),
	}

	// Parse header and payload (without verifying signature - that's done separately)
	header, payload, err := v.parseTokenParts(token)
	if err != nil {
		v.logSecurityEvent(ctx, "token_parse_failed", correlationID, err.Error(), token)
		result.ValidationError = &ValidationError{
			Field:   "token",
			Reason:  "parse failed",
			Details: "malformed JWT structure",
		}
		return result, nil
	}

	result.Header = header

	// Validate token type header
	if err := v.validateTokenType(header); err != nil {
		v.logSecurityEvent(ctx, "token_type_invalid", correlationID, err.Error(), token)
		result.ValidationError = err
		return result, nil
	}

	// Validate signing algorithm
	if err := v.validateAlgorithm(header); err != nil {
		v.logSecurityEvent(ctx, "algorithm_invalid", correlationID, err.Error(), token)
		result.ValidationError = err
		return result, nil
	}

	// Validate key ID presence
	if err := v.validateKeyID(header); err != nil {
		v.logSecurityEvent(ctx, "kid_missing", correlationID, err.Error(), token)
		result.ValidationError = err
		return result, nil
	}

	// Parse claims
	claims, err := v.parseClaims(payload)
	if err != nil {
		v.logSecurityEvent(ctx, "claims_parse_failed", correlationID, err.Error(), token)
		result.ValidationError = &ValidationError{
			Field:   "claims",
			Reason:  "parse failed",
			Details: "invalid claims JSON",
		}
		return result, nil
	}
	result.Claims = claims

	// Validate issuer (iss)
	if err := v.validateIssuer(claims); err != nil {
		v.logSecurityEvent(ctx, "issuer_invalid", correlationID, err.Error(), token)
		result.ValidationError = err
		return result, nil
	}

	// Validate audience (aud)
	if err := v.validateAudience(claims); err != nil {
		v.logSecurityEvent(ctx, "audience_invalid", correlationID, err.Error(), token)
		result.ValidationError = err
		return result, nil
	}

	// Validate issued at (iat)
	if err := v.validateIssuedAt(claims, correlationID); err != nil {
		v.logSecurityEvent(ctx, "issued_at_invalid", correlationID, err.Error(), token)
		result.ValidationError = err
		return result, nil
	}

	// Validate not before (nbf)
	if err := v.validateNotBefore(claims, correlationID); err != nil {
		v.logSecurityEvent(ctx, "not_before_invalid", correlationID, err.Error(), token)
		result.ValidationError = err
		return result, nil
	}

	// Validate expiration (exp)
	if err := v.validateExpiration(claims, correlationID); err != nil {
		v.logSecurityEvent(ctx, "token_expired", correlationID, err.Error(), token)
		result.ValidationError = err
		return result, nil
	}

	// Validate and check replay (jti)
	jti, validationErr := v.validateAndCheckReplay(ctx, claims, correlationID)
	if validationErr != nil {
		v.logSecurityEvent(ctx, "replay_detected", correlationID, validationErr.Error(), token)
		result.ValidationError = validationErr
		return result, nil
	}
	result.TokenID = jti

	result.Valid = true
	v.logSecurityEvent(ctx, "token_validated", correlationID, "success", token)
	return result, nil
}

// parseTokenParts splits and decodes the JWT header and payload.
func (v *SecurityValidator) parseTokenParts(token string) (*TokenHeader, string, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return nil, "", fmt.Errorf("invalid JWT format: expected 3 parts, got %d", len(parts))
	}

	// Decode header
	headerJSON, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return nil, "", fmt.Errorf("failed to decode header: %w", err)
	}

	var header TokenHeader
	if err := json.Unmarshal(headerJSON, &header); err != nil {
		return nil, "", fmt.Errorf("failed to parse header: %w", err)
	}

	// Decode payload
	payloadJSON, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return nil, "", fmt.Errorf("failed to decode payload: %w", err)
	}

	return &header, string(payloadJSON), nil
}

// parseClaims decodes the claims from JSON.
func (v *SecurityValidator) parseClaims(payload string) (map[string]interface{}, error) {
	var claims map[string]interface{}
	if err := json.Unmarshal([]byte(payload), &claims); err != nil {
		return nil, err
	}
	return claims, nil
}

// validateTokenType checks the typ header.
func (v *SecurityValidator) validateTokenType(header *TokenHeader) *ValidationError {
	if header.Type == "" {
		return &ValidationError{
			Field:   "typ",
			Reason:  "missing",
			Details: "token type header is required",
		}
	}

	if !strings.EqualFold(header.Type, v.config.RequiredTokenType) {
		return &ValidationError{
			Field:   "typ",
			Reason:  "mismatch",
			Details: fmt.Sprintf("expected %s, got %s", v.config.RequiredTokenType, header.Type),
		}
	}
	return nil
}

// validateAlgorithm checks the alg header against allowed algorithms.
func (v *SecurityValidator) validateAlgorithm(header *TokenHeader) *ValidationError {
	if header.Algorithm == "" {
		return &ValidationError{
			Field:   "alg",
			Reason:  "missing",
			Details: "algorithm header is required",
		}
	}

	if !v.config.IsAllowedSigningAlg(header.Algorithm) {
		return &ValidationError{
			Field:   "alg",
			Reason:  "not allowed",
			Details: fmt.Sprintf("algorithm %s is not in allowed list", header.Algorithm),
		}
	}

	// Reject "none" algorithm explicitly
	if strings.EqualFold(header.Algorithm, "none") {
		return &ValidationError{
			Field:   "alg",
			Reason:  "forbidden",
			Details: "'none' algorithm is not allowed",
		}
	}

	return nil
}

// validateKeyID ensures kid is present.
func (v *SecurityValidator) validateKeyID(header *TokenHeader) *ValidationError {
	if header.KeyID == "" {
		return &ValidationError{
			Field:   "kid",
			Reason:  "missing",
			Details: "key ID header is required",
		}
	}
	return nil
}

// validateIssuer checks the iss claim.
func (v *SecurityValidator) validateIssuer(claims map[string]interface{}) *ValidationError {
	iss, ok := claims["iss"].(string)
	if !ok || iss == "" {
		return &ValidationError{
			Field:   "iss",
			Reason:  "missing",
			Details: "issuer claim is required",
		}
	}

	if !v.config.IsValidIssuer(iss) {
		return &ValidationError{
			Field:   "iss",
			Reason:  "mismatch",
			Details: "issuer does not match expected value",
		}
	}
	return nil
}

// validateAudience checks the aud claim.
func (v *SecurityValidator) validateAudience(claims map[string]interface{}) *ValidationError {
	audRaw, ok := claims["aud"]
	if !ok {
		return &ValidationError{
			Field:   "aud",
			Reason:  "missing",
			Details: "audience claim is required",
		}
	}

	var audiences []string
	switch aud := audRaw.(type) {
	case string:
		audiences = []string{aud}
	case []interface{}:
		for _, a := range aud {
			if s, ok := a.(string); ok {
				audiences = append(audiences, s)
			}
		}
	case []string:
		audiences = aud
	default:
		return &ValidationError{
			Field:   "aud",
			Reason:  "invalid type",
			Details: "audience must be a string or array of strings",
		}
	}

	if len(audiences) == 0 {
		return &ValidationError{
			Field:   "aud",
			Reason:  "empty",
			Details: "audience claim cannot be empty",
		}
	}

	if !v.config.IsValidAudienceSlice(audiences) {
		return &ValidationError{
			Field:   "aud",
			Reason:  "mismatch",
			Details: "audience does not match any expected value",
		}
	}
	return nil
}

// validateIssuedAt checks the iat claim with clock skew tolerance.
func (v *SecurityValidator) validateIssuedAt(claims map[string]interface{}, correlationID string) *ValidationError {
	iatRaw, ok := claims["iat"]
	if !ok {
		return &ValidationError{
			Field:   "iat",
			Reason:  "missing",
			Details: "issued at claim is required",
		}
	}

	iat, err := parseNumericDate(iatRaw)
	if err != nil {
		return &ValidationError{
			Field:   "iat",
			Reason:  "invalid format",
			Details: "issued at must be a numeric timestamp",
		}
	}

	// Check if token was issued in the future (with clock skew tolerance)
	now := time.Now().UTC()
	if iat.After(now.Add(v.config.ClockSkewTolerance)) {
		return &ValidationError{
			Field:   "iat",
			Reason:  "future timestamp",
			Details: "token issued in the future",
		}
	}

	// Check if token is too old (optional freshness check)
	if now.Sub(iat) > v.config.MaxTokenAge {
		return &ValidationError{
			Field:   "iat",
			Reason:  "too old",
			Details: "token exceeds maximum age",
		}
	}

	return nil
}

// validateNotBefore checks the nbf claim with clock skew tolerance.
func (v *SecurityValidator) validateNotBefore(claims map[string]interface{}, correlationID string) *ValidationError {
	nbfRaw, ok := claims["nbf"]
	if !ok {
		// nbf is optional, so absence is not an error
		return nil
	}

	nbf, err := parseNumericDate(nbfRaw)
	if err != nil {
		return &ValidationError{
			Field:   "nbf",
			Reason:  "invalid format",
			Details: "not before must be a numeric timestamp",
		}
	}

	// Check if token is not yet valid (with clock skew tolerance)
	now := time.Now().UTC()
	if now.Before(nbf.Add(-v.config.ClockSkewTolerance)) {
		return &ValidationError{
			Field:   "nbf",
			Reason:  "not yet valid",
			Details: "token not valid until " + nbf.Format(time.RFC3339),
		}
	}

	return nil
}

// validateExpiration checks the exp claim with clock skew tolerance.
func (v *SecurityValidator) validateExpiration(claims map[string]interface{}, correlationID string) *ValidationError {
	expRaw, ok := claims["exp"]
	if !ok {
		return &ValidationError{
			Field:   "exp",
			Reason:  "missing",
			Details: "expiration claim is required",
		}
	}

	exp, err := parseNumericDate(expRaw)
	if err != nil {
		return &ValidationError{
			Field:   "exp",
			Reason:  "invalid format",
			Details: "expiration must be a numeric timestamp",
		}
	}

	// Check if token is expired (with clock skew tolerance for early expiration)
	now := time.Now().UTC()
	if now.After(exp.Add(v.config.ClockSkewTolerance)) {
		return &ValidationError{
			Field:   "exp",
			Reason:  "expired",
			Details: "token expired at " + exp.Format(time.RFC3339),
		}
	}

	return nil
}

// validateAndCheckReplay validates jti and checks for replay attacks.
func (v *SecurityValidator) validateAndCheckReplay(ctx context.Context, claims map[string]interface{}, correlationID string) (string, *ValidationError) {
	jtiRaw, ok := claims["jti"]
	if !ok {
		return "", &ValidationError{
			Field:   "jti",
			Reason:  "missing",
			Details: "JWT ID claim is required for replay protection",
		}
	}

	jti, ok := jtiRaw.(string)
	if !ok || jti == "" {
		return "", &ValidationError{
			Field:   "jti",
			Reason:  "invalid",
			Details: "JWT ID must be a non-empty string",
		}
	}

	// Check for replay
	isReplay, err := v.replayCache.IsReplay(ctx, jti)
	if err != nil {
		return "", &ValidationError{
			Field:   "jti",
			Reason:  "check failed",
			Details: "failed to check replay cache",
		}
	}

	if isReplay {
		return "", &ValidationError{
			Field:   "jti",
			Reason:  "replay detected",
			Details: "token has already been used",
		}
	}

	// Mark as used
	if err := v.replayCache.MarkUsed(ctx, jti, v.config.ReplayTTL); err != nil {
		return "", &ValidationError{
			Field:   "jti",
			Reason:  "mark failed",
			Details: "failed to mark token as used",
		}
	}

	return jti, nil
}

// logSecurityEvent logs a security event.
func (v *SecurityValidator) logSecurityEvent(ctx context.Context, eventType, correlationID, details string, token string) {
	// Mask token for logging
	maskedToken := ""
	if len(token) > 20 {
		maskedToken = token[:10] + "..." + token[len(token)-5:]
	}

	v.eventLogger.LogEvent(ctx, SecurityEvent{
		Timestamp:     time.Now().UTC(),
		EventType:     eventType,
		CorrelationID: correlationID,
		Details:       details,
		MaskedToken:   maskedToken,
	})
}

// parseNumericDate parses a numeric date from various formats.
func parseNumericDate(v interface{}) (time.Time, error) {
	switch n := v.(type) {
	case float64:
		return time.Unix(int64(n), 0).UTC(), nil
	case int64:
		return time.Unix(n, 0).UTC(), nil
	case int:
		return time.Unix(int64(n), 0).UTC(), nil
	case json.Number:
		i, err := n.Int64()
		if err != nil {
			return time.Time{}, err
		}
		return time.Unix(i, 0).UTC(), nil
	default:
		return time.Time{}, fmt.Errorf("unsupported date format: %T", v)
	}
}
