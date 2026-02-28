// Package jwt provides JWT security validation for the Khanect backend.
package jwt

import (
	"fmt"
	"net/url"
	"strings"
	"time"
)

// SecurityConfig holds all JWT security validation configuration.
type SecurityConfig struct {
	// ExpectedAudiences is the list of valid audiences (aud claim)
	ExpectedAudiences []string

	// ExpectedIssuer is the valid issuer (iss claim) - typically Supabase URL
	ExpectedIssuer string

	// ClockSkewTolerance is the allowed time difference between servers
	ClockSkewTolerance time.Duration

	// ReplayTTL is how long to keep JTI entries in the replay cache
	ReplayTTL time.Duration

	// RequiredTokenType is the expected token type (typ header)
	RequiredTokenType string

	// AllowedSigningAlgs is the list of allowed signing algorithms
	AllowedSigningAlgs []string

	// MaxTokenAge is the maximum acceptable token age (for iat validation)
	MaxTokenAge time.Duration
}

// DefaultSecurityConfig returns a SecurityConfig with sensible defaults.
func DefaultSecurityConfig() *SecurityConfig {
	return &SecurityConfig{
		ExpectedAudiences:  []string{"authenticated"},
		ExpectedIssuer:     "", // Must be set explicitly
		ClockSkewTolerance: 5 * time.Minute,
		ReplayTTL:          24 * time.Hour,
		RequiredTokenType:  "JWT",
		AllowedSigningAlgs: []string{"RS256", "ES256"},
		MaxTokenAge:        1 * time.Hour,
	}
}

// Validate checks if the configuration is valid.
func (c *SecurityConfig) Validate() error {
	if c == nil {
		return fmt.Errorf("security config is nil")
	}

	if len(c.ExpectedAudiences) == 0 {
		return fmt.Errorf("at least one expected audience is required")
	}

	if c.ExpectedIssuer == "" {
		return fmt.Errorf("expected issuer is required")
	}

	if err := c.ValidateIssuer(); err != nil {
		return err
	}

	if c.ClockSkewTolerance <= 0 {
		return fmt.Errorf("clock skew tolerance must be positive")
	}

	if c.ReplayTTL <= 0 {
		return fmt.Errorf("replay TTL must be positive")
	}

	if c.RequiredTokenType == "" {
		return fmt.Errorf("required token type is required")
	}

	if len(c.AllowedSigningAlgs) == 0 {
		return fmt.Errorf("at least one allowed signing algorithm is required")
	}

	if c.MaxTokenAge <= 0 {
		return fmt.Errorf("max token age must be positive")
	}

	return nil
}

// ValidateIssuer checks if the configured issuer is a valid URL.
func (c *SecurityConfig) ValidateIssuer() error {
	if c.ExpectedIssuer == "" {
		return fmt.Errorf("expected issuer is empty")
	}

	// Parse and validate as URL
	u, err := url.Parse(c.ExpectedIssuer)
	if err != nil {
		return fmt.Errorf("invalid issuer URL format: %w", err)
	}

	if u.Scheme != "https" {
		return fmt.Errorf("issuer must use HTTPS scheme")
	}

	if u.Host == "" {
		return fmt.Errorf("issuer must have a host")
	}

	return nil
}

// IsValidAudience checks if the given audience matches any expected audience.
func (c *SecurityConfig) IsValidAudience(aud string) bool {
	for _, expected := range c.ExpectedAudiences {
		if strings.EqualFold(aud, expected) {
			return true
		}
	}
	return false
}

// IsValidAudienceSlice checks if any of the given audiences matches expected.
func (c *SecurityConfig) IsValidAudienceSlice(audiences []string) bool {
	for _, aud := range audiences {
		if c.IsValidAudience(aud) {
			return true
		}
	}
	return false
}

// IsValidIssuer checks if the given issuer matches the expected issuer.
func (c *SecurityConfig) IsValidIssuer(iss string) bool {
	// Normalize by removing trailing slashes
	expected := strings.TrimSuffix(c.ExpectedIssuer, "/")
	actual := strings.TrimSuffix(iss, "/")
	return strings.EqualFold(actual, expected)
}

// IsAllowedSigningAlg checks if the algorithm is in the allowed list.
func (c *SecurityConfig) IsAllowedSigningAlg(alg string) bool {
	for _, allowed := range c.AllowedSigningAlgs {
		if strings.EqualFold(alg, allowed) {
			return true
		}
	}
	return false
}

// WithIssuer returns a new config with the specified issuer.
func (c *SecurityConfig) WithIssuer(issuer string) *SecurityConfig {
	newConfig := *c
	newConfig.ExpectedIssuer = issuer
	return &newConfig
}

// WithAudiences returns a new config with the specified audiences.
func (c *SecurityConfig) WithAudiences(audiences []string) *SecurityConfig {
	newConfig := *c
	newConfig.ExpectedAudiences = audiences
	return &newConfig
}

// WithClockSkew returns a new config with the specified clock skew tolerance.
func (c *SecurityConfig) WithClockSkew(tolerance time.Duration) *SecurityConfig {
	newConfig := *c
	newConfig.ClockSkewTolerance = tolerance
	return &newConfig
}
