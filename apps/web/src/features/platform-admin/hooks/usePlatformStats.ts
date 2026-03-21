import { useEffect, useState } from 'react'
import { getWebTrpcClient } from '@/lib/trpc/client'

type StatsData = {
  totalHospitals: number
  activeHospitals: number
  totalUsers: number
  newThisMonth: number
}

export function usePlatformStats() {
  const [data, setData] = useState<StatsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isCancelled = false
    const trpc = getWebTrpcClient()

    void trpc.platform.getStats
      .query()
      .then((d) => {
        if (!isCancelled) {
          setData(d)
          setIsLoading(false)
        }
      })
      .catch((e: unknown) => {
        if (!isCancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load stats')
          setIsLoading(false)
        }
      })

    return () => {
      isCancelled = true
    }
  }, [])

  return { data, isLoading, error }
}
