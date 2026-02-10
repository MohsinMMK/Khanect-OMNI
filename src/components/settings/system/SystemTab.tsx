'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Building2, Download, Globe, Clock, Key, Copy, ChevronDown } from 'lucide-react'

function InfoRow({ label, children, border = true }: { label: string; children: React.ReactNode; border?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-3 ${border ? 'border-b border-neutral-100' : ''}`}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}

function CopyButton() {
  return (
    <button className="p-1 rounded hover:bg-neutral-100 text-muted-foreground">
      <Copy className="w-3.5 h-3.5" />
    </button>
  )
}

function MockSelect({ value }: { value: string }) {
  return (
    <div className="flex items-center justify-between border border-neutral-200 rounded-lg p-3 cursor-default">
      <span className="text-sm">{value}</span>
      <ChevronDown className="w-4 h-4 text-muted-foreground" />
    </div>
  )
}

export default function SystemTab() {
  return (
    <div className="space-y-6">
      {/* Organization */}
      <Card className="rounded-2xl bg-white border border-neutral-200">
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
            <span className="bg-accent-sage/20 text-accent-sage rounded-full px-3 py-1 text-xs font-medium">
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
      <Card className="rounded-2xl bg-white border border-neutral-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Globe className="w-4 h-4" />
            Localization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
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
      <Card className="rounded-2xl bg-white border border-neutral-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Download className="w-4 h-4" />
            Data Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <button className="flex items-center gap-2 px-4 py-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 w-full text-sm">
            <Download className="w-4 h-4" />
            Export Patient Data
          </button>
          <button className="flex items-center gap-2 px-4 py-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 w-full text-sm">
            <Download className="w-4 h-4" />
            Export Reports
          </button>
          <div className="pt-4 border-t border-neutral-100">
            <button className="flex items-center gap-2 px-4 py-3 border border-red-200 text-red-500 rounded-lg hover:bg-red-50 w-full text-sm">
              Delete All Data
            </button>
          </div>
        </CardContent>
      </Card>

      {/* API Access */}
      <Card className="rounded-2xl bg-white border border-neutral-200">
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
            <button className="text-xs text-accent-pink hover:underline ml-1">Regenerate</button>
          </InfoRow>
          <InfoRow label="Webhook URL">
            <span className="text-sm font-mono text-muted-foreground truncate max-w-[220px]">
              https://api.mina-hospital.com/webhooks
            </span>
            <CopyButton />
          </InfoRow>
          <InfoRow label="Status">
            <span className="bg-accent-sage/20 text-accent-sage rounded-full px-3 py-1 text-xs font-medium">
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
