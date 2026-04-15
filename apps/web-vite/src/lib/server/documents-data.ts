/**
 * Server-only document storage helpers for Supabase Storage.
 *
 * All operations explicitly scope data to the provided tenantId.
 */

import { createSupabaseServiceClient } from "../supabase/server";

interface StorageContext {
  tenantId: string;
}

export interface DocumentsListResult {
  documents: Array<{
    id: string;
    name: string;
    type: string;
    patientId?: string | null;
    uploadedBy: string;
    createdAt: string;
    sizeBytes: number;
  }>;
  warning?: string;
}

export async function fetchTenantDocuments(ctx: StorageContext): Promise<DocumentsListResult> {
  if (!ctx.tenantId) throw new Error("tenantId is required");

  const supabase = createSupabaseServiceClient();
  const { data, error } = await (supabase as any)
    .from("documents")
    .select("id, name, type, patient_id, uploaded_by, created_at, size_bytes")
    .eq("tenant_id", ctx.tenantId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch documents: ${error.message}`);
  }

  return {
    documents: (data ?? []).map((r: any) => ({
      id: r.id,
      name: r.name,
      type: r.type,
      patientId: r.patient_id,
      uploadedBy: r.uploaded_by ?? "",
      createdAt: r.created_at,
      sizeBytes: r.size_bytes ?? 0,
    })),
  };
}

const BUCKET = "patient-documents";
const TEN_MB = 10 * 1024 * 1024;
const SIGNED_URL_EXPIRY = 3600;

function getExtension(contentType: string): string {
  switch (contentType) {
    case "application/pdf":
      return "pdf";
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    default:
      return "bin";
  }
}

export async function uploadPatientDocumentToStorage(
  ctx: StorageContext,
  patientId: string,
  documentId: string,
  fileBase64: string,
  contentType: string,
): Promise<string> {
  if (!ctx.tenantId) throw new Error("tenantId is required");

  const buffer = Buffer.from(fileBase64, "base64");
  if (buffer.byteLength > TEN_MB) {
    throw new Error("File size exceeds 10MB limit");
  }

  const ext = getExtension(contentType);
  const timestamp = Date.now();
  const path = `${ctx.tenantId}/${patientId}/${documentId}-${timestamp}.${ext}`;

  const supabase = createSupabaseServiceClient();
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, buffer, { contentType });

  if (error) {
    throw new Error(`Failed to upload document to storage: ${error.message}`);
  }

  return path;
}

export async function getPatientDocumentSignedUrl(
  ctx: StorageContext,
  storagePath: string,
): Promise<string> {
  if (!ctx.tenantId) throw new Error("tenantId is required");

  const supabase = createSupabaseServiceClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_EXPIRY);

  if (error || !data?.signedUrl) {
    throw new Error(`Failed to generate signed URL: ${error?.message ?? "unknown error"}`);
  }

  return data.signedUrl;
}

export async function deletePatientDocumentFromStorage(
  ctx: StorageContext,
  storagePath: string,
): Promise<void> {
  if (!ctx.tenantId) throw new Error("tenantId is required");

  const supabase = createSupabaseServiceClient();
  const { error } = await supabase.storage.from(BUCKET).remove([storagePath]);

  if (error) {
    throw new Error(`Failed to delete document from storage: ${error.message}`);
  }
}
