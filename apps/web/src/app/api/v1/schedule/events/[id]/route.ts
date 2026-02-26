import { NextRequest } from 'next/server'
import { handleSchedulePatch } from '@/lib/schedule/handlers'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  return handleSchedulePatch(request, id)
}
