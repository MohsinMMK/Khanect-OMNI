import { render, screen } from '@testing-library/react'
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

    // Main heading
    expect(screen.getByRole('heading', { name: "Today's admin priorities" })).toBeInTheDocument()
    
    // Metrics
    expect(screen.getByText('Pending approvals')).toBeInTheDocument()
    expect(screen.getByText('24')).toBeInTheDocument()
    expect(screen.getByText('Claims at risk')).toBeInTheDocument()
    expect(screen.getByText('11')).toBeInTheDocument()
    expect(screen.getByText('Staffing gaps')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('Unread compliance items')).toBeInTheDocument()
    expect(screen.getByText('7')).toBeInTheDocument()
    
    // Admin options sections
    expect(screen.getByRole('heading', { name: 'Live Patient Flow' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Resource Utilization Matrix' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Command Center' })).toBeInTheDocument()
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
    expect(screen.getByRole('heading', { name: 'Live Patient Flow' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Command Center' })).toBeInTheDocument()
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
    expect(screen.queryByRole('heading', { name: 'Live Patient Flow' })).not.toBeInTheDocument()
  })

  it('shows a neutral shared quick-access view for non-admin operational personas', () => {
    tenantContext.profile = { is_super_admin: false, role: 'fulfillment' }

    render(<DashboardPageClient />)

    expect(screen.getByRole('heading', { name: 'Shared command center' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Live Patient Flow' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Command Center' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: "Today's admin priorities" })).not.toBeInTheDocument()
  })

  it('renders dashboard loading states for admin preview mode', () => {
    tenantContext.profile = { is_super_admin: true, role: 'admin' }

    render(<DashboardPageClient adminPreviewState="loading" />)

    expect(screen.getByLabelText('Loading dashboard metrics')).toBeInTheDocument()
  })

  it('renders empty states for admin preview mode', () => {
    tenantContext.profile = { is_super_admin: true, role: 'admin' }

    render(<DashboardPageClient adminPreviewState="empty" />)

    expect(screen.getByText('No admin metrics configured yet')).toBeInTheDocument()
  })

  it('renders error states for admin preview mode', () => {
    tenantContext.profile = { is_super_admin: true, role: 'admin' }

    render(<DashboardPageClient adminPreviewState="error" />)

    expect(screen.getByText('Dashboard preview unavailable')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retry preview' })).toBeInTheDocument()
  })
})
