'use client'

import { User, Bell, Shield, Palette, Wrench } from '@/components/icons/phosphor'

export type SettingsTab = 'profile' | 'notifications' | 'security' | 'appearance' | 'system'

interface SettingsTabsProps {
  activeTab: SettingsTab
  onTabChange: (tab: SettingsTab) => void
  tabs?: SettingsTab[]
}

const tabDefinitions: Record<
  SettingsTab,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  profile: { label: 'Profile', icon: User },
  notifications: { label: 'Notifications', icon: Bell },
  security: { label: 'Security', icon: Shield },
  appearance: { label: 'Appearance', icon: Palette },
  system: { label: 'System', icon: Wrench },
}

const defaultTabs: SettingsTab[] = ['profile', 'notifications', 'security', 'appearance', 'system']

export function SettingsTabs({ activeTab, onTabChange, tabs = defaultTabs }: SettingsTabsProps) {
  return (
    <div className="flex space-x-6 border-b border-border">
      {tabs.map((id) => {
        const { label, icon: Icon } = tabDefinitions[id]

        return (
          <button
            key={id}
            type="button"
            onClick={() => onTabChange(id)}
            className={`flex items-center gap-2 pb-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === id
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        )
      })}
    </div>
  )
}
