package agent

import (
	"context"
	"fmt"
	"regexp"
	"strings"

	authctx "backend/auth"
	"backend/tenant"
	encauth "encore.dev/beta/auth"
)

type Identity struct {
	TenantID    string
	TenantName  string
	TenantSlug  string
	UserID      string
	Role        string
	Permissions []string
}

var tenantSlugSanitizer = regexp.MustCompile(`[^a-z0-9]+`)

func resolveIdentity(ctx context.Context) (*Identity, error) {
	identity := &Identity{}

	if tc, ok := tenant.TenantContextFrom(ctx); ok && tc != nil {
		identity.TenantID = tc.TenantID
		identity.TenantName = tc.TenantName
	}

	if userCtx, ok := authctx.UserContextFrom(ctx); ok && userCtx != nil {
		if identity.TenantID == "" {
			identity.TenantID = userCtx.TenantID
		}
		identity.UserID = userCtx.UserID
		identity.Role = userCtx.Role
	}

	if claims := authctx.GetClaims(ctx); claims != nil {
		if identity.TenantID == "" {
			identity.TenantID = claims.TenantID
		}
		if identity.UserID == "" {
			identity.UserID = claims.UserID
		}
		if identity.Role == "" {
			identity.Role = claims.Role
		}
	}

	if data, ok := safeEncoreAuthData(); ok && data != nil {
		m := *data
		if identity.TenantID == "" {
			identity.TenantID, _ = m["tenant_id"].(string)
		}
		if identity.TenantName == "" {
			identity.TenantName, _ = m["tenant_name"].(string)
		}
		if identity.Role == "" {
			identity.Role, _ = m["role"].(string)
		}
		if identity.UserID == "" {
			identity.UserID, _ = m["user_id"].(string)
		}
	}

	if identity.UserID == "" {
		if uid, ok := safeEncoreUserID(); ok {
			identity.UserID = string(uid)
		}
	}

	if identity.TenantID == "" {
		return nil, fmt.Errorf("tenant context required")
	}

	compatRole := NormalizeCompatRole(identity.Role)
	identity.Role = string(compatRole)
	identity.Permissions = permissionsForCompatRole(compatRole)
	identity.TenantSlug = slugifyTenant(identity.TenantName, identity.TenantID)

	return identity, nil
}

func slugifyTenant(name, fallback string) string {
	source := strings.ToLower(strings.TrimSpace(name))
	if source == "" {
		source = fallback
	}
	source = tenantSlugSanitizer.ReplaceAllString(source, "-")
	source = strings.Trim(source, "-")
	if source == "" {
		return "tenant"
	}
	return source
}

func safeEncoreAuthData() (data *map[string]interface{}, ok bool) {
	defer func() {
		if recover() != nil {
			data = nil
			ok = false
		}
	}()

	raw := encauth.Data()
	if raw == nil {
		return nil, false
	}

	typed, typedOK := raw.(*map[string]interface{})
	if !typedOK {
		return nil, false
	}
	return typed, true
}

func safeEncoreUserID() (uid encauth.UID, ok bool) {
	defer func() {
		if recover() != nil {
			uid = ""
			ok = false
		}
	}()
	return encauth.UserID()
}
