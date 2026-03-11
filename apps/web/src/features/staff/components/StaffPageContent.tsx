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
} from "@/components/icons/phosphor"
import { cn } from "@/lib/utils"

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

const doctorStaff: StaffMember[] = [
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

const generalStaff: StaffMember[] = [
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

function StaffHeader({ count, label }: { count: number; label: string }) {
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
        <Button variant="outline" size="sm">
          <Filter className="size-4" />
          Filters
        </Button>
        <Button size="sm">
          <Plus className="size-4" />
          Add {label}
        </Button>
      </div>
    </div>
  )
}

/* ── Main Component ── */

export function StaffPageContent() {
  return (
    <Tabs defaultValue="doctors">
      <TabsList variant="line" className="mb-6">
        <TabsTrigger value="doctors">Doctor Staff</TabsTrigger>
        <TabsTrigger value="general">General Staff</TabsTrigger>
      </TabsList>

      <TabsContent value="doctors">
        <StaffHeader count={120} label="Doctor" />
        <StaffTable data={doctorStaff} />
      </TabsContent>
      <TabsContent value="general">
        <StaffHeader count={85} label="Staff" />
        <StaffTable data={generalStaff} />
      </TabsContent>
    </Tabs>
  )
}
