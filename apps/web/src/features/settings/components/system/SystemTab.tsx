'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Building2, Download, Globe, Key, Copy, ChevronDown } from '@/components/icons/phosphor'
import { env } from '@/lib/config/env'

function InfoRow({ label, children, border = true }: { label: string; children: React.ReactNode; border?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-3 ${border ? 'border-b border-border/50' : ''}`}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}

function CopyButton() {
  return (
    <button type="button" className="rounded p-1 text-muted-foreground hover:bg-muted">
      <Copy className="w-3.5 h-3.5" />
    </button>
  )
}

function MockSelect({ value }: { value: string }) {
  return (
    <div className="flex cursor-default items-center justify-between rounded-lg border border-input bg-background p-3">
      <span className="text-sm">{value}</span>
      <ChevronDown className="w-4 h-4 text-muted-foreground" />
    </div>
  )
}

export default function SystemTab() {
  return (
    <div className="flex flex-col gap-6">
      {/* Organization */}
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Building2 className="w-4 h-4" />
            Organization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <InfoRow label="Organization Name">
            <span className="text-sm font-medium">Mina General Hospital</span>
          </InfoRow>
          <InfoRow label="Slug">
            <span className="text-sm font-mono text-muted-foreground">mina-general</span>
          </InfoRow>
          <InfoRow label="Subscription">
            <span className="bg-chart-4/20 text-chart-4 rounded-full px-3 py-1 text-xs font-medium">
              Active
            </span>
          </InfoRow>
          <InfoRow label="Tenant ID" border={false}>
            <span className="text-sm font-mono text-muted-foreground">bkqihl...mbqzm</span>
            <CopyButton />
          </InfoRow>
        </CardContent>
      </Card>

      {/* Localization */}
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Globe className="w-4 h-4" />
            Localization
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Language</label>
            <MockSelect value="English (US)" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Timezone</label>
            <MockSelect value="America/New_York (EST)" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Date Format</label>
            <MockSelect value="MM/DD/YYYY" />
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Download className="w-4 h-4" />
            Data Management
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <button type="button" className="flex w-full items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm hover:bg-muted">
            <Download className="w-4 h-4" />
            Export Patient Data
          </button>
          <button type="button" className="flex w-full items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm hover:bg-muted">
            <Download className="w-4 h-4" />
            Export Reports
          </button>
          <div className="border-t border-border/50 pt-4">
            <button type="button" className="flex w-full items-center gap-2 rounded-lg border border-destructive/40 px-4 py-3 text-sm text-destructive hover:bg-destructive/10">
              Delete All Data
            </button>
          </div>
        </CardContent>
      </Card>

      {/* API Access */}
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Key className="w-4 h-4" />
            API Access
          </CardTitle>
        </CardHeader>
        <CardContent>
          <InfoRow label="API Key">
            <span className="text-sm font-mono text-muted-foreground">sk-****...****3f7a</span>
            <CopyButton />
            <button type="button" className="ml-1 text-xs text-accent hover:underline">Regenerate</button>
          </InfoRow>
          <InfoRow label="Webhook URL">
            <span className="text-sm font-mono text-muted-foreground truncate max-w-[220px]">
              {env.webhookUrl || 'Not configured'}
            </span>
            <CopyButton />
          </InfoRow>
          <InfoRow label="Status">
            <span className="bg-chart-4/20 text-chart-4 rounded-full px-3 py-1 text-xs font-medium">
              Connected
            </span>
          </InfoRow>
          <InfoRow label="Last Sync" border={false}>
            <span className="text-xs text-muted-foreground">2 minutes ago</span>
          </InfoRow>
        </CardContent>
      </Card>
    </div>
  )
}
