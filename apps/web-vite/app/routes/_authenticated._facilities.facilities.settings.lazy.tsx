import { createLazyFileRoute } from '@tanstack/react-router'
import { 
  Bell, 
  Moon, 
  Shield, 
  DeviceMobile, 
  User, 
  Globe,
  FloppyDisk
} from '@phosphor-icons/react'
import { useState } from 'react'

export const Route = createLazyFileRoute('/_authenticated/_facilities/facilities/settings')({
  component: FacilitiesSettingsPage,
})

function FacilitiesSettingsPage() {
  const [notifications, setNotifications] = useState({
    push: true,
    email: false,
    sms: true,
  })

  const [preferences, setPreferences] = useState({
    darkMode: false,
    compactView: false,
  })

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your preferences and account settings
        </p>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* Notifications Section */}
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <Bell className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-medium">Notifications</h2>
          </div>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Push notifications</span>
              <input
                type="checkbox"
                checked={notifications.push}
                onChange={(e) => setNotifications(p => ({ ...p, push: e.target.checked }))}
                className="rounded border-gray-300"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Email notifications</span>
              <input
                type="checkbox"
                checked={notifications.email}
                onChange={(e) => setNotifications(p => ({ ...p, email: e.target.checked }))}
                className="rounded border-gray-300"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">SMS alerts</span>
              <input
                type="checkbox"
                checked={notifications.sms}
                onChange={(e) => setNotifications(p => ({ ...p, sms: e.target.checked }))}
                className="rounded border-gray-300"
              />
            </label>
          </div>
        </div>

        {/* Appearance Section */}
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <Moon className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-medium">Appearance</h2>
          </div>
          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Dark mode</span>
              <input
                type="checkbox"
                checked={preferences.darkMode}
                onChange={(e) => setPreferences(p => ({ ...p, darkMode: e.target.checked }))}
                className="rounded border-gray-300"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Compact view</span>
              <input
                type="checkbox"
                checked={preferences.compactView}
                onChange={(e) => setPreferences(p => ({ ...p, compactView: e.target.checked }))}
                className="rounded border-gray-300"
              />
            </label>
          </div>
        </div>

        {/* Account Section */}
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <User className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-medium">Account</h2>
          </div>
          <div className="space-y-4">
            <button className="w-full text-left px-4 py-3 rounded-lg border hover:bg-muted transition-colors flex items-center gap-3">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Change password</span>
            </button>
            <button className="w-full text-left px-4 py-3 rounded-lg border hover:bg-muted transition-colors flex items-center gap-3">
              <DeviceMobile className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Update phone number</span>
            </button>
            <button className="w-full text-left px-4 py-3 rounded-lg border hover:bg-muted transition-colors flex items-center gap-3">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Language preferences</span>
            </button>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors">
            <FloppyDisk className="h-4 w-4" />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}
