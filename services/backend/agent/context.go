package agent

import (
	"context"
	"fmt"
	"regexp"
	"strings"

	authctx "backend/auth"
	"backend/tenant"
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

// resolveIdentity returns the caller's identity. Agent endpoints are public
// (their raw handlers write compatibility error bodies themselves), so each
// handler authorizes the caller through this function: the identity comes from
// the authenticated user (EncoreAuthHandler's *UserContext, via
// bauth.UserContextFrom) and the tenant from that user, never from headers.
func resolveIdentity(ctx context.Context) (*Identity, error) {
	identity := &Identity{}

	if tc, ok := tenant.TenantContextFrom(ctx); ok && tc != nil {
		identity.TenantID = tc.TenantID
		identity.TenantName = tc.TenantName
	}

	if userCtx, ok := authctx.UserContextFrom(ctx); ok {
		if identity.TenantID == "" {
			identity.TenantID = userCtx.TenantID
		}
		identity.UserID = userCtx.UserID
		identity.Role = userCtx.Role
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
