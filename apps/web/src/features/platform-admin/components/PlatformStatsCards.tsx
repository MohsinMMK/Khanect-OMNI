'use client'

import { Buildings, CheckCircle, Users, CalendarPlus } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { usePlatformStats } from '../hooks/usePlatformStats'

export function PlatformStatsCards() {
  const { data, isLoading, error } = usePlatformStats()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  const cards = [
    {
      title: 'Total Hospitals',
      value: data?.totalHospitals ?? 0,
      icon: <Buildings className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: 'Active Hospitals',
      value: data?.activeHospitals ?? 0,
      icon: <CheckCircle className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: 'Total Users',
      value: data?.totalUsers ?? 0,
      icon: <Users className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: 'New This Month',
      value: data?.newThisMonth ?? 0,
      icon: <CalendarPlus className="h-4 w-4 text-muted-foreground" />,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            {card.icon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
