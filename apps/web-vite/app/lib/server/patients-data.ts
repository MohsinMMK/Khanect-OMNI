/**
 * Server-only patient data helpers for web-vite (TanStack Start).
 *
 * Adapted from the legacy Next.js patient data layer.
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createSupabaseServiceClient } from "../supabase/server";
import { isSchemaMismatchError } from "./schema-compat";
import { uploadPatientDocumentToStorage, getPatientDocumentSignedUrl } from "./documents-data";
import type {
  CreatePatientInput,
  PatientListInput,
  PatientRecordDetail,
  TablePageInfo,
  PatientVital,
  PatientClinicalNote,
  PatientDiagnosis,
  PatientMedication,
  PatientDetail,
  CreatePatientVitalInput,
  CreatePatientClinicalNoteInput,
  CreatePatientDiagnosisInput,
  CreatePatientMedicationInput,
  UpdatePatientInput,
  CreatePatientDocumentInput,
  PatientDocument,
} from "@khanect/data-layer";

interface PatientRow {
  id: string;
  first_name: string | null;
  last_name: string | null;
  date_of_birth: string | null;
  gender: string | null;
  phone: string | null;
  email: string | null;
  abha_id?: string | null;
  abha_number?: string | null;
  address?: unknown;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string | null;
  emergency_contact?: unknown;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  blood_group?: string | null;
  blood_type?: string | null;
  allergies?: string | string[] | null;
  medical_history?: string | null;
  created_at: string;
  updated_at?: string | null;
}

interface AppointmentRecordRow {
  id: string;
  scheduled_at: string;
  status: string | null;
  reason: string | null;
  notes: string | null;
}

interface TaskRecordRow {
  id: string;
  title: string;
  status: string | null;
  priority: string | null;
  due_at: string | null;
}

interface DocumentRecordRow {
  id: string;
  name: string | null;
  type: string | null;
  patient_id: string | null;
  uploaded_by: string | null;
  created_at: string;
  size_bytes: number | null;
}

interface VitalRecordRow {
  id: string;
  recorded_at: string;
  temperature_c: number | null;
  pulse_bpm: number | null;
  systolic_bp: number | null;
  diastolic_bp: number | null;
  oxygen_saturation_pct: number | null;
  respiratory_rate_bpm: number | null;
  notes: string | null;
}

interface LabRecordRow {
  id: string;
  resulted_at: string;
  test_name: string;
  status: string | null;
  result_value: string | null;
  reference_range: string | null;
  unit: string | null;
  interpretation: string | null;
  notes: string | null;
}

interface DiagnosisRecordRow {
  id: string;
  recorded_at: string;
  code: string | null;
  system: string | null;
  label: string;
  status: string | null;
  notes: string | null;
}

interface ImagingRecordRow {
  id: string;
  performed_at: string;
  modality: string;
  title: string;
  status: string | null;
  report_summary: string | null;
  document_id: string | null;
}

interface ClinicalNoteRecordRow {
  id: string;
  recorded_at: string;
  author_name: string | null;
  author_id: string | null;
  note_type: string | null;
  title: string | null;
  body: string;
}

interface AbdmRecordRow {
  abha_number: string | null;
  abha_address: string | null;
  kyc_status: string | null;
  status: string | null;
}

interface ConsentRecordRow {
  status: string | null;
}

export interface FetchTenantPatientsParams {
  tenantId: string;
  input?: PatientListInput;
}

export interface FetchTenantPatientsResult {
  patients: Array<{
    id: string;
    first_name: string;
    last_name: string;
    date_of_birth: string | undefined;
    gender: string | undefined;
    phone: string | undefined;
    email: string | undefined;
    abha_id: string | undefined;
    created_at: string;
  }>;
  pageInfo: TablePageInfo;
  warning?: string;
}

export interface FetchTenantPatientByIdParams {
  tenantId: string;
  id: string;
}

type OptionalModuleName =
  | "Appointments"
  | "Tasks"
  | "Documents"
  | "Vitals"
  | "Lab results"
  | "Diagnoses"
  | "Imaging studies"
  | "Clinical notes"
  | "ABDM status"
  | "ABDM consent";

function normalizeAllergies(value: PatientRow["allergies"]): string | undefined {
  if (!value) return undefined;
  if (Array.isArray(value)) return value.filter(Boolean).join(", ") || undefined;
  return value;
}

function normalizeAddress(value: unknown): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    return (
      [
        record.line1,
        record.line2,
        record.address_line1,
        record.address_line2,
        record.city,
        record.state,
        record.postal_code,
        record.country,
      ]
        .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
        .join(", ") || undefined
    );
  }
  return undefined;
}

function normalizePatientAddress(row: PatientRow): string | undefined {
  const structuredAddress = [
    row.address_line1,
    row.address_line2,
    row.city,
    row.state,
    row.postal_code,
    row.country,
  ]
    .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
    .join(", ");
  return structuredAddress || normalizeAddress(row.address);
}

function normalizeEmergencyContact(row: PatientRow): string | undefined {
  const structuredContact = [row.emergency_contact_name, row.emergency_contact_phone]
    .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
    .join(" ");
  return structuredContact || normalizeAddress(row.emergency_contact);
}

async function loadOptionalRows<T>(
  warnings: string[],
  label: OptionalModuleName,
  query: PromiseLike<{ data: unknown; error: { message?: string } | null }>,
): Promise<T[]> {
  const { data, error } = await query;
  if (error) {
    warnings.push(`${label} could not be loaded.`);
    return [];
  }
  return (data ?? []) as T[];
}

async function loadOptionalSingle<T>(
  warnings: string[],
  label: OptionalModuleName,
  query: PromiseLike<{ data: unknown; error: { message?: string } | null }>,
): Promise<T | null> {
  const { data, error } = await query;
  if (error) {
    warnings.push(`${label} could not be loaded.`);
    return null;
  }
  return (data ?? null) as T | null;
}

/**
 * Returns patients list scoped to the given tenantId.
 *
 * Throws if `tenantId` is empty.
 */
export async function fetchTenantPatients({
  tenantId,
  input = {},
}: FetchTenantPatientsParams): Promise<FetchTenantPatientsResult> {
  if (!tenantId) {
    throw new Error("tenantId is required for patient queries");
  }

  // Use service role client for patients table to bypass RLS
  // Authorization is enforced at the application level via middleware
  const supabase = createSupabaseServiceClient();
  const limit = input.limit ?? 500;
  const offset = input.offset ?? 0;
  const search = input.search?.trim().toLowerCase() ?? "";
  const sortBy = input.sortBy ?? "name";
  const sortDirection = input.sortDirection ?? "asc";

  const { data, error } = await supabase
    .from("patients")
    .select(
      "id, first_name, last_name, date_of_birth, gender, phone, email, abha_number, created_at",
    )
    .eq("tenant_id", tenantId)
    .order("first_name", { ascending: true })
    .limit(500);

  if (error) {
    if (isSchemaMismatchError(error)) {
      return {
        patients: [],
        pageInfo: {
          limit,
          offset,
          total: 0,
          hasMore: false,
        },
        warning: "Patient records are not available in this environment yet.",
      };
    }
    throw new Error(`Failed to fetch patients: ${error.message}`);
  }

  const rows = (data ?? []) as PatientRow[];
  const filteredRows = search
    ? rows.filter((row) => {
        const haystack = [
          row.first_name,
          row.last_name,
          row.email,
          row.phone,
          row.abha_id ?? row.abha_number,
        ]
          .filter(Boolean)
          .map((value) => value?.toLowerCase() ?? "");
        return haystack.some((value) => value.includes(search));
      })
    : rows;

  const sortedRows = [...filteredRows].sort((a, b) => {
    const direction = sortDirection === "desc" ? -1 : 1;
    const left =
      sortBy === "email"
        ? (a.email ?? "")
        : sortBy === "createdAt"
          ? a.created_at
          : `${a.first_name ?? ""} ${a.last_name ?? ""}`.trim();
    const right =
      sortBy === "email"
        ? (b.email ?? "")
        : sortBy === "createdAt"
          ? b.created_at
          : `${b.first_name ?? ""} ${b.last_name ?? ""}`.trim();
    return left.localeCompare(right) * direction;
  });

  const pagedRows = sortedRows.slice(offset, offset + limit);
  return {
    patients: pagedRows.map((row) => ({
      id: row.id,
      first_name: row.first_name ?? "",
      last_name: row.last_name ?? "",
      date_of_birth: row.date_of_birth ?? undefined,
      gender: row.gender ?? undefined,
      phone: row.phone ?? undefined,
      email: row.email ?? undefined,
      abha_id: row.abha_id ?? row.abha_number ?? undefined,
      created_at: row.created_at,
    })),
    pageInfo: {
      limit,
      offset,
      total: sortedRows.length,
      hasMore: offset + pagedRows.length < sortedRows.length,
    },
  };
}

/**
 * Returns a single patient by ID, scoped to the given tenantId.
 *
 * Throws if `tenantId` is empty or if patient not found.
 */
export async function fetchTenantPatientById({
  tenantId,
  id,
}: FetchTenantPatientByIdParams): Promise<{
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string | undefined;
  gender: string | undefined;
  phone: string | undefined;
  email: string | undefined;
  abha_id: string | undefined;
  created_at: string;
  address: string | undefined;
  emergency_contact: string | undefined;
  emergency_contact_name?: string | undefined;
  emergency_contact_phone?: string | undefined;
  blood_group?: string | undefined;
}> {
  if (!tenantId) {
    throw new Error("tenantId is required for patient queries");
  }
  if (!id) {
    throw new Error("patient id is required");
  }

  // Use service role client for patients table to bypass RLS
  const supabase = createSupabaseServiceClient();

  const { data, error } = await supabase
    .from("patients")
    .select(
      "id, first_name, last_name, date_of_birth, gender, phone, email, abha_number, address_line1, address_line2, city, state, postal_code, country, emergency_contact_name, emergency_contact_phone, blood_type, created_at",
    )
    .eq("tenant_id", tenantId)
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(`Failed to fetch patient: ${error.message}`);
  }

  if (!data) {
    throw new Error("Patient not found");
  }

  const row = data as PatientRow;
  return {
    id: row.id,
    first_name: row.first_name ?? "",
    last_name: row.last_name ?? "",
    date_of_birth: row.date_of_birth ?? undefined,
    gender: row.gender ?? undefined,
    phone: row.phone ?? undefined,
    email: row.email ?? undefined,
    abha_id: row.abha_id ?? row.abha_number ?? undefined,
    created_at: row.created_at,
    address: normalizePatientAddress(row),
    emergency_contact: normalizeEmergencyContact(row),
    emergency_contact_name: row.emergency_contact_name ?? undefined,
    emergency_contact_phone: row.emergency_contact_phone ?? undefined,
    blood_group: row.blood_type ?? row.blood_group ?? undefined,
  };
}

export async function fetchTenantPatientRecordById({
  tenantId,
  id,
}: FetchTenantPatientByIdParams): Promise<PatientRecordDetail> {
  if (!tenantId) {
    throw new Error("tenantId is required for patient queries");
  }
  if (!id) {
    throw new Error("patient id is required");
  }

  const supabase = createSupabaseServiceClient();
  const warnings: string[] = [];

  const { data: patientData, error: patientError } = await supabase
    .from("patients")
    .select(
      "id, first_name, last_name, date_of_birth, gender, phone, email, abha_number, address_line1, address_line2, city, state, postal_code, country, emergency_contact_name, emergency_contact_phone, blood_type, allergies, medical_history, created_at, updated_at",
    )
    .eq("tenant_id", tenantId)
    .eq("id", id)
    .single();

  if (patientError) {
    throw new Error(`Failed to fetch patient: ${patientError.message}`);
  }
  if (!patientData) {
    throw new Error("Patient not found");
  }

  const patientRow = patientData as PatientRow;
  const appointments = await loadOptionalRows<AppointmentRecordRow>(
    warnings,
    "Appointments",
    supabase
      .from("appointments")
      .select("id, scheduled_at, status, reason, notes")
      .eq("tenant_id", tenantId)
      .eq("patient_id", id)
      .order("scheduled_at", { ascending: false })
      .limit(50),
  );
  const tasks = await loadOptionalRows<TaskRecordRow>(
    warnings,
    "Tasks",
    supabase
      .from("tasks")
      .select("id, title, status, priority, due_at")
      .eq("tenant_id", tenantId)
      .eq("patient_id", id)
      .order("due_at", { ascending: false })
      .limit(50),
  );
  const documents = await loadOptionalRows<DocumentRecordRow>(
    warnings,
    "Documents",
    supabase
      .from("documents")
      .select("id, name, type, patient_id, uploaded_by, created_at, size_bytes")
      .eq("tenant_id", tenantId)
      .eq("patient_id", id)
      .order("created_at", { ascending: false })
      .limit(50),
  );
  const vitals = await loadOptionalRows<VitalRecordRow>(
    warnings,
    "Vitals",
    supabase
      .from("patient_vitals")
      .select(
        "id, recorded_at, temperature_c, pulse_bpm, systolic_bp, diastolic_bp, oxygen_saturation_pct, respiratory_rate_bpm, notes",
      )
      .eq("tenant_id", tenantId)
      .eq("patient_id", id)
      .order("recorded_at", { ascending: false })
      .limit(30),
  );
  const labResults = await loadOptionalRows<LabRecordRow>(
    warnings,
    "Lab results",
    supabase
      .from("patient_lab_results")
      .select(
        "id, resulted_at, test_name, status, result_value, reference_range, unit, interpretation, notes",
      )
      .eq("tenant_id", tenantId)
      .eq("patient_id", id)
      .order("resulted_at", { ascending: false })
      .limit(50),
  );
  const diagnoses = await loadOptionalRows<DiagnosisRecordRow>(
    warnings,
    "Diagnoses",
    supabase
      .from("patient_diagnoses")
      .select("id, recorded_at, code, system, label, status, notes")
      .eq("tenant_id", tenantId)
      .eq("patient_id", id)
      .order("recorded_at", { ascending: false })
      .limit(50),
  );
  const imagingStudies = await loadOptionalRows<ImagingRecordRow>(
    warnings,
    "Imaging studies",
    supabase
      .from("patient_imaging_studies")
      .select("id, performed_at, modality, title, status, report_summary, document_id")
      .eq("tenant_id", tenantId)
      .eq("patient_id", id)
      .order("performed_at", { ascending: false })
      .limit(50),
  );
  const clinicalNotes = await loadOptionalRows<ClinicalNoteRecordRow>(
    warnings,
    "Clinical notes",
    supabase
      .from("patient_clinical_notes")
      .select("id, recorded_at, author_name, author_id, note_type, title, body")
      .eq("tenant_id", tenantId)
      .eq("patient_id", id)
      .order("recorded_at", { ascending: false })
      .limit(50),
  );
  const abdmRecord = await loadOptionalSingle<AbdmRecordRow>(
    warnings,
    "ABDM status",
    supabase
      .from("abdm_abha_records")
      .select("abha_number, abha_address, kyc_status, status")
      .eq("tenant_id", tenantId)
      .eq("patient_id", id)
      .maybeSingle(),
  );
  const consentRecord = await loadOptionalSingle<ConsentRecordRow>(
    warnings,
    "ABDM consent",
    supabase
      .from("abdm_consent_artifacts")
      .select("status")
      .eq("tenant_id", tenantId)
      .eq("patient_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  );

  return {
    patient: {
      id: patientRow.id,
      first_name: patientRow.first_name ?? "",
      last_name: patientRow.last_name ?? "",
      date_of_birth: patientRow.date_of_birth ?? undefined,
      gender: patientRow.gender ?? undefined,
      phone: patientRow.phone ?? undefined,
      email: patientRow.email ?? undefined,
      abha_id: patientRow.abha_id ?? patientRow.abha_number ?? undefined,
      created_at: patientRow.created_at,
      updated_at: patientRow.updated_at ?? undefined,
      address: normalizePatientAddress(patientRow),
      emergency_contact: normalizeEmergencyContact(patientRow),
      emergency_contact_name: patientRow.emergency_contact_name ?? undefined,
      emergency_contact_phone: patientRow.emergency_contact_phone ?? undefined,
      blood_group: patientRow.blood_type ?? patientRow.blood_group ?? undefined,
      allergies: normalizeAllergies(patientRow.allergies),
      medical_history: patientRow.medical_history ?? undefined,
      appointments: appointments.map((row) => ({
        id: row.id,
        scheduled_at: row.scheduled_at,
        status: row.status ?? "scheduled",
        reason: row.reason ?? null,
        notes: row.notes ?? null,
      })),
      tasks: tasks.map((row) => ({
        id: row.id,
        title: row.title,
        status: row.status ?? "pending",
        priority: row.priority ?? "medium",
        due_at: row.due_at ?? null,
      })),
      currentBed: null,
    },
    appointments: appointments.map((row) => ({
      id: row.id,
      scheduled_at: row.scheduled_at,
      status: row.status ?? "scheduled",
      reason: row.reason ?? null,
      notes: row.notes ?? null,
    })),
    documents: documents.map((row) => ({
      id: row.id,
      name: row.name ?? "Untitled",
      type: (row.type ?? "other") as PatientRecordDetail["documents"][number]["type"],
      patientId: row.patient_id ?? undefined,
      uploadedBy: row.uploaded_by ?? "Unknown",
      createdAt: row.created_at,
      sizeBytes: row.size_bytes ?? 0,
    })),
    tasks: tasks.map((row) => ({
      id: row.id,
      title: row.title,
      status: row.status ?? "pending",
      priority: row.priority ?? "medium",
      due_at: row.due_at ?? null,
    })),
    vitals: vitals.map((row) => ({
      id: row.id,
      recordedAt: row.recorded_at,
      temperatureC: row.temperature_c,
      pulseBpm: row.pulse_bpm,
      systolicBp: row.systolic_bp,
      diastolicBp: row.diastolic_bp,
      oxygenSaturationPct: row.oxygen_saturation_pct,
      respiratoryRateBpm: row.respiratory_rate_bpm,
      notes: row.notes,
    })),
    labResults: labResults.map((row) => ({
      id: row.id,
      resultedAt: row.resulted_at,
      testName: row.test_name,
      status: row.status ?? "final",
      resultValue: row.result_value,
      referenceRange: row.reference_range,
      unit: row.unit,
      interpretation: row.interpretation,
      notes: row.notes,
    })),
    diagnoses: diagnoses.map((row) => ({
      id: row.id,
      recordedAt: row.recorded_at,
      code: row.code,
      system: row.system,
      label: row.label,
      status: row.status ?? "active",
      notes: row.notes,
    })),
    imagingStudies: imagingStudies.map((row) => ({
      id: row.id,
      performedAt: row.performed_at,
      modality: row.modality,
      title: row.title,
      status: row.status ?? "available",
      reportSummary: row.report_summary,
      documentId: row.document_id,
    })),
    clinicalNotes: clinicalNotes.map((row) => ({
      id: row.id,
      recordedAt: row.recorded_at,
      authorName: row.author_name,
      authorId: row.author_id ?? null,
      noteType: row.note_type ?? "progress",
      title: row.title ?? "Clinical note",
      body: row.body,
    })),
    abdm: {
      linked:
        abdmRecord?.status === "LINKED" ||
        Boolean(abdmRecord?.abha_number ?? patientRow.abha_id ?? patientRow.abha_number),
      abhaNumber: abdmRecord?.abha_number ?? patientRow.abha_id ?? patientRow.abha_number ?? null,
      abhaAddress: abdmRecord?.abha_address ?? null,
      kycStatus: abdmRecord?.kyc_status ?? null,
      consentStatus: consentRecord?.status ?? null,
    },
    warnings,
  };
}
/**
 * Inserts a new patient record scoped to the given tenantId.
 *
 * Tenant isolation is enforced by explicitly setting tenant_id on insert
 * (defense-in-depth alongside RLS).
 */
export async function insertTenantPatient({
  tenantId,
  data,
}: {
  tenantId: string;
  data: CreatePatientInput;
}) {
  if (!tenantId) {
    throw new Error("tenantId is required for patient insert");
  }

  // Use service role client for patients table to bypass RLS
  const supabase = createSupabaseServiceClient();

  const { data: patient, error } = await supabase
    .from("patients")
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .insert({ ...data, tenant_id: tenantId } as any)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create patient: ${error.message}`);
  }

  return patient;
}

export async function fetchTenantPatientMedications({
  tenantId,
  patientId,
}: {
  tenantId: string;
  patientId: string;
}): Promise<{ medications: PatientMedication[]; warning?: string }> {
  const supabase = createSupabaseServiceClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("patient_medications")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("patient_id", patientId)
    .order("prescribed_at", { ascending: false });

  if (error) {
    if (isSchemaMismatchError(error)) {
      return { medications: [], warning: "Medications table not yet available" };
    }
    throw new Error(`Failed to fetch medications: ${(error as { message: string }).message}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const medications: PatientMedication[] = ((data as any[]) ?? []).map((row: any) => ({
    id: row.id,
    prescribedAt: row.prescribed_at,
    name: row.name,
    genericName: row.generic_name ?? null,
    dosage: row.dosage ?? null,
    frequency: row.frequency ?? null,
    route: row.route ?? null,
    durationDays: row.duration_days ?? null,
    status: row.status ?? "active",
    instructions: row.instructions ?? null,
    prescriberName: row.prescriber_name ?? null,
  }));

  return { medications };
}

export async function insertTenantPatientVital({
  tenantId,
  patientId,
  data,
  actorUserId,
}: {
  tenantId: string;
  patientId: string;
  data: Omit<CreatePatientVitalInput, "patientId">;
  actorUserId?: string;
}): Promise<PatientVital> {
  const supabase = createSupabaseServiceClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("patient_vitals")
    .insert({
      tenant_id: tenantId,
      patient_id: patientId,
      temperature_c: data.temperatureC ?? null,
      pulse_bpm: data.pulseBpm ?? null,
      systolic_bp: data.systolicBp ?? null,
      diastolic_bp: data.diastolicBp ?? null,
      oxygen_saturation_pct: data.oxygenSaturationPct ?? null,
      respiratory_rate_bpm: data.respiratoryRateBpm ?? null,
      notes: data.notes ?? null,
      created_by: actorUserId ?? null,
      updated_by: actorUserId ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to record vital: ${(error as { message: string }).message}`);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = row as any;
  return {
    id: r.id,
    recordedAt: r.recorded_at,
    temperatureC: r.temperature_c,
    pulseBpm: r.pulse_bpm,
    systolicBp: r.systolic_bp,
    diastolicBp: r.diastolic_bp,
    oxygenSaturationPct: r.oxygen_saturation_pct,
    respiratoryRateBpm: r.respiratory_rate_bpm,
    notes: r.notes,
  };
}

export async function insertTenantPatientClinicalNote({
  tenantId,
  patientId,
  data,
  actorUserId,
  authorName,
}: {
  tenantId: string;
  patientId: string;
  data: Omit<CreatePatientClinicalNoteInput, "patientId">;
  actorUserId?: string;
  authorName?: string;
}): Promise<PatientClinicalNote> {
  const supabase = createSupabaseServiceClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("patient_clinical_notes")
    .insert({
      tenant_id: tenantId,
      patient_id: patientId,
      note_type: data.noteType,
      title: data.title,
      body: data.body,
      author_id: actorUserId ?? null,
      author_name: authorName ?? null,
      created_by: actorUserId ?? null,
      updated_by: actorUserId ?? null,
    })
    .select()
    .single();

  if (error)
    throw new Error(`Failed to add clinical note: ${(error as { message: string }).message}`);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = row as any;
  return {
    id: r.id,
    recordedAt: r.recorded_at,
    authorName: r.author_name ?? null,
    authorId: r.author_id ?? null,
    noteType: r.note_type ?? "progress",
    title: r.title ?? "Clinical note",
    body: r.body,
  };
}

export async function updateTenantPatientClinicalNote({
  tenantId,
  patientId,
  id,
  data,
  actorUserId,
}: {
  tenantId: string;
  patientId: string;
  id: string;
  data: { title: string; body: string };
  actorUserId?: string;
}): Promise<PatientClinicalNote> {
  const supabase = createSupabaseServiceClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("patient_clinical_notes")
    .select("id, recorded_at, author_id, author_name, note_type, title, body")
    .eq("id", id)
    .eq("tenant_id", tenantId)
    .eq("patient_id", patientId)
    .single();

  if (error) {
    throw new Error(`Failed to fetch clinical note: ${(error as { message: string }).message}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const existing = row as any;
  if (existing.author_id !== actorUserId) {
    throw new Error("You can only edit notes that you authored.");
  }

  const recordedAt = new Date(existing.recorded_at).getTime();
  const now = Date.now();
  if (now - recordedAt >= 24 * 60 * 60 * 1000) {
    throw new Error("Notes can only be edited within 24 hours of creation.");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: updatedRow, error: updateError } = await (supabase as any)
    .from("patient_clinical_notes")
    .update({
      title: data.title,
      body: data.body,
      updated_by: actorUserId ?? null,
    })
    .eq("id", id)
    .eq("tenant_id", tenantId)
    .eq("patient_id", patientId)
    .select()
    .single();

  if (updateError) {
    throw new Error(
      `Failed to update clinical note: ${(updateError as { message: string }).message}`,
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = updatedRow as any;
  return {
    id: r.id,
    recordedAt: r.recorded_at,
    authorName: r.author_name ?? null,
    authorId: r.author_id ?? null,
    noteType: r.note_type ?? "progress",
    title: r.title ?? "Clinical note",
    body: r.body,
  };
}

export async function insertTenantPatientDiagnosis({
  tenantId,
  patientId,
  data,
  actorUserId,
}: {
  tenantId: string;
  patientId: string;
  data: Omit<CreatePatientDiagnosisInput, "patientId">;
  actorUserId?: string;
}): Promise<PatientDiagnosis> {
  const supabase = createSupabaseServiceClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("patient_diagnoses")
    .insert({
      tenant_id: tenantId,
      patient_id: patientId,
      label: data.label,
      code: data.code ?? null,
      system: data.system ?? null,
      status: data.status ?? "active",
      notes: data.notes ?? null,
      created_by: actorUserId ?? null,
      updated_by: actorUserId ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to add diagnosis: ${(error as { message: string }).message}`);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = row as any;
  return {
    id: r.id,
    recordedAt: r.recorded_at,
    code: r.code ?? null,
    system: r.system ?? null,
    label: r.label,
    status: r.status ?? "active",
    notes: r.notes ?? null,
  };
}

export async function updateTenantPatientDiagnosis({
  tenantId,
  patientId,
  id,
  status,
  actorUserId,
}: {
  tenantId: string;
  patientId: string;
  id: string;
  status: string;
  actorUserId?: string;
}): Promise<PatientDiagnosis> {
  const supabase = createSupabaseServiceClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("patient_diagnoses")
    .update({ status, updated_by: actorUserId ?? null })
    .eq("id", id)
    .eq("tenant_id", tenantId)
    .eq("patient_id", patientId)
    .select()
    .single();

  if (error)
    throw new Error(`Failed to update diagnosis: ${(error as { message: string }).message}`);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = row as any;
  return {
    id: r.id,
    recordedAt: r.recorded_at,
    code: r.code ?? null,
    system: r.system ?? null,
    label: r.label,
    status: r.status ?? "active",
    notes: r.notes ?? null,
  };
}

export async function insertTenantPatientMedication({
  tenantId,
  patientId,
  data,
  actorUserId,
  prescriberName,
}: {
  tenantId: string;
  patientId: string;
  data: Omit<CreatePatientMedicationInput, "patientId">;
  actorUserId?: string;
  prescriberName?: string;
}): Promise<PatientMedication> {
  const supabase = createSupabaseServiceClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error } = await (supabase as any)
    .from("patient_medications")
    .insert({
      tenant_id: tenantId,
      patient_id: patientId,
      name: data.name,
      dosage: data.dosage ?? null,
      frequency: data.frequency ?? null,
      route: data.route ?? null,
      duration_days: data.durationDays ?? null,
      instructions: data.instructions ?? null,
      prescribed_by: actorUserId ?? null,
      prescriber_name: prescriberName ?? null,
      created_by: actorUserId ?? null,
      updated_by: actorUserId ?? null,
    })
    .select()
    .single();

  if (error)
    throw new Error(`Failed to prescribe medication: ${(error as { message: string }).message}`);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = row as any;
  return {
    id: r.id,
    prescribedAt: r.prescribed_at,
    name: r.name,
    genericName: r.generic_name ?? null,
    dosage: r.dosage ?? null,
    frequency: r.frequency ?? null,
    route: r.route ?? null,
    durationDays: r.duration_days ?? null,
    status: r.status ?? "active",
    instructions: r.instructions ?? null,
    prescriberName: r.prescriber_name ?? null,
  };
}

export async function insertTenantPatientDocument({
  tenantId,
  patientId,
  data,
  actorUserId,
}: {
  tenantId: string;
  patientId: string;
  data: Omit<CreatePatientDocumentInput, "patientId">;
  actorUserId?: string;
}): Promise<PatientDocument> {
  const supabase = createSupabaseServiceClient();

  // First insert metadata to get a document ID
  const { data: row, error } = await (supabase as any)
    .from("documents")
    .insert({
      tenant_id: tenantId,
      patient_id: patientId,
      name: data.name,
      type: data.type,
      size_bytes: data.sizeBytes ?? 0,
      uploaded_by: actorUserId ?? null,
    })
    .select()
    .single();

  if (error)
    throw new Error(`Failed to upload document: ${(error as { message: string }).message}`);

  const r = row as any;
  let storagePath: string | null = null;
  let fileUrl: string | null = null;

  // If file data is provided, upload to Supabase Storage and update the row
  if (data.fileBase64 && data.contentType) {
    try {
      storagePath = await uploadPatientDocumentToStorage(
        { tenantId },
        patientId,
        r.id,
        data.fileBase64,
        data.contentType,
      );
      fileUrl = await getPatientDocumentSignedUrl({ tenantId }, storagePath);

      const { error: updateError } = await (supabase as any)
        .from("documents")
        .update({ storage_path: storagePath, file_url: fileUrl })
        .eq("id", r.id)
        .eq("tenant_id", tenantId);

      if (updateError) {
        throw new Error(`Failed to update document with storage path: ${updateError.message}`);
      }
    } catch (storageError) {
      // Attempt to clean up the orphaned metadata row on storage failure
      await (supabase as any).from("documents").delete().eq("id", r.id).eq("tenant_id", tenantId);
      throw storageError;
    }
  }

  return {
    id: r.id,
    patientId: r.patient_id,
    name: r.name,
    type: r.type,
    createdAt: r.created_at,
    sizeBytes: r.size_bytes ?? 0,
    uploadedBy: r.uploaded_by ?? null,
  };
}

export async function deleteTenantPatient({
  tenantId,
  patientId,
}: {
  tenantId: string;
  patientId: string;
}): Promise<{ success: boolean }> {
  const supabase = createSupabaseServiceClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("patients")
    .delete()
    .eq("id", patientId)
    .eq("tenant_id", tenantId);

  if (error) throw new Error(`Failed to delete patient: ${(error as { message: string }).message}`);

  return { success: true };
}

export async function updateTenantPatient({
  tenantId,
  patientId,
  data,
  actorUserId,
}: {
  tenantId: string;
  patientId: string;
  data: Omit<UpdatePatientInput, "id">;
  actorUserId?: string;
}): Promise<PatientDetail> {
  const supabase = createSupabaseServiceClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updatePayload: Record<string, any> = { updated_by: actorUserId ?? null };
  if (data.first_name !== undefined) updatePayload.first_name = data.first_name;
  if (data.last_name !== undefined) updatePayload.last_name = data.last_name;
  if (data.date_of_birth !== undefined) updatePayload.date_of_birth = data.date_of_birth;
  if (data.gender !== undefined) updatePayload.gender = data.gender;
  if (data.phone !== undefined) updatePayload.phone = data.phone;
  if (data.email !== undefined) updatePayload.email = data.email;
  if (data.abha_id !== undefined) updatePayload.abha_id = data.abha_id;
  if (data.address !== undefined) updatePayload.address = data.address;
  if (data.emergency_contact !== undefined)
    updatePayload.emergency_contact = data.emergency_contact;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("patients")
    .update(updatePayload)
    .eq("id", patientId)
    .eq("tenant_id", tenantId);

  if (error) throw new Error(`Failed to update patient: ${(error as { message: string }).message}`);

  return fetchTenantPatientById({ tenantId, id: patientId });
}
