/**
 * API Clients Index
 * 
 * Domain-specific API clients generated from OpenAPI contracts.
 * Each client provides type-safe methods for interacting with API endpoints.
 * 
 * @module lib/api/clients
 * 
 * @example
 * ```typescript
 * import { createApiClient } from '@/lib/api';
 * import { createPatientsApi, createAppointmentsApi } from '@/lib/api/clients';
 * 
 * const api = createApiClient(supabase);
 * const patientsApi = createPatientsApi(api);
 * const appointmentsApi = createAppointmentsApi(api);
 * ```
 */

// Patient API
export {
  createPatientsApi,
  type PatientsApi,
} from './patients';

// Appointment API
export {
  createAppointmentsApi,
  type AppointmentsApi,
} from './appointments';

// Billing API
export {
  createBillingApi,
  type BillingApi,
} from './billing';

// Auth API
export {
  createAuthApi,
  type AuthApi,
} from './auth';

// Inventory API - Types exported from types.ts
export {
  createInventoryApi,
  type InventoryApi,
} from './inventory';

// Reports API - Types exported from types.ts
export {
  createReportsApi,
  type ReportsApi,
} from './reports';

// ABDM API - Types exported from types.ts
export {
  createAbdmApi,
  type AbdmApi,
} from './abdm';
