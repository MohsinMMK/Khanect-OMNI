/**
 * ABDM (Ayushman Bharat Digital Mission) API Client
 * 
 * Generated from OpenAPI spec (Phase 05 contracts)
 * Base path: /api/v1/abdm
 * 
 * @module lib/api/clients/abdm
 */

import type { ApiClient } from '../client';
import type { PaginationParams, PaginatedResponse } from '../types';

// ============================================================================
// ABDM Types
// ============================================================================

/** Health ID (ABHA Address) verification status */
export type HealthIdStatus = 'pending' | 'verified' | 'rejected';

/** Consent request status */
export type ConsentStatus = 'requested' | 'granted' | 'denied' | 'revoked' | 'expired';

/** Health record type */
export type HealthRecordType = 
  | 'prescription' 
  | 'diagnostic_report' 
  | 'discharge_summary' 
  | 'immunization' 
  | 'health_document' 
  | 'wellness_record';

/** ABHA (Ayushman Bharat Health Account) details */
export interface AbhaDetails {
  healthId: string;
  healthIdNumber?: string;
  name: string;
  gender: 'M' | 'F' | 'O';
  dateOfBirth: string;
  mobile?: string;
  email?: string;
  address?: string;
  district?: string;
  state?: string;
  pincode?: string;
  verified: boolean;
  createdAt: string;
}

/** Patient link request */
export interface PatientLinkRequest {
  id: string;
  patientId: string;
  healthId: string;
  status: 'pending' | 'linked' | 'rejected';
  requestReference?: string;
  createdAt: string;
  linkedAt?: string;
}

/** Consent request */
export interface ConsentRequest {
  id: string;
  tenantId: string;
  patientId: string;
  healthId: string;
  purpose: string;
  hiTypes: HealthRecordType[];
  dateFrom: string;
  dateTo: string;
  expiryDate?: string;
  status: ConsentStatus;
  consentId?: string;
  createdAt: string;
  updatedAt: string;
}

/** Consent request detail with artifacts */
export interface ConsentRequestDetail extends ConsentRequest {
  artifacts: ConsentArtifact[];
}

/** Consent artifact */
export interface ConsentArtifact {
  id: string;
  consentRequestId: string;
  artifactId: string;
  hiTypes: HealthRecordType[];
  dateFrom: string;
  dateTo: string;
  status: 'active' | 'expired' | 'revoked';
  createdAt: string;
  expiresAt?: string;
  revokedAt?: string;
}

/** Health record */
export interface HealthRecord {
  id: string;
  consentArtifactId: string;
  type: HealthRecordType;
  source: string;
  date: string;
  data: Record<string, unknown>;
  fhirBundle?: Record<string, unknown>;
  createdAt: string;
}

/** Health record discovery result */
export interface HealthRecordDiscovery {
  transactionId: string;
  status: 'processing' | 'completed' | 'failed';
  careContexts?: Array<{
    careContextReference: string;
    patientReference: string;
    hiTypes: HealthRecordType[];
  }>;
  error?: string;
}

/** Request to create ABHA */
export interface CreateAbhaRequest {
  mobile: string;
  aadhaar?: string;
  name?: string;
  gender?: 'M' | 'F' | 'O';
  dateOfBirth?: string;
}

/** Request to link patient with ABHA */
export interface LinkPatientRequest {
  patientId: string;
  healthId: string;
}

/** Request to create consent request */
export interface CreateConsentRequest {
  patientId: string;
  healthId: string;
  purpose: string;
  hiTypes: HealthRecordType[];
  dateFrom: string;
  dateTo: string;
  expiryDate?: string;
}

/** Request to revoke consent */
export interface RevokeConsentRequest {
  reason: string;
}

/** Request to discover health records */
export interface DiscoverHealthRecordsRequest {
  healthId: string;
  purpose: string;
  hiTypes?: HealthRecordType[];
}

/** Request to fetch health records */
export interface FetchHealthRecordsRequest {
  consentArtifactId: string;
  careContextReferences?: string[];
}

/** Audit log entry */
export interface AbdmAuditLog {
  id: string;
  tenantId: string;
  action: string;
  entityType: string;
  entityId: string;
  userId?: string;
  healthId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

/** ABDM facility registration */
export interface FacilityRegistration {
  id: string;
  tenantId: string;
  facilityName: string;
  facilityId?: string;
  hipId?: string;
  hiuId?: string;
  hfrId?: string;
  status: 'pending' | 'registered' | 'rejected';
  registeredAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// ABDM API Client
// ============================================================================

/**
 * ABDM API client factory
 * 
 * @param client - The base API client instance
 * @returns ABDM API methods
 * 
 * @example
 * ```typescript
 * const api = createApiClient(supabase);
 * const abdmApi = createAbdmApi(api);
 * 
 * // Create ABHA for patient
 * const { data } = await abdmApi.abha.create({
 *   mobile: '+91-98765-43210'
 * });
 * ```
 */
export function createAbdmApi(client: ApiClient) {
  const BASE_PATH = '/abdm';

  return {
    // ========================================================================
    // ABHA (Health ID) Operations
    // ========================================================================
    
    abha: {
      /**
       * Create new ABHA (Ayushman Bharat Health Account)
       * 
       * @param data - ABHA creation data
       * @returns Created ABHA details
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.abha.create({
       *   mobile: '+91-98765-43210',
       *   name: 'Rajesh Kumar'
       * });
       * ```
       */
      async create(data: CreateAbhaRequest) {
        return client.post<AbhaDetails>(`${BASE_PATH}/abha`, data);
      },

      /**
       * Get ABHA details
       * 
       * @param healthId - The health ID
       * @returns ABHA details
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.abha.get('rajesh.kumar@abdm');
       * ```
       */
      async get(healthId: string) {
        return client.get<AbhaDetails>(`${BASE_PATH}/abha/${healthId}`);
      },

      /**
       * Verify ABHA using OTP
       * 
       * @param healthId - The health ID
       * @param otp - The OTP
       * @returns Verified ABHA details
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.abha.verify('rajesh.kumar@abdm', '123456');
       * ```
       */
      async verify(healthId: string, otp: string) {
        return client.post<AbhaDetails>(`${BASE_PATH}/abha/${healthId}/verify`, { otp });
      },

      /**
       * Search ABHA by mobile number
       * 
       * @param mobile - Mobile number
       * @returns List of matching ABHA records
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.abha.searchByMobile('+91-98765-43210');
       * ```
       */
      async searchByMobile(mobile: string) {
        return client.get<AbhaDetails[]>(`${BASE_PATH}/abha/search`, { params: { mobile } });
      },
    },

    // ========================================================================
    // Patient Linking Operations
    // ========================================================================
    
    links: {
      /**
       * Link patient with ABHA
       * 
       * @param data - Link request data
       * @returns Patient link request
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.links.create({
       *   patientId: 'pat_123',
       *   healthId: 'rajesh.kumar@abdm'
       * });
       * ```
       */
      async create(data: LinkPatientRequest) {
        return client.post<PatientLinkRequest>(`${BASE_PATH}/links`, data);
      },

      /**
       * Get patient link requests
       * 
       * @param patientId - The patient ID
       * @returns Array of link requests
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.links.getByPatient('pat_123');
       * ```
       */
      async getByPatient(patientId: string) {
        return client.get<PatientLinkRequest[]>(`${BASE_PATH}/links/patient/${patientId}`);
      },

      /**
       * Confirm patient link with token
       * 
       * @param requestId - The link request ID
       * @param token - The confirmation token
       * @returns Updated link request
       * 
       * @example
       * ```typescript
       * await abdmApi.links.confirm('link_123', 'confirmation-token');
       * ```
       */
      async confirm(requestId: string, token: string) {
        return client.post<PatientLinkRequest>(`${BASE_PATH}/links/${requestId}/confirm`, {
          token,
        });
      },
    },

    // ========================================================================
    // Consent Management Operations
    // ========================================================================
    
    consent: {
      /**
       * List consent requests
       * 
       * @param params - Pagination and filter params
       * @returns Paginated list of consent requests
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.consent.list({ page: 1, limit: 20 });
       * ```
       */
      async list(params?: PaginationParams) {
        return client.get<PaginatedResponse<ConsentRequest>>(`${BASE_PATH}/consent`, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
      },

      /**
       * Get consent request details
       * 
       * @param consentId - The consent request ID
       * @returns Consent request with artifacts
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.consent.get('cons_123');
       * ```
       */
      async get(consentId: string) {
        return client.get<ConsentRequestDetail>(`${BASE_PATH}/consent/${consentId}`);
      },

      /**
       * Create a consent request
       * 
       * @param data - Consent request data
       * @returns Created consent request
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.consent.create({
       *   patientId: 'pat_123',
       *   healthId: 'rajesh.kumar@abdm',
       *   purpose: 'Clinical consultation',
       *   hiTypes: ['prescription', 'diagnostic_report'],
       *   dateFrom: '2025-01-01',
       *   dateTo: '2026-02-28'
       * });
       * ```
       */
      async create(data: CreateConsentRequest) {
        return client.post<ConsentRequest>(`${BASE_PATH}/consent`, data);
      },

      /**
       * Revoke a consent request
       * 
       * @param consentId - The consent request ID
       * @param data - Revocation reason
       * @returns Updated consent request
       * 
       * @example
       * ```typescript
       * await abdmApi.consent.revoke('cons_123', {
       *   reason: 'Patient requested revocation'
       * });
       * ```
       */
      async revoke(consentId: string, data: RevokeConsentRequest) {
        return client.post<ConsentRequest>(`${BASE_PATH}/consent/${consentId}/revoke`, data);
      },
    },

    // ========================================================================
    // Health Records Operations
    // ========================================================================
    
    healthRecords: {
      /**
       * Discover health records for a patient
       * 
       * @param data - Discovery request
       * @returns Discovery result
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.healthRecords.discover({
       *   healthId: 'rajesh.kumar@abdm',
       *   purpose: 'Clinical consultation'
       * });
       * ```
       */
      async discover(data: DiscoverHealthRecordsRequest) {
        return client.post<HealthRecordDiscovery>(`${BASE_PATH}/health-records/discover`, data);
      },

      /**
       * Fetch health records using consent artifact
       * 
       * @param data - Fetch request
       * @returns Array of health records
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.healthRecords.fetch({
       *   consentArtifactId: 'art_123'
       * });
       * ```
       */
      async fetch(data: FetchHealthRecordsRequest) {
        return client.post<HealthRecord[]>(`${BASE_PATH}/health-records/fetch`, data);
      },

      /**
       * Get health records by consent artifact
       * 
       * @param artifactId - The consent artifact ID
       * @param params - Pagination params
       * @returns Paginated health records
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.healthRecords.getByArtifact('art_123');
       * ```
       */
      async getByArtifact(artifactId: string, params?: PaginationParams) {
        return client.get<PaginatedResponse<HealthRecord>>(
          `${BASE_PATH}/health-records/artifact/${artifactId}`,
          { params }
        );
      },
    },

    // ========================================================================
    // Facility Operations
    // ========================================================================
    
    facility: {
      /**
       * Register facility with ABDM
       * 
       * @param data - Facility registration data
       * @returns Facility registration
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.facility.register({
       *   facilityName: 'City Hospital',
       *   hfrId: 'HFR-123456'
       * });
       * ```
       */
      async register(data: Partial<FacilityRegistration>) {
        return client.post<FacilityRegistration>(`${BASE_PATH}/facility/register`, data);
      },

      /**
       * Get facility registration status
       * 
       * @returns Facility registration details
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.facility.getStatus();
       * ```
       */
      async getStatus() {
        return client.get<FacilityRegistration>(`${BASE_PATH}/facility/status`);
      },
    },

    // ========================================================================
    // Audit Operations
    // ========================================================================
    
    audit: {
      /**
       * Get ABDM audit logs
       * 
       * @param params - Pagination params
       * @returns Paginated audit logs
       * 
       * @example
       * ```typescript
       * const { data } = await abdmApi.audit.getLogs({ page: 1, limit: 50 });
       * ```
       */
      async getLogs(params?: PaginationParams) {
        return client.get<PaginatedResponse<AbdmAuditLog>>(`${BASE_PATH}/audit/log`, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
      },
    },
  };
}

/** Type for the ABDM API client */
export type AbdmApi = ReturnType<typeof createAbdmApi>;
