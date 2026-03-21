'use client'

import { Badge } from '@/components/ui/badge'

export function HospitalStatusBadge({ isActive, planType }: { isActive: boolean; planType: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <Badge variant={isActive ? 'default' : 'secondary'}>
        {isActive ? 'Active' : 'Inactive'}
      </Badge>
      <Badge variant="outline" className="text-xs capitalize">{planType}</Badge>
    </div>
  )
}
