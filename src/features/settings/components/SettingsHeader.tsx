'use client'

export function SettingsHeader() {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your account and preferences</p>
      </div>
      <button className="bg-accent-pink text-sidebar rounded-lg px-4 py-2 text-sm font-medium hover:bg-accent-pink/90 transition-colors">
        Save Changes
      </button>
    </div>
  )
}
