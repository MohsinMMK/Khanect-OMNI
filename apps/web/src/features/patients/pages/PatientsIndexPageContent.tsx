'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { CalendarIcon, Mail, Phone, Plus, Search, User, Filter, X } from '@/components/icons/phosphor'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetContent,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { patients, visitTypeConfig } from '@/features/patients/components'
import { createPatient } from '@/features/patients/lib/patientApi'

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

const INITIAL_NEW_PATIENT_FORM: NewPatientFormState = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: 'unknown',
  phone: '',
  email: '',
  address: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  bloodGroup: 'unknown',
  allergies: '',
}

const SHEET_CONTROL_RADIUS_CLASS = 'rounded-lg'
const SHEET_FIELD_INPUT_CLASS =
  `h-10 ${SHEET_CONTROL_RADIUS_CLASS} flex items-center`
const SHEET_INPUT_GROUP_CLASS = `h-10 ${SHEET_CONTROL_RADIUS_CLASS} flex items-center`
const SHEET_SELECT_TRIGGER_CLASS = `h-10 w-full ${SHEET_CONTROL_RADIUS_CLASS} bg-background flex items-center`
const SHEET_TEXTAREA_CLASS =
  `min-h-[88px] w-full ${SHEET_CONTROL_RADIUS_CLASS} border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring`

const DATE_OF_BIRTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

interface IntakeOption {
  label: string
  value: string
}

const GENDER_OPTIONS: readonly IntakeOption[] = [
  { value: 'unknown', label: 'Prefer not to say / unknown' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
]

const BLOOD_GROUP_OPTIONS: readonly IntakeOption[] = [
  { value: 'unknown', label: 'Unknown / not provided' },
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A-' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B-' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB-' },
  { value: 'O+', label: 'O+' },
  { value: 'O-', label: 'O-' },
]

function getSelectedOption(options: readonly IntakeOption[], value: string): IntakeOption | null {
  return options.find((option) => option.value === value) ?? null
}

function optionalValue(value: string): string | undefined {
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function parseIsoDate(value: string): Date | undefined {
  if (!value) {
    return undefined
  }

  const [yearRaw, monthRaw, dayRaw] = value.split('-')
  const year = Number(yearRaw)
  const month = Number(monthRaw)
  const day = Number(dayRaw)

  if (!year || !month || !day) {
    return undefined
  }

  const date = new Date(year, month - 1, day)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getDobDisplayValue(value: string): string {
  const parsedDate = parseIsoDate(value)
  if (!parsedDate) {
    return 'mm / dd / yyyy'
  }
  return DATE_OF_BIRTH_FORMATTER.format(parsedDate)
}

interface PatientsIndexPageContentProps {
  title: string
  description: string
  detailsBasePath: string
  createHref?: string
}

export function PatientsIndexPageContent({
  title,
  description,
  detailsBasePath,
  createHref,
}: PatientsIndexPageContentProps) {
  const router = useRouter()
  const normalizedBasePath = detailsBasePath.endsWith('/')
    ? detailsBasePath.slice(0, -1)
    : detailsBasePath
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false)
  const [isDobPopoverOpen, setIsDobPopoverOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newPatientForm, setNewPatientForm] = useState<NewPatientFormState>(INITIAL_NEW_PATIENT_FORM)
  const [searchQuery, setSearchQuery] = useState('')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [ageRange, setAgeRange] = useState<{ min: string, max: string }>({ min: '', max: '' })
  const [genderFilter, setGenderFilter] = useState<string>('all')
  const selectedGenderOption = getSelectedOption(GENDER_OPTIONS, newPatientForm.gender)
  const selectedBloodGroupOption = getSelectedOption(BLOOD_GROUP_OPTIONS, newPatientForm.bloodGroup)

  const handleCreatePatient = async (event: FormEvent<HTMLFormElement>) => {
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
      setIsCreateSheetOpen(false)
      setNewPatientForm(INITIAL_NEW_PATIENT_FORM)
      router.push(`${normalizedBasePath}/${result.data.id}`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add patient.'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-muted dark:bg-background font-sans">
      <div className="mb-10 max-w-[1800px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground dark:text-foreground">{title}</h1>
          <p className="text-muted-foreground dark:text-muted-foreground font-medium mt-2">{description}</p>
        </div>

        <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:items-center">
          <div className="w-full md:w-80">
            <InputGroup className={SHEET_INPUT_GROUP_CLASS}>
              <InputGroupInput
                id="patient-search-input"
                placeholder="Search patients..."
                className="text-sm font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <InputGroupAddon align="inline-start">
                <InputGroupText>
                  <Search className="size-4" />
                </InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </div>
          
          <div className="flex items-center gap-2">
            <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <PopoverTrigger
                render={<Button type="button" variant="outline" className="h-10 rounded-md px-4 font-medium" />}
              >
                <Filter className="mr-2 h-4 w-4" />
                Filters
              </PopoverTrigger>
              <PopoverContent className="w-80 p-4" align="end">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-foreground dark:text-foreground">Filter</h3>
                  <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full" onClick={() => setIsFilterOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <Label>Age Range</Label>
                      <button 
                        type="button"
                        className="text-primary text-xs hover:underline"
                        onClick={() => setAgeRange({ min: '', max: '' })}
                      >
                        Clear
                      </button>
                    </div>
                    <div className="flex gap-2">
                       <Input 
                         placeholder="Min age" 
                         type="number" 
                         value={ageRange.min}
                         onChange={(e) => setAgeRange(prev => ({ ...prev, min: e.target.value }))}
                       />
                       <Input 
                         placeholder="Max age" 
                         type="number" 
                         value={ageRange.max}
                         onChange={(e) => setAgeRange(prev => ({ ...prev, max: e.target.value }))}
                       />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <Label>Gender</Label>
                      <button 
                        type="button"
                        className="text-primary text-xs hover:underline"
                        onClick={() => setGenderFilter('all')}
                      >
                        Clear
                      </button>
                    </div>
                    <Select
                      value={genderFilter}
                      onValueChange={(nextValue) => setGenderFilter(nextValue ?? 'all')}
                    >
                      <SelectTrigger className="w-full bg-card dark:bg-card">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="z-[70] min-w-[140px]">
                        <SelectItem value="all">All Genders</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-6 flex justify-between gap-3">
                  <Button 
                    type="button"
                    variant="outline" 
                    className="flex-1"
                    onClick={() => {
                      setAgeRange({ min: '', max: '' })
                      setGenderFilter('all')
                    }}
                  >
                    Reset
                  </Button>
                  <Button 
                    type="button"
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => setIsFilterOpen(false)}
                  >
                    Apply Now
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            {createHref ? (
              <Button
                className="h-10 rounded-md px-4 font-medium"
                onClick={() => setIsCreateSheetOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Patient
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {patients.filter((patient) => {
          if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            if (
              !patient.name.toLowerCase().includes(query) &&
              !patient.patientId.toLowerCase().includes(query)
            ) {
              return false;
            }
          }
          
          if (ageRange.min) {
            const min = parseInt(ageRange.min, 10);
            if (!isNaN(min) && patient.age < min) return false;
          }
          
          if (ageRange.max) {
            const max = parseInt(ageRange.max, 10);
            if (!isNaN(max) && patient.age > max) return false;
          }
          
          if (genderFilter !== 'all' && patient.gender.toLowerCase() !== genderFilter.toLowerCase()) {
            return false;
          }
          
          return true;
        }).map((patient) => {
          const config = visitTypeConfig[patient.visitType] || visitTypeConfig.Consultation
          const IconComponent = config.icon

          return (
            <Link
              href={`${normalizedBasePath}/${patient.id}`}
              key={patient.id}
              className="group block"
            >
              <div className="bg-card/60 dark:bg-card/40 backdrop-blur-xl rounded-2xl p-6 shadow-soft border border-border/50 dark:border-border/50 transition-all duration-300 hover:shadow-elevated hover:-translate-y-0.5 h-full flex flex-col relative overflow-hidden">
                {/* Decorative glow */}
                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-primary/5 blur-2xl transition-colors group-hover:bg-primary/10" />

                <div className="flex justify-between items-start mb-5 relative z-10">
                  <div className="h-14 w-14 rounded-full bg-muted dark:bg-muted flex items-center justify-center border border-border/50 dark:border-border/50 shadow-inner transition-colors group-hover:border-primary/30">
                    <User className="h-6 w-6 text-muted-foreground dark:text-muted-foreground drop-shadow-sm transition-colors group-hover:text-primary" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full bg-muted dark:bg-muted text-muted-foreground dark:text-muted-foreground border border-border/50 dark:border-border/50 shadow-sm transition-colors group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20">
                    {patient.time}
                  </span>
                </div>

                <div className="mb-6 relative z-10">
                  <h3 className="font-bold text-xl text-foreground dark:text-foreground transition-colors tracking-tight group-hover:text-primary">
                    {patient.name}
                  </h3>
                  <p className="text-xs font-semibold text-muted-foreground dark:text-muted-foreground mt-1 uppercase tracking-wider">{patient.patientId}</p>
                </div>

                <div className="mt-auto flex flex-col gap-3 relative z-10">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-muted-foreground dark:text-muted-foreground">Age</span>
                    <span className="font-bold text-foreground dark:text-foreground">{patient.age} <span className="text-xs font-semibold text-muted-foreground dark:text-muted-foreground">Y.O</span></span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-muted-foreground dark:text-muted-foreground">Gender</span>
                    <span className="font-bold text-foreground dark:text-foreground">{patient.gender}</span>
                  </div>
                  
                  {/* Divider line invisible but adds spacing */}
                  <div className="pt-4 mt-2 border-t border-border/50 dark:border-border/50 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-muted dark:bg-muted flex items-center justify-center border border-border/50 dark:border-border/50 transition-colors group-hover:bg-primary/10">
                       <IconComponent className="h-3 w-3 text-muted-foreground dark:text-muted-foreground transition-colors group-hover:text-primary" />
                    </div>
                    <p className="text-xs font-bold text-muted-foreground dark:text-muted-foreground truncate transition-colors group-hover:text-primary">
                      {patient.visitType}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {createHref ? (
        <Sheet open={isCreateSheetOpen} onOpenChange={setIsCreateSheetOpen}>
          <SheetContent
            side="right"
            className="bg-card/80 dark:bg-card/55 backdrop-blur-2xl border-border/60 dark:border-border/10 shadow-soft before:bg-card/28 dark:before:bg-card/6 after:pointer-events-none after:absolute after:-right-16 after:-top-20 after:h-56 after:w-56 after:rounded-full after:bg-card/35 after:blur-3xl dark:after:bg-card/8"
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
              <form id="new-patient-intake-form" className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2" onSubmit={(event) => void handleCreatePatient(event)}>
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
                      setNewPatientForm((current) => ({ ...current, gender: selectedValue as PatientGender }))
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
              <Button type="button" variant="outline" className={SHEET_CONTROL_RADIUS_CLASS} onClick={() => setIsCreateSheetOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" form="new-patient-intake-form" className={SHEET_CONTROL_RADIUS_CLASS} disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Create Patient'}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ) : null}
    </div>
  )
}
