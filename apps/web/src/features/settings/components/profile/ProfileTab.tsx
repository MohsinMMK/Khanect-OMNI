'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Camera } from '@/components/icons/phosphor';

export default function ProfileTab() {
  const [form, setForm] = useState({
    fullName: 'Dr. Sarah Mitchell',
    email: 'sarah.mitchell@hospital.com',
    phone: '+1 (555) 012-3456',
    department: 'Cardiology',
    bio: 'Senior cardiologist with 12 years of experience in interventional cardiology and cardiac imaging.',
  });

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <Card className="rounded-2xl border-border bg-card">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Profile Information</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-8">
        {/* Avatar */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-chart-1/20">
            <User className="h-8 w-8 text-chart-1" />
          </div>
          <button type="button" className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
            <Camera className="h-4 w-4" />
            Change Avatar
          </button>
        </div>

        {/* Form grid */}
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Full Name</Label>
            <Input
              value={form.fullName}
              onChange={(e) => update('fullName', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Email</Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Role</Label>
            <div className="flex h-9 items-center">
              <span className="rounded-full bg-chart-1/20 px-3 py-1 text-sm font-medium text-foreground">
                Administrator
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Phone</Label>
            <Input
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Department</Label>
            <Input
              value={form.department}
              onChange={(e) => update('department', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Employee ID</Label>
            <Input value="EMP-2024-0142" readOnly className="bg-muted text-muted-foreground" />
          </div>
        </div>

        {/* Bio */}
        <div className="flex flex-col gap-2">
          <Label className="text-sm font-medium">Bio</Label>
          <textarea
            rows={4}
            value={form.bio}
            onChange={(e) => update('bio', e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-ring focus:ring-1 focus:ring-ring"
          />
        </div>
      </CardContent>
    </Card>
  );
}
