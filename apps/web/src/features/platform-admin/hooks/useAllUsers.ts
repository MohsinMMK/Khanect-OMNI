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

export function useAllUsers({ page, search }: { page: number; search: string }) {
  const [data, setData] = useState<UsersData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refetchCount, setRefetchCount] = useState(0)

  useEffect(() => {
    let isCancelled = false
    setIsLoading(true)
    setError(null)
    const trpc = getWebTrpcClient()

    void trpc.platform.listAllUsers
      .query({ page, search: search || undefined })
      .then((d) => {
        if (!isCancelled) {
          setData(d)
          setIsLoading(false)
        }
      })
      .catch((e: unknown) => {
        if (!isCancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load users')
          setIsLoading(false)
        }
      })

    return () => {
      isCancelled = true
    }
  }, [page, search, refetchCount])

  const refetch = () => setRefetchCount((c) => c + 1)

  return { data, isLoading, error, refetch }
}
