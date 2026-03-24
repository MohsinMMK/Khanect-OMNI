'use client'

import { useState } from 'react'
import { CalendarIcon, Mail, Phone } from '@/components/icons/phosphor'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetContent,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { createPatient } from '../lib/patientApi'
import type { NewPatientFormState } from '../types'
import { INITIAL_NEW_PATIENT_FORM } from '../types'
import type { IntakeOption } from '../lib/form-utils'
import {
  GENDER_OPTIONS,
  BLOOD_GROUP_OPTIONS,
  getSelectedOption,
  optionalValue,
  parseIsoDate,
  toIsoDate,
  getDobDisplayValue,
  SHEET_CONTROL_RADIUS_CLASS,
  SHEET_FIELD_INPUT_CLASS,
  SHEET_INPUT_GROUP_CLASS,
  SHEET_SELECT_TRIGGER_CLASS,
  SHEET_TEXTAREA_CLASS,
} from '../lib/form-utils'

interface NewPatientSheetProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (patientId: string) => void
}

export function NewPatientSheet({ isOpen, onOpenChange, onSuccess }: NewPatientSheetProps) {
  const [isDobPopoverOpen, setIsDobPopoverOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newPatientForm, setNewPatientForm] = useState<NewPatientFormState>(INITIAL_NEW_PATIENT_FORM)

  const selectedGenderOption = getSelectedOption(GENDER_OPTIONS, newPatientForm.gender)
  const selectedBloodGroupOption = getSelectedOption(BLOOD_GROUP_OPTIONS, newPatientForm.bloodGroup)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!newPatientForm.firstName.trim() || !newPatientForm.lastName.trim() || !newPatientForm.phone.trim()) {
      toast.error('First name, last name, and phone are required.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await createPatient({
        first_name: newPatientForm.firstName.trim(),
        last_name: newPatientForm.lastName.trim(),
        date_of_birth: optionalValue(newPatientForm.dateOfBirth),
        gender: newPatientForm.gender,
        phone: newPatientForm.phone.trim(),
        email: optionalValue(newPatientForm.email),
        address: optionalValue(newPatientForm.address),
        emergency_contact_name: optionalValue(newPatientForm.emergencyContactName),
        emergency_contact_phone: optionalValue(newPatientForm.emergencyContactPhone),
        blood_group:
          newPatientForm.bloodGroup === 'unknown'
            ? undefined
            : optionalValue(newPatientForm.bloodGroup),
        allergies: optionalValue(newPatientForm.allergies),
      })

      toast.success('Patient added successfully.')
      onOpenChange(false)
      setNewPatientForm(INITIAL_NEW_PATIENT_FORM)
      onSuccess?.(result.data.id)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add patient.'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    onOpenChange(false)
    setNewPatientForm(INITIAL_NEW_PATIENT_FORM)
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="bg-card/80 backdrop-blur-2xl border-border/60 shadow-soft before:bg-card/28 after:pointer-events-none after:absolute after:-right-16 after:-top-20 after:h-56 after:w-56 after:rounded-full after:bg-card/35 after:blur-3xl"
      >
        <SheetHeader>
          <SheetTitle className="text-lg font-semibold">New Patient Intake</SheetTitle>
          <SheetDescription className="mt-1 text-sm text-muted-foreground">
            Register initial patient details at check-in.
          </SheetDescription>
          {isSubmitting ? (
            <div className="mt-3 flex items-center gap-2">
              <Skeleton className="h-2 w-2 rounded-full" />
              <Skeleton className="h-3 w-36" />
            </div>
          ) : null}
        </SheetHeader>

        <div className="px-4">
          <form id="new-patient-intake-form" className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sheet-first-name">First name</Label>
              <Input
                id="sheet-first-name"
                value={newPatientForm.firstName}
                onChange={(event) => setNewPatientForm((current) => ({ ...current, firstName: event.target.value }))}
                placeholder="John"
                className={SHEET_FIELD_INPUT_CLASS}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sheet-last-name">Last name</Label>
              <Input
                id="sheet-last-name"
                value={newPatientForm.lastName}
                onChange={(event) => setNewPatientForm((current) => ({ ...current, lastName: event.target.value }))}
                placeholder="Doe"
                className={SHEET_FIELD_INPUT_CLASS}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sheet-dob">Date of birth</Label>
              <Popover open={isDobPopoverOpen} onOpenChange={setIsDobPopoverOpen}>
                <PopoverTrigger
                  id="sheet-dob"
                  render={(
                    <Button
                      type="button"
                      variant="outline"
                      className={`h-10 w-full justify-between gap-2 ${SHEET_CONTROL_RADIUS_CLASS} border-input bg-background px-3 text-left font-normal hover:bg-background ${!newPatientForm.dateOfBirth ? 'text-muted-foreground' : 'text-foreground'}`}
                    />
                  )}
                >
                  <span className="truncate">{getDobDisplayValue(newPatientForm.dateOfBirth)}</span>
                  <CalendarIcon className="h-4 w-4 shrink-0 opacity-70" />
                </PopoverTrigger>
                <PopoverContent className="w-[var(--anchor-width)] max-w-[var(--available-width)] p-2">
                  <Calendar
                    mode="single"
                    selected={parseIsoDate(newPatientForm.dateOfBirth)}
                    onSelect={(date) => {
                      setNewPatientForm((current) => ({
                        ...current,
                        dateOfBirth: date ? toIsoDate(date) : '',
                      }))
                      if (date) {
                        setIsDobPopoverOpen(false)
                      }
                    }}
                    captionLayout="dropdown"
                    startMonth={new Date(1900, 0)}
                    endMonth={new Date()}
                    className="mx-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sheet-gender">Gender</Label>
              <Combobox
                items={GENDER_OPTIONS}
                value={selectedGenderOption}
                onValueChange={(value) => {
                  const selectedValue = (value as IntakeOption | null)?.value ?? 'unknown'
                  setNewPatientForm((current) => ({ ...current, gender: selectedValue as NewPatientFormState['gender'] }))
                }}
                openOnInputClick
                autoHighlight
              >
                <ComboboxInput
                  id="sheet-gender"
                  placeholder="Select gender"
                  className={SHEET_SELECT_TRIGGER_CLASS}
                  showClear={false}
                />
                <ComboboxContent sideOffset={12} className="w-[var(--anchor-width)] max-w-[var(--available-width)] p-1.5">
                  <ComboboxEmpty>No results found.</ComboboxEmpty>
                  <ComboboxList>
                    {(item: IntakeOption) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sheet-phone">Phone</Label>
              <InputGroup className={SHEET_INPUT_GROUP_CLASS}>
                <InputGroupInput
                  id="sheet-phone"
                  value={newPatientForm.phone}
                  onChange={(event) => setNewPatientForm((current) => ({ ...current, phone: event.target.value }))}
                  placeholder="+91 98XXXXXX10"
                  required
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>
                    <Phone className="size-4" />
                  </InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sheet-email">Email</Label>
              <InputGroup className={SHEET_INPUT_GROUP_CLASS}>
                <InputGroupInput
                  id="sheet-email"
                  type="email"
                  value={newPatientForm.email}
                  onChange={(event) => setNewPatientForm((current) => ({ ...current, email: event.target.value }))}
                  placeholder="patient@email.com"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>
                    <Mail className="size-4" />
                  </InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <Label htmlFor="sheet-address">Address</Label>
              <Input
                id="sheet-address"
                value={newPatientForm.address}
                onChange={(event) => setNewPatientForm((current) => ({ ...current, address: event.target.value }))}
                placeholder="Street, locality, city"
                className={SHEET_FIELD_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sheet-emergency-contact-name">Emergency contact name</Label>
              <Input
                id="sheet-emergency-contact-name"
                value={newPatientForm.emergencyContactName}
                onChange={(event) => setNewPatientForm((current) => ({ ...current, emergencyContactName: event.target.value }))}
                placeholder="Family member name"
                className={SHEET_FIELD_INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sheet-emergency-contact-phone">Emergency contact phone</Label>
              <InputGroup className={SHEET_INPUT_GROUP_CLASS}>
                <InputGroupInput
                  id="sheet-emergency-contact-phone"
                  value={newPatientForm.emergencyContactPhone}
                  onChange={(event) => setNewPatientForm((current) => ({ ...current, emergencyContactPhone: event.target.value }))}
                  placeholder="+91 98XXXXXX20"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>
                    <Phone className="size-4" />
                  </InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sheet-blood-group">Blood group</Label>
              <Combobox
                items={BLOOD_GROUP_OPTIONS}
                value={selectedBloodGroupOption}
                onValueChange={(value) => {
                  const selectedValue = (value as IntakeOption | null)?.value ?? 'unknown'
                  setNewPatientForm((current) => ({ ...current, bloodGroup: selectedValue }))
                }}
                openOnInputClick
                autoHighlight
              >
                <ComboboxInput
                  id="sheet-blood-group"
                  placeholder="Select blood group"
                  className={SHEET_SELECT_TRIGGER_CLASS}
                  showClear={false}
                />
                <ComboboxContent sideOffset={12} className="w-[var(--anchor-width)] max-w-[var(--available-width)] p-1.5">
                  <ComboboxEmpty>No results found.</ComboboxEmpty>
                  <ComboboxList>
                    {(item: IntakeOption) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <Label htmlFor="sheet-allergies">Allergies</Label>
              <textarea
                id="sheet-allergies"
                className={SHEET_TEXTAREA_CLASS}
                value={newPatientForm.allergies}
                onChange={(event) => setNewPatientForm((current) => ({ ...current, allergies: event.target.value }))}
                placeholder="Known allergies, if any"
              />
            </div>
          </form>
        </div>

        <SheetFooter>
          <Button type="button" variant="outline" className={SHEET_CONTROL_RADIUS_CLASS} onClick={handleCancel}>
            Cancel
          </Button>
          <Button type="submit" form="new-patient-intake-form" className={SHEET_CONTROL_RADIUS_CLASS} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Create Patient'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
