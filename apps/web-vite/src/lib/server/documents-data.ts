/**
 * Server-only documents data helpers for web-vite (TanStack Start).
 *
 * Adapted from legacy documents data layer.
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";

// ---------------------------------------------------------------------------
// Row types (internal)
// ---------------------------------------------------------------------------

interface DocumentRow {
  id: string;
  tenant_id: string;
  name: string | null;
  type: string | null;
  patient_id: string | null;
  uploaded_by: string | null;
  created_at: string;
  size_bytes: number | null;
}

// ---------------------------------------------------------------------------
// Public result types
// ---------------------------------------------------------------------------

export interface DocumentsListResult {
  documents: DocumentItem[];
  warning: string | null;
}

export interface DocumentItem {
  id: string;
  name: string;
  type: string;
  patientId: string | null;
  uploadedBy: string;
  createdAt: string;
  sizeBytes: number;
}

export interface DocumentsDataContext {
  tenantId: string;
  userId: string;
  role: string;
}

// ---------------------------------------------------------------------------
// fetchTenantDocuments
// ---------------------------------------------------------------------------

/**
 * Returns documents for a tenant,
 * explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty — callers must supply a resolved tenant context.
 */
export async function fetchTenantDocuments(
  ctx: DocumentsDataContext,
): Promise<DocumentsListResult> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required for documents queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const warnings: string[] = [];

  const { data, error } = await supabase
    .from("documents")
    .select("id, tenant_id, name, type, patient_id, uploaded_by, created_at, size_bytes")
    .eq("tenant_id", ctx.tenantId)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    warnings.push("documents");
  }

  const rows = (data ?? []) as DocumentRow[];

  const documents: DocumentItem[] = rows.map((row) => ({
    id: row.id,
    name: row.name ?? "Untitled",
    type: row.type ?? "other",
    patientId: row.patient_id,
    uploadedBy: row.uploaded_by ?? "Unknown",
    createdAt: row.created_at,
    sizeBytes: row.size_bytes ?? 0,
  }));

  return {
    documents,
    warning: warnings.length > 0 ? "Some documents could not be loaded." : null,
  };
}
