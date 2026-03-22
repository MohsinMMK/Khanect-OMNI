'use client'

import Link from 'next/link'
import { ArrowLeft, Sparkles } from '@/components/icons/phosphor'
import { useRightSidebarDrawer } from '@/components/shared/layout/RightSidebarDrawer'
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
import { PatientAbdmCard } from '@/features/patients/components/abdm/PatientAbdmCard'
import { trpc } from '@/lib/trpc/react'

interface PatientDetailsPageContentProps {
  patientId: string
  allPatientsHref: string
  showClinicalCopilot?: boolean
}

export function PatientDetailsPageContent({
  patientId,
  allPatientsHref,
  showClinicalCopilot = false,
}: PatientDetailsPageContentProps) {
  const data = patientData
  const { openClinicalCopilot } = useRightSidebarDrawer()
  const { data: abdmStatus } = trpc.abdm.status.getPatientStatus.useQuery({ id: patientId })

  const handleOpenClinicalCopilot = () => {
    openClinicalCopilot({
      source: 'patient-detail',
      patientId,
      patientName: data.name,
      visitLabel: '11H-Emergency visit',
      priority: data.status,
      conditions: data.currentVisit.complaints,
      summary: `Review ${data.name}'s current visit, active complaints (${data.currentVisit.complaints.join(', ')}), and the latest observation before drafting clinical guidance.`,
    })
  }

  return (
    <div className="min-h-screen bg-muted p-6 font-sans text-sidebar-foreground transition-colors duration-300 md:p-8 lg:p-10 dark:bg-background">
      <div className="mx-auto grid max-w-[1800px] grid-cols-1 items-start gap-8 xl:grid-cols-[400px_1fr] xl:gap-12">
        <aside className="flex flex-col gap-6">
          <div className="mb-2 flex h-10 items-center gap-3 text-sm text-muted-foreground dark:text-muted-foreground">
            <Link
              href={allPatientsHref}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/50 shadow-sm backdrop-blur-sm transition-all hover:border-border/50 hover:text-foreground dark:border-border dark:bg-card/50 dark:hover:border-border dark:hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-border bg-card/50 px-4 py-2 shadow-sm backdrop-blur-sm dark:border-border dark:bg-card/50">
              <Link href={allPatientsHref} className="font-medium transition-colors hover:text-foreground dark:hover:text-foreground">
                All patients
              </Link>
              <span className="text-muted-foreground dark:text-muted-foreground">/</span>
              <span className="truncate font-semibold text-foreground dark:text-foreground">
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
          <PatientAbdmCard
            patientId={patientId}
            status={abdmStatus ?? { patient_id: patientId, status: 'unlinked' }}
          />
        </aside>

        <main className="flex flex-col">
          <Tabs defaultValue="clinical" className="w-full">
            <div className="mb-8 flex flex-col gap-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <h2 className="text-4xl font-semibold tracking-tight text-foreground dark:text-foreground md:text-5xl">
                  11H-Emergency visit
                </h2>
                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <div className="flex w-fit items-center gap-3 rounded-full border border-border bg-card px-5 py-2.5 text-sm text-foreground shadow-soft backdrop-blur-md dark:border-border dark:bg-card dark:text-foreground">
                    <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-success shadow-sm"></div>
                    <span className="font-medium">In progress 02:15</span>
                  </div>
                  {showClinicalCopilot ? (
                    <button
                      type="button"
                      onClick={handleOpenClinicalCopilot}
                      aria-label={`Open clinical copilot for ${data.name}`}
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
                    >
                      <Sparkles className="h-4 w-4" />
                      Open clinical copilot
                    </button>
                  ) : null}
                </div>
              </div>

              <TabsList className="h-auto w-full justify-start gap-3 rounded-none bg-transparent p-0">
                <TabsTrigger
                  value="clinical"
                  className="rounded-full border border-transparent px-6 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-muted data-[state=active]:border-border data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-elevated dark:text-muted-foreground dark:hover:bg-muted/50 dark:data-[state=active]:border-border dark:data-[state=active]:bg-muted dark:data-[state=active]:text-foreground"
                >
                  Clinical history
                </TabsTrigger>
                <TabsTrigger
                  value="visit"
                  className="rounded-full border border-transparent px-6 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-muted data-[state=active]:border-border data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-elevated dark:text-muted-foreground dark:hover:bg-muted/50 dark:data-[state=active]:border-border dark:data-[state=active]:bg-muted dark:data-[state=active]:text-foreground"
                >
                  Visit Details
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="clinical" className="mt-0 grid grid-cols-1 gap-8 outline-none xl:grid-cols-12">
              <div className="flex flex-col gap-8 xl:col-span-7">
                <div className="flex flex-col gap-5">
                  <h3 className="pl-1 text-2xl font-semibold text-foreground dark:text-foreground">
                    Health systems and general overview
                  </h3>
                  <HealthBodySystems systems={data.clinicalHistory.systems} />
                </div>
                <HeartRateChart data={data.clinicalHistory.vitals.heartRate} />
              </div>

              <div className="flex flex-col gap-8 xl:col-span-5">
                <div className="grid grid-cols-1 gap-8">
                  <WeightChart data={data.clinicalHistory.vitals.weight} />
                </div>
                <RecentDocuments documents={data.clinicalHistory.documents} />
                <RecentFiles />
              </div>
            </TabsContent>

            <TabsContent value="visit" className="mt-0 outline-none">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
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
