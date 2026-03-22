import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { RightSidebarDrawer, RightSidebarDrawerProvider } from '@/components/shared/layout/RightSidebarDrawer'
import { PatientDetailsPageContent } from './PatientDetailsPageContent'

vi.mock('@/lib/trpc/react', () => ({
  trpc: {
    abdm: {
      status: {
        getPatientStatus: {
          useQuery: () => ({ data: { patient_id: 'patient-77', status: 'unlinked' } }),
        },
      },
    },
  },
}))

vi.mock('@/components/shared/layout/CalendarSidebar', () => ({
  CalendarSidebar: () => <div data-testid="calendar-sidebar" />,
}))

vi.mock('@/features/patients/components', () => ({
  ExaminationCard: () => <div>Examination Card</div>,
  HealthBodySystems: () => <div>Health Body Systems</div>,
  HeartRateChart: () => <div>Heart Rate Chart</div>,
  LabResults: () => <div>Lab Results</div>,
  PatientAllergiesCard: () => <div>Patient Allergies Card</div>,
  PatientHistoryCard: () => <div>Patient History Card</div>,
  PatientInfoCard: () => <div>Patient Info Card</div>,
  PatientProfileCard: ({ name }: { name: string }) => <div>Patient Profile::{name}</div>,
  RecentDocuments: () => <div>Recent Documents</div>,
  RecentFiles: () => <div>Recent Files</div>,
  VisitSummary: () => <div>Visit Summary</div>,
  WeightChart: () => <div>Weight Chart</div>,
  patientData: {
    id: '57685-LK',
    name: 'Taigo Wilkinson',
    avatar: '/avatars/taigo.jpg',
    status: 'In progress',
    demographics: {
      gender: 'Male',
      dob: '09/07/1989 (35 y.o)',
      phone: '546-4646-4646',
      address: '7 Jones Dr New York, NY 10034',
    },
    clinicalHistory: {
      systems: [],
      vitals: {
        heartRate: [],
        weight: [],
      },
      documents: [],
    },
    currentVisit: {
      complaints: ['Fever', 'Cough', 'Throat Pain'],
      observation: 'Patient presented with sustained high fever and persistent cough.',
      labResults: [],
      examination: {
        doctor: 'Dr. Sarah Smith',
        specialty: 'General Physician',
        notes: 'Physical examination highlights mild inflammation in the pharynx.',
        date: 'Today, 10:15 AM',
      },
    },
  },
}))

function renderPatientDetails(showClinicalCopilot = true) {
  return render(
    <RightSidebarDrawerProvider>
      <PatientDetailsPageContent
        patientId="patient-77"
        allPatientsHref="/provider/patients"
        showClinicalCopilot={showClinicalCopilot}
      />
      <RightSidebarDrawer persona="provider" />
    </RightSidebarDrawerProvider>,
  )
}

describe('PatientDetailsPageContent', () => {
  it('shows the patient-detail trigger only when enabled', () => {
    renderPatientDetails(false)

    expect(screen.queryByRole('button', { name: 'Open clinical copilot for Taigo Wilkinson' })).not.toBeInTheDocument()
  })

  it('opens the clinical copilot with patient-detail context', () => {
    renderPatientDetails()

    fireEvent.click(screen.getByRole('button', { name: 'Open clinical copilot for Taigo Wilkinson' }))

    expect(screen.getByTestId('provider-clinical-copilot-sidebar')).toBeVisible()
    expect(screen.getByTestId('provider-clinical-copilot-patient')).toHaveTextContent('Taigo Wilkinson')
    expect(screen.getByTestId('provider-clinical-copilot-patient')).toHaveTextContent('patient-77')
    expect(screen.getByText('Patient detail preload loaded into the provider workspace sidebar.')).toBeInTheDocument()
    expect(screen.getByText(/current visit, active complaints/)).toBeInTheDocument()
  })
})
