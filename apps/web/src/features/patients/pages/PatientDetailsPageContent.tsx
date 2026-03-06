'use client'

import Link from 'next/link'
import { ArrowLeft } from '@/components/icons/phosphor'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ExaminationCard,
  HealthBodySystems,
  HeartRateChart,
  LabResults,
  PatientAllergiesCard,
  PatientHistoryCard,
  PatientInfoCard,
  PatientProfileCard,
  patientData,
  RecentDocuments,
  RecentFiles,
  VisitSummary,
  WeightChart,
} from '@/features/patients/components'

interface PatientDetailsPageContentProps {
  patientId: string
  allPatientsHref: string
}

export function PatientDetailsPageContent({
  patientId,
  allPatientsHref,
}: PatientDetailsPageContentProps) {
  const data = patientData

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6 md:p-8 lg:p-10 font-sans text-sidebar-foreground transition-colors duration-300">
      <div className="grid grid-cols-1 xl:grid-cols-[400px_1fr] gap-8 xl:gap-12 items-start max-w-[1800px] mx-auto">
        <aside className="flex flex-col gap-6">
          <div className="flex items-center text-zinc-500 dark:text-zinc-400 text-sm gap-3 h-10 mb-2">
            <Link
              href={allPatientsHref}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm border border-zinc-200 dark:border-zinc-800 shadow-sm">
              <Link href={allPatientsHref} className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors font-medium">
                All patients
              </Link>
              <span className="text-zinc-300 dark:text-zinc-600">/</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {patientId} - {data.name}
              </span>
            </div>
          </div>

          <PatientProfileCard name={data.name} id={data.id} avatar={data.avatar} />
          <PatientInfoCard
            gender={data.demographics.gender}
            dob={data.demographics.dob}
            phone={data.demographics.phone}
            address={data.demographics.address}
          />
          <PatientAllergiesCard />
          <PatientHistoryCard />
        </aside>

        <main className="flex flex-col">
          <Tabs defaultValue="clinical" className="w-full">
            <div className="flex flex-col gap-6 mb-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-4xl md:text-5xl font-semibold text-zinc-900 dark:text-white tracking-tight">
                  11H-Emergency visit
                </h2>
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm px-5 py-2.5 rounded-full flex items-center gap-3 w-fit shadow-lg shadow-black/5 dark:shadow-black/20 backdrop-blur-md">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.6)] animate-pulse"></div>
                  <span className="font-medium">In progress 02:15</span>
                </div>
              </div>

              <TabsList className="bg-transparent w-full justify-start h-auto p-0 rounded-none gap-3">
                <TabsTrigger
                  value="clinical"
                  className="rounded-full px-6 py-2.5 text-sm font-medium transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-900 dark:data-[state=active]:text-white data-[state=active]:shadow-xl dark:data-[state=active]:shadow-black/40 data-[state=active]:border-zinc-200 dark:data-[state=active]:border-zinc-700 border border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400"
                >
                  Clinical history
                </TabsTrigger>
                <TabsTrigger
                  value="visit"
                  className="rounded-full px-6 py-2.5 text-sm font-medium transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-900 dark:data-[state=active]:text-white data-[state=active]:shadow-xl dark:data-[state=active]:shadow-black/40 data-[state=active]:border-zinc-200 dark:data-[state=active]:border-zinc-700 border border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400"
                >
                  Visit Details
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="clinical" className="mt-0 grid grid-cols-1 xl:grid-cols-12 gap-8 outline-none">
              <div className="xl:col-span-7 flex flex-col gap-8">
                <div className="flex flex-col gap-5">
                  <h3 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 pl-1">
                    Health systems & general overview
                  </h3>
                  <HealthBodySystems systems={data.clinicalHistory.systems} />
                </div>
                <HeartRateChart data={data.clinicalHistory.vitals.heartRate} />
              </div>

              <div className="xl:col-span-5 flex flex-col gap-8">
                <div className="grid grid-cols-1 gap-8">
                  <WeightChart data={data.clinicalHistory.vitals.weight} />
                </div>
                <RecentDocuments documents={data.clinicalHistory.documents} />
                <RecentFiles />
              </div>
            </TabsContent>

            <TabsContent value="visit" className="mt-0 outline-none">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <VisitSummary
                  complaints={data.currentVisit.complaints}
                  observation={data.currentVisit.observation}
                />
                <div className="space-y-8">
                  <LabResults results={data.currentVisit.labResults} />
                  <ExaminationCard exam={data.currentVisit.examination} />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
