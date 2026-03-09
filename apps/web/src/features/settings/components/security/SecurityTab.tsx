'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Shield, Smartphone, Monitor, Globe, LogOut } from '@/components/icons/phosphor'

const sessions = [
  { icon: Monitor, device: 'Chrome on MacOS', ip: '192.168.1.42', time: 'Current session', current: true },
  { icon: Smartphone, device: 'Safari on iPhone', ip: '192.168.1.55', time: '2 hours ago', current: false },
  { icon: Globe, device: 'Firefox on Windows', ip: '10.0.0.23', time: 'Yesterday', current: false },
]

export default function SecurityTab() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      {/* Change Password */}
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input id="current-password" type="password" placeholder="Enter current password" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input id="new-password" type="password" placeholder="Enter new password" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input id="confirm-password" type="password" placeholder="Confirm new password" />
            </div>
            <div>
              <button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90">
                Update Password
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Two-Factor Authentication */}
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Two-Factor Authentication</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-chart-1/10">
              <Shield className="h-5 w-5 text-chart-1" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Two-Factor Authentication</p>
              <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                twoFactorEnabled
                  ? 'bg-chart-4/20 text-chart-4'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {twoFactorEnabled ? 'Enabled' : 'Not enabled'}
            </span>
            <button
              type="button"
              onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              {twoFactorEnabled ? 'Disable' : 'Enable'}
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Active Sessions */}
      <Card className="rounded-2xl border border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Active Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            {sessions.map((session, i) => (
              <div
                key={i}
                className={`flex items-center gap-4 py-4 ${
                  i < sessions.length - 1 ? 'border-b border-border/50' : ''
                }`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  <session.icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{session.device}</p>
                  <p className="text-xs text-muted-foreground">IP: {session.ip}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    session.current
                      ? 'bg-chart-4/20 text-chart-4'
                      : 'text-muted-foreground'
                  }`}
                >
                  {session.time}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-border/50 pt-4">
            <button type="button" className="flex items-center gap-2 text-sm font-medium text-destructive transition-colors hover:opacity-90">
              <LogOut className="h-4 w-4" />
              Log out all other devices
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
