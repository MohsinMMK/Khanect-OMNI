/**
 * Patient form utilities
 * 
 * Helper functions for patient form handling, date parsing,
 * and form state management.
 */



export interface IntakeOption {
  label: string
  value: string
}

export const DATE_OF_BIRTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export const GENDER_OPTIONS: readonly IntakeOption[] = [
  { value: 'unknown', label: 'Prefer not to say / unknown' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
]

export const BLOOD_GROUP_OPTIONS: readonly IntakeOption[] = [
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

/**
 * Get selected option from list by value
 */
export function getSelectedOption(options: readonly IntakeOption[], value: string): IntakeOption | null {
  return options.find((option) => option.value === value) ?? null
}

/**
 * Convert string to optional trimmed value
 */
export function optionalValue(value: string): string | undefined {
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

/**
 * Parse ISO date string (YYYY-MM-DD) to Date object
 */
export function parseIsoDate(value: string): Date | undefined {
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

/**
 * Convert Date to ISO date string (YYYY-MM-DD)
 */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Get display value for date of birth field
 */
export function getDobDisplayValue(value: string): string {
  const parsedDate = parseIsoDate(value)
  if (!parsedDate) {
    return 'mm / dd / yyyy'
  }
  return DATE_OF_BIRTH_FORMATTER.format(parsedDate)
}

/**
 * Sheet styling constants
 */
export const SHEET_CONTROL_RADIUS_CLASS = 'rounded-lg'
export const SHEET_FIELD_INPUT_CLASS =
  `h-10 ${SHEET_CONTROL_RADIUS_CLASS} flex items-center`
export const SHEET_INPUT_GROUP_CLASS = `h-10 ${SHEET_CONTROL_RADIUS_CLASS} flex items-center`
export const SHEET_SELECT_TRIGGER_CLASS = `h-10 w-full ${SHEET_CONTROL_RADIUS_CLASS} bg-background flex items-center`
export const SHEET_TEXTAREA_CLASS =
  `min-h-[88px] w-full ${SHEET_CONTROL_RADIUS_CLASS} border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring`
