'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { ArrowLeft, UserPlus } from '@/components/icons/phosphor'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createPatient } from '@/features/patients/lib/patientApi'
import { AbdmIntakeStep } from '@/features/patients/components/abdm/AbdmIntakeStep'

type PatientGender = 'male' | 'female' | 'other' | 'unknown'

interface NewPatientFormState {
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: PatientGender
  phone: string
  email: string
  address: string
  emergencyContactName: string
  emergencyContactPhone: string
  bloodGroup: string
  allergies: string
}

const INITIAL_STATE: NewPatientFormState = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: 'unknown',
  phone: '',
  email: '',
  address: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  bloodGroup: '',
  allergies: '',
}

function optionalValue(value: string): string | undefined {
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

export function NewPatientPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const showAbdmStep = searchParams.get('e2e') === 'abdm'

  const [form, setForm] = useState<NewPatientFormState>(INITIAL_STATE)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [createdPatientId, setCreatedPatientId] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!form.firstName.trim() || !form.lastName.trim() || !form.phone.trim()) {
      toast.error('First name, last name, and phone are required.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await createPatient({
        first_name: form.firstName.trim(),
        last_name: form.lastName.trim(),
        date_of_birth: optionalValue(form.dateOfBirth),
        gender: form.gender,
        phone: form.phone.trim(),
        email: optionalValue(form.email),
        address: optionalValue(form.address),
        emergency_contact_name: optionalValue(form.emergencyContactName),
        emergency_contact_phone: optionalValue(form.emergencyContactPhone),
        blood_group: optionalValue(form.bloodGroup),
        allergies: optionalValue(form.allergies),
      })

      toast.success('Patient added successfully.')
      setCreatedPatientId(result.data.id)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add patient.'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-muted p-6 font-sans text-foreground transition-colors dark:bg-background dark:text-foreground md:p-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              render={<Link href="/patients" />}
              className="h-10 w-10 rounded-full border-border bg-card/70 shadow-sm backdrop-blur-sm dark:border-border dark:bg-card/60"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">New Patient Intake</h1>
              <p className="mt-1 text-sm text-muted-foreground dark:text-muted-foreground">
                Register patient demographics and contact details at first visit.
              </p>
            </div>
          </div>
        </div>

        {/* Demographics form — shown when no patient created yet */}
        {!createdPatientId ? (
          <form
            onSubmit={(event) => void handleSubmit(event)}
            className="rounded-3xl border border-border/70 bg-card/70 p-6 shadow-soft backdrop-blur-xl dark:border-border dark:bg-card/50 md:p-8"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  value={form.firstName}
                  onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))}
                  placeholder="John"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  value={form.lastName}
                  onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))}
                  placeholder="Doe"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="dob">Date of birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(event) => setForm((current) => ({ ...current, dateOfBirth: event.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="gender">Gender</Label>
                <select
                  id="gender"
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={form.gender}
                  onChange={(event) => setForm((current) => ({ ...current, gender: event.target.value as PatientGender }))}
                >
                  <option value="unknown">Prefer not to say / unknown</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                  placeholder="+91 98XXXXXX10"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  placeholder="patient@email.com"
                />
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={form.address}
                  onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))}
                  placeholder="Street, locality, city"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emergencyContactName">Emergency contact name</Label>
                <Input
                  id="emergencyContactName"
                  value={form.emergencyContactName}
                  onChange={(event) => setForm((current) => ({ ...current, emergencyContactName: event.target.value }))}
                  placeholder="Family member name"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emergencyContactPhone">Emergency contact phone</Label>
                <Input
                  id="emergencyContactPhone"
                  value={form.emergencyContactPhone}
                  onChange={(event) => setForm((current) => ({ ...current, emergencyContactPhone: event.target.value }))}
                  placeholder="+91 98XXXXXX20"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bloodGroup">Blood group</Label>
                <Input
                  id="bloodGroup"
                  value={form.bloodGroup}
                  onChange={(event) => setForm((current) => ({ ...current, bloodGroup: event.target.value }))}
                  placeholder="B+, O-, AB+"
                />
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="allergies">Allergies</Label>
                <textarea
                  id="allergies"
                  className="min-h-[88px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={form.allergies}
                  onChange={(event) => setForm((current) => ({ ...current, allergies: event.target.value }))}
                  placeholder="Known allergies, if any"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => router.push('/patients')}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="gap-2">
                <UserPlus className="h-4 w-4" />
                {isSubmitting ? 'Saving...' : 'Create Patient'}
              </Button>
            </div>
          </form>
        ) : null}

        {/* ABDM intake step — shown after patient created or for E2E mode */}
        {(createdPatientId || showAbdmStep) ? (
          <AbdmIntakeStep
            patientId={createdPatientId ?? 'demo-patient-id'}
            onComplete={() => {
              router.push(`/patients/${createdPatientId ?? 'demo'}`)
            }}
            onSkip={() => {
              router.push(`/patients/${createdPatientId ?? 'demo'}`)
            }}
          />
        ) : null}
      </div>
    </div>
  )
}
