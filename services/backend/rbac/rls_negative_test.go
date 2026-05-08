package rbac

import "testing"

func TestRLS_Negative_CrossTenantAccess(t *testing.T) {
	t.Skip("BYPASSRLS active — RLS not enforced for encore_backend. Re-enable after BYPASSRLS removal.")
	// When BYPASSRLS is removed and app.current_tenant is set per connection:
	// 1. Set app.current_tenant = 'tenant-a'
	// 2. Insert row with tenant_id = 'tenant-b'
	// 3. SELECT should return zero rows
}
