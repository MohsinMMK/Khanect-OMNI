import {
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import {
  DashboardCardShell,
  dashboardControlClass,
  dashboardListBodyClass,
} from "../DashboardCardShell";

type MedicationStatus = "active" | "discontinued" | "pending";

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  doctor: string;
  status: MedicationStatus;
}

const medications: Medication[] = [
  {
    id: "1",
    name: "Amoxicillin",
    dosage: "500mg",
    frequency: "Twice daily",
    doctor: "Dr. Sharma",
    status: "active",
  },
  {
    id: "2",
    name: "Metformin",
    dosage: "850mg",
    frequency: "Once daily",
    doctor: "Dr. Patel",
    status: "active",
  },
  {
    id: "3",
    name: "Atorvastatin",
    dosage: "20mg",
    frequency: "Once at bedtime",
    doctor: "Dr. Reddy",
    status: "active",
  },
  {
    id: "4",
    name: "Lisinopril",
    dosage: "10mg",
    frequency: "Once daily",
    doctor: "Dr. Gupta",
    status: "pending",
  },
  {
    id: "5",
    name: "Ibuprofen",
    dosage: "400mg",
    frequency: "As needed",
    doctor: "Dr. Sharma",
    status: "discontinued",
  },
  {
    id: "6",
    name: "Omeprazole",
    dosage: "20mg",
    frequency: "Once daily",
    doctor: "Dr. Patel",
    status: "active",
  },
  {
    id: "7",
    name: "Levothyroxine",
    dosage: "100mcg",
    frequency: "Once daily",
    doctor: "Dr. Nair",
    status: "active",
  },
  {
    id: "8",
    name: "Warfarin",
    dosage: "5mg",
    frequency: "Once daily",
    doctor: "Dr. Reddy",
    status: "discontinued",
  },
];

const statusConfig: Record<
  MedicationStatus,
  { variant: "default" | "secondary" | "outline"; label: string }
> = {
  active: { variant: "default", label: "Active" },
  discontinued: { variant: "secondary", label: "Discontinued" },
  pending: { variant: "outline", label: "Pending" },
};

export function MedicationHistoryWidget({ href }: { href?: string }) {
  return (
    <DashboardCardShell title="Medication History" href={href} contentClassName="p-2">
      <div
        data-slot="dashboard-list-body"
        className={`${dashboardControlClass} ${dashboardListBodyClass}`}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Medication</TableHead>
              <TableHead className="text-center">Dosage</TableHead>
              <TableHead className="hidden text-center sm:table-cell">Frequency</TableHead>
              <TableHead className="hidden text-center md:table-cell">Doctor</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {medications.map((med) => {
              const config = statusConfig[med.status];
              return (
                <TableRow key={med.id}>
                  <TableCell className="font-medium">{med.name}</TableCell>
                  <TableCell className="text-center text-muted-foreground">{med.dosage}</TableCell>
                  <TableCell className="hidden text-center text-muted-foreground sm:table-cell">
                    {med.frequency}
                  </TableCell>
                  <TableCell className="hidden text-center text-muted-foreground md:table-cell">
                    {med.doctor}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={config.variant} size="sm">
                      {config.label}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </DashboardCardShell>
  );
}
