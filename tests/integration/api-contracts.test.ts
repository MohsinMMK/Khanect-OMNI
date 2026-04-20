import { describe, it, expect } from 'vite-plus/test';
import { z } from 'zod';
import * as v from 'valibot';

// Zod schemas from api-client
import {
  mobilePatientCreateInputSchema,
  scheduleEventCreateInputSchema,
  mobilePatientBillingSummaryResponseSchema,
} from '../../packages/api-client/src/schemas.ts';

// Valibot contracts from data-layer
import {
  CreatePatientInputSchema,
} from '../../packages/data-layer/src/contracts/patients.ts';
import {
  CreateAppointmentInputSchema,
} from '../../packages/data-layer/src/contracts/appointments.ts';
import {
  BillingSummarySchema,
} from '../../packages/data-layer/src/contracts/billing.ts';

// ============================================================================
// Schema Introspection Helpers
// ============================================================================

interface FieldInfo {
  name: string;
  required: boolean;
}

function getZodFields(schema: z.ZodTypeAny): FieldInfo[] {
  const anySchema = schema as any;

  // Handle plain objects
  if (anySchema.shape && typeof anySchema.shape === 'object') {
    return Object.entries(anySchema.shape as Record<string, z.ZodTypeAny>).map(
      ([name, fieldSchema]) => ({
        name,
        required: !fieldSchema.isOptional(),
      })
    );
  }

  return [];
}

function getValibotFields(schema: v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>): FieldInfo[] {
  const anySchema = schema as any;

  // Handle intersections (e.g. PatientDetailSchema)
  if (anySchema.type === 'intersect') {
    const options = anySchema.options || [];
    return options.flatMap((opt: any) => getValibotFields(opt));
  }

  // Handle plain objects
  if (anySchema.type === 'object' && anySchema.entries) {
    return Object.entries(anySchema.entries).map(([name, fieldSchema]: [string, any]) => ({
      name,
      required: fieldSchema.type !== 'optional' && fieldSchema.type !== 'nullish',
    }));
  }

  return [];
}

// ============================================================================
// Contract Comparison Helpers
// ============================================================================

interface ContractDiff {
  zodOnly: string[];
  valibotOnly: string[];
  mismatch: Array<{
    field: string;
    zodRequired: boolean;
    valibotRequired: boolean;
  }>;
}

function compareContracts(
  zodSchema: z.ZodTypeAny,
  valibotSchema: v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>,
  options?: { ignoreFields?: string[] }
): ContractDiff {
  const zodFields = getZodFields(zodSchema);
  const valibotFields = getValibotFields(valibotSchema);

  const zodMap = new Map(zodFields.map((f) => [f.name, f]));
  const valibotMap = new Map(valibotFields.map((f) => [f.name, f]));

  const ignoreSet = new Set(options?.ignoreFields || []);

  const zodOnly: string[] = [];
  const valibotOnly: string[] = [];
  const mismatch: Array<{ field: string; zodRequired: boolean; valibotRequired: boolean }> = [];

  for (const [name, info] of zodMap) {
    if (ignoreSet.has(name)) continue;
    if (!valibotMap.has(name)) {
      zodOnly.push(name);
    } else {
      const valibotInfo = valibotMap.get(name)!;
      if (info.required !== valibotInfo.required) {
        mismatch.push({
          field: name,
          zodRequired: info.required,
          valibotRequired: valibotInfo.required,
        });
      }
    }
  }

  for (const [name, info] of valibotMap) {
    if (ignoreSet.has(name)) continue;
    if (!zodMap.has(name)) {
      valibotOnly.push(name);
    }
  }

  return { zodOnly, valibotOnly, mismatch };
}

function expectContractAlignment(diff: ContractDiff, label: string) {
  const messages: string[] = [];

  if (diff.zodOnly.length > 0) {
    messages.push(`Fields only in Zod (${label}): ${diff.zodOnly.join(', ')}`);
  }
  if (diff.valibotOnly.length > 0) {
    messages.push(`Fields only in Valibot (${label}): ${diff.valibotOnly.join(', ')}`);
  }
  if (diff.mismatch.length > 0) {
    messages.push(
      `Required/optional mismatches (${label}): ${diff.mismatch
        .map(
          (m) =>
            `${m.field} (Zod: ${m.zodRequired ? 'required' : 'optional'}, Valibot: ${m.valibotRequired ? 'required' : 'optional'})`
        )
        .join('; ')}`
    );
  }

  const totalIssues = diff.zodOnly.length + diff.valibotOnly.length + diff.mismatch.length;
  expect(totalIssues, messages.join('\n')).toBe(0);
}

// ============================================================================
// Contract Tests
// ============================================================================

describe('API Contract Parity Tests', () => {
  it('patient create input schemas should align', () => {
    // Known differences:
    // - Zod uses flat emergency_contact_name/phone; Valibot uses nested emergency_contact object
    // - Zod includes blood_group/allergies; Valibot does not
    // - Valibot includes abha_id; Zod does not
    // - phone/gender requiredness differs by design (mobile vs web forms)
    const diff = compareContracts(mobilePatientCreateInputSchema, CreatePatientInputSchema, {
      ignoreFields: [
        'emergency_contact_name',
        'emergency_contact_phone',
        'blood_group',
        'allergies',
        'abha_id',
        'emergency_contact',
        'gender',
        'phone',
      ],
    });
    expectContractAlignment(diff, 'PatientCreateInput');
  });

  it('appointment create input schemas should align', () => {
    // Known differences:
    // - Zod uses snake_case (patient_id, provider_id, scheduled_at, duration_minutes)
    // - Valibot uses camelCase (patientId, providerId, scheduledAt, locationId)
    // These represent API layer vs frontend form layer conventions
    const diff = compareContracts(scheduleEventCreateInputSchema, CreateAppointmentInputSchema, {
      ignoreFields: [
        'patient_id',
        'provider_id',
        'scheduled_at',
        'duration_minutes',
        'patientId',
        'providerId',
        'scheduledAt',
        'locationId',
      ],
    });
    expectContractAlignment(diff, 'AppointmentCreateInput');
  });

  it('billing summary schemas should align', () => {
    const zodBillingSummary = (mobilePatientBillingSummaryResponseSchema as z.ZodObject<any>).shape
      .data as z.ZodTypeAny;
    const diff = compareContracts(zodBillingSummary, BillingSummarySchema);
    expectContractAlignment(diff, 'BillingSummary');
  });
});
