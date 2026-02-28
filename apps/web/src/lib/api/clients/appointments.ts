/**
 * Appointments API Client
 * 
 * Generated from OpenAPI spec: EVID-P05-contracts-backend-appointments-20260227.yaml
 * Base path: /api/v1/appointments
 * 
 * @module lib/api/clients/appointments
 */

import type {
  Appointment,
  AppointmentDetail,
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
  UpdateStatusRequest,
  ListAppointmentsParams,
  PaginatedAppointmentResponse,
  ScheduleTimelineResponse,
  ScheduleTimelineParams,
  AvailabilityResponse,
  MultiProviderAvailabilityRequest,
  RecurringSeriesResponse,
  CancelRecurringSeriesRequest,
  CheckInRequest,
} from '../types';
import type { ApiClient } from '../client';

/**
 * Appointments API client factory
 * 
 * @param client - The base API client instance
 * @returns Appointments API methods
 * 
 * @example
 * ```typescript
 * const api = createApiClient(supabase);
 * const appointmentsApi = createAppointmentsApi(api);
 * 
 * // List appointments
 * const { data } = await appointmentsApi.list({ 
 *   from: '2026-02-28T00:00:00Z',
 *   to: '2026-02-28T23:59:59Z' 
 * });
 * ```
 */
export function createAppointmentsApi(client: ApiClient) {
  const BASE_PATH = '/appointments';
  const AVAILABILITY_PATH = '/availability/providers';
  const SCHEDULE_PATH = '/schedule/timeline';
  const RECURRING_PATH = '/recurring/appointments';

  return {
    // ========================================================================
    // Appointment CRUD Operations
    // ========================================================================

    /**
     * List appointments with pagination and filtering
     * 
     * @param params - Query parameters for filtering and pagination
     * @returns Paginated list of appointments
     * 
     * @example
     * ```typescript
     * const { data, error } = await appointmentsApi.list({
     *   providerId: 'usr_123',
     *   from: '2026-02-28T00:00:00Z',
     *   to: '2026-03-01T00:00:00Z',
     *   status: ['scheduled', 'confirmed']
     * });
     * ```
     */
    async list(params?: ListAppointmentsParams) {
      return client.get<PaginatedAppointmentResponse>(BASE_PATH, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
    },

    /**
     * Get a single appointment by ID
     * 
     * @param appointmentId - The appointment ID
     * @returns Appointment details
     * 
     * @example
     * ```typescript
     * const { data: appointment } = await appointmentsApi.get('apt_123');
     * if (appointment) {
     *   console.log(appointment.patient.firstName);
     * }
     * ```
     */
    async get(appointmentId: string) {
      return client.get<AppointmentDetail>(`${BASE_PATH}/${appointmentId}`);
    },

    /**
     * Create a new appointment
     * 
     * @param data - Appointment data
     * @returns Created appointment with details
     * 
     * @example
     * ```typescript
     * const { data: newAppointment } = await appointmentsApi.create({
     *   patientId: 'pat_123',
     *   providerId: 'usr_456',
     *   scheduledAt: '2026-02-28T10:00:00Z',
     *   durationMinutes: 30,
     *   reason: 'Annual checkup'
     * });
     * ```
     */
    async create(data: CreateAppointmentRequest) {
      return client.post<AppointmentDetail>(BASE_PATH, data);
    },

    /**
     * Update an appointment
     * 
     * @param appointmentId - The appointment ID
     * @param data - Updated appointment data
     * @returns Updated appointment with details
     * 
     * @example
     * ```typescript
     * const { data } = await appointmentsApi.update('apt_123', {
     *   scheduledAt: '2026-02-28T11:00:00Z',
     *   durationMinutes: 45
     * });
     * ```
     */
    async update(appointmentId: string, data: UpdateAppointmentRequest) {
      return client.patch<AppointmentDetail>(`${BASE_PATH}/${appointmentId}`, data);
    },

    /**
     * Cancel (delete) an appointment
     * 
     * @param appointmentId - The appointment ID
     * @returns void
     * 
     * @example
     * ```typescript
     * await appointmentsApi.cancel('apt_123');
     * ```
     */
    async cancel(appointmentId: string) {
      return client.delete<void>(`${BASE_PATH}/${appointmentId}`);
    },

    // ========================================================================
    // Appointment Status Management
    // ========================================================================

    /**
     * Update appointment status with audit trail
     * 
     * @param appointmentId - The appointment ID
     * @param data - Status update data
     * @returns Updated appointment with details
     * 
     * @example
     * ```typescript
     * // Confirm appointment
     * await appointmentsApi.updateStatus('apt_123', {
     *   status: 'confirmed',
     *   reason: 'Provider confirmed availability'
     * });
     * 
     * // Mark as completed
     * await appointmentsApi.updateStatus('apt_123', {
     *   status: 'completed',
     *   notes: 'Consultation completed successfully'
     * });
     * ```
     */
    async updateStatus(appointmentId: string, data: UpdateStatusRequest) {
      return client.patch<AppointmentDetail>(`${BASE_PATH}/${appointmentId}/status`, data);
    },

    /**
     * Check in a patient for their appointment
     * 
     * @param appointmentId - The appointment ID
     * @param data - Optional check-in details
     * @returns Updated appointment with details
     * 
     * @example
     * ```typescript
     * const { data } = await appointmentsApi.checkIn('apt_123', {
     *   checkedInAt: '2026-02-28T09:55:00Z',
     *   checkedInBy: 'front_desk_staff'
     * });
     * ```
     */
    async checkIn(appointmentId: string, data?: CheckInRequest) {
      return client.post<AppointmentDetail>(`${BASE_PATH}/${appointmentId}/check-in`, data ?? {});
    },

    // ========================================================================
    // Availability Operations
    // ========================================================================

    /**
     * Get available time slots for a provider
     * 
     * @param providerId - The provider ID
     * @param date - Date to check (YYYY-MM-DD)
     * @param duration - Required slot duration in minutes (default: 30)
     * @returns Availability response with time slots
     * 
     * @example
     * ```typescript
     * const { data } = await appointmentsApi.getAvailability('usr_123', '2026-02-28', 30);
     * if (data) {
     *   const availableSlots = data.slots.filter(s => s.isAvailable);
     * }
     * ```
     */
    async getAvailability(providerId: string, date: string, duration?: number) {
      const params = { date, ...(duration && { duration }) };
      return client.get<AvailabilityResponse>(`${AVAILABILITY_PATH}/${providerId}`, { params });
    },

    /**
     * Check availability across multiple providers
     * 
     * @param request - Availability check request
     * @returns Array of availability responses
     * 
     * @example
     * ```typescript
     * const { data } = await appointmentsApi.checkMultiProviderAvailability({
     *   providerIds: ['usr_123', 'usr_456'],
     *   date: '2026-02-28',
     *   duration: 30,
     *   departmentId: 'dept_cardiology'
     * });
     * ```
     */
    async checkMultiProviderAvailability(request: MultiProviderAvailabilityRequest) {
      return client.post<AvailabilityResponse[]>(AVAILABILITY_PATH, request);
    },

    // ========================================================================
    // Schedule Timeline Operations
    // ========================================================================

    /**
     * Get unified schedule timeline with appointments and tasks
     * 
     * @param params - Timeline query parameters
     * @returns Schedule timeline response
     * 
     * @example
     * ```typescript
     * const { data } = await appointmentsApi.getTimeline({
     *   from: '2026-02-28T00:00:00Z',
     *   to: '2026-02-28T23:59:59Z',
     *   providerId: 'usr_123'
     * });
     * ```
     */
    async getTimeline(params: ScheduleTimelineParams) {
      return client.get<ScheduleTimelineResponse>(SCHEDULE_PATH, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
    },

    // ========================================================================
    // Recurring Appointments
    // ========================================================================

    /**
     * Get all appointments in a recurring series
     * 
     * @param appointmentId - Any appointment ID in the series
     * @returns Recurring series response
     * 
     * @example
     * ```typescript
     * const { data } = await appointmentsApi.getRecurringSeries('apt_123');
     * if (data) {
     *   console.log(`Series has ${data.totalAppointments} appointments`);
     * }
     * ```
     */
    async getRecurringSeries(appointmentId: string) {
      return client.get<RecurringSeriesResponse>(`${RECURRING_PATH}/${appointmentId}/series`);
    },

    /**
     * Cancel appointments in a recurring series
     * 
     * @param appointmentId - Any appointment ID in the series
     * @param data - Cancellation options
     * @returns void
     * 
     * @example
     * ```typescript
     * // Cancel this and following appointments
     * await appointmentsApi.cancelRecurringSeries('apt_123', {
     *   cancelOption: 'this_and_following',
     *   reason: 'Treatment completed'
     * });
     * 
     * // Cancel all appointments in series
     * await appointmentsApi.cancelRecurringSeries('apt_123', {
     *   cancelOption: 'all'
     * });
     * ```
     */
    async cancelRecurringSeries(appointmentId: string, data?: CancelRecurringSeriesRequest) {
      return client.delete<void>(`${RECURRING_PATH}/${appointmentId}/series`, {
        body: data,
      });
    },
  };
}

/** Type for the Appointments API client */
export type AppointmentsApi = ReturnType<typeof createAppointmentsApi>;
