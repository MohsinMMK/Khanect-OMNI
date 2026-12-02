import { describe, expect, it } from 'vite-plus/test'
import { QueryObserver } from '@tanstack/react-query'
import { createDataLayerQueryClient, DATA_LAYER_NOTIFY_ON_CHANGE_PROPS } from './query-client.js'

describe('createDataLayerQueryClient', () => {
  it('applies the project-standard cache timings', () => {
    const queries = createDataLayerQueryClient().getDefaultOptions().queries

    expect(queries?.staleTime).toBe(30_000)
    expect(queries?.gcTime).toBe(30 * 60_000)
    expect(queries?.refetchOnWindowFocus).toBe(false)
    expect(queries?.refetchOnReconnect).toBe(true)
  })

  it('re-renders on the refresh-state props used by pull-to-refresh spinners', () => {
    const props = createDataLayerQueryClient().getDefaultOptions().queries?.notifyOnChangeProps

    expect(props).toEqual(expect.arrayContaining(['data', 'error', 'isLoading', 'isPending', 'isFetching', 'isRefetching']))
    expect(props).toEqual([...DATA_LAYER_NOTIFY_ON_CHANGE_PROPS])
  })

  it('notifies observers when a background refetch starts and finishes', async () => {
    const client = createDataLayerQueryClient()
    let resolveFetch: (value: string) => void = () => undefined
    let calls = 0
    const queryFn = () => {
      calls += 1
      return calls === 1
        ? Promise.resolve('first')
        : new Promise<string>((resolve) => {
            resolveFetch = resolve
          })
    }

    await client.fetchQuery({ queryKey: ['notify-test'], queryFn })

    const observer = new QueryObserver(client, { queryKey: ['notify-test'], queryFn, staleTime: 0 })
    const refetchingStates: boolean[] = []
    const unsubscribe = observer.subscribe((result) => {
      refetchingStates.push(result.isRefetching)
    })

    const refetch = observer.refetch()
    await Promise.resolve()
    resolveFetch('second')
    await refetch

    unsubscribe()
    client.clear()

    expect(refetchingStates).toContain(true)
    expect(refetchingStates.at(-1)).toBe(false)
  })
})
