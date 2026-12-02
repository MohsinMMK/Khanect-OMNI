import { Tabs, TabsList, TabsTab } from "@khanect/ui";
import { BedIcon, CircleAlertIcon, CircleCheckIcon, LogOutIcon, UsersIcon } from "lucide-react";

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
  { value: "all", label: "All Patients", icon: UsersIcon },
  { value: "active", label: "Active", icon: CircleCheckIcon },
  { value: "admitted", label: "Admitted", icon: BedIcon },
  { value: "discharged", label: "Discharged", icon: LogOutIcon },
  { value: "critical", label: "Critical", icon: CircleAlertIcon },
];

export function PatientStatusTabs({ value, onChange }: PatientStatusTabsProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as PatientStatus)}>
      <TabsList variant="default">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <TabsTab key={tab.value} value={tab.value}>
              <Icon />
              {tab.label}
            </TabsTab>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
