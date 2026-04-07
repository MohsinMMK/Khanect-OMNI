import { Tabs, TabsList, TabsTrigger } from "@khanect/ui";
import { cn } from "@khanect/ui";
import {
  Users,
  Shield,
  Stethoscope,
  Package,
  Building,
} from "@/components/icons/phosphor";

const ROLE_TABS = [
  { value: "all", label: "All Staff", icon: Users },
  { value: "admin", label: "Admin", icon: Shield },
  { value: "provider", label: "Provider", icon: Stethoscope },
  { value: "fulfillment", label: "Fulfillment", icon: Package },
  { value: "facilities", label: "Facilities", icon: Building },
] as const;

interface StaffTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  availableRoles?: string[];
}

export function StaffTabs({ activeTab, onTabChange, availableRoles }: StaffTabsProps) {
  // Generate dynamic tabs from roles not in fixed list
  const fixedRoleValues: string[] = ROLE_TABS.map((t) => t.value);
  const dynamicRoles =
    availableRoles?.filter(
      (role) =>
        !fixedRoleValues.includes(role.toLowerCase()) &&
        role.toLowerCase() !== "super_admin" &&
        role.toLowerCase() !== "patient"
    ) || [];

  // Limit to 3 dynamic tabs, rest go to "Other"
  const displayDynamicRoles = dynamicRoles.slice(0, 3);
  const hasMoreRoles = dynamicRoles.length > 3;

  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
      <TabsList
        className={cn(
          "flex w-full justify-start gap-1 overflow-x-auto p-1",
          "scrollbar-thin scrollbar-track-transparent scrollbar-thumb-muted"
        )}
      >
        {ROLE_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="flex shrink-0 items-center gap-2 px-4 py-2"
            >
              <Icon className="size-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(" ")[0]}</span>
            </TabsTrigger>
          );
        })}

        {displayDynamicRoles.map((role) => (
          <TabsTrigger
            key={role}
            value={role.toLowerCase()}
            className="flex shrink-0 items-center gap-2 px-4 py-2"
          >
            <Users className="size-4" />
            <span className="capitalize">{role}</span>
          </TabsTrigger>
        ))}

        {hasMoreRoles && (
          <TabsTrigger
            value="other"
            className="flex shrink-0 items-center gap-2 px-4 py-2"
          >
            <Users className="size-4" />
            <span>Other</span>
          </TabsTrigger>
        )}
      </TabsList>
    </Tabs>
  );
}
