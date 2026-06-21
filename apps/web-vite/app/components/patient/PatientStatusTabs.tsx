import { Tabs, TabsList, TabsTrigger } from "@khanect/ui";
import { Users, CheckCircle, Bed, SignOut, WarningCircle } from "@/components/icons/hugeicons";

export type PatientStatus = "all" | "active" | "admitted" | "discharged" | "critical";

interface PatientStatusTabsProps {
  value: PatientStatus;
  onChange: (value: PatientStatus) => void;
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

export function PatientStatusTabs({ value, onChange }: PatientStatusTabsProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as PatientStatus)}>
      <TabsList variant="default">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <TabsTrigger key={tab.value} value={tab.value}>
              <Icon />
              {tab.label}
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
