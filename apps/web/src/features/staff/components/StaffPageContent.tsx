"use client"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Menu, MenuTrigger, MenuPopup, MenuItem } from "@/components/ui/menu"
import {
  Stethoscope,
  Filter,
  Plus,
  MoreVertical,
  ChevronsUpDownIcon,
  X,
} from "@/components/icons/phosphor"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useState } from "react"

/* ── Types ── */

interface StaffMember {
  id: string
  name: string
  specialty: string
  phone: string
  email: string
  workingDays: boolean[] // [Sun, Mon, Tue, Wed, Thu, Fri, Sat]
  departments: string[]
  type: "full-time" | "part-time"
}

/* ── Mock Data ── */

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"] as const

const initialDoctorStaff: StaffMember[] = [
  {
    id: "1",
    name: "Dr. Ananya Reddy",
    specialty: "Cardiology",
    phone: "040 2345-6701",
    email: "ananya.reddy@khanect.health",
    workingDays: [false, true, true, true, true, true, true],
    departments: ["Cardiac care"],
    type: "part-time",
  },
  {
    id: "2",
    name: "Dr. Vikram Sharma",
    specialty: "Orthopedics",
    phone: "040 2345-6702",
    email: "vikram.sharma@khanect.health",
    workingDays: [true, false, true, true, false, true, true],
    departments: ["Fracture management", "Joint replacement", "Spine surgery"],
    type: "full-time",
  },
  {
    id: "3",
    name: "Dr. Priya Nair",
    specialty: "Pediatrics",
    phone: "040 2345-6703",
    email: "priya.nair@khanect.health",
    workingDays: [true, true, true, true, true, true, true],
    departments: ["Neonatal care"],
    type: "full-time",
  },
  {
    id: "4",
    name: "Dr. Rajesh Gupta",
    specialty: "General Surgery",
    phone: "040 2345-6704",
    email: "rajesh.gupta@khanect.health",
    workingDays: [true, true, true, true, true, false, false],
    departments: ["Appendectomy", "Hernia repair"],
    type: "part-time",
  },
  {
    id: "5",
    name: "Dr. Fatima Khan",
    specialty: "Neurology",
    phone: "040 2345-6705",
    email: "fatima.khan@khanect.health",
    workingDays: [false, true, false, true, true, true, true],
    departments: ["Stroke care", "Epilepsy management", "Migraine treatment"],
    type: "part-time",
  },
  {
    id: "6",
    name: "Dr. Suresh Patel",
    specialty: "ENT",
    phone: "040 2345-6706",
    email: "suresh.patel@khanect.health",
    workingDays: [true, true, true, true, false, true, true],
    departments: ["Sinus surgery", "Hearing restoration"],
    type: "full-time",
  },
  {
    id: "7",
    name: "Dr. Lakshmi Iyer",
    specialty: "Dermatology",
    phone: "040 2345-6707",
    email: "lakshmi.iyer@khanect.health",
    workingDays: [false, true, true, true, true, true, false],
    departments: ["Skin grafting"],
    type: "part-time",
  },
  {
    id: "8",
    name: "Dr. Arjun Menon",
    specialty: "Pulmonology",
    phone: "040 2345-6708",
    email: "arjun.menon@khanect.health",
    workingDays: [true, true, true, true, true, true, true],
    departments: ["Asthma care", "COPD management", "Sleep apnea treatment"],
    type: "full-time",
  },
]

const initialGeneralStaff: StaffMember[] = [
  {
    id: "g1",
    name: "Meera Joshi",
    specialty: "Head Nurse",
    phone: "040 2345-6801",
    email: "meera.joshi@khanect.health",
    workingDays: [false, true, true, true, true, true, false],
    departments: ["ICU", "Emergency"],
    type: "full-time",
  },
  {
    id: "g2",
    name: "Ravi Kumar",
    specialty: "Lab Technician",
    phone: "040 2345-6802",
    email: "ravi.kumar@khanect.health",
    workingDays: [true, true, true, true, true, true, false],
    departments: ["Pathology", "Microbiology"],
    type: "full-time",
  },
  {
    id: "g3",
    name: "Sanya Agarwal",
    specialty: "Radiographer",
    phone: "040 2345-6803",
    email: "sanya.agarwal@khanect.health",
    workingDays: [false, true, true, true, true, true, true],
    departments: ["X-Ray", "CT Scan", "MRI"],
    type: "full-time",
  },
  {
    id: "g4",
    name: "Deepak Rao",
    specialty: "Pharmacist",
    phone: "040 2345-6804",
    email: "deepak.rao@khanect.health",
    workingDays: [true, true, false, true, false, true, true],
    departments: ["Dispensary"],
    type: "part-time",
  },
  {
    id: "g5",
    name: "Kavitha Devi",
    specialty: "Physiotherapist",
    phone: "040 2345-6805",
    email: "kavitha.devi@khanect.health",
    workingDays: [false, true, true, true, true, true, false],
    departments: ["Orthopedic rehab", "Post-surgical rehab"],
    type: "full-time",
  },
]

/* ── Helpers ── */

function getInitials(name: string) {
  return name
    .replace(/^Dr\.\s*/, "")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

const MAX_VISIBLE_DEPTS = 2

/* ── Sub-components ── */

function AddStaffSheet({
  isOpen,
  setIsOpen,
  label,
  onAdd,
}: {
  isOpen: boolean
  setIsOpen: (v: boolean) => void
  label: string
  onAdd: (member: StaffMember) => void
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    const formData = new FormData(e.currentTarget)
    
    // Create new member from form data
    const newMember: StaffMember = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.get("firstName") + " " + formData.get("lastName"),
      specialty: formData.get("specialty") as string,
      phone: formData.get("phone") as string,
      email: formData.get("email") as string,
      workingDays: Array.from({ length: 7 }).map((_, i) => formData.get(`day-${i}`) === "on"),
      departments: [formData.get("department") as string],
      type: formData.get("type") as "full-time" | "part-time",
    }
    
    onAdd(newMember)
    
    toast.success(`${label} added successfully`, {
      description: `${newMember.name} has been added to the registry.`
    })
    setIsOpen(false)
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-[672px] data-[side=right]:sm:max-w-[672px] data-[side=right]:inset-y-3 data-[side=right]:right-3 data-[side=right]:h-[calc(100%-24px)] sm:rounded-2xl border border-border">
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="text-xl">Add new {label.toLowerCase()}</SheetTitle>
          <SheetDescription className="mt-1.5 text-sm">
            Enter the details below. They will receive an invitation email to activate their account.
          </SheetDescription>
        </SheetHeader>
        
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="flex flex-col gap-8">
              {/* Personal Details Section */}
              <div className="flex flex-col gap-4">
                <h4 className="text-sm font-semibold text-foreground">Personal Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="firstName" className="text-xs text-muted-foreground">First name</Label>
                    <Input id="firstName" name="firstName" placeholder="Sarah" required className="h-10" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="lastName" className="text-xs text-muted-foreground">Last name</Label>
                    <Input id="lastName" name="lastName" placeholder="Connor" required className="h-10" />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="email" className="text-xs text-muted-foreground">Email address</Label>
                  <Input id="email" name="email" type="email" placeholder="sarah.connor@khanect.health" required className="h-10" />
                </div>
                
                <div className="flex flex-col gap-2">
                  <Label htmlFor="phone" className="text-xs text-muted-foreground">Phone number</Label>
                  <Input id="phone" name="phone" type="tel" placeholder="040 2345-6789" required className="h-10" />
                </div>
              </div>

              <div className="h-px w-full bg-border" />

              {/* Professional Details Section */}
              <div className="flex flex-col gap-4">
                <h4 className="text-sm font-semibold text-foreground">Professional Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="specialty" className="text-xs text-muted-foreground">Role / Specialty</Label>
                    <Input id="specialty" name="specialty" placeholder={label === "Doctor" ? "Cardiology" : "Head Nurse"} required className="h-10" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="department" className="text-xs text-muted-foreground">Department</Label>
                    <Input id="department" name="department" placeholder="e.g. ICU" required className="h-10" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="type" className="text-xs text-muted-foreground">Employment Type</Label>
                    <Select defaultValue="full-time" name="type">
                      <SelectTrigger id="type" className="h-10 w-full">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Full-time</SelectItem>
                        <SelectItem value="part-time">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="status" className="text-xs text-muted-foreground">Initial Status</Label>
                    <Select defaultValue="active" name="status">
                      <SelectTrigger id="status" className="h-10 w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="on-leave">On Leave</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-4">
                  <Label className="text-xs text-muted-foreground">Working Days</Label>
                  <div className="flex flex-wrap items-center gap-3">
                    {DAY_LABELS.map((day, idx) => (
                      <div key={day + idx} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`day-${idx}`} 
                          name={`day-${idx}`}
                          defaultChecked={idx > 0 && idx < 6} // Mon-Fri default checked
                          className="h-4 w-4 rounded border-border data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground" 
                        />
                        <label
                          htmlFor={`day-${idx}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][idx]}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <SheetFooter className="mt-auto border-t border-border bg-muted/10 px-6 py-4 sm:flex-row sm:justify-end sm:space-x-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto">
              Add {label.toLowerCase()}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

function WorkingDays({ days }: { days: boolean[] }) {
  return (
    <div className="flex items-center gap-1">
      {DAY_LABELS.map((label, i) => (
        <span
          key={`${label}-${i}`}
          className={cn(
            "flex size-6 items-center justify-center rounded-full text-[11px] font-medium",
            days[i]
              ? "bg-primary/15 text-primary"
              : "bg-muted text-muted-foreground/40"
          )}
        >
          {label}
        </span>
      ))}
    </div>
  )
}

function DepartmentTags({ departments }: { departments: string[] }) {
  const visible = departments.slice(0, MAX_VISIBLE_DEPTS)
  const overflow = departments.length - MAX_VISIBLE_DEPTS

  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="text-sm text-foreground/80">
        {visible.join(", ")}
      </span>
      {overflow > 0 && (
        <span className="text-xs font-medium text-primary">
          +{overflow}
        </span>
      )}
    </div>
  )
}

function TypeBadge({ type }: { type: "full-time" | "part-time" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        type === "full-time"
          ? "bg-chart-2/15 text-chart-2"
          : "bg-warning/15 text-warning-foreground"
      )}
    >
      {type === "full-time" ? "Full-time" : "Part-time"}
    </span>
  )
}

function StaffRow({ member }: { member: StaffMember }) {
  return (
    <TableRow>
      <TableCell className="w-10">
        <input
          type="checkbox"
          className="size-4 rounded border-border accent-primary"
        />
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {getInitials(member.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {member.name}
            </p>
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
          <MenuTrigger
            className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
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
            <input
              type="checkbox"
              className="size-4 rounded border-border accent-primary"
            />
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

function StaffHeader({ count, label, onAdd }: { count: number; label: string; onAdd: (member: StaffMember) => void }) {
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [typeFilter, setTypeFilter] = useState<string>("all")

  return (
    <div className="mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-full bg-primary/10">
          <Stethoscope className="size-5 text-primary" />
        </div>
        <span className="tabular-nums text-lg font-semibold text-foreground">
          {count}
        </span>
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
              <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full" onClick={() => setIsFilterOpen(false)}>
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
                  <button type="button" className="text-primary text-xs hover:underline">Clear</button>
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
                  toast("Filters applied", { description: "The staff list has been updated." })
                  setIsFilterOpen(false)
                }}
              >
                Apply Now
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <Button 
          size="sm"
          onClick={() => setIsAddSheetOpen(true)}
        >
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
