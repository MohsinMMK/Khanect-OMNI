import { Card, CardContent, CardHeader, CardTitle, Badge } from "@khanect/ui";
import type { StaffMember } from "@khanect/data-layer";

interface StaffStatsCardProps {
  role: string;
  staff: StaffMember[];
}

export function StaffStatsCard({ role, staff }: StaffStatsCardProps) {
  const filteredStaff = getFilteredStaff(staff, role);

  const stats = calculateStats(filteredStaff, role);

  return (
    <Card className="bg-card/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {getStatsTitle(role)}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{stat.label}</span>
              <Badge variant="secondary" className="w-fit text-lg font-semibold">
                {stat.value}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function getFilteredStaff(staff: StaffMember[], role: string): StaffMember[] {
  if (role === "all") return staff;
  if (role === "other") {
    const knownRoles = ["admin", "provider", "fulfillment", "facilities"];
    return staff.filter(
      (s) => !knownRoles.includes(s.role.toLowerCase())
    );
  }
  return staff.filter(
    (s) =>
      s.role.toLowerCase() === role.toLowerCase() ||
      (role === "admin" && s.role.toLowerCase() === "super_admin")
  );
}

function calculateStats(
  staff: StaffMember[],
  role: string
): { label: string; value: number }[] {
  const total = staff.length;
  const withOverride = staff.filter((s) => s.role_override).length;

  if (role === "all") {
    const roleCounts = staff.reduce((acc, s) => {
      const r = s.role.toLowerCase();
      acc[r] = (acc[r] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return [
      { label: "Total Staff", value: total },
      { label: "With Override", value: withOverride },
      { label: "Admins", value: roleCounts["admin"] || 0 },
    ];
  }

  if (role === "admin") {
    const superAdmins = staff.filter(
      (s) => s.role.toLowerCase() === "super_admin"
    ).length;
    return [
      { label: "Total Admins", value: total },
      { label: "Super Admins", value: superAdmins },
      { label: "With Override", value: withOverride },
    ];
  }

  if (role === "provider") {
    const doctors = staff.filter((s) =>
      ["doctor", "physician"].includes(s.role.toLowerCase())
    ).length;
    const nurses = staff.filter((s) =>
      s.role.toLowerCase().includes("nurse")
    ).length;
    return [
      { label: "Total Providers", value: total },
      { label: "Doctors", value: doctors },
      { label: "Nurses", value: nurses },
    ];
  }

  if (role === "fulfillment") {
    const pharmacy = staff.filter((s) =>
      s.role.toLowerCase().includes("pharmacy")
    ).length;
    const lab = staff.filter((s) =>
      s.role.toLowerCase().includes("lab")
    ).length;
    return [
      { label: "Total Staff", value: total },
      { label: "Pharmacy", value: pharmacy },
      { label: "Lab", value: lab },
    ];
  }

  if (role === "facilities") {
    const maintenance = staff.filter((s) =>
      s.role.toLowerCase().includes("maintenance")
    ).length;
    return [
      { label: "Total Staff", value: total },
      { label: "Maintenance", value: maintenance },
      { label: "With Override", value: withOverride },
    ];
  }

  // Default for dynamic roles
  return [
    { label: "Total", value: total },
    { label: "With Override", value: withOverride },
  ];
}

function getStatsTitle(role: string): string {
  const titles: Record<string, string> = {
    all: "All Staff Overview",
    admin: "Admin Overview",
    provider: "Provider Overview",
    fulfillment: "Fulfillment Overview",
    facilities: "Facilities Overview",
    other: "Other Roles Overview",
  };
  return titles[role] || `${role.charAt(0).toUpperCase() + role.slice(1)} Overview`;
}
