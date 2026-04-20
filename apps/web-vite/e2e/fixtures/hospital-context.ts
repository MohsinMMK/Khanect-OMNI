import { uuid } from "../utils/test-data";

export interface HospitalContext {
  tenantId: string;
  tenantName: string;
  adminUserId: string;
  adminEmail: string;
}

/**
 * Generate a unique hospital context for tenant isolation tests.
 */
export function createHospitalContext(prefix = "test-hospital"): HospitalContext {
  const tenantId = uuid();
  return {
    tenantId,
    tenantName: `${prefix}-${tenantId.slice(0, 8)}`,
    adminUserId: uuid(),
    adminEmail: `admin-${tenantId.slice(0, 8)}@khanect.com`,
  };
}
