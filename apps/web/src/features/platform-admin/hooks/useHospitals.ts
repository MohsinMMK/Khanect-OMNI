import { useEffect, useState } from 'react'
import { getWebTrpcClient } from '@/lib/trpc/client'

export type Hospital = {
  id: string
  name: string
  slug: string
  subscriptionStatus: string
  createdAt: string
  userCount: number
}

export function useHospitals() {
  const [hospitals, setHospitals] = useState<Hospital[] | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refetchCount, setRefetchCount] = useState(0)

  useEffect(() => {
    let isCancelled = false
    setIsLoading(true)
    setError(null)
    const trpc = getWebTrpcClient()

    void trpc.platform.listHospitals
      .query()
      .then((d) => {
        if (!isCancelled) {
          setHospitals(d)
          setIsLoading(false)
        }
      })
      .catch((e: unknown) => {
        if (!isCancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load hospitals')
          setIsLoading(false)
        }
      })

    return () => {
      isCancelled = true
    }
  }, [refetchCount])

  const refetch = () => setRefetchCount((c) => c + 1)

  return { hospitals, isLoading, error, refetch }
}
