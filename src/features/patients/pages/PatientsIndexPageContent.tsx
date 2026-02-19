'use client'

import Link from 'next/link'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { patients, visitTypeConfig } from '@/features/patients/components'

interface PatientsIndexPageContentProps {
  title: string
  description: string
  detailsBasePath: string
}

export function PatientsIndexPageContent({
  title,
  description,
  detailsBasePath,
}: PatientsIndexPageContentProps) {
  const normalizedBasePath = detailsBasePath.endsWith('/')
    ? detailsBasePath.slice(0, -1)
    : detailsBasePath

  return (
    <div className="p-6 md:p-8 min-h-screen bg-cream">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
          <p className="text-muted-foreground mt-1">{description}</p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search patients..."
            className="pl-9 bg-card border-none shadow-sm rounded-xl h-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {patients.map((patient) => {
          const config = visitTypeConfig[patient.visitType] || visitTypeConfig.Consultation
          const IconComponent = config.icon

          return (
            <Link
              href={`${normalizedBasePath}/${patient.id}`}
              key={patient.id}
              className="group block"
            >
              <div className="bg-card rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 border border-transparent hover:border-accent/50 h-full flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div
                    className={cn(
                      'h-12 w-12 rounded-full flex items-center justify-center transition-colors',
                      config.iconBg,
                      'group-hover:bg-opacity-80'
                    )}
                  >
                    <IconComponent className="h-6 w-6 text-foreground/70" />
                  </div>
                  <span
                    className={cn(
                      'text-xs font-semibold px-3 py-1 rounded-full',
                      config.timeBadgeBg
                    )}
                  >
                    {patient.time}
                  </span>
                </div>

                <div className="mb-4">
                  <h3 className="font-semibold text-lg text-foreground group-hover:text-accent transition-colors">
                    {patient.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{patient.patientId}</p>
                </div>

                <div className="mt-auto space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Age</span>
                    <span className="font-medium text-foreground">{patient.age} Y.O</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Gender</span>
                    <span className="font-medium text-foreground">{patient.gender}</span>
                  </div>
                  <div className="pt-3 mt-3 border-t border-cream-dark">
                    <p className="text-xs font-medium text-foreground/80 truncate">
                      {patient.visitType}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
