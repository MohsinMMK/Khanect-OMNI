/**
 * API Types - Generated from OpenAPI Contracts
 * 
 * This file contains shared TypeScript types generated from the Phase 05 OpenAPI specs:
 * - patients
 * - appointments
 * - billing
 * - auth
 * 
 * @module lib/api/types
 * @generated From OpenAPI 3.1.0 contracts
 */

// ============================================================================
// Common / Shared Types
// ============================================================================

/** HTTP methods supported by the API */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Standard API error response */
export interface ApiError {
  code: string;
  message: string;
  status?: number;
  details?: Record<string, unknown>;
}

/** Pagination parameters for list endpoints */
export interface PaginationParams {
  page?: number;
  limit?: number;
  [key: string]: string | number | boolean | undefined | null | string[];
}

/** Standard paginated response wrapper */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** API response metadata */
export interface ApiResponseMeta {
  status: number;
  timestamp: number;
  requestId?: string;
}

/** Generic API response wrapper */
export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
  meta: ApiResponseMeta;
}

/** Sort order for queries */
export type SortOrder = 'asc' | 'desc';

/** Patient status values */
export type PatientStatus = 'active' | 'discharged' | 'transferred' | 'deceased';

/** Blood group types */
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

/** Relationship types for emergency contacts */
export type RelationshipType = 'spouse' | 'parent' | 'child' | 'sibling' | 'friend' | 'other';

/** Insurance policy types */
export type InsurancePolicyType = 'individual' | 'family' | 'corporate' | 'senior_citizen' | 'critical_illness';

/** Appointment status values */
export type AppointmentStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

/** Invoice status values */
export type InvoiceStatus = 'draft' | 'sent' | 'partial' | 'paid' | 'overdue' | 'cancelled' | 'refunded';

/** Payment methods */
export type PaymentMethod = 'cash' | 'card' | 'upi' | 'bank_transfer' | 'insurance' | 'wallet' | 'other';

/** Payment status values */
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

/** Insurance claim status values */
export type InsuranceClaimStatus = 'draft' | 'submitted' | 'pending' | 'approved' | 'rejected' | 'resubmitted' | 'closed';

/** User roles */
export type UserRole = 'admin' | 'provider' | 'staff' | 'patient';

/** Recurrence patterns */
export type RecurrencePattern = 'daily' | 'weekly' | 'monthly';

// ============================================================================
// Patient Types
// ============================================================================

/** Patient entity */
export interface Patient {
  id: string;
  tenantId: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  phone?: string;
  email?: string;
  address?: string;
  bloodGroup?: BloodGroup;
  allergies?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  medicalRecordNumber?: string;
  status: PatientStatus;
  createdAt: string;
  updatedAt: string;
}

/** Patient with full details */
export interface PatientDetail extends Patient {
  emergencyContacts: EmergencyContact[];
  insurance: InsurancePolicy[];
  medicalHistory?: MedicalHistory;
  currentAdmission?: AdmissionSummary;
  recentAppointments?: AppointmentSummary[];
}

/** Request to create a patient */
export interface CreatePatientRequest {
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  phone?: string;
  email?: string;
  address?: string;
  bloodGroup?: BloodGroup;
  allergies?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

/** Request to update a patient */
export interface UpdatePatientRequest {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  phone?: string;
  email?: string;
  address?: string;
  bloodGroup?: BloodGroup;
  allergies?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  status?: PatientStatus;
}

/** Query parameters for listing patients */
export interface ListPatientsParams extends PaginationParams {
  q?: string;
  bloodGroup?: BloodGroup;
  wardId?: string;
  status?: PatientStatus;
  dateOfBirthFrom?: string;
  dateOfBirthTo?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'lastName' | 'firstName';
  sortOrder?: SortOrder;
}

/** Request for advanced patient search */
export interface PatientSearchRequest {
  query?: string;
  phone?: string;
  email?: string;
  bloodGroup?: BloodGroup;
  dateOfBirthRange?: {
    from?: string;
    to?: string;
  };
  medicalRecordNumber?: string;
}

/** Paginated patient response */
export type PaginatedPatientResponse = PaginatedResponse<Patient>;

// ============================================================================
// Emergency Contact Types
// ============================================================================

/** Emergency contact entity */
export interface EmergencyContact {
  id: string;
  patientId: string;
  name: string;
  phone: string;
  email?: string;
  relationship: RelationshipType;
  address?: string;
  isPrimary: boolean;
  createdAt: string;
}

/** Request to create emergency contact */
export interface CreateEmergencyContactRequest {
  name: string;
  phone: string;
  email?: string;
  relationship: RelationshipType;
  address?: string;
  isPrimary?: boolean;
}

/** Request to update emergency contact */
export interface UpdateEmergencyContactRequest {
  name?: string;
  phone?: string;
  email?: string;
  relationship?: RelationshipType;
  address?: string;
  isPrimary?: boolean;
}

// ============================================================================
// Insurance Types
// ============================================================================

/** Insurance policy entity */
export interface InsurancePolicy {
  id: string;
  patientId: string;
  provider: string;
  policyNumber: string;
  policyType: InsurancePolicyType;
  coverageAmount?: number;
  validFrom: string;
  validUntil: string;
  isPrimary: boolean;
  isActive: boolean;
  notes?: string;
  createdAt: string;
}

/** Request to create insurance policy */
export interface CreateInsuranceRequest {
  provider: string;
  policyNumber: string;
  policyType: InsurancePolicyType;
  coverageAmount?: number;
  validFrom: string;
  validUntil: string;
  isPrimary?: boolean;
  notes?: string;
}

/** Request to update insurance policy */
export interface UpdateInsuranceRequest {
  provider?: string;
  policyNumber?: string;
  policyType?: InsurancePolicyType;
  coverageAmount?: number;
  validFrom?: string;
  validUntil?: string;
  isPrimary?: boolean;
  isActive?: boolean;
  notes?: string;
}

// ============================================================================
// Vital Signs Types
// ============================================================================

/** Vital signs entity */
export interface VitalSigns {
  id: string;
  patientId: string;
  recordedAt: string;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  bmi?: number;
  recordedBy: string;
  notes?: string;
}

/** Request to create vital signs */
export interface CreateVitalSignsRequest {
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  notes?: string;
}

// ============================================================================
// Medical History Types
// ============================================================================

/** Medical history information */
export interface MedicalHistory {
  conditions?: string[];
  medications?: string[];
  allergies?: string[];
  surgeries?: string[];
  familyHistory?: string[];
}

/** Admission summary */
export interface AdmissionSummary {
  admissionId: string;
  wardId: string;
  wardName: string;
  bedId: string;
  bedNumber: string;
  admittedAt: string;
  admittingDoctor: string;
  diagnosis: string;
  status: 'admitted' | 'discharged' | 'transferred';
}

// ============================================================================
// Appointment Types
// ============================================================================

/** Appointment entity */
export interface Appointment {
  id: string;
  tenantId: string;
  patientId: string;
  providerId: string;
  scheduledAt: string;
  durationMinutes: number;
  endsAt?: string;
  status: AppointmentStatus;
  notes?: string;
  reason?: string;
  isRecurring: boolean;
  seriesId?: string | null;
  checkedInAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Appointment with full details */
export interface AppointmentDetail extends Appointment {
  patient: PatientSummary;
  provider: ProviderSummary;
  recurrence?: RecurrencePatternDetails;
  statusHistory: StatusChange[];
}

/** Request to create an appointment */
export interface CreateAppointmentRequest {
  patientId: string;
  providerId: string;
  scheduledAt: string;
  durationMinutes: number;
  reason?: string;
  notes?: string;
  status?: 'scheduled' | 'confirmed';
  recurrence?: RecurrencePatternInput;
}

/** Request to update an appointment */
export interface UpdateAppointmentRequest {
  scheduledAt?: string;
  durationMinutes?: number;
  providerId?: string;
  notes?: string;
  reason?: string;
}

/** Request to update appointment status */
export interface UpdateStatusRequest {
  status: AppointmentStatus;
  reason?: string;
  notes?: string;
}

/** Query parameters for listing appointments */
export interface ListAppointmentsParams extends PaginationParams {
  patientId?: string;
  providerId?: string;
  status?: AppointmentStatus[];
  from?: string;
  to?: string;
  departmentId?: string;
}

/** Paginated appointment response */
export type PaginatedAppointmentResponse = PaginatedResponse<Appointment>;

// ============================================================================
// Recurrence Types
// ============================================================================

/** Recurrence pattern details */
export interface RecurrencePatternDetails {
  pattern: RecurrencePattern;
  interval: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
  endDate?: string;
  occurrences?: number;
}

/** Input for recurrence pattern */
export interface RecurrencePatternInput {
  pattern: RecurrencePattern;
  interval: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
  endDate?: string;
  occurrences?: number;
}

/** Response for recurring series */
export interface RecurringSeriesResponse {
  seriesId: string;
  recurrence: RecurrencePatternDetails;
  appointments: Appointment[];
  totalAppointments: number;
}

/** Cancel recurring series request */
export interface CancelRecurringSeriesRequest {
  cancelOption: 'this_only' | 'this_and_following' | 'all';
  reason?: string;
}

// ============================================================================
// Availability Types
// ============================================================================

/** Time slot for availability */
export interface TimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  reason?: 'AVAILABLE' | 'BOOKED' | 'BLOCKED' | 'OUTSIDE_HOURS';
}

/** Availability response */
export interface AvailabilityResponse {
  providerId: string;
  date: string;
  slots: TimeSlot[];
  workingHours?: {
    start: string;
    end: string;
  };
}

/** Request for multi-provider availability check */
export interface MultiProviderAvailabilityRequest {
  providerIds?: string[];
  departmentId?: string;
  date: string;
  duration?: number;
}

// ============================================================================
// Schedule Types
// ============================================================================

/** Schedule timeline event */
export interface ScheduleTimelineEvent {
  id: string;
  kind: 'appointment' | 'task';
  tenantId: string;
  startsAt: string;
  endsAt: string;
  status: string;
  title: string;
  notes?: string;
  patientId?: string;
  providerId?: string;
  assigneeId?: string;
}

/** Schedule timeline response */
export interface ScheduleTimelineResponse {
  data: ScheduleTimelineEvent[];
  total: number;
  from: string;
  to: string;
  limit: number;
  offset: number;
}

/** Query parameters for schedule timeline */
export interface ScheduleTimelineParams {
  from: string;
  to: string;
  providerId?: string;
  patientId?: string;
  status?: AppointmentStatus[];
}

// ============================================================================
// Status Change Types
// ============================================================================

/** Status change record */
export interface StatusChange {
  status: string;
  previousStatus?: string;
  changedAt: string;
  changedBy: string;
  reason?: string;
}

// ============================================================================
// Summary Types
// ============================================================================

/** Patient summary (minimal info) */
export interface PatientSummary {
  id: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

/** Provider summary (minimal info) */
export interface ProviderSummary {
  id: string;
  fullName: string;
  department?: string;
}

/** Appointment summary (minimal info) */
export interface AppointmentSummary {
  id: string;
  scheduledAt: string;
  providerName: string;
  department: string;
  status: AppointmentStatus;
  reason: string;
}

// ============================================================================
// Billing Types
// ============================================================================

/** Invoice entity */
export interface Invoice {
  id: string;
  tenantId: string;
  invoiceNumber: string;
  patientId: string;
  patientName?: string;
  invoiceDate: string;
  dueDate: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: InvoiceStatus;
  currency: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/** Invoice with full details */
export interface InvoiceDetail extends Invoice {
  items: InvoiceItem[];
  patient: PatientSummary;
  payments: Payment[];
  statusHistory: InvoiceStatusChange[];
}

/** Invoice line item */
export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxPercent: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
}

/** Request to create invoice item */
export interface CreateInvoiceItemRequest {
  description: string;
  quantity: number;
  unitPrice: number;
  taxPercent?: number;
  discountAmount?: number;
}

/** Request to create invoice */
export interface CreateInvoiceRequest {
  patientId: string;
  invoiceDate: string;
  dueDate: string;
  items: CreateInvoiceItemRequest[];
  currency?: string;
  notes?: string;
  discountAmount?: number;
}

/** Request to update invoice */
export interface UpdateInvoiceRequest {
  invoiceDate?: string;
  dueDate?: string;
  items?: CreateInvoiceItemRequest[];
  notes?: string;
  discountAmount?: number;
}

/** Request to cancel invoice */
export interface CancelInvoiceRequest {
  reason?: string;
}

/** Request to send invoice */
export interface SendInvoiceRequest {
  sendMethod?: 'email' | 'sms' | 'whatsapp' | 'print';
  recipientEmail?: string;
}

/** Query parameters for listing invoices */
export interface ListInvoicesParams extends PaginationParams {
  patientId?: string;
  status?: InvoiceStatus[];
  fromDate?: string;
  toDate?: string;
  minAmount?: number;
  maxAmount?: number;
  invoiceNumber?: string;
}

/** Paginated invoice response */
export type PaginatedInvoiceResponse = PaginatedResponse<Invoice>;

/** Invoice status change record */
export interface InvoiceStatusChange {
  status: string;
  previousStatus?: string;
  changedAt: string;
  changedBy: string;
  reason?: string;
}

// ============================================================================
// Payment Types
// ============================================================================

/** Payment entity */
export interface Payment {
  id: string;
  tenantId: string;
  invoiceId: string;
  patientId: string;
  patientName?: string;
  amount: number;
  method: PaymentMethod;
  transactionId?: string;
  paymentDate: string;
  status: PaymentStatus;
  refundAmount: number;
  refundReason?: string;
  notes?: string;
  createdAt: string;
}

/** Payment with full details */
export interface PaymentDetail extends Payment {
  invoice: InvoiceSummary;
  refundHistory?: RefundRecord[];
}

/** Invoice summary for payment */
export interface InvoiceSummary {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  balanceDue: number;
}

/** Refund record */
export interface RefundRecord {
  amount: number;
  reason: string;
  refundedAt: string;
  refundedBy: string;
}

/** Request to record payment */
export interface CreatePaymentRequest {
  invoiceId: string;
  amount: number;
  method: PaymentMethod;
  transactionId?: string;
  paymentDate: string;
  notes?: string;
}

/** Request to refund payment */
export interface RefundRequest {
  amount: number;
  reason: string;
}

/** Query parameters for listing payments */
export interface ListPaymentsParams extends PaginationParams {
  invoiceId?: string;
  patientId?: string;
  method?: PaymentMethod;
  fromDate?: string;
  toDate?: string;
}

/** Paginated payment response */
export type PaginatedPaymentResponse = PaginatedResponse<Payment>;

// ============================================================================
// Insurance Claim Types
// ============================================================================

/** Insurance claim entity */
export interface InsuranceClaim {
  id: string;
  tenantId: string;
  claimNumber: string;
  patientId: string;
  invoiceId: string;
  insuranceProviderId: string;
  claimAmount: number;
  approvedAmount?: number;
  status: InsuranceClaimStatus;
  submittedAt?: string;
  approvedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/** Insurance claim with full details */
export interface InsuranceClaimDetail extends InsuranceClaim {
  patient: PatientSummary;
  invoice: InvoiceSummary;
  documents: ClaimDocument[];
  statusHistory: ClaimStatusChange[];
}

/** Claim document */
export interface ClaimDocument {
  id: string;
  claimId: string;
  documentType: 'prescription' | 'lab_report' | 'invoice' | 'discharge_summary' | 'other';
  fileName: string;
  fileSize: number;
  mimeType: string;
  description?: string;
  uploadedAt: string;
}

/** Claim status change record */
export interface ClaimStatusChange {
  status: InsuranceClaimStatus;
  previousStatus?: InsuranceClaimStatus;
  changedAt: string;
  changedBy: string;
  notes?: string;
}

/** Request to create insurance claim */
export interface CreateInsuranceClaimRequest {
  patientId: string;
  invoiceId: string;
  insuranceProviderId: string;
  claimAmount: number;
  notes?: string;
}

/** Request to update insurance claim */
export interface UpdateInsuranceClaimRequest {
  claimAmount?: number;
  notes?: string;
}

/** Request to update claim status */
export interface UpdateClaimStatusRequest {
  status: InsuranceClaimStatus;
  notes?: string;
}

/** Query parameters for listing claims */
export interface ListInsuranceClaimsParams extends PaginationParams {
  patientId?: string;
  insuranceProviderId?: string;
  status?: InsuranceClaimStatus[];
  claimNumber?: string;
}

/** Paginated insurance claim response */
export type PaginatedInsuranceClaimResponse = PaginatedResponse<InsuranceClaim>;

// ============================================================================
// Billing Report Types
// ============================================================================

/** Billing summary report */
export interface BillingSummaryReport {
  fromDate: string;
  toDate: string;
  groupBy: 'day' | 'week' | 'month';
  summary: {
    totalInvoices: number;
    totalAmount: number;
    totalPaid: number;
    totalOutstanding: number;
  };
  dailyBreakdown: Array<{
    date: string;
    invoiceCount: number;
    amount: number;
    paid: number;
    outstanding: number;
  }>;
}

/** Query parameters for billing summary */
export interface BillingSummaryParams {
  fromDate: string;
  toDate: string;
  groupBy?: 'day' | 'week' | 'month';
}

// ============================================================================
// Auth Types
// ============================================================================

/** Login request */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Login response */
export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  tokenType: string;
  expiresIn: number;
  user: UserSummary;
}

/** Refresh token request */
export interface RefreshRequest {
  refreshToken: string;
}

/** Token refresh response */
export interface TokenRefreshResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

/** Token verify response */
export interface TokenVerifyResponse {
  valid: boolean;
  userId?: string;
  tenantId?: string;
  role?: string;
  expiresAt?: string;
}

/** Password reset request */
export interface PasswordResetRequest {
  email: string;
}

/** Password reset confirmation */
export interface PasswordResetConfirm {
  token: string;
  newPassword: string;
}

/** Change password request */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

/** User entity */
export interface User {
  id: string;
  email: string;
  role: UserRole;
  tenantId: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

/** User summary */
export interface UserSummary {
  id: string;
  email: string;
  role: UserRole;
  tenantId: string;
  fullName: string;
}

/** User profile (current user) */
export interface UserProfile extends User {
  department?: string;
  employeeId?: string;
  isSuperAdmin: boolean;
  permissions: string[];
}

/** Request to create user */
export interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  department?: string;
  employeeId?: string;
}

/** Request to update user */
export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  role?: UserRole;
  isActive?: boolean;
  phone?: string;
  department?: string;
}

/** Request to update profile */
export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

/** Query parameters for listing users */
export interface ListUsersParams extends PaginationParams {
  role?: UserRole;
  q?: string;
}

/** Paginated user response */
export type PaginatedUserResponse = PaginatedResponse<User>;

/** Role entity */
export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
}

/** Session entity */
export interface Session {
  id: string;
  userId: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

// ============================================================================
// Check-in Types
// ============================================================================

/** Check-in request */
export interface CheckInRequest {
  checkedInAt?: string;
  checkedInBy?: string;
}
