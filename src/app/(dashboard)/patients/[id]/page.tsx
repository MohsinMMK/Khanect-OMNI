
"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { patientData } from "@/features/dashboard/components/patients/mock-data";
import { PatientProfileCard } from "@/features/dashboard/components/patients/sidebar/PatientProfileCard";
import { PatientInfoCard } from "@/features/dashboard/components/patients/sidebar/PatientInfoCard";
import { PatientAllergiesCard } from "@/features/dashboard/components/patients/sidebar/PatientAllergiesCard";
import { PatientHistoryCard } from "@/features/dashboard/components/patients/sidebar/PatientHistoryCard";
import { HealthBodySystems } from "@/features/dashboard/components/patients/clinical/HealthBodySystems";
import { HeartRateChart } from "@/features/dashboard/components/patients/clinical/HeartRateChart";
import { WeightChart } from "@/features/dashboard/components/patients/clinical/WeightChart";
import { RecentDocuments } from "@/features/dashboard/components/patients/clinical/RecentDocuments";
import { RecentFiles } from "@/features/dashboard/components/patients/clinical/RecentFiles";
import { VisitSummary } from "@/features/dashboard/components/patients/visit/VisitSummary";
import { LabResults } from "@/features/dashboard/components/patients/visit/LabResults";
import { ExaminationCard } from "@/features/dashboard/components/patients/visit/ExaminationCard";

export default function PatientPage({ params }: { params: { id: string } }) {
  // In a real app, we would fetch data based on params.id
  const data = patientData;

  return (
    <div className="min-h-screen bg-cream p-6 md:p-8 font-sans text-sidebar-foreground">
      <div className="grid grid-cols-1 xl:grid-cols-[400px_1fr] gap-8 items-start">
        {/* Left Sidebar - Patient Context */}
        <aside className="flex flex-col gap-6">
          {/* Breadcrumbs */}
          <div className="flex items-center text-muted-foreground text-sm gap-2 h-10">
            <Link href="/dashboard" className="w-8 h-8 flex items-center justify-center rounded-full border border-dashed border-gray-300 hover:border-gray-400 hover:text-foreground transition-colors bg-transparent">
               <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link href="/dashboard" className="hover:text-foreground transition-colors">All patients</Link>
            <span className="text-gray-300">→</span>
            <span className="font-semibold text-foreground truncate">{data.id} - {data.name}</span>
          </div>

          <PatientProfileCard 
            name={data.name} 
            id={data.id} 
            avatar={data.avatar} 
          />
          <PatientInfoCard 
            gender={data.demographics.gender}
            dob={data.demographics.dob}
            phone={data.demographics.phone}
            address={data.demographics.address}
          />
          <PatientAllergiesCard />
          <PatientHistoryCard />
        </aside>

        {/* Main Content Area */}
        <main className="flex flex-col">
          <Tabs defaultValue="clinical" className="w-full">
            {/* Header + Tabs Group */}
            <div className="flex flex-col gap-4 mb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                 <h2 className="text-3xl md:text-4xl font-semibold text-foreground tracking-tight">
                    11H-Emergency visit
                 </h2>
                 <div className="bg-black text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2 w-fit shadow-md">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="font-medium">In progress 02:15</span>
                 </div>
              </div>

              <TabsList className="bg-transparent w-full justify-start h-auto p-0 rounded-none gap-4">
                <TabsTrigger 
                  value="clinical"
                  className="relative after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 hover:bg-cream-dark hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:after:bg-black data-[state=active]:hover:bg-cream-dark pb-2 px-2 text-sm font-bold text-muted-foreground transition-all"
                >
                  Clinical history
                </TabsTrigger>
                <TabsTrigger 
                  value="visit"
                  className="relative after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 hover:bg-cream-dark hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:after:bg-black data-[state=active]:hover:bg-cream-dark pb-2 px-2 text-sm font-bold text-muted-foreground transition-all"
                >
                  Visit Details
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="clinical" className="mt-0 grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Center Column: Health Systems (7 cols) */}
              {/* Center Column: Health Systems (7 cols) */}
              <div className="xl:col-span-7 flex flex-col gap-6">
                 <div className="flex flex-col gap-4">
                    <h3 className="text-xl font-semibold text-foreground">Health systems & general overview</h3>
                    <HealthBodySystems systems={data.clinicalHistory.systems} />
                 </div>
                 <HeartRateChart data={data.clinicalHistory.vitals.heartRate} />
              </div>

              {/* Right Column: Vitals & Docs (5 cols) */}
              <div className="xl:col-span-5 flex flex-col gap-6">
                 <div className="grid grid-cols-1 gap-6">
                    <WeightChart data={data.clinicalHistory.vitals.weight} />
                 </div>
                 <RecentDocuments documents={data.clinicalHistory.documents} />
                 <RecentFiles />
              </div>
            </TabsContent>

            <TabsContent value="visit" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <VisitSummary 
                  complaints={data.currentVisit.complaints}
                  observation={data.currentVisit.observation}
                />
                <div className="space-y-6">
                  <LabResults results={data.currentVisit.labResults} />
                  <ExaminationCard exam={data.currentVisit.examination} />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}



