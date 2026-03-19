"use client"

import { useState } from "react"
import { FileText, Download, Clock, ArrowRight, Eye } from "@/components/icons/phosphor"
import { trpc } from "@/lib/trpc/react"

export function ScheduledReports() {
  const reportsQuery = trpc.compliance.scheduleJobs.useQuery({ type: 'report', limit: 5 })

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <FileText className="h-4 w-4 text-muted-foreground" />
          Scheduled Reports History
        </div>
        <button className="text-xs text-primary hover:underline font-medium flex items-center gap-1">
          View All <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <div className="space-y-3">
        {reportsQuery.data?.data.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No reports generated yet.</p>
        ) : (
          reportsQuery.data?.data.map((job: any) => (
            <div key={job.id} className="p-3 rounded-xl border border-border flex items-center justify-between hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">Compliance Report</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      job.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {job.status}
                    </span>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Clock className="h-2.5 w-2.5" />
                      {new Date(job.completed_at || job.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground" title="Preview">
                  <Eye className="h-4 w-4" />
                </button>
                <button className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary" title="Download">
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
