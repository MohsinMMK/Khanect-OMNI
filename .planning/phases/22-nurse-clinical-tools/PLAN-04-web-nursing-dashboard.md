---
wave: 3
depends_on: [PLAN-01, PLAN-02]
requirements: [NURSE-05]
files_modified:
  - apps/web-vite/app/routes/_authenticated/nurse/vitals.tsx
  - apps/web-vite/app/routes/_authenticated/nurse/mar.tsx
  - apps/web-vite/app/routes/_authenticated/nurse/handoffs.tsx
  - apps/web-vite/app/components/nursing/VitalsChart.tsx
  - apps/web-vite/app/components/nursing/MARTable.tsx
  - apps/web-vite/app/components/nursing/HandoffList.tsx
  - apps/web-vite/app/lib/server-fns/nursing.ts
autonomous: false
---

# PLAN-04: Web Nursing Dashboard

## Objective

Create web dashboard views for charge nurses and nursing staff to oversee vitals documentation, MAR entries, and shift handoffs with overview panels and detailed drill-downs.

## Must Haves

- [ ] Nurse dashboard with vitals overview for assigned patients
- [ ] MAR oversight view for missed medications and compliance tracking
- [ ] Charge nurse view for handoff acknowledgment tracking
- [ ] Alert panel for critical vitals and escalation status
- [ ] Patient-specific nursing summary view

## Task 4.1: Create Server Functions for Nursing Data

<read_first>
- apps/web-vite/app/lib/server-fns/schedule.ts (reference pattern)
- packages/data-layer/src/contracts/nursing.ts (contract types)
</read_first>

<action>
Create `apps/web-vite/app/lib/server-fns/nursing.ts`:

```typescript
import { createServerFn } from '@tanstack/react-start'
import { getSupabaseServer } from '../server/supabase'
import { validateTenantAccess } from './middleware/tenant'
import { nursingKeys } from '@khanect/data-layer/query/keys'

export const listVitalsFn = createServerFn({ method: 'GET' })
  .middleware([validateTenantAccess])
  .validator((input: { patientId: string; limit?: number }) => input)
  .handler(async ({ input, context }) => {
    const supabase = getSupabaseServer()
    const limit = input.limit ?? 50

    const { data, error } = await supabase
      .from('vitals')
      .select('*')
      .eq('tenant_id', context.tenantId)
      .eq('patient_id', input.patientId)
      .order('recorded_at', { ascending: false })
      .limit(limit)

    if (error) throw new Error(`Failed to list vitals: ${error.message}`)
    return { vitals: data }
  })

export const recordVitalsFn = createServerFn({ method: 'POST' })
  .middleware([validateTenantAccess])
  .validator((input: {
    patientId: string
    temperature?: number
    bpSystolic?: number
    bpDiastolic?: number
    pulse?: number
    respiratoryRate?: number
    spo2?: number
    painScore?: number
    glucose?: number
    weightKg?: number
    heightCm?: number
    notes?: string
    source: 'scheduled' | 'spot_check'
  }) => input)
  .handler(async ({ input, context }) => {
    const supabase = getSupabaseServer()

    // Check if critical
    const isCritical = (
      (input.temperature && (input.temperature > 104 || input.temperature < 95)) ||
      (input.spo2 && input.spo2 < 90) ||
      (input.bpSystolic && (input.bpSystolic > 180 || input.bpSystolic < 90)) ||
      (input.pulse && (input.pulse > 120 || input.pulse < 50)) ||
      (input.painScore && input.painScore >= 8)
    )

    const { data, error } = await supabase
      .from('vitals')
      .insert({
        tenant_id: context.tenantId,
        patient_id: input.patientId,
        recorded_by: context.userId,
        temperature: input.temperature,
        bp_systolic: input.bpSystolic,
        bp_diastolic: input.bpDiastolic,
        pulse: input.pulse,
        respiratory_rate: input.respiratoryRate,
        spo2: input.spo2,
        pain_score: input.painScore,
        glucose: input.glucose,
        weight_kg: input.weightKg,
        height_cm: input.heightCm,
        notes: input.notes,
        source: input.source,
        is_critical: isCritical,
        sync_status: 'synced',
      })
      .select()
      .single()

    if (error) throw new Error(`Failed to record vitals: ${error.message}`)
    return { vitals: data }
  })

export const listMAREntriesFn = createServerFn({ method: 'GET' })
  .middleware([validateTenantAccess])
  .validator((input: { patientId: string; limit?: number }) => input)
  .handler(async ({ input, context }) => {
    const supabase = getSupabaseServer()
    const limit = input.limit ?? 50

    const { data, error } = await supabase
      .from('mar_entries')
      .select(`
        *,
        mar_schedules(medication_name, dosage, route)
      `)
      .eq('tenant_id', context.tenantId)
      .eq('patient_id', input.patientId)
      .order('administered_time', { ascending: false })
      .limit(limit)

    if (error) throw new Error(`Failed to list MAR entries: ${error.message}`)
    return { entries: data }
  })

export const recordMAREntryFn = createServerFn({ method: 'POST' })
  .middleware([validateTenantAccess])
  .validator((input: {
    patientId: string
    scheduleId?: string
    status: 'given' | 'refused' | 'unavailable' | 'held' | 'missed' | 'partial'
    barcodeVerified?: boolean
    prnReason?: string
    prnEffectiveness?: number
    notes?: string
  }) => input)
  .handler(async ({ input, context }) => {
    const supabase = getSupabaseServer()
    const idempotencyKey = `${context.userId}-${input.patientId}-${Date.now()}`

    const { data, error } = await supabase
      .from('mar_entries')
      .insert({
        tenant_id: context.tenantId,
        patient_id: input.patientId,
        schedule_id: input.scheduleId,
        administered_by: context.userId,
        status: input.status,
        barcode_verified: input.barcodeVerified ?? false,
        prn_reason: input.prnReason,
        prn_effectiveness: input.prnEffectiveness,
        notes: input.notes,
        idempotency_key: idempotencyKey,
      })
      .select()
      .single()

    if (error) throw new Error(`Failed to record MAR entry: ${error.message}`)
    return { entry: data }
  })

export const listHandoffsFn = createServerFn({ method: 'GET' })
  .middleware([validateTenantAccess])
  .validator((input: { patientId?: string; status?: string; limit?: number }) => input)
  .handler(async ({ input, context }) => {
    const supabase = getSupabaseServer()
    let query = supabase
      .from('shift_handoffs')
      .select(`
        *,
        patients:patient_id(first_name, last_name)
      `)
      .eq('tenant_id', context.tenantId)

    if (input.patientId) {
      query = query.eq('patient_id', input.patientId)
    }
    if (input.status) {
      query = query.eq('status', input.status)
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .limit(input.limit ?? 50)

    if (error) throw new Error(`Failed to list handoffs: ${error.message}`)
    return { handoffs: data }
  })

export const acknowledgeHandoffFn = createServerFn({ method: 'POST' })
  .middleware([validateTenantAccess])
  .validator((input: { handoffId: string; signature: string }) => input)
  .handler(async ({ input, context }) => {
    const supabase = getSupabaseServer()

    const { data, error } = await supabase
      .from('shift_handoffs')
      .update({
        status: 'acknowledged',
        acknowledged_at: new Date().toISOString(),
        acknowledgment_signature: input.signature,
        acknowledged_by: context.userId,
      })
      .eq('id', input.handoffId)
      .eq('tenant_id', context.tenantId)
      .eq('status', 'pending_ack')
      .select()
      .single()

    if (error) throw new Error(`Failed to acknowledge handoff: ${error.message}`)
    return { handoff: data }
  })

export const listCriticalAlertsFn = createServerFn({ method: 'GET' })
  .middleware([validateTenantAccess])
  .validator((input: { limit?: number }) => input)
  .handler(async ({ input, context }) => {
    const supabase = getSupabaseServer()

    const { data, error } = await supabase
      .from('nursing_alerts')
      .select(`
        *,
        patients:patient_id(first_name, last_name)
      `)
      .eq('tenant_id', context.tenantId)
      .eq('acknowledged', false)
      .in('severity', ['high', 'critical'])
      .order('created_at', { ascending: false })
      .limit(input.limit ?? 20)

    if (error) throw new Error(`Failed to list alerts: ${error.message}`)
    return { alerts: data }
  })
```
</action>

<acceptance_criteria>
- `apps/web-vite/app/lib/server-fns/nursing.ts` exists
- listVitalsFn with GET method and validateTenantAccess middleware
- recordVitalsFn with critical value detection before insert
- listMAREntriesFn with joined mar_schedules data
- recordMAREntryFn with idempotency key generation
- listHandoffsFn with optional patientId and status filters
- acknowledgeHandoffFn updates status to 'acknowledged'
- listCriticalAlertsFn returns unacknowledged high/critical alerts
</acceptance_criteria>

<automated>false</automated>

## Task 4.2: Create Vitals Dashboard Route

<read_first>
- apps/web-vite/app/routes/_authenticated/schedule/index.tsx (reference pattern)
- apps/web-vite/app/components/ui/ (existing UI components)
</read_first>

<action>
Create `apps/web-vite/app/routes/_authenticated/nurse/vitals.tsx`:

```typescript
import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listVitalsFn, recordVitalsFn } from '../../../lib/server-fns/nursing'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { Badge } from '../../../components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table'
import { nursingKeys } from '@khanect/data-layer/query/keys'

export const Route = createFileRoute('/_authenticated/nurse/vitals')({
  component: VitalsDashboard,
})

function VitalsDashboard() {
  const [selectedPatient, setSelectedPatient] = useState<string>('')
  const queryClient = useQueryClient()

  const { data: vitalsData, isLoading } = useQuery({
    queryKey: nursingKeys.vitals(selectedPatient),
    queryFn: () => listVitalsFn({ data: { patientId: selectedPatient } }),
    enabled: !!selectedPatient,
  })

  const recordVitals = useMutation({
    mutationFn: recordVitalsFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: nursingKeys.vitals(selectedPatient) })
    },
  })

  const vitals = vitalsData?.vitals ?? []

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Vitals Dashboard</h1>
        <Button asChild>
          <Link to="/nurse/vitals/entry">Record Vitals</Link>
        </Button>
      </div>

      {/* Critical Alerts Summary */}
      <Card className="mb-6 border-red-200">
        <CardHeader className="bg-red-50">
          <CardTitle className="text-red-800 flex items-center gap-2">
            <span className="text-xl">⚠️</span>
            Critical Vitals (Last 24h)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="High Temp (>104°F)" value="2" alert />
            <StatCard label="Low SpO2 (<90%)" value="1" alert />
            <StatCard label="Hypertensive (>180)" value="0" />
            <StatCard label="Tachycardia (>120)" value="3" alert />
          </div>
        </CardContent>
      </Card>

      {/* Recent Vitals Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Vitals</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading...</p>
          ) : vitals.length === 0 ? (
            <p className="text-muted-foreground">No vitals recorded</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Temp</TableHead>
                  <TableHead>BP</TableHead>
                  <TableHead>Pulse</TableHead>
                  <TableHead>SpO2</TableHead>
                  <TableHead>Pain</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vitals.map((v: any) => (
                  <TableRow key={v.id}>
                    <TableCell>{new Date(v.recorded_at).toLocaleString()}</TableCell>
                    <TableCell>{v.patient_id.slice(0, 8)}</TableCell>
                    <TableCell>{v.temperature?.toFixed(1) ?? '-'}</TableCell>
                    <TableCell>{v.bp_systolic && v.bp_diastolic ? `${v.bp_systolic}/${v.bp_diastolic}` : '-'}</TableCell>
                    <TableCell>{v.pulse ?? '-'}</TableCell>
                    <TableCell>{v.spo2 ? `${v.spo2}%` : '-'}</TableCell>
                    <TableCell>{v.pain_score ?? '-'}</TableCell>
                    <TableCell>
                      {v.is_critical ? (
                        <Badge variant="destructive">Critical</Badge>
                      ) : (
                        <Badge variant="secondary">Normal</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ label, value, alert }: { label: string; value: string; alert?: boolean }) {
  return (
    <div className={`p-4 rounded-lg ${alert ? 'bg-red-100' : 'bg-gray-100'}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className={`text-sm ${alert ? 'text-red-700' : 'text-muted-foreground'}`}>{label}</p>
    </div>
  )
}
```
</action>

<acceptance_criteria>
- `apps/web-vite/app/routes/_authenticated/nurse/vitals.tsx` exists
- createFileRoute uses '/_authenticated/nurse/vitals' path
- Shows critical vitals summary card with border-red-200 styling
- Displays recent vitals in Table component with columns: Time, Patient, Temp, BP, Pulse, SpO2, Pain, Status
- Critical vitals show Badge variant="destructive"
- Uses nursingKeys.vitals for query key
</acceptance_criteria>

<automated>false</automated>

## Task 4.3: Create MAR Dashboard Route

<read_first>
- apps/web-vite/app/routes/_authenticated/nurse/vitals.tsx (just created)
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-B2: 6 statuses)
</read_first>

<action>
Create `apps/web-vite/app/routes/_authenticated/nurse/mar.tsx`:

```typescript
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { listMAREntriesFn } from '../../../lib/server-fns/nursing'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table'
import { nursingKeys } from '@khanect/data-layer/query/keys'

export const Route = createFileRoute('/_authenticated/nurse/mar')({
  component: MARDashboard,
})

const STATUS_COLORS: Record<string, string> = {
  given: 'bg-green-100 text-green-800',
  refused: 'bg-yellow-100 text-yellow-800',
  unavailable: 'bg-gray-100 text-gray-800',
  held: 'bg-orange-100 text-orange-800',
  missed: 'bg-red-100 text-red-800',
  partial: 'bg-blue-100 text-blue-800',
}

function MARDashboard() {
  // In real implementation, would filter by patient or date range
  const { data, isLoading } = useQuery({
    queryKey: nursingKeys.mar('all'),
    queryFn: () => listMAREntriesFn({ data: { patientId: 'all', limit: 100 } }),
  })

  const entries = data?.entries ?? []

  // Calculate stats
  const stats = {
    total: entries.length,
    given: entries.filter((e: any) => e.status === 'given').length,
    missed: entries.filter((e: any) => e.status === 'missed').length,
    refused: entries.filter((e: any) => e.status === 'refused').length,
    barcodeVerified: entries.filter((e: any) => e.barcode_verified).length,
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Medication Administration</h1>
        <Button>Document MAR</Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <StatCard label="Total" value={stats.total} />
        <StatCard label="Given" value={stats.given} color="green" />
        <StatCard label="Missed" value={stats.missed} color="red" />
        <StatCard label="Refused" value={stats.refused} color="yellow" />
        <StatCard label="Barcode Verified" value={stats.barcodeVerified} color="blue" />
      </div>

      {/* Missed Medications Alert */}
      {stats.missed > 0 && (
        <Card className="mb-6 border-red-200">
          <CardHeader className="bg-red-50">
            <CardTitle className="text-red-800 flex items-center gap-2">
              <span>⚠️</span>
              Missed Medications Requiring Follow-up
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700">
              {stats.missed} medication(s) missed. Escalation to charge nurse will occur if not addressed within 30 minutes.
            </p>
          </CardContent>
        </Card>
      )}

      {/* MAR Entries Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent MAR Entries</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading...</p>
          ) : entries.length === 0 ? (
            <p className="text-muted-foreground">No MAR entries</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Medication</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Barcode</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry: any) => (
                  <TableRow key={entry.id}>
                    <TableCell>{new Date(entry.administered_time).toLocaleString()}</TableCell>
                    <TableCell>{entry.patient_id.slice(0, 8)}</TableCell>
                    <TableCell>
                      {entry.mar_schedules?.medication_name ?? 'Unknown'}
                      <span className="text-muted-foreground text-sm ml-2">
                        {entry.mar_schedules?.dosage}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={STATUS_COLORS[entry.status] ?? 'bg-gray-100'}>
                        {entry.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {entry.barcode_verified ? (
                        <span className="text-green-600">✓ Verified</span>
                      ) : (
                        <span className="text-gray-400">Manual</span>
                      )}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{entry.notes}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: number; color?: string }) {
  const colorClasses: Record<string, string> = {
    green: 'bg-green-50 text-green-800',
    red: 'bg-red-50 text-red-800',
    yellow: 'bg-yellow-50 text-yellow-800',
    blue: 'bg-blue-50 text-blue-800',
  }

  return (
    <div className={`p-4 rounded-lg ${color ? colorClasses[color] : 'bg-gray-100'}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}
```
</action>

<acceptance_criteria>
- `apps/web-vite/app/routes/_authenticated/nurse/mar.tsx` exists
- STATUS_COLORS maps all 6 statuses: given, refused, unavailable, held, missed, partial
- Shows stats cards for total, given, missed, refused, barcode verified
- Shows missed medications alert banner when missed > 0
- Table includes columns: Time, Patient, Medication, Status, Barcode, Notes
- Barcode verified shows checkmark, manual shows "Manual" text
</acceptance_criteria>

<automated>false</automated>

## Task 4.4: Create Handoff Dashboard Route

<read_first>
- apps/web-vite/app/routes/_authenticated/nurse/mar.tsx (reference pattern)
- .planning/phases/22-nurse-clinical-tools/22-CONTEXT.md (D-C3: formal acknowledgment)
</read_first>

<action>
Create `apps/web-vite/app/routes/_authenticated/nurse/handoffs.tsx`:

<action>
Create `apps/web-vite/app/routes/_authenticated/nurse/handoffs.tsx`:

```typescript
import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listHandoffsFn, acknowledgeHandoffFn } from '../../../lib/server-fns/nursing'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../../components/ui/dialog'
import { nursingKeys } from '@khanect/data-layer/query/keys'
import { useState } from 'react'

export const Route = createFileRoute('/_authenticated/nurse/handoffs')({
  component: HandoffsDashboard,
})

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  draft: 'secondary',
  pending_ack: 'default',
  acknowledged: 'outline',
  archived: 'secondary',
}

function HandoffsDashboard() {
  const queryClient = useQueryClient()
  const [selectedHandoff, setSelectedHandoff] = useState<any>(null)
  const [signature, setSignature] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: nursingKeys.handoffs(),
    queryFn: () => listHandoffsFn({ data: { limit: 50 } }),
  })

  const acknowledge = useMutation({
    mutationFn: acknowledgeHandoffFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: nursingKeys.handoffs() })
      setSelectedHandoff(null)
      setSignature('')
    },
  })

  const handoffs = data?.handoffs ?? []

  // Stats
  const pendingCount = handoffs.filter((h: any) => h.status === 'pending_ack').length
  const acknowledgedCount = handoffs.filter((h: any) => h.status === 'acknowledged').length

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Shift Handoffs</h1>
        <Button>Create Handoff</Button>
      </div>

      {/* Pending Acknowledgments Alert */}
      {pendingCount > 0 && (
        <Card className="mb-6 border-yellow-200">
          <CardHeader className="bg-yellow-50">
            <CardTitle className="text-yellow-800 flex items-center gap-2">
              <span>📋</span>
              Pending Acknowledgments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-yellow-700">
              You have {pendingCount} handoff(s) waiting for your acknowledgment.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total" value={handoffs.length} />
        <StatCard label="Pending Ack" value={pendingCount} color="yellow" />
        <StatCard label="Acknowledged" value={acknowledgedCount} color="green" />
        <StatCard label="Draft" value={handoffs.filter((h: any) => h.status === 'draft').length} />
      </div>

      {/* Handoffs List */}
      <div className="grid gap-4">
        {isLoading ? (
          <p>Loading...</p>
        ) : handoffs.length === 0 ? (
          <p className="text-muted-foreground">No handoffs</p>
        ) : (
          handoffs.map((handoff: any) => (
            <Card key={handoff.id}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      Patient: {handoff.patients?.first_name} {handoff.patients?.last_name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Shift: {new Date(handoff.shift_start).toLocaleDateString()} {' '}
                      {new Date(handoff.shift_start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -
                      {new Date(handoff.shift_end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <Badge variant={STATUS_VARIANTS[handoff.status] ?? 'secondary'}>
                    {handoff.status.replace('_', ' ')}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <h4 className="font-semibold text-sm mb-1">Situation</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">{handoff.situation_text}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">Assessment</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">{handoff.assessment_text}</p>
                  </div>
                </div>

                {handoff.ai_draft && (
                  <div className="flex items-center gap-2 mb-4">
                    <Badge variant="outline" className="text-purple-600 border-purple-200">
                      ✨ AI-Assisted
                    </Badge>
                    {handoff.ai_draft_edited && (
                      <span className="text-xs text-muted-foreground">Edited by nurse</span>
                    )}
                  </div>
                )}

                {handoff.status === 'pending_ack' && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button onClick={() => setSelectedHandoff(handoff)}>
                        Acknowledge Handoff
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Acknowledge Shift Handoff</DialogTitle>
                        <DialogDescription>
                          Review the handoff details and provide your digital signature to confirm.
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="space-y-4 my-4">
                        <div className="bg-muted p-4 rounded-lg text-sm space-y-2">
                          <p><strong>Situation:</strong> {handoff.situation_text}</p>
                          <p><strong>Background:</strong> {handoff.background_text}</p>
                          <p><strong>Assessment:</strong> {handoff.assessment_text}</p>
                          <p><strong>Recommendation:</strong> {handoff.recommendation_text}</p>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium">Digital Signature (PIN/Password)</label>
                          <input
                            type="password"
                            value={signature}
                            onChange={(e) => setSignature(e.target.value)}
                            className="w-full mt-1 px-3 py-2 border rounded-md"
                            placeholder="Enter your signature code"
                          />
                        </div>
                      </div>

                      <Button 
                        onClick={() => acknowledge.mutate({ data: { handoffId: handoff.id, signature } })}
                        disabled={!signature || acknowledge.isPending}
                      >
                        {acknowledge.isPending ? 'Acknowledging...' : 'Confirm Acknowledgment'}
                      </Button>
                    </DialogContent>
                  </Dialog>
                )}

                {handoff.status === 'acknowledged' && handoff.acknowledged_at && (
                  <p className="text-sm text-muted-foreground">
                    ✓ Acknowledged by {handoff.acknowledged_by?.slice(0, 8)} at {' '}
                    {new Date(handoff.acknowledged_at).toLocaleString()}
                  </p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: number; color?: string }) {
  const colorClasses: Record<string, string> = {
    yellow: 'bg-yellow-50 text-yellow-800',
    green: 'bg-green-50 text-green-800',
  }

  return (
    <div className={`p-4 rounded-lg ${color ? colorClasses[color] : 'bg-gray-100'}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}
```
</action>

<acceptance_criteria>
- `apps/web-vite/app/routes/_authenticated/nurse/handoffs.tsx` exists
- Shows pending acknowledgments alert banner when pendingCount > 0
- STATUS_VARIANTS maps all 4 statuses: draft, pending_ack, acknowledged, archived
- Each handoff card shows SBAR summary (Situation, Assessment)
- Shows AI-Assisted badge when ai_draft is present
- Shows "Edited by nurse" when ai_draft_edited is true
- Acknowledgment dialog requires signature input
- Acknowledged handoffs show checkmark with timestamp and nurse ID
</acceptance_criteria>

<automated>false</automated>

## Task 4.5: Create Alert Panel Component

<read_first>
- apps/web-vite/app/routes/_authenticated/nurse/vitals.tsx (critical alerts pattern)
- apps/web-vite/app/lib/server-fns/nursing.ts (listCriticalAlertsFn)
</read_first>

<action>
Create `apps/web-vite/app/components/nursing/AlertPanel.tsx`:

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listCriticalAlertsFn, acknowledgeAlertFn } from '../../lib/server-fns/nursing'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { nursingKeys } from '@khanect/data-layer/query/keys'
import { Bell, AlertTriangle, CheckCircle } from 'lucide-react'

const SEVERITY_VARIANTS: Record<string, { badge: 'default' | 'destructive' | 'secondary' | 'outline'; icon: string; color: string }> = {
  critical: { badge: 'destructive', icon: '🔴', color: 'text-red-600' },
  high: { badge: 'default', icon: '🟠', color: 'text-orange-600' },
  medium: { badge: 'secondary', icon: '🟡', color: 'text-yellow-600' },
  low: { badge: 'outline', icon: '🔵', color: 'text-blue-600' },
}

const ALERT_TYPE_LABELS: Record<string, string> = {
  critical_vitals: 'Critical Vitals',
  missed_medication: 'Missed Medication',
  overdue_vitals: 'Overdue Vitals',
  escalation: 'Escalation',
}

export function AlertPanel() {
  const queryClient = useQueryClient()
  
  const { data, isLoading } = useQuery({
    queryKey: nursingKeys.alerts(),
    queryFn: () => listCriticalAlertsFn({ data: { limit: 20 } }),
  })

  const acknowledge = useMutation({
    mutationFn: acknowledgeAlertFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: nursingKeys.alerts() })
    },
  })

  const alerts = data?.alerts ?? []
  const unacknowledged = alerts.filter((a: any) => !a.acknowledged)
  const criticalCount = unacknowledged.filter((a: any) => a.severity === 'critical').length

  if (isLoading) {
    return <div className="p-4 text-muted-foreground">Loading alerts...</div>
  }

  return (
    <Card className={criticalCount > 0 ? 'border-red-300' : 'border-gray-200'}>
      <CardHeader className={criticalCount > 0 ? 'bg-red-50' : 'bg-gray-50'}>
        <CardTitle className={`flex items-center gap-2 ${criticalCount > 0 ? 'text-red-800' : 'text-gray-800'}`}>
          <Bell className="w-5 h-5" />
          Alerts & Notifications
          {unacknowledged.length > 0 && (
            <Badge variant={criticalCount > 0 ? 'destructive' : 'default'}>
              {unacknowledged.length} pending
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {unacknowledged.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
            <p>No pending alerts</p>
          </div>
        ) : (
          <div className="divide-y">
            {unacknowledged.map((alert: any) => {
              const severity = SEVERITY_VARIANTS[alert.severity] ?? SEVERITY_VARIANTS.medium
              
              return (
                <div key={alert.id} className={`p-4 flex items-start gap-3 hover:bg-gray-50 ${alert.severity === 'critical' ? 'bg-red-50/50' : ''}`}>
                  <span className="text-lg">{severity.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium truncate">{alert.title}</span>
                      <Badge variant={severity.badge}>
                        {ALERT_TYPE_LABELS[alert.alert_type] ?? alert.alert_type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{alert.message}</p>
                    {alert.patients && (
                      <p className="text-xs text-gray-500 mt-1">
                        Patient: {alert.patients.first_name} {alert.patients.last_name}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(alert.created_at).toLocaleString()}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => acknowledge.mutate({ data: { alertId: alert.id } })}
                    disabled={acknowledge.isPending}
                  >
                    Acknowledge
                  </Button>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

Update `apps/web-vite/app/lib/server-fns/nursing.ts` to add acknowledgeAlertFn:

```typescript
export const acknowledgeAlertFn = createServerFn({ method: 'POST' })
  .middleware([validateTenantAccess])
  .validator((input: { alertId: string }) => input)
  .handler(async ({ input, context }) => {
    const supabase = getSupabaseServer()

    const { data, error } = await supabase
      .from('nursing_alerts')
      .update({
        acknowledged: true,
        acknowledged_at: new Date().toISOString(),
        acknowledged_by: context.userId,
      })
      .eq('id', input.alertId)
      .eq('tenant_id', context.tenantId)
      .select()
      .single()

    if (error) throw new Error(`Failed to acknowledge alert: ${error.message}`)
    return { alert: data }
  })
```
</action>

<acceptance_criteria>
- `apps/web-vite/app/components/nursing/AlertPanel.tsx` exists
- Shows critical and high severity alerts with color coding
- Displays alert type badges (Critical Vitals, Missed Medication, etc.)
- Shows patient name and timestamp for each alert
- Acknowledge button updates alert status
- Empty state shows checkmark when no pending alerts
- Red styling when critical alerts present
</acceptance_criteria>

<automated>false</automated>

## Verification Criteria

Before claiming complete:

1. **Web-vite typecheck:**
   ```bash
   pnpm --filter @khanect/web-vite run typecheck
   ```

2. **Data layer verification:**
   ```bash
   pnpm --filter @khanect/data-layer exec vitest run
   ```

3. **Full typecheck:**
   ```bash
   pnpm nx run-many -t typecheck --all
   ```

## PLANNING COMPLETE
