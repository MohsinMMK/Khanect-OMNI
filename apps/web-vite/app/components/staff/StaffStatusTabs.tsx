import { Tabs, TabsList, TabsTrigger } from "@khanect/ui";
import { Users, CheckCircle, Clock, XCircle } from "@/components/icons/hugeicons";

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
        <TabsTrigger value="current">
          <Users />
          Current Staff
          {counts?.current !== undefined && (
            <span className="ml-1 text-xs text-muted-foreground">{counts.current}</span>
          )}
        </TabsTrigger>
        <TabsTrigger value="active">
          <CheckCircle />
          Active
          {counts?.active !== undefined && (
            <span className="ml-1 text-xs text-muted-foreground">{counts.active}</span>
          )}
        </TabsTrigger>
        <TabsTrigger value="onboarding">
          <Clock />
          Onboarding
          {counts?.onboarding !== undefined && (
            <span className="ml-1 text-xs text-muted-foreground">{counts.onboarding}</span>
          )}
        </TabsTrigger>
        <TabsTrigger value="terminated">
          <XCircle />
          Terminated
          {counts?.terminated !== undefined && (
            <span className="ml-1 text-xs text-muted-foreground">{counts.terminated}</span>
          )}
        </TabsTrigger>
        <TabsTrigger value="all">
          <Users />
          All Staff
          {counts?.all !== undefined && (
            <span className="ml-1 text-xs text-muted-foreground">{counts.all}</span>
          )}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
