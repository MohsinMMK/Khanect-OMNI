import { createClient } from '@/lib/supabase/server'

export interface UploadSession {
  id: string
  tenant_id: string
  user_id: string
  filename: string
  mime_type: string
  size: number
  chunks_total: number
  chunks_received: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  storage_path?: string
  created_at: string
  updated_at: string
}

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/heic',
  'application/pdf',
  'text/plain',
  'application/json',
]

export const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
export const CHUNK_SIZE = 5 * 1024 * 1024 // 5MB chunks

export class UploadValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UploadValidationError'
  }
}

export async function createUploadSession(
  tenantId: string,
  userId: string,
  metadata: { filename: string; mime_type: string; size: number }
): Promise<UploadSession> {
  const supabase = await createClient()

  // Validate MIME type
  const isAllowedType = ALLOWED_MIME_TYPES.some(
    (type) =>
      metadata.mime_type === type ||
      (type.endsWith('/*') && metadata.mime_type.startsWith(type.replace('/*', '')))
  )

  if (!isAllowedType) {
    throw new UploadValidationError(
      `Invalid file type: ${metadata.mime_type}. Allowed types: images, PDF, text/plain, application/json`
    )
  }

  // Validate file size
  if (metadata.size > MAX_FILE_SIZE) {
    throw new UploadValidationError(
      `File too large: ${metadata.size} bytes. Maximum allowed: ${MAX_FILE_SIZE} bytes (50MB)`
    )
  }

  // Validate filename
  if (!metadata.filename || metadata.filename.length > 255) {
    throw new UploadValidationError('Invalid filename: must be between 1 and 255 characters')
  }

  const chunksTotal = Math.ceil(metadata.size / CHUNK_SIZE)

  const { data, error } = await supabase
    .from('upload_sessions')
    .insert({
      tenant_id: tenantId,
      user_id: userId,
      filename: metadata.filename,
      mime_type: metadata.mime_type,
      size: metadata.size,
      chunks_total: chunksTotal,
      chunks_received: 0,
      status: 'pending',
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create upload session: ${error.message}`)
  }

  return data as UploadSession
}

export async function getPresignedUploadUrl(
  sessionId: string,
  chunkIndex: number
): Promise<string> {
  const supabase = await createClient()

  const path = `uploads/${sessionId}/chunk-${chunkIndex}`

  const { data, error } = await supabase.storage.from('mobile-uploads').createSignedUploadUrl(path)

  if (error) {
    throw new Error(`Failed to generate presigned URL: ${error.message}`)
  }

  return data.signedUrl
}

export async function getUploadSession(
  sessionId: string,
  userId: string
): Promise<UploadSession | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('upload_sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('user_id', userId)
    .single()

  if (error || !data) {
    return null
  }

  return data as UploadSession
}

export async function updateUploadProgress(
  sessionId: string,
  chunksReceived: number,
  status?: UploadSession['status']
): Promise<void> {
  const supabase = await createClient()

  const updateData: Partial<UploadSession> = {
    chunks_received: chunksReceived,
    updated_at: new Date().toISOString(),
  }

  if (status) {
    updateData.status = status
  }

  const { error } = await supabase.from('upload_sessions').update(updateData).eq('id', sessionId)

  if (error) {
    throw new Error(`Failed to update upload progress: ${error.message}`)
  }
}
