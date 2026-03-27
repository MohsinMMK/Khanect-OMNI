import { createFileRoute } from '@tanstack/react-router'

// No loader needed for creation form
export const Route = createFileRoute('/_authenticated/_admin/patients/new')({
  component: NewPatientPage,
})

function NewPatientPage() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold">New Patient</h1>
      <p className="text-gray-600">Patient creation form will be implemented here.</p>
    </div>
  )
}
