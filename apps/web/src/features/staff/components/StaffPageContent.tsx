'use client'

import { useState } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Menu, MenuTrigger, MenuPopup, MenuItem } from '@/components/ui/menu'
import {
  Stethoscope,
  Filter,
  Plus,
  MoreVertical,
  ChevronsUpDownIcon,
  X,
} from '@/components/icons/phosphor'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import type { StaffMember } from '../types'
import { initialDoctorStaff, initialGeneralStaff } from '../lib/mock-data'
import { getInitials, WorkingDays, DepartmentTags, TypeBadge } from '../lib/utils'
import { AddStaffSheet } from './AddStaffSheet'

/* ── Sub-components ── */

function StaffRow({ member }: { member: StaffMember }) {
  return (
    <TableRow>
      <TableCell className="w-10">
        <input type="checkbox" className="size-4 rounded border-border accent-primary" />
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {getInitials(member.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{member.name}</p>
            <p className="text-xs text-muted-foreground">{member.specialty}</p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="min-w-0">
          <p className="text-sm text-foreground/80">{member.phone}</p>
          <p className="truncate text-xs text-primary">{member.email}</p>
        </div>
      </TableCell>
      <TableCell>
        <WorkingDays days={member.workingDays} />
      </TableCell>
      <TableCell>
        <DepartmentTags departments={member.departments} />
      </TableCell>
      <TableCell>
        <TypeBadge type={member.type} />
      </TableCell>
      <TableCell className="w-10">
        <Menu>
          <MenuTrigger className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
            <MoreVertical className="size-4" />
          </MenuTrigger>
          <MenuPopup>
            <MenuItem>View Profile</MenuItem>
            <MenuItem>Edit Details</MenuItem>
            <MenuItem>Manage Schedule</MenuItem>
          </MenuPopup>
        </Menu>
      </TableCell>
    </TableRow>
  )
}

function StaffTable({ data }: { data: StaffMember[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-10">
            <input type="checkbox" className="size-4 rounded border-border accent-primary" />
          </TableHead>
          <TableHead>
            <button className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Name
              <ChevronsUpDownIcon className="size-3.5" />
            </button>
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Contact
            </span>
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Working Days
            </span>
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Assigned Department
            </span>
          </TableHead>
          <TableHead>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Type
            </span>
          </TableHead>
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((member) => (
          <StaffRow key={member.id} member={member} />
        ))}
      </TableBody>
    </Table>
  )
}

/* ── Header ── */

function StaffHeader({
  count,
  label,
  onAdd,
}: {
  count: number
  label: string
  onAdd: (member: StaffMember) => void
}) {
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [typeFilter, setTypeFilter] = useState<string>('all')

  return (
    <div className="mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-full bg-primary/10">
          <Stethoscope className="size-5 text-primary" />
        </div>
        <span className="tabular-nums text-lg font-semibold text-foreground">{count}</span>
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            <Filter className="size-4" />
            Filters
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4" align="end">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-foreground">Filter {label}s</h3>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-full"
                onClick={() => setIsFilterOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <Label>Employment Type</Label>
                  <button
                    type="button"
                    className="text-primary text-xs hover:underline"
                    onClick={() => setTypeFilter('all')}
                  >
                    Clear
                  </button>
                </div>
                <Select
                  value={typeFilter}
                  onValueChange={(nextValue) => setTypeFilter(nextValue ?? 'all')}
                >
                  <SelectTrigger className="w-full bg-card">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="z-[70] min-w-[140px]">
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <div className="flex justify-between items-center">
                  <Label>Department</Label>
                  <button type="button" className="text-primary text-xs hover:underline">
                    Clear
                  </button>
                </div>
                <Input placeholder="e.g. ICU, Cardiology" className="h-9" />
              </div>
            </div>

            <div className="mt-6 flex justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setTypeFilter('all')}
              >
                Reset
              </Button>
              <Button
                type="button"
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => {
                  toast('Filters applied', { description: 'The staff list has been updated.' })
                  setIsFilterOpen(false)
                }}
              >
                Apply Now
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <Button size="sm" onClick={() => setIsAddSheetOpen(true)}>
          <Plus className="size-4" />
          Add {label}
        </Button>
      </div>

      <AddStaffSheet
        isOpen={isAddSheetOpen}
        setIsOpen={setIsAddSheetOpen}
        label={label}
        onAdd={onAdd}
      />
    </div>
  )
}

/* ── Main Component ── */

export function StaffPageContent() {
  const [doctors, setDoctors] = useState<StaffMember[]>(initialDoctorStaff)
  const [staff, setStaff] = useState<StaffMember[]>(initialGeneralStaff)

  const handleAddDoctor = (member: StaffMember) => setDoctors((prev) => [member, ...prev])
  const handleAddStaff = (member: StaffMember) => setStaff((prev) => [member, ...prev])

  return (
    <Tabs defaultValue="doctors">
      <TabsList variant="line" className="mb-6">
        <TabsTrigger value="doctors">Doctor Staff</TabsTrigger>
        <TabsTrigger value="general">General Staff</TabsTrigger>
      </TabsList>

      <TabsContent value="doctors">
        <StaffHeader count={doctors.length} label="Doctor" onAdd={handleAddDoctor} />
        <StaffTable data={doctors} />
      </TabsContent>
      <TabsContent value="general">
        <StaffHeader count={staff.length} label="Staff" onAdd={handleAddStaff} />
        <StaffTable data={staff} />
      </TabsContent>
    </Tabs>
  )
}
