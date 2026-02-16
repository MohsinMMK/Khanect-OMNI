'use client'

import { useState } from 'react'
import { SettingsHeader } from '@/features/settings/components/SettingsHeader'
import { SettingsTabs } from '@/features/settings/components/SettingsTabs'
import ProfileTab from '@/features/settings/components/profile/ProfileTab'
import NotificationsTab from '@/features/settings/components/notifications/NotificationsTab'
import SecurityTab from '@/features/settings/components/security/SecurityTab'
import AppearanceTab from '@/features/settings/components/appearance/AppearanceTab'
import SystemTab from '@/features/settings/components/system/SystemTab'

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security' | 'appearance' | 'system'>('profile')

  return (
    <div className="space-y-6">
      <SettingsHeader />
      <SettingsTabs activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === 'profile' && <ProfileTab />}
      {activeTab === 'notifications' && <NotificationsTab />}
      {activeTab === 'security' && <SecurityTab />}
      {activeTab === 'appearance' && <AppearanceTab />}
      {activeTab === 'system' && <SystemTab />}
    </div>
  )
}
