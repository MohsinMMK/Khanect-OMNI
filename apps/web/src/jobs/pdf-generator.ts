import { randomUUID } from 'crypto'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { env } from '@/lib/config/env'
import { triggerJob } from '@/lib/jobs/trigger'

export interface PdfGeneratorPayload {
  tenantId: string
  documentName: string
  initiatedBy?: string | null
  reason?: string
  patientId?: string | null
  appointmentId?: string | null
  bucketName?: string
  pathPrefix?: string
  upsert?: boolean
  metadata?: Record<string, string | number | boolean | null>
  contentText?: string
  pdfBase64?: string
}

export interface PdfGeneratorResult {
  storagePath: string
  bucket: string
  bytes: number
  publicUrl?: string
  documentId?: string | null
}

interface DocumentInsertResult {
  id?: string | null
}

function createServiceRoleClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for PDF generator jobs')
  }

  return createSupabaseClient(env.supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

function normalizeFilename(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'document'
}

function escapePdfText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function buildPdfBufferFromText(text: string) {
  const safeText = escapePdfText(text.slice(0, 2500))
  const contentStream = `BT /F1 11 Tf 50 760 Td (${safeText}) Tj ET`

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${Buffer.byteLength(contentStream, 'utf8')} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ]

  let body = '%PDF-1.4\n'
  const offsets: number[] = [0]

  for (const object of objects) {
    offsets.push(Buffer.byteLength(body, 'utf8'))
    body += object
  }

  const xrefOffset = Buffer.byteLength(body, 'utf8')
  body += `xref\n0 ${objects.length + 1}\n`
  body += '0000000000 65535 f \n'
  body += offsets
    .slice(1)
    .map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`)
    .join('')
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`

  return Buffer.from(body, 'utf8')
}

function resolvePdfBuffer(payload: PdfGeneratorPayload) {
  if (payload.pdfBase64) {
    return Buffer.from(payload.pdfBase64, 'base64')
  }

  const defaultText = `Khanect Omni Health\n\n${payload.documentName}\n\nGenerated on ${new Date().toISOString()}`
  return buildPdfBufferFromText(payload.contentText ?? defaultText)
}

function resolveStoragePath(payload: PdfGeneratorPayload) {
  const baseName = normalizeFilename(payload.documentName)
  const segment = payload.pathPrefix?.trim().replace(/^\/+|\/+$/g, '')
  const prefix = segment || payload.tenantId
  return `${prefix}/${baseName}-${Date.now()}-${randomUUID().slice(0, 8)}.pdf`
}

async function persistDocumentRecord(
  payload: PdfGeneratorPayload,
  storagePath: string,
  bytes: number
) {
  const supabase = createServiceRoleClient()

  try {
    const insert = await supabase
      .from('documents')
      .insert({
        tenant_id: payload.tenantId,
        patient_id: payload.patientId ?? null,
        appointment_id: payload.appointmentId ?? null,
        title: payload.documentName,
        file_path: storagePath,
        mime_type: 'application/pdf',
        size_bytes: bytes,
        metadata: payload.metadata ?? null,
        created_by: payload.initiatedBy ?? null,
      })
      .select('id')
      .maybeSingle<DocumentInsertResult>()

    if (insert.error) {
      return null
    }

    return insert.data?.id ?? null
  } catch {
    return null
  }
}

export async function runPdfGeneratorJob(payload: PdfGeneratorPayload): Promise<PdfGeneratorResult> {
  return triggerJob<PdfGeneratorPayload, PdfGeneratorResult>({
    jobName: 'pdf-generator',
    payload,
    context: {
      tenantId: payload.tenantId,
      actorId: payload.initiatedBy ?? null,
      reason: payload.reason ?? 'document-generation',
      tags: {
        source: 'phase16',
      },
    },
    maxAttempts: 3,
    initialBackoffMs: 2_000,
    execute: async input => {
      const supabase = createServiceRoleClient()
      const buffer = resolvePdfBuffer(input)
      const bucket = input.bucketName ?? 'documents'
      const path = resolveStoragePath(input)

      const { error } = await supabase.storage
        .from(bucket)
        .upload(path, buffer, {
          contentType: 'application/pdf',
          upsert: Boolean(input.upsert),
        })

      if (error) {
        throw new Error(`Failed to upload generated PDF: ${error.message}`)
      }

      const documentId = await persistDocumentRecord(input, path, buffer.byteLength)
      const publicResult = supabase.storage.from(bucket).getPublicUrl(path)

      return {
        storagePath: path,
        bucket,
        bytes: buffer.byteLength,
        publicUrl: publicResult.data.publicUrl || undefined,
        documentId,
      }
    },
  }).then(result => result.result as PdfGeneratorResult)
}
