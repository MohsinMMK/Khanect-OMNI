import { NextRequest } from 'next/server'
import { handleMobileSchedulePatch } from '@/lib/schedule/mobile-handlers'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  return handleMobileSchedulePatch(request, id)
}
