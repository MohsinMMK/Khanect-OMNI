import { NextRequest } from 'next/server'
import { handleMobileScheduleGet, handleMobileSchedulePost } from '@/lib/schedule/mobile-handlers'

export async function GET(request: NextRequest) {
  return handleMobileScheduleGet(request)
}

export async function POST(request: NextRequest) {
  return handleMobileSchedulePost(request)
}
