'use client'

import { useState } from 'react'
import { SettingsHeader } from '@/components/settings/SettingsHeader'
import { SettingsTabs } from '@/components/settings/SettingsTabs'
import ProfileTab from '@/components/settings/profile/ProfileTab'
import NotificationsTab from '@/components/settings/notifications/NotificationsTab'
import SecurityTab from '@/components/settings/security/SecurityTab'
import AppearanceTab from '@/components/settings/appearance/AppearanceTab'
import SystemTab from '@/components/settings/system/SystemTab'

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
