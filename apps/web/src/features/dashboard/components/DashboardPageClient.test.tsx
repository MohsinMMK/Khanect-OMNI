import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DashboardPageClient } from './DashboardPageClient'

const controlTowerReadyData = {
  state: 'ready' as const,
  metrics: [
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
  ],
  attentionItems: [
    {
      title: 'Approve 8 high-value claims before 4:00 PM',
      owner: 'Billing',
      due: 'Due today',
      status: 'Critical' as const,
    },
    {
      title: 'Backfill ICU night coverage for Ward B',
      owner: 'Staffing',
      due: 'Shift starts in 2h',
      status: 'Today' as const,
    },
    {
      title: 'Review two unresolved consent exceptions',
      owner: 'Compliance',
      due: 'Follow up before EOD',
      status: 'Critical' as const,
    },
    {
      title: 'Confirm integration retry outcome for lab queue',
      owner: 'Operations',
      due: 'Watch next sync window',
      status: 'Monitor' as const,
    },
  ],
  actionCards: [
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
  ],
  summaryCards: [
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
  ],
  sharedShortcuts: [
    { href: '/patients', label: 'Patients', description: 'Open census and patient records.', meta: 'Shared directory' },
    { href: '/billing', label: 'Billing', description: 'Review invoices, claims, and collections.', meta: 'Finance tools' },
    { href: '/statistics', label: 'Statistics', description: 'See trends, reports, and department performance.', meta: 'Reporting' },
    { href: '/schedule', label: 'Schedule', description: 'Check calendars, appointments, and coverage.', meta: 'Operations' },
    { href: '/settings', label: 'Settings', description: 'Manage users, preferences, and system configuration.', meta: 'Configuration' },
    { href: '/documents', label: 'Documents', description: 'Access forms, files, and shared documents.', meta: 'Knowledge base' },
  ],
  providerShortcuts: [
    { href: '/provider', label: 'Provider Home', description: 'Return to the provider command center.', meta: 'Clinical home' },
    { href: '/provider/patients', label: 'My Patients', description: 'Open assigned patients and active visits.', meta: 'Clinical queue' },
    { href: '/provider/schedule', label: 'Schedule', description: 'Review rounds, clinics, and coverage.', meta: 'Shift calendar' },
    { href: '/provider/settings', label: 'Settings', description: 'Manage provider-specific preferences and tools.', meta: 'Profile and tools' },
  ],
}

const tenantContext = {
  profile: { is_super_admin: true, role: 'admin' },
  tenant: null,
  isLoading: false,
}

vi.mock('@/features/auth/context/TenantContext', () => ({
  useTenant: () => tenantContext,
}))

vi.mock('../hooks/useDashboardControlTowerData', () => ({
  useDashboardControlTowerData: ({
    previewState = 'ready',
  }: {
    previewState?: 'ready' | 'loading' | 'empty' | 'error'
  } = {}) => {
    if (previewState === 'empty') {
      return {
        ...controlTowerReadyData,
        state: 'empty' as const,
        metrics: [],
        attentionItems: [],
      }
    }

    if (previewState === 'loading') {
      return {
        ...controlTowerReadyData,
        state: 'loading' as const,
      }
    }

    if (previewState === 'error') {
      return {
        ...controlTowerReadyData,
        state: 'error' as const,
      }
    }

    return controlTowerReadyData
  },
}))

describe('DashboardPageClient', () => {
  it('renders the admin control-tower view for admin users', () => {
    tenantContext.profile = { is_super_admin: true, role: 'admin' }

    render(<DashboardPageClient />)

    expect(screen.getByRole('heading', { name: "Today's admin priorities" })).toBeInTheDocument()
    expect(screen.getByText('Pending approvals')).toBeInTheDocument()
    expect(screen.getByText('24')).toBeInTheDocument()
    expect(screen.getByText('Claims at risk')).toBeInTheDocument()
    expect(screen.getByText('11')).toBeInTheDocument()
    expect(screen.getByText('Staffing gaps')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('Unread compliance items')).toBeInTheDocument()
    expect(screen.getByText('7')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Needs attention' })).toBeInTheDocument()
    expect(screen.getByText('Approve 8 high-value claims before 4:00 PM')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Billing command center' })).toHaveAttribute('href', '/billing')
    expect(screen.getByRole('link', { name: 'Schedule coordination' })).toHaveAttribute('href', '/schedule')
    expect(screen.getByRole('link', { name: 'Documents and policies' })).toHaveAttribute('href', '/documents')
    expect(screen.getByRole('heading', { name: 'Finance snapshot' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Workforce coverage' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Audit activity' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('does not render the super-admin badge treatment', () => {
    tenantContext.profile = { is_super_admin: true, role: 'admin' }

    render(<DashboardPageClient />)

    expect(screen.queryByText('Super Admin Access')).not.toBeInTheDocument()
  })

  it('uses the admin control tower for shared staff roles', () => {
    tenantContext.profile = { is_super_admin: false, role: 'staff' }

    render(<DashboardPageClient />)

    expect(screen.getByRole('heading', { name: "Today's admin priorities" })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Needs attention' })).toBeInTheDocument()
  })

  it('uses provider destinations when a provider lands on the shared dashboard', () => {
    tenantContext.profile = { is_super_admin: false, role: 'provider' }

    render(<DashboardPageClient />)

    expect(screen.getByRole('heading', { name: 'Provider quick access' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Provider Home' })).toHaveAttribute('href', '/provider')
    expect(screen.getByRole('link', { name: 'My Patients' })).toHaveAttribute('href', '/provider/patients')
    expect(screen.getByRole('link', { name: 'Schedule' })).toHaveAttribute('href', '/provider/schedule')
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/provider/settings')
    expect(screen.queryByRole('link', { name: 'Billing' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Needs attention' })).not.toBeInTheDocument()
  })

  it('shows a neutral shared quick-access view for non-admin operational personas', () => {
    tenantContext.profile = { is_super_admin: false, role: 'fulfillment' }

    render(<DashboardPageClient />)

    expect(screen.getByRole('heading', { name: 'Shared quick access' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Patients/ })).toHaveAttribute('href', '/patients')
    expect(screen.queryByRole('heading', { name: "Today's admin priorities" })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Needs attention' })).not.toBeInTheDocument()
  })

  it('renders dashboard loading states for admin preview mode', () => {
    tenantContext.profile = { is_super_admin: true, role: 'admin' }

    render(<DashboardPageClient adminPreviewState="loading" />)

    expect(screen.getByLabelText('Loading dashboard metrics')).toBeInTheDocument()
    expect(screen.getByLabelText('Loading attention items')).toBeInTheDocument()
  })

  it('renders empty states for admin preview mode', () => {
    tenantContext.profile = { is_super_admin: true, role: 'admin' }

    render(<DashboardPageClient adminPreviewState="empty" />)

    expect(screen.getByText('No admin metrics configured yet')).toBeInTheDocument()
    expect(screen.getByText('No attention items need follow-up right now.')).toBeInTheDocument()
  })

  it('renders error states for admin preview mode', () => {
    tenantContext.profile = { is_super_admin: true, role: 'admin' }

    render(<DashboardPageClient adminPreviewState="error" />)

    expect(screen.getAllByText('Dashboard preview unavailable')).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: 'Retry preview' })).toHaveLength(2)
  })

  it('filters attention items by severity', () => {
    tenantContext.profile = { is_super_admin: true, role: 'admin' }

    render(<DashboardPageClient />)

    fireEvent.click(screen.getByRole('button', { name: 'Critical' }))

    expect(screen.getByText('Approve 8 high-value claims before 4:00 PM')).toBeInTheDocument()
    expect(screen.getByText('Review two unresolved consent exceptions')).toBeInTheDocument()
    expect(screen.queryByText('Backfill ICU night coverage for Ward B')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Critical' })).toHaveAttribute('aria-pressed', 'true')
  })
})
