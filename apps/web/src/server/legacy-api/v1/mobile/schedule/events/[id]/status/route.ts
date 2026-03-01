import { NextRequest } from 'next/server'
import { handleMobileScheduleStatusUpdate } from '@/lib/schedule/mobile-handlers'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  return handleMobileScheduleStatusUpdate(request, id)
}
