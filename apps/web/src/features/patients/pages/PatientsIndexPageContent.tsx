'use client'

import Link from 'next/link'
import { Search, User } from 'lucide-react'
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
    <div className="p-6 md:p-8 min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans">
      <div className="mb-10 max-w-[1800px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{title}</h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium mt-2">{description}</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 dark:text-zinc-500" />
          <Input
            id="patient-search-input"
            placeholder="Search patients..."
            className="pl-12 bg-white/60 dark:bg-zinc-900/40 backdrop-blur-xl border border-zinc-200/50 dark:border-white/5 shadow-inner rounded-full h-12 text-zinc-900 dark:text-zinc-100 font-medium placeholder:text-zinc-400 focus-visible:ring-1 focus-visible:ring-blue-500/50 transition-all text-base"
          />
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {patients.map((patient) => {
          const config = visitTypeConfig[patient.visitType] || visitTypeConfig.Consultation
          const IconComponent = config.icon

          return (
            <Link
              href={`${normalizedBasePath}/${patient.id}`}
              key={patient.id}
              className="group block"
            >
              <div className="bg-white/60 dark:bg-zinc-900/40 backdrop-blur-xl rounded-[28px] p-6 shadow-xl shadow-black/5 dark:shadow-black/20 border border-zinc-200/50 dark:border-white/5 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 h-full flex flex-col relative overflow-hidden">
                {/* Decorative glow */}
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-2xl group-hover:bg-blue-500/10 dark:group-hover:bg-blue-500/20 transition-colors" />

                <div className="flex justify-between items-start mb-5 relative z-10">
                  <div className="h-14 w-14 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center border border-zinc-200/50 dark:border-zinc-700/50 shadow-inner group-hover:border-blue-500/30 transition-colors">
                    <User className="h-6 w-6 text-zinc-400 dark:text-zinc-500 drop-shadow-sm group-hover:text-blue-500 transition-colors" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200/50 dark:border-zinc-700/50 shadow-sm transition-colors group-hover:bg-blue-500/10 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:border-blue-500/20">
                    {patient.time}
                  </span>
                </div>

                <div className="mb-6 relative z-10">
                  <h3 className="font-bold text-xl text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors tracking-tight">
                    {patient.name}
                  </h3>
                  <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mt-1 uppercase tracking-wider">{patient.patientId}</p>
                </div>

                <div className="mt-auto space-y-3 relative z-10">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-zinc-500 dark:text-zinc-400">Age</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{patient.age} <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Y.O</span></span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-zinc-500 dark:text-zinc-400">Gender</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{patient.gender}</span>
                  </div>
                  
                  {/* Divider line invisible but adds spacing */}
                  <div className="pt-4 mt-2 border-t border-zinc-200/50 dark:border-zinc-800/50 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center border border-zinc-200/50 dark:border-zinc-700/50 group-hover:bg-blue-500/10 transition-colors">
                       <IconComponent className="h-3 w-3 text-zinc-500 dark:text-zinc-400 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <p className="text-xs font-bold text-zinc-600 dark:text-zinc-300 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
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
