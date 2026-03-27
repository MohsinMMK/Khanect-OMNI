import { createLazyFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@khanect/ui/components/ui/card'
import { Button } from '@khanect/ui/components/ui/button'
import { Input } from '@khanect/ui/components/ui/input'
import { Label } from '@khanect/ui/components/ui/label'
import { Switch } from '@khanect/ui/components/ui/switch'
import { Separator } from '@khanect/ui/components/ui/separator'
import { Gear, Bell, Shield, Palette } from '@phosphor-icons/react'

export const Route = createLazyFileRoute('/_platform/settings')({
  component: PlatformSettingsPage,
})

function PlatformSettingsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage global platform configuration
        </p>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Gear className="h-5 w-5 text-muted-foreground" weight="duotone" />
              <CardTitle className="text-base">General</CardTitle>
            </div>
            <CardDescription>
              Basic platform configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="platform-name">Platform Name</Label>
              <Input id="platform-name" defaultValue="Khanect OMNI Health" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="support-email">Support Email</Label>
              <Input id="support-email" type="email" defaultValue="support@khanect.com" />
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-muted-foreground" weight="duotone" />
              <CardTitle className="text-base">Notifications</CardTitle>
            </div>
            <CardDescription>
              Global notification settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="email-notifications" className="font-normal">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">Send email alerts for critical events</p>
              </div>
              <Switch id="email-notifications" defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="new-hospital-alerts" className="font-normal">New Hospital Alerts</Label>
                <p className="text-sm text-muted-foreground">Notify when new hospitals are registered</p>
              </div>
              <Switch id="new-hospital-alerts" defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-muted-foreground" weight="duotone" />
              <CardTitle className="text-base">Security</CardTitle>
            </div>
            <CardDescription>
              Security and access settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="mfa-required" className="font-normal">Require MFA</Label>
                <p className="text-sm text-muted-foreground">Require two-factor authentication for all users</p>
              </div>
              <Switch id="mfa-required" />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="session-timeout" className="font-normal">Auto Logout</Label>
                <p className="text-sm text-muted-foreground">Automatically log out inactive users</p>
              </div>
              <Switch id="session-timeout" defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-muted-foreground" weight="duotone" />
              <CardTitle className="text-base">Appearance</CardTitle>
            </div>
            <CardDescription>
              Customize platform appearance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label>Default Theme</Label>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1">Light</Button>
                <Button variant="outline" className="flex-1">Dark</Button>
                <Button variant="default" className="flex-1">System</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button variant="outline">Cancel</Button>
          <Button>Save Changes</Button>
        </div>
      </div>
    </div>
  )
}
