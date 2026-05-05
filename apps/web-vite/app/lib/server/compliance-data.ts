/**
 * Server-only compliance data helpers for web-vite (TanStack Start).
 *
 * Adapted from legacy compliance data layer.
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";
import { requireEnv } from "@/lib/env";

const ENCORE_API_URL = requireEnv(
  "VITE_ENCORE_API_URL",
  import.meta.env.VITE_ENCORE_API_URL,
  "http://localhost:4000"
);

// ---------------------------------------------------------------------------
// Row types (internal)
// ---------------------------------------------------------------------------

interface ComplianceRow {
  id: string;
  tenant_id: string;
  category: string | null;
  title: string | null;
  description: string | null;
  status: string | null;
  last_checked: string | null;
  due_date: string | null;
}

// ---------------------------------------------------------------------------
// Public result types
// ---------------------------------------------------------------------------

export interface ComplianceListResult {
  items: ComplianceItem[];
  warning: string | null;
}

export interface ComplianceItem {
  id: string;
  category: string;
  title: string;
  description: string | null;
  status: string;
  lastChecked: string;
  dueDate: string;
}

export interface ComplianceDataContext {
  tenantId: string;
  userId: string;
  role: string;
}

// ---------------------------------------------------------------------------
// Compliance summary types
// ---------------------------------------------------------------------------

export interface ComplianceSummaryResult {
  patient_id: string;
  consent: {
    patient_id: string;
    status: "granted" | "pending" | "revoked" | "expired";
    date?: string;
    type?: string;
    version?: string;
    purpose?: string;
  };
  dpdp: {
    retention_compliant: boolean;
    access_logs_available: boolean;
    last_audit_date?: string;
    findings?: string[];
    overall_status: "compliant" | "non_compliant" | "partial";
  };
  abdm: {
    health_id_linked: boolean;
    health_id?: string | undefined;
    linkage_date?: string;
    fhir_compliant: boolean;
    consent_manager_status: "active" | "inactive" | "pending";
  };
  generated_at: string;
}

// ---------------------------------------------------------------------------
// fetchTenantCompliance
// ---------------------------------------------------------------------------

/**
 * Returns compliance items for a tenant,
 * explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty — callers must supply a resolved tenant context.
 */
export async function fetchTenantCompliance(
  ctx: ComplianceDataContext,
): Promise<ComplianceListResult> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required for compliance queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const warnings: string[] = [];

  const { data, error } = await supabase
    .from("compliance_items")
    .select("id, tenant_id, category, title, description, status, last_checked, due_date")
    .eq("tenant_id", ctx.tenantId)
    .order("due_date", { ascending: true })
    .limit(200);

  if (error) {
    warnings.push("compliance");
  }

  const rows = (data ?? []) as ComplianceRow[];

  const items: ComplianceItem[] = rows.map((row) => ({
    id: row.id,
    category: row.category ?? "General",
    title: row.title ?? "Untitled",
    description: row.description,
    status: row.status ?? "pending_review",
    lastChecked: row.last_checked ?? row.due_date ?? new Date().toISOString(),
    dueDate: row.due_date ?? new Date().toISOString().split("T")[0],
  }));

  return {
    items,
    warning: warnings.length > 0 ? "Some compliance data could not be loaded." : null,
  };
}

// ---------------------------------------------------------------------------
// fetchComplianceSummary
// ---------------------------------------------------------------------------

interface PatientComplianceRow {
  id: string;
  abha_id?: string | null;
  abha_number?: string | null;
}

interface AbdmRecordRow {
  abha_number: string | null;
  abha_address: string | null;
  kyc_status: string | null;
  status: string | null;
}

interface ConsentArtifactRow {
  status: string | null;
  purpose: string | null;
  created_at: string | null;
}

interface AuditLogRow {
  created_at: string | null;
}

/**
 * Returns a compliance summary for a specific patient.
 * Queries real tables when available and falls back to safe defaults.
 */
export async function fetchComplianceSummary(
  ctx: ComplianceDataContext,
  patientId: string,
): Promise<ComplianceSummaryResult> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required for compliance queries");
  }

  const supabase = await createRequestSupabaseServerClient();

  const [patientResult, abdmResult, consentResult, auditResult, complianceItemsResult] =
    await Promise.all([
      supabase
        .from("patients")
        .select("id, abha_id, abha_number")
        .eq("tenant_id", ctx.tenantId)
        .eq("id", patientId)
        .maybeSingle(),
      supabase
        .from("abdm_abha_records")
        .select("abha_number, abha_address, kyc_status, status")
        .eq("tenant_id", ctx.tenantId)
        .eq("patient_id", patientId)
        .maybeSingle(),
      supabase
        .from("abdm_consent_artifacts")
        .select("status, purpose, created_at")
        .eq("tenant_id", ctx.tenantId)
        .eq("patient_id", patientId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("audit_logs")
        .select("created_at")
        .eq("tenant_id", ctx.tenantId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from("compliance_items").select("status").eq("tenant_id", ctx.tenantId).limit(100),
    ]);

  const patientRow = (patientResult.data ?? null) as PatientComplianceRow | null;
  const abdmRow = (abdmResult.data ?? null) as AbdmRecordRow | null;
  const consentRow = (consentResult.data ?? null) as ConsentArtifactRow | null;
  const auditRow = (auditResult.data ?? null) as AuditLogRow | null;
  const complianceRows = (complianceItemsResult.data ?? []) as Array<{ status: string | null }>;

  const abhaNumber = abdmRow?.abha_number ?? patientRow?.abha_id ?? patientRow?.abha_number ?? null;
  const healthIdLinked = abdmRow?.status === "LINKED" || Boolean(abhaNumber);

  const consentStatusRaw = consentRow?.status?.toLowerCase() ?? "pending";
  const consentStatus =
    consentStatusRaw === "granted"
      ? "granted"
      : consentStatusRaw === "revoked"
        ? "revoked"
        : consentStatusRaw === "expired"
          ? "expired"
          : "pending";

  const nonCompliantCount = complianceRows.filter((r) => r.status === "non_compliant").length;
  const overallStatus: ComplianceSummaryResult["dpdp"]["overall_status"] =
    nonCompliantCount === 0 ? "compliant" : nonCompliantCount > 3 ? "non_compliant" : "partial";

  return {
    patient_id: patientId,
    consent: {
      patient_id: patientId,
      status: consentStatus,
      date: consentRow?.created_at ?? undefined,
      type: consentRow?.purpose ?? undefined,
      version: undefined,
      purpose: consentRow?.purpose ?? undefined,
    },
    dpdp: {
      retention_compliant: nonCompliantCount === 0,
      access_logs_available: Boolean(auditRow?.created_at),
      last_audit_date: auditRow?.created_at ?? undefined,
      findings:
        nonCompliantCount > 0 ? [`${nonCompliantCount} compliance item(s) flagged`] : undefined,
      overall_status: overallStatus,
    },
    abdm: {
      health_id_linked: healthIdLinked,
      health_id: abhaNumber ?? undefined,
      linkage_date: abdmRow?.status === "LINKED" ? new Date().toISOString() : undefined,
      fhir_compliant: healthIdLinked,
      consent_manager_status:
        (abdmRow?.kyc_status?.toLowerCase() as ComplianceSummaryResult["abdm"]["consent_manager_status"]) ===
        "active"
          ? "active"
          : (abdmRow?.kyc_status?.toLowerCase() as ComplianceSummaryResult["abdm"]["consent_manager_status"]) ===
              "inactive"
            ? "inactive"
            : "pending",
    },
    generated_at: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Encore proxy functions (compliance-extended.ts)
// ---------------------------------------------------------------------------

export interface PatientConsent {
  id: string;
  patient_id: string;
  purpose: string;
  status: string;
  granted_at: string;
  version: string;
}

export interface PatientConsentListResponse {
  consents: PatientConsent[];
}

export interface AuditLogEntry {
  id: string;
  tenant_id: string;
  user_id: string;
  event_type: string;
  resource_type: string;
  resource_id: string;
  action: string;
  ip_address?: string;
  created_at: string;
}

export interface AuditLogListResponse {
  entries: AuditLogEntry[];
  total: number;
}

export interface ComplianceReport {
  id: string;
  tenant_id: string;
  report_type: string;
  period_start: string;
  period_end: string;
  status: string;
  download_url?: string;
  generated_at?: string;
  created_at: string;
}

export interface ComplianceReportListResponse {
  reports: ComplianceReport[];
}

export interface AnonymizationJob {
  id: string;
  tenant_id: string;
  patient_ids: string[];
  purpose: string;
  status: string;
  record_count?: number;
  download_url?: string;
  error_message?: string;
  created_at: string;
  completed_at?: string;
}

export interface AnonymizationJobListResponse {
  jobs: AnonymizationJob[];
}

async function encoreFetch(
  path: string,
  options: RequestInit,
  tenantId: string,
  userId: string,
  role: string,
) {
  const response = await fetch(`${ENCORE_API_URL}/api${path}`, {
    ...options,
    headers: {
      ...options.headers,
      "Content-Type": "application/json",
      "X-Tenant-ID": tenantId,
      "X-User-ID": userId,
      "X-User-Role": role,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Service unavailable" }));
    throw new Error(`${path} failed: ${error.message || response.statusText}`);
  }

  return response.json();
}

export async function fetchPatientConsents(
  patientId: string,
  ctx: { tenantId: string; userId: string; role: string },
): Promise<PatientConsentListResponse> {
  return encoreFetch(
    `/compliance/consents/${encodeURIComponent(patientId)}`,
    { method: "GET" },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function fetchAllConsents(
  ctx: { tenantId: string; userId: string; role: string },
): Promise<PatientConsentListResponse> {
  return encoreFetch(
    "/compliance/consents",
    { method: "GET" },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function fetchAuditLogs(
  input: {
    startDate?: string;
    endDate?: string;
    eventType?: string;
    userId?: string;
  },
  ctx: { tenantId: string; userId: string; role: string },
): Promise<AuditLogListResponse> {
  const params = new URLSearchParams();
  if (input.startDate) params.set("start_date", input.startDate);
  if (input.endDate) params.set("end_date", input.endDate);
  if (input.eventType) params.set("event_type", input.eventType);
  if (input.userId) params.set("user_id", input.userId);
  const qs = params.toString();
  return encoreFetch(
    `/compliance/audit-logs${qs ? "?" + qs : ""}`,
    { method: "GET" },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function fetchComplianceReports(
  ctx: { tenantId: string; userId: string; role: string },
): Promise<ComplianceReportListResponse> {
  return encoreFetch(
    "/compliance/reports",
    { method: "GET" },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function createComplianceReport(
  data: { report_type: string; period_start: string; period_end: string },
  ctx: { tenantId: string; userId: string; role: string },
): Promise<ComplianceReport> {
  return encoreFetch(
    "/compliance/reports",
    { method: "POST", body: JSON.stringify(data) },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function fetchAnonymizationJobs(
  ctx: { tenantId: string; userId: string; role: string },
): Promise<AnonymizationJobListResponse> {
  return encoreFetch(
    "/compliance/anonymization",
    { method: "GET" },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function createAnonymizationJob(
  data: { patient_ids: string[]; purpose: string },
  ctx: { tenantId: string; userId: string; role: string },
): Promise<AnonymizationJob> {
  return encoreFetch(
    "/compliance/anonymization",
    { method: "POST", body: JSON.stringify(data) },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function updateAnonymizationJob(
  id: string,
  data: { status: string },
  ctx: { tenantId: string; userId: string; role: string },
): Promise<AnonymizationJob> {
  return encoreFetch(
    `/compliance/anonymization/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(data) },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function updateConsent(
  id: string,
  data: { status: string },
  ctx: { tenantId: string; userId: string; role: string },
): Promise<PatientConsent> {
  return encoreFetch(
    `/compliance/consents/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(data) },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}
