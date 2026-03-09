export type DashboardMetric = {
  label: string
  value: string
  note: string
}

export type ActionCard = {
  href: string
  label: string
  description: string
  meta: string
}

export type AttentionItem = {
  title: string
  owner: string
  due: string
  status: 'Critical' | 'Today' | 'Monitor'
}

export type SummaryCard = {
  label: string
  value: string
  note: string
}

export type DashboardPreviewState = 'ready' | 'loading' | 'empty' | 'error'

export type AttentionFilter = 'all' | AttentionItem['status']

export const adminControlTowerRoles = new Set([
  'admin',
  'tenant_admin',
  'super_admin',
  'accounts',
  'it',
  'supervisor',
  'manager',
  'receptionist',
  'front_desk',
  'registration',
  'staff',
])

export const attentionFilters: AttentionFilter[] = ['all', 'Critical', 'Today', 'Monitor']

export const adminMetrics: DashboardMetric[] = [
  {
    label: 'Pending approvals',
    value: '24',
    note: '8 claims and 16 access or vendor decisions are waiting.',
  },
  {
    label: 'Claims at risk',
    value: '11',
    note: 'High-value billing items need intervention before cutoff.',
  },
  {
    label: 'Staffing gaps',
    value: '3',
    note: 'Coverage is open across ICU night, lab, and front desk.',
  },
  {
    label: 'Unread compliance items',
    value: '7',
    note: 'Audit, consent, and security items still need acknowledgement.',
  },
]

export const adminAttentionItems: AttentionItem[] = [
  {
    title: 'Approve 8 high-value claims before 4:00 PM',
    owner: 'Billing',
    due: 'Due today',
    status: 'Critical',
  },
  {
    title: 'Backfill ICU night coverage for Ward B',
    owner: 'Staffing',
    due: 'Shift starts in 2h',
    status: 'Today',
  },
  {
    title: 'Review two unresolved consent exceptions',
    owner: 'Compliance',
    due: 'Follow up before EOD',
    status: 'Critical',
  },
  {
    title: 'Confirm integration retry outcome for lab queue',
    owner: 'Operations',
    due: 'Watch next sync window',
    status: 'Monitor',
  },
]

export const adminActionCards: ActionCard[] = [
  {
    href: '/billing',
    label: 'Billing command center',
    description: 'Review claims, invoice exceptions, and collection blockers.',
    meta: '11 claims need action',
  },
  {
    href: '/schedule',
    label: 'Schedule coordination',
    description: 'Resolve staffing gaps, coverage changes, and tomorrow handoff risk.',
    meta: '3 gaps across critical roles',
  },
  {
    href: '/documents',
    label: 'Documents and policies',
    description: 'Open policy packets, audit attachments, and signed records.',
    meta: '7 unread compliance items',
  },
  {
    href: '/statistics',
    label: 'Performance reporting',
    description: 'Inspect trends, occupancy pressure, and department variance.',
    meta: '2 departments off target',
  },
  {
    href: '/settings',
    label: 'Access and configuration',
    description: 'Handle user access, approvals, and shared system settings.',
    meta: '16 access requests pending',
  },
  {
    href: '/patients',
    label: 'Patient operations',
    description: 'Review census pressure, registration load, and record follow-ups.',
    meta: '6 patient admin tasks open',
  },
]

export const lowerSummaryCards: SummaryCard[] = [
  {
    label: 'Finance snapshot',
    value: 'INR 18.4L',
    note: 'Expected collections this week if pending claims clear on time.',
  },
  {
    label: 'Workforce coverage',
    value: '92%',
    note: 'Coverage remains stable, but ICU and lab need immediate adjustments.',
  },
  {
    label: 'Audit activity',
    value: '14 events',
    note: 'Most recent changes came from consent updates and access reviews.',
  },
]

export const sharedShortcuts: ActionCard[] = [
  {
    href: '/patients',
    label: 'Patients',
    description: 'Open census and patient records.',
    meta: 'Shared directory',
  },
  {
    href: '/billing',
    label: 'Billing',
    description: 'Review invoices, claims, and collections.',
    meta: 'Finance tools',
  },
  {
    href: '/statistics',
    label: 'Statistics',
    description: 'See trends, reports, and department performance.',
    meta: 'Reporting',
  },
  {
    href: '/schedule',
    label: 'Schedule',
    description: 'Check calendars, appointments, and coverage.',
    meta: 'Operations',
  },
  {
    href: '/settings',
    label: 'Settings',
    description: 'Manage users, preferences, and system configuration.',
    meta: 'Configuration',
  },
  {
    href: '/documents',
    label: 'Documents',
    description: 'Access forms, files, and shared documents.',
    meta: 'Knowledge base',
  },
]

export const providerShortcuts: ActionCard[] = [
  {
    href: '/provider',
    label: 'Provider Home',
    description: 'Return to the provider command center.',
    meta: 'Clinical home',
  },
  {
    href: '/provider/patients',
    label: 'My Patients',
    description: 'Open assigned patients and active visits.',
    meta: 'Clinical queue',
  },
  {
    href: '/provider/schedule',
    label: 'Schedule',
    description: 'Review rounds, clinics, and coverage.',
    meta: 'Shift calendar',
  },
  {
    href: '/provider/settings',
    label: 'Settings',
    description: 'Manage provider-specific preferences and tools.',
    meta: 'Profile and tools',
  },
]
