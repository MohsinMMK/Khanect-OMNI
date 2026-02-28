/**
 * API Module - Barrel Export
 * 
 * Centralized API client for the Khanect Omni Health platform.
 * Provides type-safe HTTP client with automatic authentication,
 * token refresh, and error handling.
 * 
 * Features:
 * - Automatic Authorization header injection with JWT token
 * - Token refresh before expiry (5-minute buffer)
 * - 401 response handling with redirect to login
 * - Type-safe request/response handling
 * - Generated clients from OpenAPI contracts
 * 
 * @module lib/api
 * 
 * @example
 * ```typescript
 * // Client-side usage
 * import { createApiClient, createPatientsApi } from '@/lib/api';
 * 
 * const supabase = createClient();
 * const api = createApiClient(supabase);
 * const patientsApi = createPatientsApi(api);
 * 
 * const response = await patientsApi.list({ page: 1, limit: 20 });
 * if (response.error) {
 *   console.error('Failed:', response.error.message);
 * } else {
 *   console.log('Data:', response.data);
 * }
 * 
 * // Server-side usage
 * import { createServerApiClient, createPatientsApi } from '@/lib/api';
 * 
 * const session = await getSession();
 * const serverApi = createServerApiClient(session);
 * const patientsApi = createPatientsApi(serverApi);
 * const result = await patientsApi.get('pat_123');
 * ```
 */

// Core client exports
export {
  createApiClient,
  createServerApiClient,
  AuthFetchError,
  type ApiClient,
  type ApiRequestConfig,
  type ApiResponse,
  type ApiError,
  type HttpMethod,
} from './client';

// Shared types exports
export {
  // Common types
  type ApiResponseMeta,
  type PaginationParams,
  type PaginatedResponse,
  type SortOrder,
  
  // Domain enums
  type PatientStatus,
  type BloodGroup,
  type RelationshipType,
  type InsurancePolicyType,
  type AppointmentStatus,
  type InvoiceStatus,
  type PaymentMethod,
  type PaymentStatus,
  type InsuranceClaimStatus,
  type UserRole,
  type RecurrencePattern,
  
  // Patient types
  type Patient,
  type PatientDetail,
  type CreatePatientRequest,
  type UpdatePatientRequest,
  type ListPatientsParams,
  type PatientSearchRequest,
  type PaginatedPatientResponse,
  
  // Emergency contact types
  type EmergencyContact,
  type CreateEmergencyContactRequest,
  type UpdateEmergencyContactRequest,
  
  // Insurance types
  type InsurancePolicy,
  type CreateInsuranceRequest,
  type UpdateInsuranceRequest,
  
  // Vitals types
  type VitalSigns,
  type CreateVitalSignsRequest,
  type MedicalHistory,
  type AdmissionSummary,
  
  // Appointment types
  type Appointment,
  type AppointmentDetail,
  type CreateAppointmentRequest,
  type UpdateAppointmentRequest,
  type UpdateStatusRequest,
  type ListAppointmentsParams,
  type PaginatedAppointmentResponse,
  type RecurrencePatternDetails,
  type RecurrencePatternInput,
  type RecurringSeriesResponse,
  type CancelRecurringSeriesRequest,
  
  // Availability types
  type TimeSlot,
  type AvailabilityResponse,
  type MultiProviderAvailabilityRequest,
  
  // Schedule types
  type ScheduleTimelineEvent,
  type ScheduleTimelineResponse,
  type ScheduleTimelineParams,
  
  // Common domain types
  type StatusChange,
  type PatientSummary,
  type ProviderSummary,
  type AppointmentSummary,
  
  // Billing types
  type Invoice,
  type InvoiceDetail,
  type InvoiceItem,
  type CreateInvoiceItemRequest,
  type CreateInvoiceRequest,
  type UpdateInvoiceRequest,
  type CancelInvoiceRequest,
  type SendInvoiceRequest,
  type ListInvoicesParams,
  type PaginatedInvoiceResponse,
  type InvoiceStatusChange,
  
  // Payment types
  type Payment,
  type PaymentDetail,
  type InvoiceSummary,
  type RefundRecord,
  type CreatePaymentRequest,
  type RefundRequest,
  type ListPaymentsParams,
  type PaginatedPaymentResponse,
  
  // Insurance claim types
  type InsuranceClaim,
  type InsuranceClaimDetail,
  type ClaimDocument,
  type ClaimStatusChange,
  type CreateInsuranceClaimRequest,
  type UpdateInsuranceClaimRequest,
  type UpdateClaimStatusRequest,
  type ListInsuranceClaimsParams,
  type PaginatedInsuranceClaimResponse,
  
  // Billing report types
  type BillingSummaryReport,
  type BillingSummaryParams,
  
  // Auth types
  type LoginRequest,
  type LoginResponse,
  type RefreshRequest,
  type TokenRefreshResponse,
  type TokenVerifyResponse,
  type PasswordResetRequest,
  type PasswordResetConfirm,
  type ChangePasswordRequest,
  type User,
  type UserSummary,
  type UserProfile,
  type CreateUserRequest,
  type UpdateUserRequest,
  type UpdateProfileRequest,
  type ListUsersParams,
  type PaginatedUserResponse,
  type Role,
  type Session,
  
  // Check-in types
  type CheckInRequest,
} from './types';

// Domain-specific client factories
export {
  // Patient API
  createPatientsApi,
  type PatientsApi,
  
  // Appointment API
  createAppointmentsApi,
  type AppointmentsApi,
  
  // Billing API
  createBillingApi,
  type BillingApi,
  
  // Auth API
  createAuthApi,
  type AuthApi,
  
  // Inventory API
  createInventoryApi,
  type InventoryApi,
  
  // Reports API
  createReportsApi,
  type ReportsApi,
  
  // ABDM API
  createAbdmApi,
  type AbdmApi,
} from './clients';

// Legacy API exports (for backwards compatibility during migration)
export {
  apiRequest,
  apiGet,
  apiPost,
  apiPut,
  apiPatch,
  apiDelete,
  patientsApi as legacyPatientsApi,
  appointmentsApi as legacyAppointmentsApi,
  billingApi as legacyBillingApi,
  type ApiError as LegacyApiError,
  isApiError,
} from './client';
