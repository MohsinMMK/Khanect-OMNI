import { Tabs, TabsList, TabsTrigger } from "@khanect/ui";
import { Users, CheckCircle, Bed, SignOut, WarningCircle } from "@/components/icons/hugeicons";

export type PatientStatus = "all" | "active" | "admitted" | "discharged" | "critical";

interface PatientStatusTabsProps {
  value: PatientStatus;
  onChange: (value: PatientStatus) => void;
  counts?: Record<PatientStatus, number>;
}

const TABS: {
  value: PatientStatus;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: "all", label: "All Patients", icon: Users },
  { value: "active", label: "Active", icon: CheckCircle },
  { value: "admitted", label: "Admitted", icon: Bed },
  { value: "discharged", label: "Discharged", icon: SignOut },
  { value: "critical", label: "Critical", icon: WarningCircle },
];

export function PatientStatusTabs({ value, onChange, counts }: PatientStatusTabsProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as PatientStatus)}>
      <TabsList variant="default">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <TabsTrigger key={tab.value} value={tab.value}>
              <Icon />
              {tab.label}
              {counts?.[tab.value] !== undefined && (
                <span className="ml-1 text-xs text-muted-foreground">{counts[tab.value]}</span>
              )}
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
