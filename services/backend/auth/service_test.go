package auth

import (
	"context"
	"strings"
	"testing"
	"time"
)

func setupTestTokenService() *TokenService {
	return NewTokenService(&Middleware{
		config: &AuthGatewayConfig{
			SupabaseURL:     "https://test.supabase.co",
			SupabaseAnonKey: "test-anon-key",
		},
	})
}

func unusedCtx() context.Context {
	return context.Background()
}

func TestTokenService_CreateTestRefreshToken(t *testing.T) {
	svc := setupTestTokenService()

	token, err := svc.CreateTestRefreshToken("user-1", "tenant-1", "admin", time.Now().Add(24*time.Hour))
	if err != nil {
		t.Fatalf("CreateTestRefreshToken() error = %v", err)
	}
	if token == "" {
		t.Fatal("CreateTestRefreshToken() returned empty token")
	}

	// Verify the token is stored
	record, exists := svc.refreshTokens[token]
	if !exists {
		t.Fatal("Created token not found in store")
	}
	if record.UserID != "user-1" {
		t.Errorf("UserID = %v, want %v", record.UserID, "user-1")
	}
	if record.TenantID != "tenant-1" {
		t.Errorf("TenantID = %v, want %v", record.TenantID, "tenant-1")
	}
	if record.Role != "admin" {
		t.Errorf("Role = %v, want %v", record.Role, "admin")
	}
}

func TestTokenService_RefreshToken_Success(t *testing.T) {
	svc := setupTestTokenService()
	ctx := context.Background()

	token, err := svc.CreateTestRefreshToken("user-1", "tenant-1", "admin", time.Now().Add(24*time.Hour))
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	resp, err := svc.RefreshToken(ctx, &RefreshRequest{RefreshToken: token})
	if err != nil {
		t.Fatalf("RefreshToken() error = %v", err)
	}
	if resp.AccessToken == "" {
		t.Error("AccessToken is empty")
	}
	if resp.RefreshToken == "" {
		t.Error("RefreshToken is empty")
	}
	if resp.TokenType != "Bearer" {
		t.Errorf("TokenType = %v, want Bearer", resp.TokenType)
	}

	// Original token should be marked as used
	record := svc.refreshTokens[token]
	if record.UsedAt == nil {
		t.Error("Original token should be marked as used")
	}
}

func TestTokenService_RefreshToken_EmptyToken(t *testing.T) {
	svc := setupTestTokenService()
	ctx := context.Background()

	_, err := svc.RefreshToken(ctx, &RefreshRequest{RefreshToken: ""})
	if err == nil {
		t.Fatal("RefreshToken() error = nil, want error")
	}

	authErr, ok := err.(*AuthError)
	if !ok {
		t.Fatalf("error type = %T, want *AuthError", err)
	}
	if authErr.StatusCode != 400 {
		t.Errorf("StatusCode = %d, want 400", authErr.StatusCode)
	}
}

func TestTokenService_RefreshToken_UnknownToken(t *testing.T) {
	svc := setupTestTokenService()
	ctx := context.Background()

	_, err := svc.RefreshToken(ctx, &RefreshRequest{RefreshToken: "unknown-token"})
	if err == nil {
		t.Fatal("RefreshToken() error = nil, want error")
	}

	authErr, ok := err.(*AuthError)
	if !ok {
		t.Fatalf("error type = %T, want *AuthError", err)
	}
	if authErr.StatusCode != 401 {
		t.Errorf("StatusCode = %d, want 401", authErr.StatusCode)
	}
}

func TestTokenService_RefreshToken_Revoked(t *testing.T) {
	svc := setupTestTokenService()
	ctx := context.Background()

	token, err := svc.CreateTestRefreshToken("user-1", "tenant-1", "admin", time.Now().Add(24*time.Hour))
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	// Revoke the token
	if err := svc.RevokeRefreshToken(ctx, token); err != nil {
		t.Fatalf("RevokeRefreshToken() error = %v", err)
	}

	_, err = svc.RefreshToken(ctx, &RefreshRequest{RefreshToken: token})
	if err == nil {
		t.Fatal("RefreshToken() error = nil, want error")
	}

	authErr, ok := err.(*AuthError)
	if !ok {
		t.Fatalf("error type = %T, want *AuthError", err)
	}
	if authErr.StatusCode != 401 {
		t.Errorf("StatusCode = %d, want 401", authErr.StatusCode)
	}
	if !strings.Contains(authErr.SafeMessage, "revoked") {
		t.Errorf("SafeMessage = %q, want contains 'revoked'", authErr.SafeMessage)
	}
}

func TestTokenService_RefreshToken_Replay(t *testing.T) {
	svc := setupTestTokenService()
	ctx := context.Background()

	token, err := svc.CreateTestRefreshToken("user-1", "tenant-1", "admin", time.Now().Add(24*time.Hour))
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	// First refresh should succeed
	_, err = svc.RefreshToken(ctx, &RefreshRequest{RefreshToken: token})
	if err != nil {
		t.Fatalf("first RefreshToken() error = %v", err)
	}

	// Second refresh should trigger replay detection
	_, err = svc.RefreshToken(ctx, &RefreshRequest{RefreshToken: token})
	if err == nil {
		t.Fatal("second RefreshToken() error = nil, want error")
	}

	authErr, ok := err.(*AuthError)
	if !ok {
		t.Fatalf("error type = %T, want *AuthError", err)
	}
	if authErr.StatusCode != 401 {
		t.Errorf("StatusCode = %d, want 401", authErr.StatusCode)
	}
	if !strings.Contains(authErr.SafeMessage, "already been used") {
		t.Errorf("SafeMessage = %q, want contains 'already been used'", authErr.SafeMessage)
	}

	// Token family should be revoked after replay detection
	record := svc.refreshTokens[token]
	if record.RevokedAt == nil {
		t.Error("Token family should be revoked after replay detection")
	}
}

func TestTokenService_RefreshToken_Expired(t *testing.T) {
	svc := setupTestTokenService()
	ctx := context.Background()

	token, err := svc.CreateTestRefreshToken("user-1", "tenant-1", "admin", time.Now().Add(-1*time.Hour))
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	_, err = svc.RefreshToken(ctx, &RefreshRequest{RefreshToken: token})
	if err == nil {
		t.Fatal("RefreshToken() error = nil, want error")
	}

	authErr, ok := err.(*AuthError)
	if !ok {
		t.Fatalf("error type = %T, want *AuthError", err)
	}
	if authErr.StatusCode != 401 {
		t.Errorf("StatusCode = %d, want 401", authErr.StatusCode)
	}
	if !authErr.RequiresRefresh {
		t.Error("RequiresRefresh = false, want true for expired token")
	}
}

func TestTokenService_RevokeRefreshToken(t *testing.T) {
	svc := setupTestTokenService()
	ctx := context.Background()

	token, err := svc.CreateTestRefreshToken("user-1", "tenant-1", "admin", time.Now().Add(24*time.Hour))
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	err = svc.RevokeRefreshToken(ctx, token)
	if err != nil {
		t.Fatalf("RevokeRefreshToken() error = %v", err)
	}

	record := svc.refreshTokens[token]
	if record.RevokedAt == nil {
		t.Error("RevokedAt is nil after revocation")
	}
}

func TestTokenService_RevokeRefreshToken_Unknown(t *testing.T) {
	svc := setupTestTokenService()
	ctx := context.Background()

	err := svc.RevokeRefreshToken(ctx, "unknown-token")
	if err == nil {
		t.Fatal("RevokeRefreshToken() error = nil, want error")
	}

	authErr, ok := err.(*AuthError)
	if !ok {
		t.Fatalf("error type = %T, want *AuthError", err)
	}
	if authErr.StatusCode != 404 {
		t.Errorf("StatusCode = %d, want 404", authErr.StatusCode)
	}
}

func TestTokenService_GenerateTokenPair(t *testing.T) {
	svc := setupTestTokenService()
	ctx := context.Background()

	pair, err := svc.generateTokenPair(ctx, "user-1", "tenant-1", "admin")
	if err != nil {
		t.Fatalf("generateTokenPair() error = %v", err)
	}
	if pair.AccessToken == "" {
		t.Error("AccessToken is empty")
	}
	if pair.RefreshToken == "" {
		t.Error("RefreshToken is empty")
	}
	if pair.TokenType != "Bearer" {
		t.Errorf("TokenType = %v, want Bearer", pair.TokenType)
	}

	// Refresh token should be stored
	record, exists := svc.refreshTokens[pair.RefreshToken]
	if !exists {
		t.Fatal("Generated refresh token not found in store")
	}
	if record.UserID != "user-1" {
		t.Errorf("UserID = %v, want %v", record.UserID, "user-1")
	}
}
