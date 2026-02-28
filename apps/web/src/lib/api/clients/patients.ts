/**
 * Patients API Client
 * 
 * Generated from OpenAPI spec: EVID-P05-contracts-backend-patients-20260227.yaml
 * Base path: /api/v1/patients
 * 
 * @module lib/api/clients/patients
 */

import type {
  Patient,
  PatientDetail,
  CreatePatientRequest,
  UpdatePatientRequest,
  ListPatientsParams,
  PatientSearchRequest,
  PaginatedPatientResponse,
  EmergencyContact,
  CreateEmergencyContactRequest,
  UpdateEmergencyContactRequest,
  InsurancePolicy,
  CreateInsuranceRequest,
  UpdateInsuranceRequest,
  VitalSigns,
  CreateVitalSignsRequest,
} from '../types';
import type { ApiClient } from '../client';

/**
 * Patients API client factory
 * 
 * @param client - The base API client instance
 * @returns Patients API methods
 * 
 * @example
 * ```typescript
 * const api = createApiClient(supabase);
 * const patientsApi = createPatientsApi(api);
 * 
 * // List patients
 * const { data, error } = await patientsApi.list({ page: 1, limit: 20 });
 * 
 * // Get patient details
 * const { data: patient } = await patientsApi.get('pat_123');
 * ```
 */
export function createPatientsApi(client: ApiClient) {
  const BASE_PATH = '/patients';

  return {
    // ========================================================================
    // Patient CRUD Operations
    // ========================================================================

    /**
     * List patients with pagination and filtering
     * 
     * @param params - Query parameters for filtering and pagination
     * @returns Paginated list of patients
     * 
     * @example
     * ```typescript
     * const { data, error } = await patientsApi.list({
     *   page: 1,
     *   limit: 20,
     *   status: 'active',
     *   sortBy: 'lastName'
     * });
     * ```
     */
    async list(params?: ListPatientsParams) {
      return client.get<PaginatedPatientResponse>(BASE_PATH, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
    },

    /**
     * Get a single patient by ID
     * 
     * @param patientId - The patient ID
     * @returns Patient details
     * 
     * @example
     * ```typescript
     * const { data: patient, error } = await patientsApi.get('pat_123');
     * if (patient) {
     *   console.log(patient.firstName, patient.lastName);
     * }
     * ```
     */
    async get(patientId: string) {
      return client.get<PatientDetail>(`${BASE_PATH}/${patientId}`);
    },

    /**
     * Create a new patient
     * 
     * @param data - Patient data
     * @returns Created patient
     * 
     * @example
     * ```typescript
     * const { data: newPatient } = await patientsApi.create({
     *   firstName: 'Rajesh',
     *   lastName: 'Kumar',
     *   phone: '+91-98765-43210',
     *   bloodGroup: 'O+'
     * });
     * ```
     */
    async create(data: CreatePatientRequest) {
      return client.post<Patient>(BASE_PATH, data);
    },

    /**
     * Update a patient
     * 
     * @param patientId - The patient ID
     * @param data - Updated patient data
     * @returns Updated patient
     * 
     * @example
     * ```typescript
     * const { data: updated } = await patientsApi.update('pat_123', {
     *   phone: '+91-98765-43211',
     *   address: 'New Address'
     * });
     * ```
     */
    async update(patientId: string, data: UpdatePatientRequest) {
      return client.patch<Patient>(`${BASE_PATH}/${patientId}`, data);
    },

    /**
     * Delete (soft delete) a patient
     * 
     * @param patientId - The patient ID
     * @returns void
     * 
     * @example
     * ```typescript
     * await patientsApi.delete('pat_123');
     * ```
     */
    async delete(patientId: string) {
      return client.delete<void>(`${BASE_PATH}/${patientId}`);
    },

    // ========================================================================
    // Patient Search
    // ========================================================================

    /**
     * Advanced patient search
     * 
     * @param request - Search criteria
     * @returns Paginated search results
     * 
     * @example
     * ```typescript
     * const { data } = await patientsApi.search({
     *   query: 'Rajesh Kumar',
     *   phone: '+91-98765',
     *   bloodGroup: 'O+',
     *   dateOfBirthRange: { from: '1980-01-01', to: '1990-12-31' }
     * });
     * ```
     */
    async search(request: PatientSearchRequest) {
      return client.post<PaginatedPatientResponse>(`${BASE_PATH}/search`, request);
    },

    // ========================================================================
    // Vital Signs
    // ========================================================================

    /**
     * Get patient vital signs
     * 
     * @param patientId - The patient ID
     * @param limit - Number of records to return (1-100)
     * @returns Array of vital signs
     * 
     * @example
     * ```typescript
     * const { data: vitals } = await patientsApi.getVitals('pat_123', 10);
     * ```
     */
    async getVitals(patientId: string, limit?: number) {
      const params = limit ? { limit } : undefined;
      return client.get<VitalSigns[]>(`${BASE_PATH}/${patientId}/vitals`, { params });
    },

    /**
     * Record new vital signs for a patient
     * 
     * @param patientId - The patient ID
     * @param data - Vital signs data
     * @returns Created vital signs record
     * 
     * @example
     * ```typescript
     * const { data } = await patientsApi.recordVitals('pat_123', {
     *   bloodPressureSystolic: 120,
     *   bloodPressureDiastolic: 80,
     *   heartRate: 72,
     *   temperature: 37.0,
     *   oxygenSaturation: 98
     * });
     * ```
     */
    async recordVitals(patientId: string, data: CreateVitalSignsRequest) {
      return client.post<VitalSigns>(`${BASE_PATH}/${patientId}/vitals`, data);
    },

    // ========================================================================
    // Emergency Contacts
    // ========================================================================

    /**
     * Get emergency contacts for a patient
     * 
     * @param patientId - The patient ID
     * @returns Array of emergency contacts
     * 
     * @example
     * ```typescript
     * const { data: contacts } = await patientsApi.getEmergencyContacts('pat_123');
     * ```
     */
    async getEmergencyContacts(patientId: string) {
      return client.get<EmergencyContact[]>(`${BASE_PATH}/${patientId}/emergency-contacts`);
    },

    /**
     * Add an emergency contact for a patient
     * 
     * @param patientId - The patient ID
     * @param data - Emergency contact data
     * @returns Created emergency contact
     * 
     * @example
     * ```typescript
     * const { data } = await patientsApi.addEmergencyContact('pat_123', {
     *   name: 'Priya Kumar',
     *   phone: '+91-98765-43211',
     *   relationship: 'spouse',
     *   isPrimary: true
     * });
     * ```
     */
    async addEmergencyContact(patientId: string, data: CreateEmergencyContactRequest) {
      return client.post<EmergencyContact>(`${BASE_PATH}/${patientId}/emergency-contacts`, data);
    },

    /**
     * Update an emergency contact
     * 
     * @param patientId - The patient ID
     * @param contactId - The contact ID
     * @param data - Updated contact data
     * @returns Updated emergency contact
     * 
     * @example
     * ```typescript
     * await patientsApi.updateEmergencyContact('pat_123', 'ec_456', {
     *   phone: '+91-98765-43212'
     * });
     * ```
     */
    async updateEmergencyContact(
      patientId: string,
      contactId: string,
      data: UpdateEmergencyContactRequest
    ) {
      return client.patch<EmergencyContact>(
        `${BASE_PATH}/${patientId}/emergency-contacts/${contactId}`,
        data
      );
    },

    /**
     * Delete an emergency contact
     * 
     * @param patientId - The patient ID
     * @param contactId - The contact ID
     * @returns void
     * 
     * @example
     * ```typescript
     * await patientsApi.deleteEmergencyContact('pat_123', 'ec_456');
     * ```
     */
    async deleteEmergencyContact(patientId: string, contactId: string) {
      return client.delete<void>(`${BASE_PATH}/${patientId}/emergency-contacts/${contactId}`);
    },

    // ========================================================================
    // Insurance
    // ========================================================================

    /**
     * Get insurance policies for a patient
     * 
     * @param patientId - The patient ID
     * @returns Array of insurance policies
     * 
     * @example
     * ```typescript
     * const { data: policies } = await patientsApi.getInsurance('pat_123');
     * ```
     */
    async getInsurance(patientId: string) {
      return client.get<InsurancePolicy[]>(`${BASE_PATH}/${patientId}/insurance`);
    },

    /**
     * Add an insurance policy for a patient
     * 
     * @param patientId - The patient ID
     * @param data - Insurance policy data
     * @returns Created insurance policy
     * 
     * @example
     * ```typescript
     * const { data } = await patientsApi.addInsurance('pat_123', {
     *   provider: 'Star Health Insurance',
     *   policyNumber: 'SH123456789',
     *   policyType: 'family',
     *   coverageAmount: 500000,
     *   validFrom: '2025-01-01',
     *   validUntil: '2026-12-31'
     * });
     * ```
     */
    async addInsurance(patientId: string, data: CreateInsuranceRequest) {
      return client.post<InsurancePolicy>(`${BASE_PATH}/${patientId}/insurance`, data);
    },

    /**
     * Update an insurance policy
     * 
     * @param patientId - The patient ID
     * @param insuranceId - The insurance policy ID
     * @param data - Updated policy data
     * @returns Updated insurance policy
     * 
     * @example
     * ```typescript
     * await patientsApi.updateInsurance('pat_123', 'ins_456', {
     *   isActive: false
     * });
     * ```
     */
    async updateInsurance(
      patientId: string,
      insuranceId: string,
      data: UpdateInsuranceRequest
    ) {
      return client.patch<InsurancePolicy>(
        `${BASE_PATH}/${patientId}/insurance/${insuranceId}`,
        data
      );
    },

    /**
     * Delete an insurance policy
     * 
     * @param patientId - The patient ID
     * @param insuranceId - The insurance policy ID
     * @returns void
     * 
     * @example
     * ```typescript
     * await patientsApi.deleteInsurance('pat_123', 'ins_456');
     * ```
     */
    async deleteInsurance(patientId: string, insuranceId: string) {
      return client.delete<void>(`${BASE_PATH}/${patientId}/insurance/${insuranceId}`);
    },
  };
}

/** Type for the Patients API client */
export type PatientsApi = ReturnType<typeof createPatientsApi>;
