/**
 * Consent management types for DPDP compliance
 * @module lib/compliance/consent/types
 */

export type ConsentStatus = 'pending' | 'active' | 'expired' | 'revoked' | 'rejected';

export type ConsentPurpose = 
  | 'treatment' 
  | 'payment' 
  | 'research' 
  | 'public_health' 
  | 'healthcare_operations';

export type DataCategory = 
  | 'demographic' 
  | 'clinical' 
  | 'diagnostic' 
  | 'prescription' 
  | 'financial' 
  | 'insurance';

export interface ConsentArtifact {
  id: string;
  tenant_id: string;
  patient_id: string; // User who owns the data
  requester_id: string; // User/organization requesting access
  requester_type: 'provider' | 'facility' | 'application' | 'research' | 'insurance' | 'abdm_gateway' | 'patient';
  
  // Consent details
  purpose: ConsentPurpose;
  purpose_description: string;
  data_categories: DataCategory[];
  access_level: 'read' | 'write' | 'full';
  
  // Temporal boundaries
  valid_from: string;
  valid_until: string;
  
  // Status
  status: ConsentStatus;
  
  // Revocation
  revoked_at?: string;
  revoked_by?: string;
  revocation_reason?: string;
  
  // Verification
  signature?: string; // Cryptographic signature
  verified_at?: string;
  
  // Audit
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface ConsentRequest {
  patient_id: string;
  purpose: ConsentPurpose;
  purpose_description: string;
  data_categories: DataCategory[];
  access_level: 'read' | 'write' | 'full';
  valid_until: string;
}

export interface ConsentVerification {
  valid: boolean;
  consent_id?: string;
  expires_at?: string;
  permissions?: {
    data_categories: DataCategory[];
    access_level: string;
  };
}
