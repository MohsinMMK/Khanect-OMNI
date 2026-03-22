import { afterEach, describe, expect, it, vi } from 'vitest'
import { OpenFgaAdminClient } from '@/lib/auth/openfga-admin-client'

describe('OpenFgaAdminClient', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('reads tuple graphs from both object and user anchored edges before diffing', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            tuples: [
              {
                key: {
                  user: 'user:provider-1',
                  relation: 'assigned_provider',
                  object: 'patient:patient-1',
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            tuples: [
              {
                key: {
                  user: 'patient:patient-1',
                  relation: 'tenant',
                  object: 'tenant:tenant-1',
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ written_at: '2026-03-22T00:00:00Z' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )

    const client = new OpenFgaAdminClient({
      apiUrl: 'http://openfga.local',
      storeId: 'store_123',
      authorizationModelId: 'model_123',
      apiToken: null,
    })

    const diff = await client.replaceTuplesForObject('patient:patient-1', [
      {
        user: 'patient:patient-1',
        relation: 'tenant',
        object: 'tenant:tenant-1',
      },
      {
        user: 'user:provider-1',
        relation: 'assigned_provider',
        object: 'patient:patient-1',
      },
    ])

    expect(diff).toEqual({ writes: [], deletes: [] })
    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(fetchSpy.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          authorization_model_id: 'model_123',
          tuple_key: { object: 'patient:patient-1' },
          continuation_token: undefined,
          page_size: 100,
        }),
      })
    )
    expect(fetchSpy.mock.calls[1]?.[1]).toEqual(
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          authorization_model_id: 'model_123',
          tuple_key: { user: 'patient:patient-1' },
          continuation_token: undefined,
          page_size: 100,
        }),
      })
    )
  })

  it('deletes both object and user anchored edges when removing a resource graph', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            tuples: [
              {
                key: {
                  user: 'user:provider-1',
                  relation: 'assigned_provider',
                  object: 'appointment:appointment-1',
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            tuples: [
              {
                key: {
                  user: 'appointment:appointment-1',
                  relation: 'tenant',
                  object: 'tenant:tenant-1',
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ written_at: '2026-03-22T00:00:00Z' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )

    const client = new OpenFgaAdminClient({
      apiUrl: 'http://openfga.local',
      storeId: 'store_123',
      authorizationModelId: 'model_123',
      apiToken: null,
    })

    const diff = await client.replaceTuplesForObject('appointment:appointment-1', [])

    expect(diff).toEqual({
      writes: [],
      deletes: [
        {
          user: 'user:provider-1',
          relation: 'assigned_provider',
          object: 'appointment:appointment-1',
        },
        {
          user: 'appointment:appointment-1',
          relation: 'tenant',
          object: 'tenant:tenant-1',
        },
      ],
    })
  })
})
