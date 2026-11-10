import { Tabs, TabsList, TabsTrigger } from "@khanect/ui";
import { BuildingIcon, PackageIcon, ShieldIcon, StethoscopeIcon, UsersIcon } from "lucide-react";

export type StaffPersona = "all" | "admin" | "provider" | "fulfillment" | "facilities";

interface StaffPersonaTabsProps {
  value: StaffPersona;
  onChange: (value: StaffPersona) => void;
  counts?: Record<StaffPersona, number>;
}

const TABS: {
  value: StaffPersona;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: "all", label: "All Staff", icon: UsersIcon },
  { value: "admin", label: "Admin", icon: ShieldIcon },
  { value: "provider", label: "Provider", icon: StethoscopeIcon },
  { value: "fulfillment", label: "Fulfillment", icon: PackageIcon },
  { value: "facilities", label: "Facilities", icon: BuildingIcon },
];

export function StaffPersonaTabs({ value, onChange, counts }: StaffPersonaTabsProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as StaffPersona)}>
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
