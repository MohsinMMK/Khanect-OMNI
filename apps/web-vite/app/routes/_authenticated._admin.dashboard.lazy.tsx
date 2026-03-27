import { createLazyFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import {
  patientsListQueryOptions,
  staffListQueryOptions,
} from '@khanect/data-layer'
import { createWebRuntime } from '../lib/data-layer/runtime'

const webRuntime = createWebRuntime()

export const Route = createLazyFileRoute('/_authenticated/_admin/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  const { data: patientsResult } = useSuspenseQuery(patientsListQueryOptions(webRuntime))
  const { data: staffResult } = useSuspenseQuery(staffListQueryOptions(webRuntime))

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <p className="text-gray-600">Real-time hospital operations at a glance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to={'/patients' as any}
          search={{} as any}
          className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
        >
          <h2 className="text-lg font-medium text-gray-900">Patients</h2>
          <p className="text-3xl font-bold text-blue-600 mt-2">
            {patientsResult?.patients.length ?? 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">Total registered patients</p>
        </Link>

        <Link
          to={'/staff' as any}
          search={{} as any}
          className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
        >
          <h2 className="text-lg font-medium text-gray-900">Staff</h2>
          <p className="text-3xl font-bold text-green-600 mt-2">
            {staffResult?.staff.length ?? 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">Active staff members</p>
        </Link>

        <Link
          to={'/schedule' as any}
          search={{} as any}
          className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
        >
          <h2 className="text-lg font-medium text-gray-900">Schedule</h2>
          <p className="text-3xl font-bold text-purple-600 mt-2">View</p>
          <p className="text-sm text-gray-500 mt-1">Manage appointments</p>
        </Link>
      </div>
    </div>
  )
}
