"use client"

import { useState } from "react"
import { FileText, Download, Play, Loader2 } from "@/components/icons/phosphor"
import { Button } from "@/components/ui/button"
import { trpc } from "@/lib/trpc/react"
import type { ComplianceAuditResult } from "@/lib/compliance/admin-service"

export function AuditReportGenerator() {
  const [auditType, setAuditType] = useState<'dpdp' | 'abdm' | 'full'>('full')
  const [format, setFormat] = useState<'json' | 'csv'>('json')
  const [isRunning, setIsRunning] = useState(false)
  const [result, setResult] = useState<ComplianceAuditResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const runAuditMutation = trpc.compliance.runAudit.useMutation()
  const generateReportMutation = trpc.compliance.generateReport.useMutation()

  const handleRunAudit = async () => {
    setIsRunning(true)
    setError(null)
    setResult(null)

    try {
      const response = await runAuditMutation.mutateAsync({ auditType })
      setResult(response.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run audit')
    } finally {
      setIsRunning(false)
    }
  }

  const handleDownloadReport = async () => {
    try {
      const response = await generateReportMutation.mutateAsync({ format })
      
      // Create download
      const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `compliance-report-${new Date().toISOString().split('T')[0]}.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate report')
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-4">
        <FileText className="h-4 w-4 text-muted-foreground" />
        Audit Report Generator
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="text-sm text-muted-foreground block mb-2">Audit Type</label>
          <div className="flex gap-2">
            {(['dpdp', 'abdm', 'full'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setAuditType(type)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  auditType === type
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {type === 'dpdp' ? 'DPDP' : type === 'abdm' ? 'ABDM' : 'Full Audit'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm text-muted-foreground block mb-2">Report Format</label>
          <div className="flex gap-2">
            {(['json', 'csv'] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setFormat(fmt)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  format === fmt
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {fmt.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            onClick={handleRunAudit}
            disabled={isRunning}
            className="flex-1 gap-2"
          >
            {isRunning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {isRunning ? 'Running...' : 'Run Audit'}
          </Button>

          <Button
            variant="outline"
            onClick={handleDownloadReport}
            disabled={generateReportMutation.isPending}
            className="gap-2"
          >
            {generateReportMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Export
          </Button>
        </div>

        {error && (
          <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {result && (
          <div className="flex flex-col gap-3 rounded-xl bg-muted/50 p-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Audit Results</span>
              <span className="text-xs text-muted-foreground">
                {new Date(result.executed_at).toLocaleString()}
              </span>
            </div>
            
            <p className="text-sm text-muted-foreground">{result.summary}</p>
            
            {result.findings.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Findings ({result.findings.length})</p>
                <ul className="flex flex-col gap-1">
                  {result.findings.slice(0, 5).map((finding, idx) => (
                    <li key={idx} className="text-xs flex items-start gap-2">
                      <span className={`inline-block w-1.5 h-1.5 rounded-full mt-1 ${
                        finding.severity === 'high' ? 'bg-destructive' : 
                        finding.severity === 'medium' ? 'bg-warning' : 'bg-info'
                      }`} />
                      <span className="text-muted-foreground">{finding.description}</span>
                    </li>
                  ))}
                  {result.findings.length > 5 && (
                    <li className="text-xs text-muted-foreground italic">
                      ...and {result.findings.length - 5} more
                    </li>
                  )}
                </ul>
              </div>
            )}

            {result.recommendations.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Recommendations</p>
                <ul className="flex flex-col gap-1">
                  {result.recommendations.slice(0, 3).map((rec, idx) => (
                    <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-success" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
