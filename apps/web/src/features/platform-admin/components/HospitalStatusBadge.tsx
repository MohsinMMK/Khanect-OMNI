'use client'

import { Badge } from '@/components/ui/badge'

export function HospitalStatusBadge({ status }: { status: string }) {
  if (status === 'active') {
    return <Badge variant="default">{status}</Badge>
  }

  if (status === 'trial') {
    return <Badge variant="outline">{status}</Badge>
  }

  return <Badge variant="secondary">{status}</Badge>
}
