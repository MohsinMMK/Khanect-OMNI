import { Card, CardContent, CardHeader, CardTitle, Badge, cn } from "@khanect/ui";
import { Pill } from "@/components/icons/phosphor";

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

const cardClassName =
  "h-full gap-0 overflow-hidden border border-border bg-secondary p-1.5 text-card-foreground shadow-none";

export function MedicationHistoryWidget() {
  return (
    <Card className={cardClassName}>
      <CardHeader className="flex flex-row items-center justify-between pl-3 pr-10 pb-2 pt-1">
        <CardTitle className="text-base font-semibold">
          Medication History
        </CardTitle>
        <Pill className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-card px-4 pb-4 pt-4">
        <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <span className="flex-1">Medication</span>
          <span className="w-16 text-center">Dosage</span>
          <span className="w-24 text-center hidden sm:inline">Frequency</span>
          <span className="w-24 text-center hidden md:inline">Doctor</span>
          <span className="w-20 text-right">Status</span>
        </div>
        <div className="flex-1 gap-y-1 overflow-y-auto py-1">
          {medications.map((med) => {
            const config = statusConfig[med.status];
            return (
              <div
                key={med.id}
                className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/50 px-3 py-2 transition-colors hover:bg-muted/50"
              >
                <span className="flex-1 text-sm font-semibold truncate">
                  {med.name}
                </span>
                <span className="w-16 text-center text-sm text-muted-foreground">
                  {med.dosage}
                </span>
                <span className="w-24 text-center text-sm text-muted-foreground hidden sm:inline truncate">
                  {med.frequency}
                </span>
                <span className="w-24 text-center text-sm text-muted-foreground hidden md:inline truncate">
                  {med.doctor}
                </span>
                <span className="w-20 text-right">
                  <Badge
                    variant={config.variant}
                    className={cn("text-[10px] px-1.5 py-0")}
                  >
                    {config.label}
                  </Badge>
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
