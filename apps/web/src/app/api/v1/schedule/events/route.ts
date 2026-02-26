import { NextRequest } from 'next/server'
import { handleScheduleGet, handleSchedulePost } from '@/lib/schedule/handlers'

export async function GET(request: NextRequest) {
  return handleScheduleGet(request)
}

export async function POST(request: NextRequest) {
  return handleSchedulePost(request)
}
