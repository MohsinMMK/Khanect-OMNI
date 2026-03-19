"use client"

import { useState } from "react"
import { Calendar, Clock, Plus, XCircle as Trash, Pencil as Edit, Play, CheckCircle2 as CheckCircle } from "@/components/icons/phosphor"
import { trpc } from "@/lib/trpc/react"

export function ScheduleManager() {
  const [activeTab, setActiveTab] = useState<'audit' | 'report'>('audit')
  const [isCreating, setIsCreating] = useState(false)

  const auditSchedulesQuery = trpc.compliance.auditSchedules.useQuery()
  const reportSchedulesQuery = trpc.compliance.reportSchedules.useQuery()

  const runNowMutation = trpc.compliance.runScheduleNow.useMutation()

  const handleRunNow = async (id: string) => {
    await runNowMutation.mutateAsync({ scheduleId: id })
    alert("Execution started")
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          Compliance Scheduler
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90"
        >
          <Plus className="h-3.5 w-3.5" />
          New Schedule
        </button>
      </div>

      <div className="flex border-b border-border mb-6">
        <button 
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors ${activeTab === 'audit' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          Audit Schedules
        </button>
        <button 
          onClick={() => setActiveTab('report')}
          className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors ${activeTab === 'report' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          Report Schedules
        </button>
      </div>

      <div className="space-y-4">
        {activeTab === 'audit' ? (
          auditSchedulesQuery.data?.data.length === 0 ? (
            <p className="text-center py-8 text-sm text-muted-foreground">No audit schedules configured.</p>
          ) : (
            auditSchedulesQuery.data?.data.map((s: any) => (
              <div key={s.id} className="p-4 rounded-xl border border-border flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{s.name}</p>
                  <p className="text-xs text-muted-foreground uppercase">{s.audit_type} • {s.frequency}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Next run: {new Date(s.next_run_at).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleRunNow(s.id)} className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary" title="Run Now">
                    <Play className="h-4 w-4" />
                  </button>
                  <button className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-red-600">
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )
        ) : (
          reportSchedulesQuery.data?.data.length === 0 ? (
            <p className="text-center py-8 text-sm text-muted-foreground">No report schedules configured.</p>
          ) : (
            reportSchedulesQuery.data?.data.map((s: any) => (
              <div key={s.id} className="p-4 rounded-xl border border-border flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{s.name}</p>
                  <p className="text-xs text-muted-foreground uppercase">{s.report_type} ({s.format}) • {s.frequency}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">{s.recipients.length} recipients</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleRunNow(s.id)} className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary" title="Run Now">
                    <Play className="h-4 w-4" />
                  </button>
                  <button className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-red-600">
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )
        )}
      </div>
    </div>
  )
}
