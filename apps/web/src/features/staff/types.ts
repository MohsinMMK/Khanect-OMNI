/**
 * Staff feature types
 */

export interface StaffMember {
  id: string
  name: string
  specialty: string
  phone: string
  email: string
  workingDays: boolean[] // [Sun, Mon, Tue, Wed, Thu, Fri, Sat]
  departments: string[]
  type: 'full-time' | 'part-time'
}

export const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const
