'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTenant } from '@/features/auth/context/TenantContext'
import { ScheduleHeader } from '@/features/schedule/components/ScheduleHeader'
import { WeekTimelineView } from '@/features/schedule/components/WeekTimelineView'
import { MonthTimelineView } from '@/features/schedule/components/MonthTimelineView'
import type { ScheduleEvent } from '@/features/schedule/components/scheduleTypes'
import {
  fetchScheduleEventsForWindow,
  fetchScheduleFormOptions,
  type SchedulePatientOption,
  type ScheduleProviderOption,
} from '@/features/schedule/lib/scheduleData'
import {
  createScheduleAppointment,
  ScheduleApiError,
  updateScheduleAppointment,
} from '@/features/schedule/lib/scheduleApi'

type ViewMode = 'today' | 'week' | 'month'
type AppointmentStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
type FormMode = 'create' | 'edit'

interface AppointmentForm {
  patientId: string
  providerId: string
  scheduledAt: string
  durationMinutes: string
  status: AppointmentStatus
  reason: string
  notes: string
}

const EMPTY_FORM: AppointmentForm = {
  patientId: '',
  providerId: '',
  scheduledAt: '',
  durationMinutes: '30',
  status: 'scheduled',
  reason: '',
  notes: '',
}

const STATUS_LIST: AppointmentStatus[] = ['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show']

const getWeekStart = (baseDate: Date = new Date()) => {
  const day = baseDate.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const monday = new Date(baseDate)
  monday.setDate(baseDate.getDate() + diff)
  monday.setHours(0, 0, 0, 0)
  return monday
}

const startOfDay = (date: Date) => {
  const value = new Date(date)
  value.setHours(0, 0, 0, 0)
  return value
}

const addDays = (date: Date, days: number) => {
  const value = new Date(date)
  value.setDate(value.getDate() + days)
  return value
}

const addMonths = (date: Date, months: number) => {
  const value = new Date(date)
  value.setMonth(value.getMonth() + months)
  return value
}

const toLocalDateTime = (date: Date) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}

const parseLocalDateTime = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const formatStatus = (status: string) => status.replace(/_/g, ' ').replace(/\b\w/g, (match) => match.toUpperCase())

const isEditableAppointment = (event: ScheduleEvent | null) =>
  Boolean(event?.sourceType === 'appointment' && event.sourceId)

const getRangeLabel = (view: ViewMode, referenceDate: Date, weekStart: Date) => {
  if (view === 'today') return referenceDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  if (view === 'month') return referenceDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const weekEnd = addDays(weekStart, 6)
  const startMonth = weekStart.toLocaleDateString('en-US', { month: 'short' })
  const endMonth = weekEnd.toLocaleDateString('en-US', { month: 'short' })
  if (startMonth === endMonth) return `${startMonth} ${weekStart.getDate()} - ${weekEnd.getDate()}, ${weekEnd.getFullYear()}`
  return `${startMonth} ${weekStart.getDate()} - ${endMonth} ${weekEnd.getDate()}, ${weekEnd.getFullYear()}`
}

export function SchedulePageContent() {
  const { isLoading: isTenantLoading, tenant, profile } = useTenant()
  const [view, setView] = useState<ViewMode>('week')
  const [referenceDate, setReferenceDate] = useState(new Date())
  const [weekStart, setWeekStart] = useState(() => getWeekStart())
  const [events, setEvents] = useState<ScheduleEvent[]>([])
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [eventsWarning, setEventsWarning] = useState<string | null>(null)
  const [isLoadingEvents, setIsLoadingEvents] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isActionLoading, setIsActionLoading] = useState(false)

  const [isDateOpen, setIsDateOpen] = useState(false)
  const [dateDraft, setDateDraft] = useState<Date | undefined>(new Date())
  const [isActionsOpen, setIsActionsOpen] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<FormMode>('create')
  const [form, setForm] = useState<AppointmentForm>(EMPTY_FORM)

  const [patients, setPatients] = useState<SchedulePatientOption[]>([])
  const [providers, setProviders] = useState<ScheduleProviderOption[]>([])

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? null,
    [events, selectedEventId]
  )

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart]
  )

  const rangeLabel = useMemo(
    () => getRangeLabel(view, referenceDate, weekStart),
    [view, referenceDate, weekStart]
  )

  const windowRange = useMemo(() => {
    if (view === 'today') {
      const from = startOfDay(referenceDate)
      return { from, to: addDays(from, 1) }
    }
    if (view === 'month') {
      const from = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1)
      return { from, to: new Date(referenceDate.getFullYear(), referenceDate.getMonth() + 1, 1) }
    }
    const from = startOfDay(weekStart)
    return { from, to: addDays(from, 7) }
  }, [view, referenceDate, weekStart])

  const loadEvents = useCallback(async (refresh = false) => {
    if (isTenantLoading) return
    if (!tenant?.id || !profile?.id) {
      setEvents([])
      setEventsWarning('Unable to load schedule data for this account.')
      setIsLoadingEvents(false)
      return
    }

    if (refresh) setIsRefreshing(true)
    else setIsLoadingEvents(true)

    try {
      const result = await fetchScheduleEventsForWindow({
        tenantId: tenant.id,
        profileId: profile.id,
        role: profile.role,
        from: windowRange.from,
        to: windowRange.to,
      })
      setEvents(result.events)
      setEventsWarning(result.warning)
    } catch (error) {
      setEvents([])
      setEventsWarning(error instanceof Error ? error.message : 'Failed to load schedule data.')
    } finally {
      setIsLoadingEvents(false)
      setIsRefreshing(false)
    }
  }, [isTenantLoading, profile?.id, profile?.role, tenant?.id, windowRange.from, windowRange.to])

  useEffect(() => {
    void loadEvents()
  }, [loadEvents])

  useEffect(() => {
    if (selectedEventId && !events.some((event) => event.id === selectedEventId)) {
      setSelectedEventId(null)
    }
  }, [events, selectedEventId])

  const loadFormOptions = useCallback(async () => {
    if (!tenant?.id) return
    const result = await fetchScheduleFormOptions(tenant.id)
    setPatients(result.patients)
    setProviders(result.providers)
    if (result.warning) toast.info(result.warning)
  }, [tenant?.id])

  const openCreateForm = async () => {
    await loadFormOptions()
    setFormMode('create')
    setForm({ ...EMPTY_FORM, scheduledAt: toLocalDateTime(referenceDate), status: 'scheduled' })
    setIsFormOpen(true)
  }

  const openEditForm = () => {
    if (!isEditableAppointment(selectedEvent)) {
      toast.info('Select an appointment to edit.')
      return
    }
    const editableEvent = selectedEvent
    if (!editableEvent) return
    const startsAt = editableEvent.startsAt ? new Date(editableEvent.startsAt) : new Date()
    setFormMode('edit')
    setForm({
      ...EMPTY_FORM,
      scheduledAt: toLocalDateTime(startsAt),
      durationMinutes: String(editableEvent.durationMinutes ?? 30),
      status: (editableEvent.status as AppointmentStatus) ?? 'scheduled',
      reason: editableEvent.reason ?? editableEvent.title,
      notes: editableEvent.notes ?? '',
    })
    setIsFormOpen(true)
  }

  const submitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const scheduledAt = parseLocalDateTime(form.scheduledAt)
    const duration = Number(form.durationMinutes)
    if (!scheduledAt || !Number.isFinite(duration) || duration < 5 || duration > 480) {
      toast.error('Enter valid date/time and duration (5-480).')
      return
    }

    if (formMode === 'create' && (!form.patientId || !form.providerId)) {
      toast.error('Patient and provider are required for new appointments.')
      return
    }

    setIsActionLoading(true)
    try {
      if (formMode === 'create') {
        await createScheduleAppointment({
          patient_id: form.patientId,
          provider_id: form.providerId,
          scheduled_at: scheduledAt,
          duration_minutes: duration,
          status: form.status === 'confirmed' ? 'confirmed' : 'scheduled',
          reason: form.reason.trim() || undefined,
          notes: form.notes.trim() || undefined,
        })
        toast.success('Appointment created.')
      } else if (isEditableAppointment(selectedEvent) && selectedEvent?.sourceId) {
        await updateScheduleAppointment(selectedEvent.sourceId, {
          scheduled_at: scheduledAt,
          duration_minutes: duration,
          status: form.status,
          reason: form.reason.trim() || undefined,
          notes: form.notes.trim() || undefined,
        })
        toast.success('Appointment updated.')
      }
      setIsFormOpen(false)
      setIsActionsOpen(false)
      await loadEvents(true)
    } catch (error) {
      if (error instanceof ScheduleApiError && error.code === 'APPOINTMENT_CONFLICT') {
        toast.error('Requested slot conflicts with an existing appointment.')
      } else if (error instanceof Error) {
        toast.error(error.message)
      } else {
        toast.error('Schedule update failed.')
      }
    } finally {
      setIsActionLoading(false)
    }
  }

  const updateStatus = async (status: AppointmentStatus) => {
    if (!isEditableAppointment(selectedEvent) || !selectedEvent?.sourceId) return
    setIsActionLoading(true)
    try {
      await updateScheduleAppointment(selectedEvent.sourceId, { status })
      toast.success(`Appointment marked ${formatStatus(status)}.`)
      setIsActionsOpen(false)
      await loadEvents(true)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update status.')
    } finally {
      setIsActionLoading(false)
    }
  }

  const joinEvent = async (event: ScheduleEvent) => {
    if (event.joinUrl) {
      window.open(event.joinUrl, '_blank', 'noopener,noreferrer')
      toast.success('Join link opened.')
      return
    }
    const payload = `${event.title} (${event.startTime}-${event.endTime})`
    const copied = await navigator.clipboard.writeText(payload).then(() => true).catch(() => false)
    toast.info(copied ? 'No join URL. Event details copied.' : 'No join URL for this event.')
  }

  const groupedEvents = useMemo(() => {
    const map = new Map<string, ScheduleEvent[]>()
    for (const event of [...events].sort((a, b) => (Date.parse(a.startsAt ?? '') || 0) - (Date.parse(b.startsAt ?? '') || 0))) {
      if (!event.startsAt) continue
      const key = startOfDay(new Date(event.startsAt)).toISOString()
      const list = map.get(key) ?? []
      list.push(event)
      map.set(key, list)
    }
    return Array.from(map.entries())
  }, [events])

  if (isTenantLoading) {
    return <div className="flex min-h-[50vh] items-center justify-center text-muted-foreground">Loading...</div>
  }

  return (
    <div className="flex flex-col">
      <div className="border-b border-muted-foreground/10 bg-cream px-8 pb-3 pt-4">
        <ScheduleHeader
          rangeLabel={rangeLabel}
          view={view}
          onViewChange={setView}
          onPrev={() => {
            const next = view === 'month' ? addMonths(referenceDate, -1) : view === 'today' ? addDays(referenceDate, -1) : addDays(weekStart, -7)
            setReferenceDate(next)
            setWeekStart(getWeekStart(next))
          }}
          onNext={() => {
            const next = view === 'month' ? addMonths(referenceDate, 1) : view === 'today' ? addDays(referenceDate, 1) : addDays(weekStart, 7)
            setReferenceDate(next)
            setWeekStart(getWeekStart(next))
          }}
          onToday={() => {
            const now = new Date()
            setReferenceDate(now)
            setWeekStart(getWeekStart(now))
          }}
          onOpenDatePicker={() => {
            setDateDraft(referenceDate)
            setIsDateOpen(true)
          }}
          onRefresh={() => void loadEvents(true)}
          onAddEvent={() => void openCreateForm()}
          onEditEvent={openEditForm}
          canEditSelectedEvent={isEditableAppointment(selectedEvent)}
          isRefreshing={isRefreshing}
          isActionLoading={isActionLoading}
        />
      </div>

      {eventsWarning && view === 'today' ? <div className="mx-8 mt-4 rounded-lg border bg-card px-3 py-2 text-xs text-muted-foreground">{eventsWarning}</div> : null}

      <div className="flex-1">
        {isLoadingEvents && events.length === 0 ? (
          <div className="flex min-h-[50vh] items-center justify-center text-muted-foreground">Loading schedule...</div>
        ) : events.length === 0 && view === 'today' ? (
          <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">No scheduled items found for this {view}.</div>
        ) : (
          <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="h-full">
            {view === 'week' ? (
              <WeekTimelineView
                weekDays={weekDays}
                events={events}
                selectedEventId={selectedEventId}
                onSelectEvent={(event) => {
                  setSelectedEventId(event.id)
                  setIsActionsOpen(true)
                }}
                onOpenEventActions={(event) => {
                  setSelectedEventId(event.id)
                  setIsActionsOpen(true)
                }}
                onJoinEvent={(event) => void joinEvent(event)}
                onViewChange={setView}
              />
            ) : view === 'month' ? (
              <MonthTimelineView
                referenceDate={referenceDate}
                events={events}
                selectedEventId={selectedEventId}
                onSelectEvent={(event) => {
                  setSelectedEventId(event.id)
                  setIsActionsOpen(true)
                }}
                onOpenEventActions={(event) => {
                  setSelectedEventId(event.id)
                  setIsActionsOpen(true)
                }}
                onJoinEvent={(event) => void joinEvent(event)}
                onDateSelect={(date) => {
                  setReferenceDate(date)
                  setWeekStart(getWeekStart(date))
                }}
                onViewChange={setView}
              />
            ) : (
              <div className="space-y-5 px-8 py-6">
                {groupedEvents.map(([dayKey, dayEvents]) => (
                  <section key={dayKey} className="space-y-2">
                    <h2 className="text-sm font-semibold text-foreground/80">{new Date(dayKey).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</h2>
                    {dayEvents.map((event) => (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => setSelectedEventId(event.id)}
                        className={`flex w-full items-center justify-between rounded-lg border bg-card p-3 text-left ${selectedEventId === event.id ? 'border-ring' : 'border-border hover:border-muted-foreground/40'}`}
                      >
                        <div>
                          <p className="text-sm font-medium">{event.title}</p>
                          <p className="text-xs text-muted-foreground">{event.startTime} - {event.endTime}{event.location ? ` • ${event.location}` : ''}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {event.joinable ? <Button size="sm" variant="outline" onClick={(clickEvent) => { clickEvent.stopPropagation(); void joinEvent(event) }}>Join</Button> : null}
                          <Button size="sm" variant="ghost" onClick={(clickEvent) => { clickEvent.stopPropagation(); setSelectedEventId(event.id); setIsActionsOpen(true) }}>Actions</Button>
                        </div>
                      </button>
                    ))}
                  </section>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>

      <Dialog open={isDateOpen} onOpenChange={setIsDateOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Select schedule date</DialogTitle>
            <DialogDescription>Choose a date to move the schedule window.</DialogDescription>
          </DialogHeader>
          <Calendar
            mode="single"
            selected={dateDraft}
            onSelect={setDateDraft}
            captionLayout="dropdown"
            fromYear={2020}
            toYear={2030}
            className="mx-auto"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDateOpen(false)}>Cancel</Button>
            <Button onClick={() => { if (dateDraft) { setReferenceDate(dateDraft); setWeekStart(getWeekStart(dateDraft)); } setIsDateOpen(false) }}>Apply</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{formMode === 'create' ? 'Create appointment' : 'Edit appointment'}</DialogTitle>
            <DialogDescription>{formMode === 'create' ? 'Add a new appointment to the schedule.' : 'Update selected appointment details.'}</DialogDescription>
          </DialogHeader>
          <form className="space-y-3" onSubmit={(event) => void submitForm(event)}>
            {formMode === 'create' ? (
              <>
                <div className="space-y-1">
                  <Label htmlFor="form-patient">Patient</Label>
                  <select id="form-patient" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.patientId} onChange={(event) => setForm((current) => ({ ...current, patientId: event.target.value }))}>
                    <option value="">Select patient</option>
                    {patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.label}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="form-provider">Provider</Label>
                  <select id="form-provider" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.providerId} onChange={(event) => setForm((current) => ({ ...current, providerId: event.target.value }))}>
                    <option value="">Select provider</option>
                    {providers.map((provider) => <option key={provider.id} value={provider.id}>{provider.label}</option>)}
                  </select>
                </div>
              </>
            ) : null}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="form-time">Date & time</Label>
                <Input id="form-time" type="datetime-local" value={form.scheduledAt} onChange={(event) => setForm((current) => ({ ...current, scheduledAt: event.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="form-duration">Duration (mins)</Label>
                <Input id="form-duration" type="number" min={5} max={480} value={form.durationMinutes} onChange={(event) => setForm((current) => ({ ...current, durationMinutes: event.target.value }))} />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="form-status">Status</Label>
              <select id="form-status" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as AppointmentStatus }))}>
                {(formMode === 'create' ? STATUS_LIST.slice(0, 2) : STATUS_LIST).map((status) => <option key={status} value={status}>{formatStatus(status)}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="form-reason">Reason</Label>
              <Input id="form-reason" value={form.reason} onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="form-notes">Notes</Label>
              <textarea id="form-notes" className="min-h-[84px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isActionLoading}>{formMode === 'create' ? 'Create' : 'Save'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isActionsOpen} onOpenChange={setIsActionsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Event actions</DialogTitle>
            <DialogDescription>Run actions for the selected event.</DialogDescription>
          </DialogHeader>
          {selectedEvent ? (
            <div className="space-y-3">
              <div className="rounded-md border border-border bg-card p-3">
                <p className="text-sm font-medium">{selectedEvent.title}</p>
                <p className="text-xs text-muted-foreground">{selectedEvent.startTime} - {selectedEvent.endTime}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => void joinEvent(selectedEvent)} disabled={!selectedEvent.joinable}>Join</Button>
                <Button variant="outline" onClick={openEditForm} disabled={!isEditableAppointment(selectedEvent)}>Edit</Button>
              </div>
              {isEditableAppointment(selectedEvent) ? (
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" onClick={() => void updateStatus('completed')} disabled={isActionLoading}>Complete</Button>
                  <Button variant="outline" onClick={() => void updateStatus('no_show')} disabled={isActionLoading}>No-show</Button>
                  <Button variant="outline" onClick={() => void updateStatus('cancelled')} disabled={isActionLoading}>Cancel</Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Task events are read-only in schedule.</p>
              )}
            </div>
          ) : <p className="text-sm text-muted-foreground">No event selected.</p>}
        </DialogContent>
      </Dialog>
    </div>
  )
}
