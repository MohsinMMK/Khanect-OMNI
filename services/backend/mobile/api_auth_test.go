package mobile

import (
	"testing"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

func TestExchangeDeviceToken_EmptyToken(t *testing.T) {
	svc := newTestService(&fakeQueryExecutor{})
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "provider")

	req := &ExchangeDeviceTokenRequest{TokenHash: ""}
	_, err := svc.ExchangeDeviceToken(ctx, req)
	if err == nil {
		t.Fatal("expected error for empty token_hash")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Fatalf("expected InvalidArgument, got %v", err)
	}
}

func TestExchangeDeviceToken_InvalidFormat(t *testing.T) {
	svc := newTestService(&fakeQueryExecutor{})
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "provider")

	req := &ExchangeDeviceTokenRequest{TokenHash: "abc!@#"}
	_, err := svc.ExchangeDeviceToken(ctx, req)
	if err == nil {
		t.Fatal("expected error for invalid token_hash format")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Fatalf("expected InvalidArgument, got %v", err)
	}
}

func TestExchangeDeviceToken_TooShort(t *testing.T) {
	svc := newTestService(&fakeQueryExecutor{})
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "provider")

	req := &ExchangeDeviceTokenRequest{TokenHash: "abc1234"}
	_, err := svc.ExchangeDeviceToken(ctx, req)
	if err == nil {
		t.Fatal("expected error for short token_hash")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.InvalidArgument {
		t.Fatalf("expected InvalidArgument, got %v", err)
	}
}

func TestExchangeDeviceToken_ValidToken(t *testing.T) {
	userID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440001")
	expiresAt := time.Now().Add(1 * time.Hour)
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = userID
			*(dest[1].(*time.Time)) = expiresAt
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", userID.String(), "provider")

	req := &ExchangeDeviceTokenRequest{TokenHash: "aabbccdd11223344"}
	resp, err := svc.ExchangeDeviceToken(ctx, req)
	if err != nil {
		t.Fatalf("ExchangeDeviceToken() error = %v", err)
	}
	if resp == nil || !resp.Valid {
		t.Fatal("expected valid token response")
	}
	if resp.ExpiresAt == nil || !resp.ExpiresAt.Equal(expiresAt) {
		t.Errorf("ExpiresAt = %v, want %v", resp.ExpiresAt, expiresAt)
	}
	if fakeDB.queryRowQuery == "" {
		t.Error("expected query to be executed")
	}
}

func TestExchangeDeviceToken_NotFound(t *testing.T) {
	svc := newTestService(&fakeQueryExecutor{})
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "provider")

	req := &ExchangeDeviceTokenRequest{TokenHash: "aabbccdd11223344"}
	resp, err := svc.ExchangeDeviceToken(ctx, req)
	if err != nil {
		t.Fatalf("ExchangeDeviceToken() error = %v", err)
	}
	if resp == nil || resp.Valid {
		t.Fatal("expected invalid token response")
	}
}

func TestExchangeDeviceToken_WrongUser(t *testing.T) {
	otherUserID := uuid.MustParse("550e8400-e29b-41d4-a716-446655440009")
	expiresAt := time.Now().Add(1 * time.Hour)
	fakeDB := &fakeQueryExecutor{
		queryRowResult: fakeRow{scanFn: func(dest ...any) error {
			*(dest[0].(*uuid.UUID)) = otherUserID
			*(dest[1].(*time.Time)) = expiresAt
			return nil
		}},
	}
	svc := newTestService(fakeDB)
	ctx := testContext("550e8400-e29b-41d4-a716-446655440000", "550e8400-e29b-41d4-a716-446655440001", "provider")

	req := &ExchangeDeviceTokenRequest{TokenHash: "aabbccdd11223344"}
	_, err := svc.ExchangeDeviceToken(ctx, req)
	if err == nil {
		t.Fatal("expected error for token belonging to different user")
	}
	e, ok := err.(*errs.Error)
	if !ok || e.Code != errs.PermissionDenied {
		t.Fatalf("expected PermissionDenied, got %v", err)
	}
}
