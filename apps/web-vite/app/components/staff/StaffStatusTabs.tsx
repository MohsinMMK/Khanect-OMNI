import { Tabs, TabsList, TabsTab } from "@khanect/ui";
import { CircleCheckIcon, CircleXIcon, ClockIcon, UsersIcon } from "lucide-react";

export type StaffStatus = "current" | "active" | "onboarding" | "terminated" | "all";

interface StaffStatusTabsProps {
  value: StaffStatus;
  onChange: (value: StaffStatus) => void;
  counts?: Record<StaffStatus, number>;
}

export function StaffStatusTabs({ value, onChange, counts }: StaffStatusTabsProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as StaffStatus)}>
      <TabsList variant="default">
        <TabsTab value="current">
          <UsersIcon />
          Current Staff
          {counts?.current !== undefined && (
            <span className="ml-1 text-xs text-muted-foreground">{counts.current}</span>
          )}
        </TabsTab>
        <TabsTab value="active">
          <CircleCheckIcon />
          Active
          {counts?.active !== undefined && (
            <span className="ml-1 text-xs text-muted-foreground">{counts.active}</span>
          )}
        </TabsTab>
        <TabsTab value="onboarding">
          <ClockIcon />
          Onboarding
          {counts?.onboarding !== undefined && (
            <span className="ml-1 text-xs text-muted-foreground">{counts.onboarding}</span>
          )}
        </TabsTab>
        <TabsTab value="terminated">
          <CircleXIcon />
          Terminated
          {counts?.terminated !== undefined && (
            <span className="ml-1 text-xs text-muted-foreground">{counts.terminated}</span>
          )}
        </TabsTab>
        <TabsTab value="all">
          <UsersIcon />
          All Staff
          {counts?.all !== undefined && (
            <span className="ml-1 text-xs text-muted-foreground">{counts.all}</span>
          )}
        </TabsTab>
      </TabsList>
    </Tabs>
  );
}
