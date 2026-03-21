'use client'

import { useEffect, useState } from 'react'
import { getWebTrpcClient } from '@/lib/trpc/client'
import { HospitalStatusBadge } from '../components/HospitalStatusBadge'
import { UserTable } from '../components/UserTable'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import type { PlatformUser } from '../hooks/useAllUsers'

type HospitalDetail = {
  id: string
  name: string
  slug: string
  subscriptionStatus: string
  createdAt: string
  brandColor: string | null
  logoUrl: string | null
  featuresEnabled: Record<string, unknown> | null
  users: PlatformUser[]
}

type Props = {
  paramsPromise: Promise<{ id: string }>
}

export function HospitalDetailPage({ paramsPromise }: Props) {
  type DetailState = { hospital: HospitalDetail | null; isLoading: boolean; error: string | null }
  const [state, setState] = useState<DetailState>({ hospital: null, isLoading: true, error: null })
  const [refetchCount, setRefetchCount] = useState(0)
  const [resolvedId, setResolvedId] = useState<string | null>(null)

  useEffect(() => {
    void paramsPromise.then(({ id }) => setResolvedId(id))
  }, [paramsPromise])

  useEffect(() => {
    if (!resolvedId) return

    let isCancelled = false

    void getWebTrpcClient()
      .platform.getHospital.query({ id: resolvedId })
      .then((d) => {
        if (!isCancelled) setState({ hospital: d, isLoading: false, error: null })
      })
      .catch((e: unknown) => {
        if (!isCancelled) {
          setState({ hospital: null, isLoading: false, error: e instanceof Error ? e.message : 'Failed to load hospital' })
        }
      })

    return () => {
      isCancelled = true
    }
  }, [resolvedId, refetchCount])

  const { hospital, isLoading, error } = state
  const refetch = () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))
    setRefetchCount((c) => c + 1)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  if (!hospital) return null

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">{hospital.name}</h1>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{hospital.slug}</span>
          <HospitalStatusBadge status={hospital.subscriptionStatus} />
          <span>Created {new Date(hospital.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Users</h2>
        <UserTable users={hospital.users} onRefresh={refetch} />
      </div>
    </div>
  )
}
