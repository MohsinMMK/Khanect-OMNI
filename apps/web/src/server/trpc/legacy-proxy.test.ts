import { TRPCError } from '@trpc/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { dispatchLegacyApiRequest } from '@/server/legacy-api/dispatch'
import { forwardToLegacyApi, mapHttpStatusToTrpcCode } from '@/server/trpc/legacy-proxy'

vi.mock('@/server/legacy-api/dispatch', () => ({
  dispatchLegacyApiRequest: vi.fn(),
}))

describe('mapHttpStatusToTrpcCode', () => {
  it('maps common HTTP auth and validation status codes', () => {
    expect(mapHttpStatusToTrpcCode(400)).toBe('BAD_REQUEST')
    expect(mapHttpStatusToTrpcCode(401)).toBe('UNAUTHORIZED')
    expect(mapHttpStatusToTrpcCode(403)).toBe('FORBIDDEN')
    expect(mapHttpStatusToTrpcCode(404)).toBe('NOT_FOUND')
    expect(mapHttpStatusToTrpcCode(409)).toBe('CONFLICT')
  })
})

describe('forwardToLegacyApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('forwards request and returns parsed JSON payload on success', async () => {
    const dispatchMock = vi.mocked(dispatchLegacyApiRequest)
    dispatchMock.mockResolvedValueOnce({
      status: 200,
      payload: { data: [{ id: 'task-1' }] },
    })

    const payload = await forwardToLegacyApi({
      route: 'mobile.tasks.list',
      method: 'GET',
      headers: new Headers({ authorization: 'Bearer token-1', cookie: 'a=b' }),
      query: { status: 'pending', limit: 10 },
    })

    expect(payload).toEqual({ data: [{ id: 'task-1' }] })
    expect(dispatchMock).toHaveBeenCalledTimes(1)
    const [options] = dispatchMock.mock.calls[0]
    expect(options.route).toBe('mobile.tasks.list')
    expect(options.method).toBe('GET')
    expect(options.query).toEqual({ status: 'pending', limit: 10 })
    expect(options.headers.get('authorization')).toBe('Bearer token-1')
    expect(options.headers.get('cookie')).toBe('a=b')
  })

  it('maps non-OK HTTP response into TRPCError', async () => {
    const dispatchMock = vi.mocked(dispatchLegacyApiRequest)
    dispatchMock.mockResolvedValueOnce({
      status: 401,
      payload: { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
    })

    await expect(
      forwardToLegacyApi({
        route: 'mobile.tasks.list',
        method: 'GET',
        headers: new Headers(),
      })
    ).rejects.toEqual(
      expect.objectContaining<Partial<TRPCError>>({
        code: 'UNAUTHORIZED',
        message: 'Not authenticated',
      })
    )
  })
})
