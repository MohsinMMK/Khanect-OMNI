export interface SignupTenant {
  id: string;
  name: string;
  slug: string;
}

export function getInitialSelectedTenant(tenants: SignupTenant[]): SignupTenant | null {
  if (tenants.length !== 1) {
    return null;
  }

  return tenants[0];
}

export function buildSignupMetadata(params: {
  fullName: string;
  tenantId: string;
}): {
  full_name: string;
  tenant_id: string;
} {
  return {
    full_name: params.fullName,
    tenant_id: params.tenantId,
  };
}
