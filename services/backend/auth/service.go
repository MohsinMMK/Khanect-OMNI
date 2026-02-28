// Package auth provides authentication services including token refresh.
package auth

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"time"

	"encore.dev/rlog"
)

// TokenPair represents an access token and refresh token pair.
type TokenPair struct {
	AccessToken  string    `json:"access_token"`
	RefreshToken string    `json:"refresh_token"`
	ExpiresAt    time.Time `json:"expires_at"`
	TokenType    string    `json:"token_type"`
}

// RefreshRequest represents a token refresh request.
type RefreshRequest struct {
	RefreshToken string `json:"refresh_token"`
}

// RefreshResponse represents a token refresh response.
type RefreshResponse struct {
	AccessToken  string    `json:"access_token"`
	RefreshToken string    `json:"refresh_token,omitempty"`
	ExpiresAt    time.Time `json:"expires_at"`
	TokenType    string    `json:"token_type"`
}

// TokenService provides token management functionality.
type TokenService struct {
	middleware      *Middleware
	refreshTokenTTL time.Duration
	accessTokenTTL  time.Duration
	// In a real implementation, this would connect to a database
	// to store and validate refresh tokens
	refreshTokens map[string]*RefreshTokenRecord
}

// RefreshTokenRecord stores refresh token metadata.
type RefreshTokenRecord struct {
	TokenHash string
	UserID    string
	TenantID  string
	Role      string
	IssuedAt  time.Time
	ExpiresAt time.Time
	RevokedAt *time.Time
	UsedAt    *time.Time
}

// NewTokenService creates a new token service.
func NewTokenService(middleware *Middleware) *TokenService {
	return &TokenService{
		middleware:      middleware,
		refreshTokenTTL: 7 * 24 * time.Hour, // 7 days
		accessTokenTTL:  15 * time.Minute,   // 15 minutes
		refreshTokens:   make(map[string]*RefreshTokenRecord),
	}
}

// RefreshToken validates a refresh token and issues new tokens.
func (s *TokenService) RefreshToken(ctx context.Context, req *RefreshRequest) (*RefreshResponse, error) {
	if req.RefreshToken == "" {
		return nil, NewAuthError(ErrMissingToken, 400, "Refresh token required")
	}

	// Validate the refresh token format
	record, err := s.validateRefreshToken(ctx, req.RefreshToken)
	if err != nil {
		rlog.Warn("Invalid refresh token attempt",
			"error", err.Error(),
		)
		return nil, NewAuthError(ErrInvalidTokenFormat, 401, "Invalid refresh token")
	}

	// Check if token is revoked
	if record.RevokedAt != nil {
		rlog.Warn("Attempted use of revoked refresh token",
			"user_id", maskString(record.UserID, 8),
		)
		return nil, NewAuthError(ErrInvalidTokenFormat, 401, "Token has been revoked")
	}

	// Check if token is already used (prevents replay)
	if record.UsedAt != nil {
		rlog.Warn("Attempted reuse of refresh token",
			"user_id", maskString(record.UserID, 8),
		)
		// Revoke the token family for security
		s.revokeTokenFamily(ctx, record)
		return nil, NewAuthError(ErrReplayDetected, 401, "Token has already been used")
	}

	// Check if token is expired
	if time.Now().After(record.ExpiresAt) {
		return nil, NewAuthError(ErrExpiredToken, 401, "Refresh token has expired").WithRefreshHint()
	}

	// Mark the old token as used (single-use policy)
	now := time.Now()
	record.UsedAt = &now

	// Generate new token pair
	newTokens, err := s.generateTokenPair(ctx, record.UserID, record.TenantID, record.Role)
	if err != nil {
		rlog.Error("Failed to generate new tokens",
			"error", err.Error(),
			"user_id", maskString(record.UserID, 8),
		)
		return nil, fmt.Errorf("failed to generate tokens: %w", err)
	}

	rlog.Info("Token refresh successful",
		"user_id", maskString(record.UserID, 8),
		"tenant_id", maskString(record.TenantID, 8),
	)

	return &RefreshResponse{
		AccessToken:  newTokens.AccessToken,
		RefreshToken: newTokens.RefreshToken,
		ExpiresAt:    newTokens.ExpiresAt,
		TokenType:    "Bearer",
	}, nil
}

// validateRefreshToken validates a refresh token and returns its record.
func (s *TokenService) validateRefreshToken(ctx context.Context, token string) (*RefreshTokenRecord, error) {
	// In a real implementation, this would:
	// 1. Hash the token
	// 2. Look up the hash in the database
	// 3. Return the record

	// For this implementation, we check our in-memory store
	record, exists := s.refreshTokens[token]
	if !exists {
		return nil, fmt.Errorf("token not found")
	}

	return record, nil
}

// revokeTokenFamily revokes all tokens in the same family.
func (s *TokenService) revokeTokenFamily(ctx context.Context, record *RefreshTokenRecord) {
	// In a real implementation, this would revoke all tokens
	// associated with this user session
	now := time.Now()
	record.RevokedAt = &now
}

// generateTokenPair generates a new access/refresh token pair.
func (s *TokenService) generateTokenPair(ctx context.Context, userID, tenantID, role string) (*TokenPair, error) {
	// Generate refresh token
	refreshToken, err := generateSecureToken(32)
	if err != nil {
		return nil, fmt.Errorf("failed to generate refresh token: %w", err)
	}

	// Store refresh token record
	now := time.Now()
	record := &RefreshTokenRecord{
		TokenHash: hashToken(refreshToken),
		UserID:    userID,
		TenantID:  tenantID,
		Role:      role,
		IssuedAt:  now,
		ExpiresAt: now.Add(s.refreshTokenTTL),
	}
	s.refreshTokens[refreshToken] = record

	// Generate access token (simplified - in real implementation would be a proper JWT)
	accessTokenClaims := map[string]interface{}{
		"sub":         userID,
		"iss":         s.middleware.config.SupabaseURL,
		"aud":         []string{s.middleware.config.SupabaseAnonKey},
		"exp":         now.Add(s.accessTokenTTL).Unix(),
		"iat":         now.Unix(),
		"jti":         generateTokenID(),
		"x-user-id":   userID,
		"x-tenant-id": tenantID,
		"x-role":      role,
	}

	accessToken, err := s.buildJWT(accessTokenClaims)
	if err != nil {
		return nil, fmt.Errorf("failed to build access token: %w", err)
	}

	return &TokenPair{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
		ExpiresAt:    now.Add(s.accessTokenTTL),
		TokenType:    "Bearer",
	}, nil
}

// buildJWT creates a simple JWT from claims (for testing purposes).
func (s *TokenService) buildJWT(claims map[string]interface{}) (string, error) {
	// In a real implementation, this would properly sign the JWT
	// For integration tests, we return a mock JWT structure
	header := map[string]string{
		"alg": "RS256",
		"typ": "JWT",
	}

	headerJSON, _ := json.Marshal(header)
	claimsJSON, _ := json.Marshal(claims)

	headerB64 := base64.RawURLEncoding.EncodeToString(headerJSON)
	claimsB64 := base64.RawURLEncoding.EncodeToString(claimsJSON)

	// Mock signature - in real implementation would be properly signed
	signature := base64.RawURLEncoding.EncodeToString([]byte("mock-signature"))

	return fmt.Sprintf("%s.%s.%s", headerB64, claimsB64, signature), nil
}

// generateSecureToken generates a cryptographically secure random token.
func generateSecureToken(length int) (string, error) {
	b := make([]byte, length)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return base64.URLEncoding.EncodeToString(b), nil
}

// generateTokenID generates a unique token ID.
func generateTokenID() string {
	b := make([]byte, 16)
	//nolint:errcheck // crypto/rand.Read never fails on modern systems
	rand.Read(b)
	return base64.RawURLEncoding.EncodeToString(b)[:22]
}

// hashToken creates a hash of a token for storage.
func hashToken(token string) string {
	// In a real implementation, this would use a proper hashing algorithm
	// like bcrypt or Argon2
	return base64.StdEncoding.EncodeToString([]byte(token))
}

// RevokeRefreshToken revokes a refresh token.
func (s *TokenService) RevokeRefreshToken(ctx context.Context, token string) error {
	record, exists := s.refreshTokens[token]
	if !exists {
		return NewAuthError(ErrInvalidTokenFormat, 404, "Token not found")
	}

	now := time.Now()
	record.RevokedAt = &now

	rlog.Info("Refresh token revoked",
		"user_id", maskString(record.UserID, 8),
	)

	return nil
}

// CreateTestRefreshToken creates a refresh token for testing purposes.
func (s *TokenService) CreateTestRefreshToken(userID, tenantID, role string, expiresAt time.Time) (string, error) {
	token, err := generateSecureToken(32)
	if err != nil {
		return "", err
	}

	now := time.Now()
	record := &RefreshTokenRecord{
		TokenHash: hashToken(token),
		UserID:    userID,
		TenantID:  tenantID,
		Role:      role,
		IssuedAt:  now,
		ExpiresAt: expiresAt,
	}
	s.refreshTokens[token] = record

	return token, nil
}
