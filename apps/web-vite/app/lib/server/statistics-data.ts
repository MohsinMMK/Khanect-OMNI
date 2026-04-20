/**
 * Server-only statistics data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq("tenant_id", tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";

type PersonaKey = "admin" | "provider" | "facilities" | "fulfillment";

type ProfileRow = {
  id: string;
  role: string | null;
  role_override: string | null;
  is_super_admin: boolean | null;
};

type AppointmentRow = {
  id: string;
  department_id: string | null;
  patient_id: string | null;
  scheduled_at: string | null;
  status: string | null;
};

type TaskRow = {
  id: string;
  status: string | null;
  priority: string | null;
  assigned_to: string | null;
  due_at: string | null;
  created_at: string | null;
};

type InvoiceRow = {
  amount: number | null;
  status: string | null;
  created_at: string | null;
};

type ComplianceRow = {
  id: string;
  category: string | null;
  title: string | null;
  description: string | null;
  status: string | null;
  last_checked: string | null;
  due_date: string | null;
};

type DepartmentRow = {
  id: string;
  name: string | null;
  code: string | null;
  description: string | null;
};

type StaffRow = {
  id: string;
  department_id: string | null;
};

export type StatisticsTrendDatum = {
  label: string;
  date: string;
  value: number;
};

export interface DashboardOverviewStats {
  patientCount: number;
  appointmentsTodayCount: number;
  staffCount: number;
  revenueThisMonth: number;
  openTaskCount: number;
  alertCount: number;
  fulfillmentQueueCount: number;
  occupancyCount: number;
}

export interface PersonaReportingStat {
  key: PersonaKey;
  label: string;
  members: number;
  workload: number;
  throughput: number;
  backlog: number;
  serviceLevel: number;
}

export interface DepartmentReportingStat {
  id: string;
  name: string;
  code: string;
  description: string | null;
  staffCount: number;
  appointmentCount: number;
  patientLoad: number;
  occupancy: number;
  revenue: number | null;
  complianceRisk: number | null;
}

export interface FinancialReportingStat {
  paidRevenue: number;
  pendingRevenue: number;
  overdueRevenue: number;
  overdueInvoiceCount: number;
  averageInvoiceValue: number;
  collectionRate: number;
}

export interface ComplianceReportingStat {
  total: number;
  compliant: number;
  nonCompliant: number;
  pending: number;
  dueSoon: number;
  critical: number;
  items: Array<{
    id: string;
    category: string;
    title: string;
    description: string | null;
    status: string;
    lastChecked: string;
    dueDate: string;
  }>;
}

export interface DashboardStatsResult {
  generatedAt: string;
  overview: DashboardOverviewStats;
  personas: PersonaReportingStat[];
  departments: DepartmentReportingStat[];
  financial: FinancialReportingStat;
  compliance: ComplianceReportingStat;
  trends: {
    appointments: StatisticsTrendDatum[];
    revenue: StatisticsTrendDatum[];
    tasks: StatisticsTrendDatum[];
  };
  warning: string | null;
}

export interface StatisticsDataContext {
  tenantId: string;
  userId: string;
  role: string;
}

const PERSONA_ORDER: Array<{ key: PersonaKey; label: string }> = [
  { key: "admin", label: "Admin" },
  { key: "provider", label: "Provider" },
  { key: "facilities", label: "Facilities" },
  { key: "fulfillment", label: "Fulfillment" },
];

function startOfToday() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

function dayKey(value: string | null | undefined) {
  if (!value) {
    return "unknown";
  }

  return value.slice(0, 10);
}

function dayLabel(key: string) {
  if (key === "unknown") {
    return "Unknown";
  }

  return new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
  });
}

function normalizePersona(profile: ProfileRow): PersonaKey | null {
  const override = profile.role_override?.toLowerCase();
  const role = profile.role?.toLowerCase();

  if (override === "facilities" || override === "fulfillment") {
    return override;
  }

  if (role === "admin" || role === "provider") {
    return role;
  }

  return null;
}

function accumulateSeries(
  rows: Array<{ createdAt: string | null; value: number }>,
): StatisticsTrendDatum[] {
  const totals = new Map<string, number>();

  for (const row of rows) {
    const key = dayKey(row.createdAt);
    totals.set(key, (totals.get(key) ?? 0) + row.value);
  }

  return Array.from(totals.entries())
    .filter(([key]) => key !== "unknown")
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([date, value]) => ({
      date,
      label: dayLabel(date),
      value,
    }));
}

/**
 * Returns reporting statistics for a tenant, explicitly scoped to `tenantId`.
 */
export async function fetchTenantDashboardStats(
  ctx: StatisticsDataContext,
): Promise<DashboardStatsResult> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required for statistics queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const warnings: string[] = [];
  const todayStart = startOfToday();
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);
  const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);
  const dueSoonCutoff = new Date(todayStart);
  dueSoonCutoff.setDate(dueSoonCutoff.getDate() + 7);

  const [
    profilesResult,
    patientsResult,
    appointmentsResult,
    tasksResult,
    invoicesResult,
    complianceResult,
    departmentsResult,
    staffResult,
    alertsResult,
    fulfillmentQueueResult,
    fulfillmentAlertsResult,
    bedsResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, role, role_override, is_super_admin")
      .eq("tenant_id", ctx.tenantId),
    supabase
      .from("patients")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", ctx.tenantId),
    supabase
      .from("appointments")
      .select("id, department_id, patient_id, scheduled_at, status")
      .eq("tenant_id", ctx.tenantId)
      .gte("scheduled_at", monthStart.toISOString())
      .order("scheduled_at", { ascending: true })
      .limit(200),
    supabase
      .from("tasks")
      .select("id, status, priority, assigned_to, due_at, created_at")
      .eq("tenant_id", ctx.tenantId)
      .order("created_at", { ascending: true })
      .limit(200),
    supabase
      .from("invoices")
      .select("amount, status, created_at")
      .eq("tenant_id", ctx.tenantId)
      .gte("created_at", monthStart.toISOString())
      .order("created_at", { ascending: true })
      .limit(200),
    supabase
      .from("compliance_items")
      .select("id, category, title, description, status, last_checked, due_date")
      .eq("tenant_id", ctx.tenantId)
      .order("due_date", { ascending: true })
      .limit(200),
    supabase
      .from("departments")
      .select("id, name, code, description")
      .eq("tenant_id", ctx.tenantId)
      .order("name", { ascending: true })
      .limit(100),
    supabase.from("staff").select("id, department_id").eq("tenant_id", ctx.tenantId).limit(200),
    supabase
      .from("alerts")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", ctx.tenantId),
    supabase
      .from("fulfillment_queue")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", ctx.tenantId),
    supabase
      .from("fulfillment_alerts")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", ctx.tenantId),
    supabase.from("beds").select("*", { count: "exact", head: true }).eq("tenant_id", ctx.tenantId),
  ]);

  const profiles = ((profilesResult.data ?? []) as ProfileRow[]).filter(
    (profile) => !profile.is_super_admin,
  );
  const appointments = (appointmentsResult.data ?? []) as AppointmentRow[];
  const tasks = (tasksResult.data ?? []) as TaskRow[];
  const invoices = (invoicesResult.data ?? []) as InvoiceRow[];
  const complianceRows = (complianceResult.data ?? []) as ComplianceRow[];
  const departments = (departmentsResult.data ?? []) as DepartmentRow[];
  const staffRows = (staffResult.data ?? []) as StaffRow[];

  if (profilesResult.error) warnings.push("profiles");
  if (patientsResult.error) warnings.push("patients");
  if (appointmentsResult.error) warnings.push("appointments");
  if (tasksResult.error) warnings.push("tasks");
  if (invoicesResult.error) warnings.push("invoices");
  if (complianceResult.error) warnings.push("compliance");
  if (departmentsResult.error) warnings.push("departments");
  if (staffResult.error) warnings.push("staff");
  if (alertsResult.error) warnings.push("alerts");
  if (fulfillmentQueueResult.error) warnings.push("fulfillment queue");
  if (fulfillmentAlertsResult.error) warnings.push("fulfillment alerts");
  if (bedsResult.error) warnings.push("beds");

  const appointmentsTodayCount = appointments.filter((appointment) => {
    if (!appointment.scheduled_at) {
      return false;
    }

    const scheduledAt = new Date(appointment.scheduled_at);
    return scheduledAt >= todayStart && scheduledAt < todayEnd;
  }).length;

  let paidRevenue = 0;
  let pendingRevenue = 0;
  let overdueRevenue = 0;
  let overdueInvoiceCount = 0;

  for (const invoice of invoices) {
    const amount = invoice.amount ?? 0;
    const status = invoice.status?.toLowerCase();

    if (status === "paid") {
      paidRevenue += amount;
    } else if (status === "overdue") {
      overdueRevenue += amount;
      overdueInvoiceCount += 1;
    } else {
      pendingRevenue += amount;
    }
  }

  const invoiceTotal = paidRevenue + pendingRevenue + overdueRevenue;
  const averageInvoiceValue = invoices.length > 0 ? invoiceTotal / invoices.length : 0;
  const collectionRate = invoiceTotal > 0 ? Math.round((paidRevenue / invoiceTotal) * 100) : 0;

  const openTaskCount = tasks.filter(
    (task) => task.status !== "completed" && task.status !== "cancelled",
  ).length;

  const alertCount = (alertsResult.count ?? 0) + (fulfillmentAlertsResult.count ?? 0);

  const personaMembers = new Map<PersonaKey, ProfileRow[]>();
  for (const persona of PERSONA_ORDER) {
    personaMembers.set(persona.key, []);
  }

  for (const profile of profiles) {
    const persona = normalizePersona(profile);
    if (persona) {
      personaMembers.get(persona)?.push(profile);
    }
  }

  const personas: PersonaReportingStat[] = PERSONA_ORDER.map((persona) => {
    const members = personaMembers.get(persona.key) ?? [];
    const workload =
      persona.key === "provider"
        ? appointments.filter(
            (appointment) =>
              appointment.status !== "completed" && appointment.status !== "cancelled",
          ).length
        : persona.key === "facilities"
          ? tasks.filter((task) => task.status !== "completed" && task.status !== "cancelled")
              .length
          : persona.key === "fulfillment"
            ? (fulfillmentQueueResult.count ?? 0)
            : openTaskCount;
    const throughput =
      persona.key === "provider"
        ? appointments.filter((appointment) => appointment.status === "completed").length
        : persona.key === "facilities"
          ? tasks.filter((task) => task.status === "completed").length
          : persona.key === "fulfillment"
            ? Math.max(
                0,
                (fulfillmentQueueResult.count ?? 0) - (fulfillmentAlertsResult.count ?? 0),
              )
            : profiles.length;
    const backlog = Math.max(0, workload - throughput);
    const serviceLevel =
      workload > 0 ? Math.max(0, Math.min(100, Math.round((throughput / workload) * 100))) : 100;

    return {
      key: persona.key,
      label: persona.label,
      members: members.length,
      workload,
      throughput,
      backlog,
      serviceLevel,
    };
  });

  const staffByDepartment = new Map<string, number>();
  for (const staffMember of staffRows) {
    if (!staffMember.department_id) {
      continue;
    }

    staffByDepartment.set(
      staffMember.department_id,
      (staffByDepartment.get(staffMember.department_id) ?? 0) + 1,
    );
  }

  const appointmentByDepartment = new Map<string, number>();
  for (const appointment of appointments) {
    if (!appointment.department_id) {
      continue;
    }

    appointmentByDepartment.set(
      appointment.department_id,
      (appointmentByDepartment.get(appointment.department_id) ?? 0) + 1,
    );
  }

  const departmentsStats: DepartmentReportingStat[] = departments.map((department) => {
    const appointmentCount = appointmentByDepartment.get(department.id) ?? 0;
    const staffCount = staffByDepartment.get(department.id) ?? 0;
    const patientLoad = appointmentCount;
    const occupancy = Math.min(100, appointmentCount * 10 + staffCount * 5);

    return {
      id: department.id,
      name: department.name ?? "Unknown department",
      code: department.code ?? "N/A",
      description: department.description ?? null,
      staffCount,
      appointmentCount,
      patientLoad,
      occupancy,
      revenue: null,
      complianceRisk: null,
    };
  });

  const complianceItems = complianceRows.map((item) => ({
    id: item.id,
    category: item.category ?? "General",
    title: item.title ?? "Untitled",
    description: item.description ?? null,
    status: item.status ?? "pending_review",
    lastChecked: item.last_checked ?? item.due_date ?? todayStart.toISOString(),
    dueDate: item.due_date ?? todayStart.toISOString(),
  }));

  const compliant = complianceItems.filter((item) => item.status === "compliant").length;
  const nonCompliant = complianceItems.filter((item) => item.status === "non_compliant").length;
  const pending = complianceItems.filter(
    (item) => item.status !== "compliant" && item.status !== "non_compliant",
  ).length;
  const dueSoon = complianceItems.filter((item) => {
    const dueDate = new Date(item.dueDate);
    return dueDate >= todayStart && dueDate <= dueSoonCutoff;
  }).length;
  const critical = complianceItems.filter((item) => item.status === "non_compliant").length;

  const appointmentsSeries = accumulateSeries(
    appointments.map((appointment) => ({
      createdAt: appointment.scheduled_at,
      value: 1,
    })),
  );
  const revenueSeries = accumulateSeries(
    invoices.map((invoice) => ({
      createdAt: invoice.created_at,
      value: invoice.amount ?? 0,
    })),
  );
  const tasksSeries = accumulateSeries(
    tasks.map((task) => ({
      createdAt: task.created_at ?? task.due_at,
      value: 1,
    })),
  );

  return {
    generatedAt: new Date().toISOString(),
    overview: {
      patientCount: patientsResult.count ?? 0,
      appointmentsTodayCount,
      staffCount: profiles.length,
      revenueThisMonth: paidRevenue,
      openTaskCount,
      alertCount,
      fulfillmentQueueCount: fulfillmentQueueResult.count ?? 0,
      occupancyCount: bedsResult.count ?? 0,
    },
    personas,
    departments: departmentsStats,
    financial: {
      paidRevenue,
      pendingRevenue,
      overdueRevenue,
      overdueInvoiceCount,
      averageInvoiceValue,
      collectionRate,
    },
    compliance: {
      total: complianceItems.length,
      compliant,
      nonCompliant,
      pending,
      dueSoon,
      critical,
      items: complianceItems,
    },
    trends: {
      appointments: appointmentsSeries,
      revenue: revenueSeries,
      tasks: tasksSeries,
    },
    warning:
      warnings.length > 0 ? `Some statistics could not be loaded: ${warnings.join(", ")}.` : null,
  };
}
