import { useEffect, useState } from 'react'
import { getWebTrpcClient } from '@/lib/trpc/client'

export type PlatformUser = {
  id: string
  fullName: string | null
  role: string | null
  isSuperAdmin: boolean
  tenantId: string | null
}

type UsersData = {
  users: PlatformUser[]
  total: number
}

type UsersState = {
  data: UsersData | null
  isLoading: boolean
  error: string | null
}

export function useAllUsers({ page, search }: { page: number; search: string }) {
  const [state, setState] = useState<UsersState>({
    data: null,
    isLoading: true,
    error: null,
  })
  const [refetchCount, setRefetchCount] = useState(0)

  useEffect(() => {
    let isCancelled = false
    const trpc = getWebTrpcClient()

    void trpc.platform.listAllUsers
      .query({ page, search: search || undefined })
      .then((d) => {
        if (!isCancelled) setState({ data: d, isLoading: false, error: null })
      })
      .catch((e: unknown) => {
        if (!isCancelled) {
          setState({ data: null, isLoading: false, error: e instanceof Error ? e.message : 'Failed to load users' })
        }
      })

    return () => {
      isCancelled = true
    }
  }, [page, search, refetchCount])

  const refetch = () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))
    setRefetchCount((c) => c + 1)
  }

  return { ...state, refetch }
}
