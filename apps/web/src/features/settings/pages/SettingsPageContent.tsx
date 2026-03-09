'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { SettingsHeader } from '@/features/settings/components/SettingsHeader'
import { SettingsTabs, type SettingsTab } from '@/features/settings/components/SettingsTabs'
import ProfileTab from '@/features/settings/components/profile/ProfileTab'
import NotificationsTab from '@/features/settings/components/notifications/NotificationsTab'
import SecurityTab from '@/features/settings/components/security/SecurityTab'
import AppearanceTab from '@/features/settings/components/appearance/AppearanceTab'
import SystemTab from '@/features/settings/components/system/SystemTab'

interface SettingsPageContentProps {
  includeSystemTab?: boolean
  className?: string
}

export function SettingsPageContent({
  includeSystemTab = false,
  className,
}: SettingsPageContentProps) {
  const tabs = useMemo<SettingsTab[]>(
    () =>
      includeSystemTab
        ? ['profile', 'notifications', 'security', 'appearance', 'system']
        : ['profile', 'notifications', 'security', 'appearance'],
    [includeSystemTab]
  )

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile')

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <SettingsHeader />
      <SettingsTabs activeTab={activeTab} onTabChange={setActiveTab} tabs={tabs} />
      {activeTab === 'profile' && <ProfileTab />}
      {activeTab === 'notifications' && <NotificationsTab />}
      {activeTab === 'security' && <SecurityTab />}
      {activeTab === 'appearance' && <AppearanceTab />}
      {includeSystemTab && activeTab === 'system' && <SystemTab />}
    </div>
  )
}
