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
    <div className="min-h-screen bg-muted dark:bg-background p-6 md:p-8 lg:p-10 font-sans text-sidebar-foreground transition-colors duration-300">
      <div className="grid grid-cols-1 xl:grid-cols-[400px_1fr] gap-8 xl:gap-12 items-start max-w-[1800px] mx-auto">
        <aside className="flex flex-col gap-6">
          <div className="flex items-center text-muted-foreground dark:text-muted-foreground text-sm gap-3 h-10 mb-2">
            <Link
              href={allPatientsHref}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-border dark:border-border hover:border-border/50 dark:hover:border-border hover:text-foreground dark:hover:text-foreground transition-all bg-card/50 dark:bg-card/50 backdrop-blur-sm shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card/50 dark:bg-card/50 backdrop-blur-sm border border-border dark:border-border shadow-sm">
              <Link href={allPatientsHref} className="hover:text-foreground dark:hover:text-foreground transition-colors font-medium">
                All patients
              </Link>
              <span className="text-muted-foreground dark:text-muted-foreground">/</span>
              <span className="font-semibold text-foreground dark:text-foreground truncate">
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
                <h2 className="text-4xl md:text-5xl font-semibold text-foreground dark:text-foreground tracking-tight">
                  11H-Emergency visit
                </h2>
                <div className="bg-card dark:bg-card border border-border dark:border-border text-foreground dark:text-foreground text-sm px-5 py-2.5 rounded-full flex items-center gap-3 w-fit shadow-soft backdrop-blur-md">
                  <div className="w-2.5 h-2.5 rounded-full bg-success shadow-sm animate-pulse"></div>
                  <span className="font-medium">In progress 02:15</span>
                </div>
              </div>

              <TabsList className="bg-transparent w-full justify-start h-auto p-0 rounded-none gap-3">
                <TabsTrigger
                  value="clinical"
                  className="rounded-full px-6 py-2.5 text-sm font-medium transition-all data-[state=active]:bg-card dark:data-[state=active]:bg-muted data-[state=active]:text-foreground dark:data-[state=active]:text-foreground data-[state=active]:shadow-elevated data-[state=active]:border-border dark:data-[state=active]:border-border border border-transparent hover:bg-muted dark:hover:bg-muted/50 text-muted-foreground dark:text-muted-foreground"
                >
                  Clinical history
                </TabsTrigger>
                <TabsTrigger
                  value="visit"
                  className="rounded-full px-6 py-2.5 text-sm font-medium transition-all data-[state=active]:bg-card dark:data-[state=active]:bg-muted data-[state=active]:text-foreground dark:data-[state=active]:text-foreground data-[state=active]:shadow-elevated data-[state=active]:border-border dark:data-[state=active]:border-border border border-transparent hover:bg-muted dark:hover:bg-muted/50 text-muted-foreground dark:text-muted-foreground"
                >
                  Visit Details
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="clinical" className="mt-0 grid grid-cols-1 xl:grid-cols-12 gap-8 outline-none">
              <div className="xl:col-span-7 flex flex-col gap-8">
                <div className="flex flex-col gap-5">
                  <h3 className="text-2xl font-semibold text-foreground dark:text-foreground pl-1">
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
                <div className="flex flex-col gap-8">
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
