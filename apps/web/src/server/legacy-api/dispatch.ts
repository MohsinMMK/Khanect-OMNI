import { NextRequest } from 'next/server'
import { GET as abdmAuditLogGet } from '@/server/legacy-api/v1/abdm/audit/log/route'
import { POST as abdmConsentRequestPost } from '@/server/legacy-api/v1/abdm/consent/request/route'
import {
  GET as abdmConsentIdGet,
  POST as abdmConsentIdPost,
} from '@/server/legacy-api/v1/abdm/consent/[id]/route'
import { POST as abdmConsentRevokePost } from '@/server/legacy-api/v1/abdm/consent/[id]/revoke/route'
import { POST as abdmHealthDiscoverPost } from '@/server/legacy-api/v1/abdm/health-records/discover/route'
import { POST as abdmHealthFetchPost } from '@/server/legacy-api/v1/abdm/health-records/fetch/route'
import { GET as mobileAlertsGet } from '@/server/legacy-api/v1/mobile/alerts/route'
import { GET as mobilePatientsGet, POST as mobilePatientsPost } from '@/server/legacy-api/v1/mobile/patients/route'
import { GET as mobilePatientsIdGet } from '@/server/legacy-api/v1/mobile/patients/[id]/route'
import { POST as mobilePushRegisterPost } from '@/server/legacy-api/v1/mobile/push/register/route'
import { POST as mobilePushUnregisterPost } from '@/server/legacy-api/v1/mobile/push/unregister/route'
import { POST as mobileScanPost } from '@/server/legacy-api/v1/mobile/scan/route'
import { GET as mobileScheduleEventsGet, POST as mobileScheduleEventsPost } from '@/server/legacy-api/v1/mobile/schedule/events/route'
import { PATCH as mobileScheduleEventsIdPatch } from '@/server/legacy-api/v1/mobile/schedule/events/[id]/route'
import { POST as mobileScheduleEventsIdStatusPost } from '@/server/legacy-api/v1/mobile/schedule/events/[id]/status/route'
import { POST as mobileSyncPost } from '@/server/legacy-api/v1/mobile/sync/route'
import { GET as mobileTasksGet } from '@/server/legacy-api/v1/mobile/tasks/route'
import { GET as mobileTasksIdGet, PATCH as mobileTasksIdPatch } from '@/server/legacy-api/v1/mobile/tasks/[id]/route'
import { POST as mobileUploadPost } from '@/server/legacy-api/v1/mobile/upload/route'
import { GET as mobileUploadIdStatusGet } from '@/server/legacy-api/v1/mobile/upload/[id]/status/route'
import { GET as mobileWardsGet } from '@/server/legacy-api/v1/mobile/wards/route'
import { GET as scheduleEventsGet, POST as scheduleEventsPost } from '@/server/legacy-api/v1/schedule/events/route'
import { PATCH as scheduleEventsIdPatch } from '@/server/legacy-api/v1/schedule/events/[id]/route'

type LegacyMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
export type LegacyRouteKey =
  | 'schedule.events.list'
  | 'schedule.events.create'
  | 'schedule.events.update'
  | 'mobile.tasks.list'
  | 'mobile.tasks.get'
  | 'mobile.tasks.update'
  | 'mobile.patients.list'
  | 'mobile.patients.get'
  | 'mobile.patients.create'
  | 'mobile.wards.list'
  | 'mobile.alerts.list'
  | 'mobile.scan.lookup'
  | 'mobile.schedule.events.list'
  | 'mobile.schedule.events.create'
  | 'mobile.schedule.events.update'
  | 'mobile.schedule.events.setStatus'
  | 'mobile.sync.delta'
  | 'mobile.upload.init'
  | 'mobile.upload.status'
  | 'mobile.push.register'
  | 'mobile.push.unregister'
  | 'abdm.audit.list'
  | 'abdm.consent.request'
  | 'abdm.consent.get'
  | 'abdm.consent.grant'
  | 'abdm.consent.revoke'
  | 'abdm.healthRecords.discover'
  | 'abdm.healthRecords.fetch'

export interface DispatchLegacyApiRequestOptions {
  route: LegacyRouteKey
  method: LegacyMethod
  headers: Headers
  params?: Record<string, string>
  query?: Record<string, string | number | boolean | Array<string | number | boolean> | null | undefined>
  body?: unknown
}

export interface DispatchLegacyApiResponse {
  status: number
  payload: unknown
}

function appendQuery(url: URL, query: DispatchLegacyApiRequestOptions['query']) {
  if (!query) {
    return
  }

  for (const [key, rawValue] of Object.entries(query)) {
    if (rawValue === undefined || rawValue === null) {
      continue
    }

    if (Array.isArray(rawValue)) {
      for (const value of rawValue) {
        url.searchParams.append(key, String(value))
      }
      continue
    }

    url.searchParams.set(key, String(rawValue))
  }
}

function createLegacyRequest({
  route,
  method,
  headers,
  query,
  body,
}: DispatchLegacyApiRequestOptions) {
  const url = new URL(`http://legacy.local/internal/legacy/${route}`)
  appendQuery(url, query)

  return new NextRequest(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function toDispatchResponse(response: Response): Promise<DispatchLegacyApiResponse> {
  const payload = await response.json().catch(() => null)
  return {
    status: response.status,
    payload,
  }
}

function requireParam(
  route: DispatchLegacyApiRequestOptions['route'],
  params: DispatchLegacyApiRequestOptions['params'],
  key: string
): string {
  const value = params?.[key]
  if (!value) {
    throw new Error(`Missing required legacy route param "${key}" for ${route}`)
  }
  return value
}

function assertMethod(
  route: DispatchLegacyApiRequestOptions['route'],
  expected: LegacyMethod,
  actual: LegacyMethod
) {
  if (actual !== expected) {
    throw new Error(`Invalid legacy method for ${route}: expected ${expected}, got ${actual}`)
  }
}

export async function dispatchLegacyApiRequest(
  options: DispatchLegacyApiRequestOptions
): Promise<DispatchLegacyApiResponse> {
  const request = createLegacyRequest(options)
  const { method, route, params } = options

  switch (route) {
    case 'schedule.events.list':
      assertMethod(route, 'GET', method)
      return toDispatchResponse(await scheduleEventsGet(request))
    case 'schedule.events.create':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await scheduleEventsPost(request))
    case 'schedule.events.update': {
      assertMethod(route, 'PATCH', method)
      const id = requireParam(route, params, 'id')
      return toDispatchResponse(await scheduleEventsIdPatch(request, { params: Promise.resolve({ id }) }))
    }
    case 'mobile.tasks.list':
      assertMethod(route, 'GET', method)
      return toDispatchResponse(await mobileTasksGet(request))
    case 'mobile.tasks.get': {
      assertMethod(route, 'GET', method)
      const id = requireParam(route, params, 'id')
      return toDispatchResponse(await mobileTasksIdGet(request, { params: Promise.resolve({ id }) }))
    }
    case 'mobile.tasks.update': {
      assertMethod(route, 'PATCH', method)
      const id = requireParam(route, params, 'id')
      return toDispatchResponse(await mobileTasksIdPatch(request, { params: Promise.resolve({ id }) }))
    }
    case 'mobile.patients.list':
      assertMethod(route, 'GET', method)
      return toDispatchResponse(await mobilePatientsGet(request))
    case 'mobile.patients.get': {
      assertMethod(route, 'GET', method)
      const id = requireParam(route, params, 'id')
      return toDispatchResponse(await mobilePatientsIdGet(request, { params: Promise.resolve({ id }) }))
    }
    case 'mobile.patients.create':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await mobilePatientsPost(request))
    case 'mobile.wards.list':
      assertMethod(route, 'GET', method)
      return toDispatchResponse(await mobileWardsGet(request))
    case 'mobile.alerts.list':
      assertMethod(route, 'GET', method)
      return toDispatchResponse(await mobileAlertsGet(request))
    case 'mobile.scan.lookup':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await mobileScanPost(request))
    case 'mobile.schedule.events.list':
      assertMethod(route, 'GET', method)
      return toDispatchResponse(await mobileScheduleEventsGet(request))
    case 'mobile.schedule.events.create':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await mobileScheduleEventsPost(request))
    case 'mobile.schedule.events.update': {
      assertMethod(route, 'PATCH', method)
      const id = requireParam(route, params, 'id')
      return toDispatchResponse(await mobileScheduleEventsIdPatch(request, { params: Promise.resolve({ id }) }))
    }
    case 'mobile.schedule.events.setStatus': {
      assertMethod(route, 'POST', method)
      const id = requireParam(route, params, 'id')
      return toDispatchResponse(
        await mobileScheduleEventsIdStatusPost(request, { params: Promise.resolve({ id }) })
      )
    }
    case 'mobile.sync.delta':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await mobileSyncPost(request))
    case 'mobile.upload.init':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await mobileUploadPost(request))
    case 'mobile.upload.status': {
      assertMethod(route, 'GET', method)
      const id = requireParam(route, params, 'id')
      return toDispatchResponse(await mobileUploadIdStatusGet(request, { params: Promise.resolve({ id }) }))
    }
    case 'mobile.push.register':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await mobilePushRegisterPost(request))
    case 'mobile.push.unregister':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await mobilePushUnregisterPost(request))
    case 'abdm.audit.list':
      assertMethod(route, 'GET', method)
      return toDispatchResponse(await abdmAuditLogGet(request))
    case 'abdm.consent.request':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await abdmConsentRequestPost(request))
    case 'abdm.consent.get': {
      assertMethod(route, 'GET', method)
      const id = requireParam(route, params, 'id')
      return toDispatchResponse(await abdmConsentIdGet(request, { params: Promise.resolve({ id }) }))
    }
    case 'abdm.consent.grant': {
      assertMethod(route, 'POST', method)
      const id = requireParam(route, params, 'id')
      return toDispatchResponse(await abdmConsentIdPost(request, { params: Promise.resolve({ id }) }))
    }
    case 'abdm.consent.revoke': {
      assertMethod(route, 'POST', method)
      const id = requireParam(route, params, 'id')
      return toDispatchResponse(await abdmConsentRevokePost(request, { params: Promise.resolve({ id }) }))
    }
    case 'abdm.healthRecords.discover':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await abdmHealthDiscoverPost(request))
    case 'abdm.healthRecords.fetch':
      assertMethod(route, 'POST', method)
      return toDispatchResponse(await abdmHealthFetchPost(request))
    default:
      throw new Error(`No legacy dispatcher route for ${method} ${route}`)
  }
}
