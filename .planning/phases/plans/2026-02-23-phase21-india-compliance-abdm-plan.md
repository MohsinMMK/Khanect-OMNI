# Phase 21: India Compliance & ABDM Integration Layer - Implementation Plan
Last Updated: 2026-02-26


> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Implement India enterprise readiness with DPDP controls and ABDM-aligned interoperability

**Architecture:** Adapter pattern with consent management, FHIR R4 mapping, audit trails

**Tech Stack:** Next.js 16, Supabase, TypeScript, Zod, FHIR R4

---

## Task 1: Create Consent Management System

**Files:**
- Create: `apps/web/lib/compliance/consent/consent-manager.ts`
- Create: `apps/web/lib/compliance/consent/types.ts`
- Create: `apps/web/app/api/v1/abdm/consent/request/route.ts`
- Create: `apps/web/app/api/v1/abdm/consent/[id]/route.ts`
- Create: `apps/web/app/api/v1/abdm/consent/[id]/revoke/route.ts`

**Step 1: Create consent types**

```typescript
// apps/web/lib/compliance/consent/types.ts

export type ConsentStatus = 'requested' | 'active' | 'expired' | 'revoked' | 'denied';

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
  requester_type: 'provider' | 'insurance' | 'research' | 'patient';
  
  // Consent details
  purpose: ConsentPurpose;
  purpose_description: string;
  data_categories: DataCategories[];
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
```

**Step 2: Create consent manager**

```typescript
// apps/web/lib/compliance/consent/consent-manager.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import type { ConsentArtifact, ConsentRequest, ConsentVerification } from './types';

export async function requestConsent(
  tenantId: string,
  requesterId: string,
  request: ConsentRequest
): Promise<ConsentArtifact> {
  const supabase = createRouteHandlerClient({ cookies });

  // Validate patient exists and belongs to tenant
  const { data: patient } = await supabase
    .from('patients')
    .select('id')
    .eq('id', request.patient_id)
    .eq('tenant_id', tenantId)
    .single();

  if (!patient) {
    throw new Error('Patient not found');
  }

  // Create consent artifact
  const { data, error } = await supabase
    .from('consent_artifacts')
    .insert({
      tenant_id: tenantId,
      patient_id: request.patient_id,
      requester_id: requesterId,
      purpose: request.purpose,
      purpose_description: request.purpose_description,
      data_categories: request.data_categories,
      access_level: request.access_level,
      valid_from: new Date().toISOString(),
      valid_until: request.valid_until,
      status: 'requested',
      created_by: requesterId,
    })
    .select()
    .single();

  if (error) throw error;

  // Log consent request
  await logConsentEvent(data.id, 'requested', requesterId, {
    purpose: request.purpose,
    data_categories: request.data_categories,
  });

  return data;
}

export async function grantConsent(
  consentId: string,
  patientId: string
): Promise<ConsentArtifact> {
  const supabase = createRouteHandlerClient({ cookies });

  const { data, error } = await supabase
    .from('consent_artifacts')
    .update({
      status: 'active',
      verified_at: new Date().toISOString(),
    })
    .eq('id', consentId)
    .eq('patient_id', patientId)
    .eq('status', 'requested')
    .select()
    .single();

  if (error) throw error;

  await logConsentEvent(consentId, 'granted', patientId);

  return data;
}

export async function revokeConsent(
  consentId: string,
  patientId: string,
  reason?: string
): Promise<ConsentArtifact> {
  const supabase = createRouteHandlerClient({ cookies });

  const { data, error } = await supabase
    .from('consent_artifacts')
    .update({
      status: 'revoked',
      revoked_at: new Date().toISOString(),
      revoked_by: patientId,
      revocation_reason: reason,
    })
    .eq('id', consentId)
    .eq('patient_id', patientId)
    .in('status', ['active', 'requested'])
    .select()
    .single();

  if (error) throw error;

  await logConsentEvent(consentId, 'revoked', patientId, { reason });

  return data;
}

export async function verifyConsent(
  consentId: string,
  requestedCategories: string[],
  requestedAccess: string
): Promise<ConsentVerification> {
  const supabase = createRouteHandlerClient({ cookies });

  const { data: consent } = await supabase
    .from('consent_artifacts')
    .select('*')
    .eq('id', consentId)
    .eq('status', 'active')
    .single();

  if (!consent) {
    return { valid: false };
  }

  // Check expiration
  if (new Date(consent.valid_until) < new Date()) {
    // Auto-update status
    await supabase
      .from('consent_artifacts')
      .update({ status: 'expired' })
      .eq('id', consentId);

    return { valid: false };
  }

  // Check data categories
  const hasRequiredCategories = requestedCategories.every(cat =>
    consent.data_categories.includes(cat)
  );

  if (!hasRequiredCategories) {
    return { valid: false };
  }

  // Check access level
  const accessHierarchy = { read: 1, write: 2, full: 3 };
  if (accessHierarchy[requestedAccess] > accessHierarchy[consent.access_level]) {
    return { valid: false };
  }

  return {
    valid: true,
    consent_id: consent.id,
    expires_at: consent.valid_until,
    permissions: {
      data_categories: consent.data_categories,
      access_level: consent.access_level,
    },
  };
}

async function logConsentEvent(
  consentId: string,
  event: string,
  actorId: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  const supabase = createRouteHandlerClient({ cookies });

  await supabase.from('consent_audit_log').insert({
    consent_id: consentId,
    event,
    actor_id: actorId,
    metadata,
    timestamp: new Date().toISOString(),
  });
}
```

**Step 3: Create consent API routes**

```typescript
// apps/web/app/api/v1/abdm/consent/request/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { requestConsent } from '@/lib/compliance/consent/consent-manager';

const consentRequestSchema = z.object({
  patient_id: z.string().uuid(),
  purpose: z.enum(['treatment', 'payment', 'research', 'public_health', 'healthcare_operations']),
  purpose_description: z.string().min(10).max(500),
  data_categories: z.array(z.enum(['demographic', 'clinical', 'diagnostic', 'prescription', 'financial', 'insurance'])),
  access_level: z.enum(['read', 'write', 'full']),
  valid_until: z.string().datetime(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('users')
      .select('tenant_id, role')
      .eq('id', user.id)
      .single();

    if (!userData?.tenant_id) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 403 });
    }

    const body = await request.json();
    const validated = consentRequestSchema.parse(body);

    const consent = await requestConsent(
      userData.tenant_id,
      user.id,
      validated
    );

    return NextResponse.json({ success: true, consent_id: consent.id });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Consent request error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

```typescript
// apps/web/app/api/v1/abdm/consent/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { grantConsent } from '@/lib/compliance/consent/consent-manager';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Patient grants consent
    const consent = await grantConsent(params.id, user.id);

    return NextResponse.json({ success: true, consent });
  } catch (error) {
    console.error('Consent grant error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: consent } = await supabase
      .from('consent_artifacts')
      .select('*')
      .eq('id', params.id)
      .or(`patient_id.eq.${user.id},requester_id.eq.${user.id}`)
      .single();

    if (!consent) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(consent);
  } catch (error) {
    console.error('Consent get error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

```typescript
// apps/web/app/api/v1/abdm/consent/[id]/revoke/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { revokeConsent } from '@/lib/compliance/consent/consent-manager';

const revokeSchema = z.object({
  reason: z.string().optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validated = revokeSchema.parse(body);

    const consent = await revokeConsent(params.id, user.id, validated.reason);

    return NextResponse.json({ success: true, consent });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Consent revoke error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

**Step 4: Commit**

```bash
git add apps/web/lib/compliance/consent/ apps/web/app/api/v1/abdm/consent/
git commit -m "feat: implement consent management system for DPDP compliance"
```

---

## Task 2: Create ABDM Adapter Layer

**Files:**
- Create: `apps/web/lib/abdm/adapter.ts`
- Create: `apps/web/lib/abdm/fhir-mapper.ts`
- Create: `apps/web/app/api/v1/abdm/health-records/discover/route.ts`
- Create: `apps/web/app/api/v1/abdm/health-records/fetch/route.ts`

**Step 1: Create FHIR mapper**

```typescript
// apps/web/lib/abdm/fhir-mapper.ts
import type { Patient, Appointment } from '@khanect/shared';

// Map internal Patient to FHIR R4 Patient
export function toFhirPatient(patient: Patient): Record<string, unknown> {
  return {
    resourceType: 'Patient',
    id: patient.id,
    meta: {
      versionId: '1',
      lastUpdated: patient.updated_at,
    },
    identifier: [
      {
        system: 'https://khanect.com/patient-id',
        value: patient.id,
      },
    ],
    name: [
      {
        given: [patient.first_name],
        family: patient.last_name,
      },
    ],
    birthDate: patient.date_of_birth,
    telecom: [
      ...(patient.phone ? [{ system: 'phone', value: patient.phone }] : []),
      ...(patient.email ? [{ system: 'email', value: patient.email }] : []),
    ],
    address: patient.address ? [
      {
        text: patient.address,
      },
    ] : undefined,
  };
}

// Map internal Appointment to FHIR R4 Encounter
export function toFhirEncounter(appointment: Appointment): Record<string, unknown> {
  return {
    resourceType: 'Encounter',
    id: appointment.id,
    meta: {
      versionId: '1',
      lastUpdated: appointment.updated_at,
    },
    status: mapAppointmentStatus(appointment.status),
    class: {
      system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
      code: 'AMB',
      display: 'ambulatory',
    },
    subject: {
      reference: `Patient/${appointment.patient_id}`,
    },
    participant: [
      {
        individual: {
          reference: `Practitioner/${appointment.provider_id}`,
        },
      },
    ],
    period: {
      start: appointment.scheduled_at,
      end: calculateEndTime(appointment.scheduled_at, appointment.duration_minutes),
    },
    reasonCode: appointment.reason ? [
      {
        text: appointment.reason,
      },
    ] : undefined,
  };
}

function mapAppointmentStatus(status: string): string {
  const mapping: Record<string, string> = {
    scheduled: 'planned',
    confirmed: 'arrived',
    completed: 'finished',
    cancelled: 'cancelled',
    no_show: 'noshow',
  };
  return mapping[status] || 'unknown';
}

function calculateEndTime(start: string, durationMinutes: number): string {
  const startDate = new Date(start);
  startDate.setMinutes(startDate.getMinutes() + durationMinutes);
  return startDate.toISOString();
}
```

**Step 2: Create ABDM adapter**

```typescript
// apps/web/lib/abdm/adapter.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { toFhirPatient, toFhirEncounter } from './fhir-mapper';
import { verifyConsent } from '@/lib/compliance/consent/consent-manager';

export interface HealthRecordDiscoveryRequest {
  patient_id: string;
  hip_id?: string;
}

export interface HealthRecordFetchRequest {
  patient_id: string;
  consent_id: string;
  date_from?: string;
  date_to?: string;
}

export async function discoverHealthRecords(
  tenantId: string,
  request: HealthRecordDiscoveryRequest
): Promise<{
  patient: Record<string, unknown> | null;
  record_count: number;
  data_categories: string[];
}> {
  const supabase = createRouteHandlerClient({ cookies });

  // Get patient
  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', request.patient_id)
    .eq('tenant_id', tenantId)
    .single();

  if (!patient) {
    return { patient: null, record_count: 0, data_categories: [] };
  }

  // Count records
  const { count: appointmentCount } = await supabase
    .from('appointments')
    .select('*', { count: 'exact', head: true })
    .eq('patient_id', request.patient_id)
    .eq('tenant_id', tenantId);

  return {
    patient: toFhirPatient(patient),
    record_count: appointmentCount || 0,
    data_categories: ['demographic', 'clinical'],
  };
}

export async function fetchHealthRecords(
  tenantId: string,
  requesterId: string,
  request: HealthRecordFetchRequest
): Promise<{
  bundle: Record<string, unknown>;
  consent_verified: boolean;
}> {
  const supabase = createRouteHandlerClient({ cookies });

  // Verify consent
  const consentCheck = await verifyConsent(
    request.consent_id,
    ['demographic', 'clinical'],
    'read'
  );

  if (!consentCheck.valid) {
    throw new Error('Invalid or expired consent');
  }

  // Fetch patient
  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', request.patient_id)
    .eq('tenant_id', tenantId)
    .single();

  if (!patient) {
    throw new Error('Patient not found');
  }

  // Fetch appointments
  let query = supabase
    .from('appointments')
    .select('*')
    .eq('patient_id', request.patient_id)
    .eq('tenant_id', tenantId);

  if (request.date_from) {
    query = query.gte('scheduled_at', request.date_from);
  }
  if (request.date_to) {
    query = query.lte('scheduled_at', request.date_to);
  }

  const { data: appointments } = await query;

  // Build FHIR Bundle
  const bundle = {
    resourceType: 'Bundle',
    id: `bundle-${Date.now()}`,
    meta: {
      lastUpdated: new Date().toISOString(),
    },
    type: 'searchset',
    total: (appointments?.length || 0) + 1,
    entry: [
      {
        fullUrl: `Patient/${patient.id}`,
        resource: toFhirPatient(patient),
        search: {
          mode: 'match',
        },
      },
      ...(appointments || []).map(appt => ({
        fullUrl: `Encounter/${appt.id}`,
        resource: toFhirEncounter(appt),
        search: {
          mode: 'match',
        },
      })),
    ],
  };

  // Log data access
  await logDataAccess(request.consent_id, requesterId, request.patient_id, {
    records_accessed: appointments?.length || 0,
    date_range: { from: request.date_from, to: request.date_to },
  });

  return {
    bundle,
    consent_verified: true,
  };
}

async function logDataAccess(
  consentId: string,
  accessorId: string,
  patientId: string,
  details: Record<string, unknown>
): Promise<void> {
  const supabase = createRouteHandlerClient({ cookies });

  await supabase.from('data_access_log').insert({
    consent_id: consentId,
    accessor_id: accessorId,
    patient_id: patientId,
    access_type: 'fetch',
    details,
    timestamp: new Date().toISOString(),
  });
}
```

**Step 3: Create health records API routes**

```typescript
// apps/web/app/api/v1/abdm/health-records/discover/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { discoverHealthRecords } from '@/lib/abdm/adapter';

const discoverSchema = z.object({
  patient_id: z.string().uuid(),
  hip_id: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('users')
      .select('tenant_id')
      .eq('id', user.id)
      .single();

    if (!userData?.tenant_id) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 403 });
    }

    const body = await request.json();
    const validated = discoverSchema.parse(body);

    const result = await discoverHealthRecords(userData.tenant_id, validated);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Health records discover error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

```typescript
// apps/web/app/api/v1/abdm/health-records/fetch/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { fetchHealthRecords } from '@/lib/abdm/adapter';

const fetchSchema = z.object({
  patient_id: z.string().uuid(),
  consent_id: z.string().uuid(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('users')
      .select('tenant_id')
      .eq('id', user.id)
      .single();

    if (!userData?.tenant_id) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 403 });
    }

    const body = await request.json();
    const validated = fetchSchema.parse(body);

    const result = await fetchHealthRecords(
      userData.tenant_id,
      user.id,
      validated
    );

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    if (error instanceof Error && error.message === 'Invalid or expired consent') {
      return NextResponse.json({ error: 'Consent required' }, { status: 403 });
    }
    console.error('Health records fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

**Step 4: Commit**

```bash
git add apps/web/lib/abdm/ apps/web/app/api/v1/abdm/health-records/
git commit -m "feat: implement ABDM adapter layer with FHIR R4 mapping"
```

---

## Task 3: Create Audit and Compliance Logging

**Files:**
- Create: `apps/web/lib/compliance/audit/audit-logger.ts`
- Create: `apps/web/app/api/v1/abdm/audit/log/route.ts`
- Create: `apps/web/app/api/v1/abdm/audit/consent/[id]/route.ts`

**Step 1: Create audit logger**

```typescript
// apps/web/lib/compliance/audit/audit-logger.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export type AuditEventType = 
  | 'data_access'
  | 'consent_granted'
  | 'consent_revoked'
  | 'data_export'
  | 'data_deletion'
  | 'login'
  | 'logout'
  | 'failed_auth';

export interface AuditLogEntry {
  event_type: AuditEventType;
  actor_id: string;
  actor_type: 'user' | 'system' | 'external';
  tenant_id: string;
  patient_id?: string;
  resource_type?: string;
  resource_id?: string;
  action: string;
  reason?: string;
  data_categories?: string[];
  consent_id?: string;
  ip_address?: string;
  user_agent?: string;
  metadata?: Record<string, unknown>;
}

export async function logAuditEvent(entry: AuditLogEntry): Promise<void> {
  const supabase = createRouteHandlerClient({ cookies });

  const { error } = await supabase.from('audit_log').insert({
    ...entry,
    timestamp: new Date().toISOString(),
  });

  if (error) {
    console.error('Failed to write audit log:', error);
    // Don't throw - audit logging should not break functionality
  }
}

export async function getAuditTrail(
  tenantId: string,
  filters: {
    patient_id?: string;
    event_type?: AuditEventType;
    date_from?: string;
    date_to?: string;
    limit?: number;
  }
): Promise<unknown[]> {
  const supabase = createRouteHandlerClient({ cookies });

  let query = supabase
    .from('audit_log')
    .select('*')
    .eq('tenant_id', tenantId);

  if (filters.patient_id) {
    query = query.eq('patient_id', filters.patient_id);
  }
  if (filters.event_type) {
    query = query.eq('event_type', filters.event_type);
  }
  if (filters.date_from) {
    query = query.gte('timestamp', filters.date_from);
  }
  if (filters.date_to) {
    query = query.lte('timestamp', filters.date_to);
  }

  const { data, error } = await query
    .order('timestamp', { ascending: false })
    .limit(filters.limit || 100);

  if (error) throw error;
  return data || [];
}
```

**Step 2: Create audit API routes**

```typescript
// apps/web/app/api/v1/abdm/audit/log/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { logAuditEvent, getAuditTrail } from '@/lib/compliance/audit/audit-logger';

const auditQuerySchema = z.object({
  patient_id: z.string().uuid().optional(),
  event_type: z.string().optional(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
  limit: z.number().min(1).max(1000).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });
    
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase
      .from('users')
      .select('tenant_id, role')
      .eq('id', user.id)
      .single();

    if (!userData?.tenant_id) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 403 });
    }

    // Only admins can view audit logs
    if (userData.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const filters = auditQuerySchema.parse({
      patient_id: searchParams.get('patient_id') || undefined,
      event_type: searchParams.get('event_type') || undefined,
      date_from: searchParams.get('date_from') || undefined,
      date_to: searchParams.get('date_to') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
    });

    const logs = await getAuditTrail(userData.tenant_id, filters);

    return NextResponse.json({ logs });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Audit log get error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

**Step 3: Commit**

```bash
git add apps/web/lib/compliance/audit/ apps/web/app/api/v1/abdm/audit/
git commit -m "feat: implement audit logging system for DPDP compliance"
```

---

## Task 4: Create Database Migrations for Compliance

**Files:**
- Create: `supabase/migrations/009_consent_management.sql`
- Create: `supabase/migrations/010_audit_logging.sql`

**Step 1: Create consent management tables**

```sql
-- supabase/migrations/009_consent_management.sql

-- Consent artifacts
CREATE TABLE consent_artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  requester_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  requester_type TEXT NOT NULL CHECK (requester_type IN ('provider', 'insurance', 'research', 'patient')),
  
  -- Consent details
  purpose TEXT NOT NULL CHECK (purpose IN ('treatment', 'payment', 'research', 'public_health', 'healthcare_operations')),
  purpose_description TEXT NOT NULL,
  data_categories TEXT[] NOT NULL,
  access_level TEXT NOT NULL CHECK (access_level IN ('read', 'write', 'full')),
  
  -- Temporal boundaries
  valid_from TIMESTAMPTZ DEFAULT now(),
  valid_until TIMESTAMPTZ NOT NULL,
  
  -- Status
  status TEXT DEFAULT 'requested' CHECK (status IN ('requested', 'active', 'expired', 'revoked', 'denied')),
  
  -- Revocation
  revoked_at TIMESTAMPTZ,
  revoked_by UUID REFERENCES auth.users(id),
  revocation_reason TEXT,
  
  -- Verification
  signature TEXT,
  verified_at TIMESTAMPTZ,
  
  -- Audit
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID NOT NULL REFERENCES auth.users(id)
);

ALTER TABLE consent_artifacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Patients can view own consents" ON consent_artifacts
  FOR SELECT USING (patient_id = auth.uid());

CREATE POLICY "Requesters can view requested consents" ON consent_artifacts
  FOR SELECT USING (requester_id = auth.uid());

CREATE POLICY "Users can create consents" ON consent_artifacts
  FOR INSERT WITH CHECK (
    requester_id = auth.uid() AND
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND tenant_id = consent_artifacts.tenant_id)
  );

CREATE POLICY "Patients can update own consents" ON consent_artifacts
  FOR UPDATE USING (patient_id = auth.uid());

-- Consent audit log
CREATE TABLE consent_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consent_id UUID NOT NULL REFERENCES consent_artifacts(id) ON DELETE CASCADE,
  event TEXT NOT NULL,
  actor_id UUID NOT NULL REFERENCES auth.users(id),
  metadata JSONB,
  timestamp TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE consent_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view consent audit for their consents" ON consent_audit_log
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM consent_artifacts 
      WHERE id = consent_audit_log.consent_id 
      AND (patient_id = auth.uid() OR requester_id = auth.uid())
    )
  );

-- Data access log
CREATE TABLE data_access_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consent_id UUID REFERENCES consent_artifacts(id),
  accessor_id UUID NOT NULL REFERENCES auth.users(id),
  patient_id UUID NOT NULL REFERENCES auth.users(id),
  access_type TEXT NOT NULL,
  details JSONB,
  timestamp TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE data_access_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own data access" ON data_access_log
  FOR SELECT USING (patient_id = auth.uid() OR accessor_id = auth.uid());

-- Indexes
CREATE INDEX idx_consent_artifacts_patient ON consent_artifacts(patient_id);
CREATE INDEX idx_consent_artifacts_requester ON consent_artifacts(requester_id);
CREATE INDEX idx_consent_artifacts_status ON consent_artifacts(status) WHERE status = 'active';
CREATE INDEX idx_consent_artifacts_valid ON consent_artifacts(valid_until) WHERE status = 'active';
CREATE INDEX idx_consent_audit_log_consent ON consent_audit_log(consent_id);
CREATE INDEX idx_data_access_consent ON data_access_log(consent_id);
CREATE INDEX idx_data_access_patient ON data_access_log(patient_id);
```

**Step 2: Create audit logging tables**

```sql
-- supabase/migrations/010_audit_logging.sql

-- Main audit log
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  actor_id UUID NOT NULL REFERENCES auth.users(id),
  actor_type TEXT NOT NULL DEFAULT 'user',
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES auth.users(id),
  resource_type TEXT,
  resource_id TEXT,
  action TEXT NOT NULL,
  reason TEXT,
  data_categories TEXT[],
  consent_id UUID,
  ip_address INET,
  user_agent TEXT,
  metadata JSONB,
  timestamp TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can view audit log" ON audit_log
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND tenant_id = audit_log.tenant_id 
      AND role = 'admin'
    )
  );

-- Indexes for audit queries
CREATE INDEX idx_audit_log_tenant ON audit_log(tenant_id);
CREATE INDEX idx_audit_log_patient ON audit_log(patient_id);
CREATE INDEX idx_audit_log_event ON audit_log(event_type);
CREATE INDEX idx_audit_log_actor ON audit_log(actor_id);
CREATE INDEX idx_audit_log_timestamp ON audit_log(timestamp);
CREATE INDEX idx_audit_log_tenant_time ON audit_log(tenant_id, timestamp);

-- Partitioning for large audit tables (optional, for future)
-- CREATE TABLE audit_log_2024 PARTITION OF audit_log
--   FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');

-- Function to auto-expire consent
CREATE OR REPLACE FUNCTION expire_old_consents()
RETURNS void AS $$
BEGIN
  UPDATE consent_artifacts
  SET status = 'expired'
  WHERE status = 'active'
    AND valid_until < now();
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_consent_artifacts_updated_at
  BEFORE UPDATE ON consent_artifacts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

**Step 3: Commit**

```bash
git add supabase/migrations/009_consent_management.sql supabase/migrations/010_audit_logging.sql
git commit -m "feat: add database migrations for consent management and audit logging"
```

---

## Success Criteria Verification

| Criteria | Verification |
|----------|-------------|
| Consent mandatory | `POST /api/v1/abdm/health-records/fetch` requires consent_id |
| Audit trails | All actions logged with actor, reason, data category |
| DPDP compliance | Consent artifacts, revocation, purpose limitation |
| ABDM ready | FHIR R4 mapping, HIU/HIP endpoints |

---

**Plan Complete!** Ready for execution via subagent-driven-development.

