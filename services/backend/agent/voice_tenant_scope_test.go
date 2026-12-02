package agent

import (
	"context"
	"errors"
	"testing"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	authctx "backend/auth"
	"backend/tenant"
)

// voiceCallerContext builds the request context resolveIdentity reads.
func voiceCallerContext(tenantID uuid.UUID, userID, role string) context.Context {
	ctx := tenant.WithTenantContext(context.Background(), &tenant.TenantContext{TenantID: tenantID.String()})
	return authctx.WithUserContext(ctx, &authctx.UserContext{
		UserID:   userID,
		TenantID: tenantID.String(),
		Role:     role,
	})
}

func requireVoiceSessionState(t *testing.T, manager *VoiceSessionManager, sessionID uuid.UUID, want SessionState) {
	t.Helper()
	session, err := manager.GetSession(context.Background(), sessionID)
	if err != nil {
		t.Fatalf("GetSession() error = %v", err)
	}
	if session == nil {
		t.Fatal("session disappeared")
	}
	if session.State != want {
		t.Fatalf("session state = %s, want %s", session.State, want)
	}
}

func TestVoiceSessionManager_TenantScopedLookupAndCleanup(t *testing.T) {
	manager := NewVoiceSessionManager(NewRepository(testDB))
	ctx := context.Background()
	ownerTenant := uuid.New()
	otherTenant := uuid.New()
	// RLS (if enforced for this role) is pinned to the owning tenant, so only
	// the SQL tenant_id filter can hide the row from the other tenant.
	setTestTenant(t, ctx, testDB, ownerTenant)

	session, err := manager.CreateSession(ctx, ownerTenant, uuid.New().String(), "corr-scope", nil)
	if err != nil {
		t.Fatalf("CreateSession() error = %v", err)
	}

	foreign, err := manager.GetSessionForTenant(ctx, otherTenant, session.SessionID)
	if err != nil {
		t.Fatalf("GetSessionForTenant(other) error = %v", err)
	}
	if foreign != nil {
		t.Fatal("GetSessionForTenant returned another tenant's session")
	}

	own, err := manager.GetSessionForTenant(ctx, ownerTenant, session.SessionID)
	if err != nil {
		t.Fatalf("GetSessionForTenant(owner) error = %v", err)
	}
	if own == nil || own.TenantID != ownerTenant {
		t.Fatalf("GetSessionForTenant(owner) = %+v, want owner's session", own)
	}

	if err := manager.CleanupSessionForTenant(ctx, otherTenant, session.SessionID, "cross_tenant"); err != nil {
		t.Fatalf("CleanupSessionForTenant(other) error = %v", err)
	}
	requireVoiceSessionState(t, manager, session.SessionID, SessionStateConnecting)

	if err := manager.CleanupSessionForTenant(ctx, ownerTenant, session.SessionID, "owner_end"); err != nil {
		t.Fatalf("CleanupSessionForTenant(owner) error = %v", err)
	}
	requireVoiceSessionState(t, manager, session.SessionID, SessionStateDisconnected)
}

func TestEndLiveKitSession_TenantAndOwnerScoping(t *testing.T) {
	manager := NewVoiceSessionManager(NewRepository(testDB))
	svc := &Service{voiceSessionManager: manager}
	ownerTenant := uuid.New()
	otherTenant := uuid.New()
	ownerID := uuid.New().String()
	setTestTenant(t, context.Background(), testDB, ownerTenant)

	newSession := func(t *testing.T) uuid.UUID {
		t.Helper()
		session, err := manager.CreateSession(context.Background(), ownerTenant, ownerID, "corr-end", nil)
		if err != nil {
			t.Fatalf("CreateSession() error = %v", err)
		}
		return session.SessionID
	}
	end := func(ctx context.Context, sessionID string) (*EndLiveKitSessionResponse, error) {
		return svc.EndLiveKitSession(ctx, &EndLiveKitSessionRequest{SessionID: sessionID})
	}

	t.Run("unauthenticated caller is rejected", func(t *testing.T) {
		sessionID := newSession(t)
		_, err := end(context.Background(), sessionID.String())
		if errs.Code(err) != errs.PermissionDenied {
			t.Fatalf("error = %v, want PermissionDenied", err)
		}
		requireVoiceSessionState(t, manager, sessionID, SessionStateConnecting)
	})

	t.Run("caller without user id is rejected", func(t *testing.T) {
		sessionID := newSession(t)
		_, err := end(voiceCallerContext(ownerTenant, "", "patient"), sessionID.String())
		if errs.Code(err) != errs.PermissionDenied {
			t.Fatalf("error = %v, want PermissionDenied", err)
		}
		requireVoiceSessionState(t, manager, sessionID, SessionStateConnecting)
	})

	t.Run("other tenant cannot end the session", func(t *testing.T) {
		sessionID := newSession(t)
		resp, err := end(voiceCallerContext(otherTenant, ownerID, "admin"), sessionID.String())
		if err != nil || resp == nil || !resp.Success {
			t.Fatalf("EndLiveKitSession() = (%v, %v), want indistinguishable no-op success", resp, err)
		}
		requireVoiceSessionState(t, manager, sessionID, SessionStateConnecting)
	})

	t.Run("same-tenant non-owner patient is forbidden", func(t *testing.T) {
		sessionID := newSession(t)
		_, err := end(voiceCallerContext(ownerTenant, uuid.New().String(), "patient"), sessionID.String())
		if errs.Code(err) != errs.PermissionDenied {
			t.Fatalf("error = %v, want PermissionDenied", err)
		}
		requireVoiceSessionState(t, manager, sessionID, SessionStateConnecting)
	})

	t.Run("same-tenant non-owner provider is forbidden", func(t *testing.T) {
		sessionID := newSession(t)
		_, err := end(voiceCallerContext(ownerTenant, uuid.New().String(), "provider"), sessionID.String())
		if errs.Code(err) != errs.PermissionDenied {
			t.Fatalf("error = %v, want PermissionDenied", err)
		}
		requireVoiceSessionState(t, manager, sessionID, SessionStateConnecting)
	})

	t.Run("owner ends own session", func(t *testing.T) {
		sessionID := newSession(t)
		resp, err := end(voiceCallerContext(ownerTenant, ownerID, "patient"), sessionID.String())
		if err != nil || !resp.Success {
			t.Fatalf("EndLiveKitSession() = (%v, %v)", resp, err)
		}
		requireVoiceSessionState(t, manager, sessionID, SessionStateDisconnected)
	})

	t.Run("same-tenant admin may end the session", func(t *testing.T) {
		sessionID := newSession(t)
		resp, err := end(voiceCallerContext(ownerTenant, uuid.New().String(), "admin"), sessionID.String())
		if err != nil || !resp.Success {
			t.Fatalf("EndLiveKitSession() = (%v, %v)", resp, err)
		}
		requireVoiceSessionState(t, manager, sessionID, SessionStateDisconnected)
	})

	t.Run("ending an already ended session is idempotent", func(t *testing.T) {
		sessionID := newSession(t)
		ctx := voiceCallerContext(ownerTenant, ownerID, "patient")
		for i := 0; i < 2; i++ {
			resp, err := end(ctx, sessionID.String())
			if err != nil || !resp.Success {
				t.Fatalf("EndLiveKitSession() #%d = (%v, %v)", i, resp, err)
			}
		}
	})

	t.Run("invalid session id", func(t *testing.T) {
		for _, id := range []string{"", "not-a-uuid"} {
			_, err := end(voiceCallerContext(ownerTenant, ownerID, "patient"), id)
			var apiErr *errs.Error
			if !errors.As(err, &apiErr) || apiErr.Code != errs.InvalidArgument {
				t.Fatalf("session_id %q: error = %v, want InvalidArgument", id, err)
			}
		}
	})
}

func TestCanEndVoiceSession(t *testing.T) {
	session := &VoiceSession{UserID: "owner"}
	tests := []struct {
		name     string
		identity *Identity
		want     bool
	}{
		{name: "owner", identity: &Identity{UserID: "owner", Role: "patient"}, want: true},
		{name: "admin", identity: &Identity{UserID: "someone", Role: "admin"}, want: true},
		{name: "super_admin", identity: &Identity{UserID: "someone", Role: "super_admin"}, want: true},
		{name: "provider", identity: &Identity{UserID: "someone", Role: "provider"}, want: false},
		{name: "staff", identity: &Identity{UserID: "someone", Role: "staff"}, want: false},
		{name: "empty user", identity: &Identity{UserID: "", Role: "admin"}, want: false},
		{name: "nil identity", identity: nil, want: false},
	}
	for _, tt := range tests {
		if got := canEndVoiceSession(tt.identity, session); got != tt.want {
			t.Errorf("%s: canEndVoiceSession() = %v, want %v", tt.name, got, tt.want)
		}
	}
	if canEndVoiceSession(&Identity{UserID: "owner"}, nil) {
		t.Error("nil session must not be endable")
	}
}
