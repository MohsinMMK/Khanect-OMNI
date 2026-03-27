import { createFileRoute } from '@tanstack/react-router'

// Minimal loader - just session from context
export const Route = createFileRoute('/_authenticated/_admin/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  return (
    <div className="p-4 space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-gray-600">Manage your account and preferences</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium mb-4">Account Settings</h2>
        <p className="text-gray-600">Settings form will be implemented here.</p>
      </div>
    </div>
  )
}
