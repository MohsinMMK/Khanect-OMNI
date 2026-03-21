import { useEffect, useState } from 'react'
import { getWebTrpcClient } from '@/lib/trpc/client'

export type Hospital = {
  id: string
  name: string
  slug: string
  planType: string
  isActive: boolean
  isVerified: boolean
  insertedAt: string
  userCount: number
}

type HospitalsState = {
  hospitals: Hospital[] | null
  isLoading: boolean
  error: string | null
}

export function useHospitals() {
  const [state, setState] = useState<HospitalsState>({
    hospitals: null,
    isLoading: true,
    error: null,
  })
  const [refetchCount, setRefetchCount] = useState(0)

  useEffect(() => {
    let isCancelled = false
    const trpc = getWebTrpcClient()

    void trpc.platform.listHospitals
      .query()
      .then((d) => {
        if (!isCancelled) setState({ hospitals: d, isLoading: false, error: null })
      })
      .catch((e: unknown) => {
        if (!isCancelled) {
          setState({ hospitals: null, isLoading: false, error: e instanceof Error ? e.message : 'Failed to load hospitals' })
        }
      })

    return () => {
      isCancelled = true
    }
  }, [refetchCount])

  const refetch = () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))
    setRefetchCount((c) => c + 1)
  }

  return { ...state, refetch }
}
