'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Shield, Smartphone, Monitor, Globe, LogOut } from 'lucide-react'

const sessions = [
  { icon: Monitor, device: 'Chrome on MacOS', ip: '192.168.1.42', time: 'Current session', current: true },
  { icon: Smartphone, device: 'Safari on iPhone', ip: '192.168.1.55', time: '2 hours ago', current: false },
  { icon: Globe, device: 'Firefox on Windows', ip: '10.0.0.23', time: 'Yesterday', current: false },
]

export default function SecurityTab() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)

  return (
    <div className="space-y-6">
      {/* Change Password */}
      <Card className="rounded-2xl bg-white border border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input id="current-password" type="password" placeholder="Enter current password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input id="new-password" type="password" placeholder="Enter new password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input id="confirm-password" type="password" placeholder="Confirm new password" />
            </div>
            <div>
              <button className="bg-accent-pink text-sidebar rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity">
                Update Password
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Two-Factor Authentication */}
      <Card className="rounded-2xl bg-white border border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Two-Factor Authentication</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-pink/10">
              <Shield className="h-5 w-5 text-accent-pink" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-neutral-900">Two-Factor Authentication</p>
              <p className="text-sm text-neutral-500">Add an extra layer of security</p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                twoFactorEnabled
                  ? 'bg-accent-sage/20 text-accent-sage'
                  : 'bg-neutral-100 text-neutral-500'
              }`}
            >
              {twoFactorEnabled ? 'Enabled' : 'Not enabled'}
            </span>
            <button
              onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
              className="bg-accent-pink text-sidebar rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              {twoFactorEnabled ? 'Disable' : 'Enable'}
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Active Sessions */}
      <Card className="rounded-2xl bg-white border border-neutral-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Active Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            {sessions.map((session, i) => (
              <div
                key={i}
                className={`flex items-center gap-4 py-4 ${
                  i < sessions.length - 1 ? 'border-b border-neutral-100' : ''
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100">
                  <session.icon className="h-5 w-5 text-neutral-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-neutral-900">{session.device}</p>
                  <p className="text-xs text-neutral-500">IP: {session.ip}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    session.current
                      ? 'bg-accent-sage/20 text-accent-sage'
                      : 'text-neutral-500'
                  }`}
                >
                  {session.time}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-100">
            <button className="flex items-center gap-2 text-red-500 hover:text-red-600 text-sm font-medium transition-colors">
              <LogOut className="h-4 w-4" />
              Log out all other devices
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
