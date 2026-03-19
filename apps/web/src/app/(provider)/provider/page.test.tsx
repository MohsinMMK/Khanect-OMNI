import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ProviderDashboard from './page'

vi.mock('@/features/auth/context/TenantContext', () => ({
  useTenant: () => ({
    profile: { full_name: 'Dr. Asha Rao' },
    isLoading: false,
  }),
}))

vi.mock('@/features/dashboard/components/ClinicalWorklistPanel', () => ({
  ClinicalWorklistPanel: ({ patientProfileBasePath }: { patientProfileBasePath?: string }) => (
    <div>Clinical Worklist Panel::{patientProfileBasePath}</div>
  ),
}))

vi.mock('@/features/provider/components', () => ({
  TaskStream: ({ tasks }: { tasks: Array<{ patientName: string }> }) => (
    <div>Task Stream::{tasks.map((task) => task.patientName).join(',')}</div>
  ),
  SmartAlerts: ({ alerts }: { alerts: Array<{ patientName?: string }> }) => (
    <div>Smart Alerts::{alerts.map((alert) => alert.patientName ?? 'none').join(',')}</div>
  ),
}))

describe('ProviderDashboard', () => {
  it('renders the merged clinical worklist alongside tasks and alerts', () => {
    render(<ProviderDashboard />)

    expect(screen.getByRole('heading', { name: 'Clinical worklist' })).toBeInTheDocument()
    expect(screen.getByText('Clinical Worklist Panel::/provider/patients')).toBeInTheDocument()
    expect(screen.getByText(/Task Stream::/)).toBeInTheDocument()
    expect(screen.getByText(/Smart Alerts::/)).toBeInTheDocument()
    expect(screen.queryByText('Swipe or use arrow keys to navigate')).not.toBeInTheDocument()
  })

  it('aligns task and alert patient names with the moved clinical worklist dataset', () => {
    render(<ProviderDashboard />)

    expect(screen.getByText(/Task Stream::.*Taigo Wilkinson.*Samantha Williams/)).toBeInTheDocument()
    expect(screen.getByText(/Smart Alerts::.*Taigo Wilkinson.*Samantha Williams/)).toBeInTheDocument()
    expect(screen.queryByText(/Priya Patel/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Rajesh Kumar/)).not.toBeInTheDocument()
  })
})
