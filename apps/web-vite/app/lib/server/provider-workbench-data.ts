/**
 * Server-only provider workbench data helpers.
 *
 * Queries are explicitly tenant-scoped as defense-in-depth alongside RLS.
 */

import type {
  AlertsListInput,
  AlertsListResponse,
  AlertSeverity,
  MobileAlert,
  Task,
  TaskListInput,
  TaskListResponse,
  TaskPriority,
  TaskStatus,
} from "@khanect/data-layer";

import { createRequestSupabaseServerClient } from "../supabase/request.server";

const ADMIN_ROLES = new Set(["admin", "tenant_admin", "super_admin"]);
const TASK_STATUSES = new Set<TaskStatus>(["pending", "in_progress", "completed", "cancelled"]);
const TASK_PRIORITIES = new Set<TaskPriority>(["low", "medium", "high", "urgent"]);
const ALERT_SEVERITIES = new Set<AlertSeverity>(["low", "medium", "high", "urgent"]);

interface TaskRow {
  id: string;
  tenant_id: string;
  assigned_to: string | null;
  created_by: string | null;
  title: string;
  description: string | null;
  priority: string | null;
  status: string | null;
  due_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string | null;
}

interface AlertTaskRow {
  id: string;
  priority: string | null;
  title: string;
  description: string | null;
  due_at: string | null;
  created_at: string;
}

interface ComplianceAlertRow {
  id: string;
  alert_type: string;
  severity: string | null;
  title: string;
  message: string | null;
  patient_id: string | null;
  is_resolved: boolean | null;
  created_at: string;
}

interface ProviderWorkbenchParams<TInput> {
  tenantId: string;
  profileId: string;
  role: string | null | undefined;
  input: TInput;
}

type ProviderTaskParams = ProviderWorkbenchParams<TaskListInput>;
type ProviderAlertParams = ProviderWorkbenchParams<AlertsListInput>;

function normalizeToken(value: string | null | undefined): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

function isAdminRole(role: string | null | undefined) {
  return ADMIN_ROLES.has(normalizeToken(role));
}

function normalizeTaskStatus(status: string | null): TaskStatus {
  const normalized = normalizeToken(status);
  return TASK_STATUSES.has(normalized as TaskStatus) ? (normalized as TaskStatus) : "pending";
}

function normalizeTaskPriority(priority: string | null): TaskPriority {
  const normalized = normalizeToken(priority);
  return TASK_PRIORITIES.has(normalized as TaskPriority) ? (normalized as TaskPriority) : "medium";
}

function normalizeComplianceSeverity(severity: string | null): AlertSeverity {
  switch (normalizeToken(severity)) {
    case "critical":
      return "urgent";
    case "warning":
      return "high";
    case "info":
      return "medium";
    default:
      return "medium";
  }
}

function normalizeAlertSeverity(severity: string | null): AlertSeverity {
  const normalized = normalizeToken(severity);
  return ALERT_SEVERITIES.has(normalized as AlertSeverity)
    ? (normalized as AlertSeverity)
    : normalizeComplianceSeverity(severity);
}

function mapTask(row: TaskRow): Task {
  return {
    id: row.id,
    tenant_id: row.tenant_id,
    assigned_to: row.assigned_to ?? "",
    created_by: row.created_by ?? "",
    title: row.title,
    description: row.description,
    priority: normalizeTaskPriority(row.priority),
    status: normalizeTaskStatus(row.status),
    due_at: row.due_at,
    completed_at: row.completed_at,
    created_at: row.created_at,
    updated_at: row.updated_at ?? row.created_at,
  };
}

function mapComplianceAlert(row: ComplianceAlertRow): MobileAlert {
  return {
    id: `compliance-${row.id}`,
    type: normalizeToken(row.alert_type) || "compliance",
    severity: normalizeComplianceSeverity(row.severity),
    title: row.title,
    description: row.message ?? "Compliance alert requires review.",
    createdAt: row.created_at,
    entityId: row.patient_id ?? row.id,
    entityType: row.patient_id ? "patient" : "compliance",
  };
}

function mapTaskAlert(row: AlertTaskRow): MobileAlert {
  const priority = normalizeTaskPriority(row.priority);
  return {
    id: `task-${row.id}`,
    type: priority === "urgent" ? "urgent_task" : "high_priority_task",
    severity: priority === "urgent" ? "urgent" : "high",
    title: row.title,
    description: row.description ?? "Assigned clinical task requires attention.",
    createdAt: row.due_at ?? row.created_at,
    entityId: row.id,
    entityType: "task",
  };
}

function sortAlerts(left: MobileAlert, right: MobileAlert) {
  const severityRank: Record<AlertSeverity, number> = {
    urgent: 0,
    high: 1,
    medium: 2,
    low: 3,
  };
  const rankDiff = severityRank[left.severity] - severityRank[right.severity];
  if (rankDiff !== 0) return rankDiff;
  return right.createdAt.localeCompare(left.createdAt);
}

export async function fetchTenantProviderTasks({
  tenantId,
  profileId,
  role,
  input,
}: ProviderTaskParams): Promise<TaskListResponse> {
  if (!tenantId) {
    throw new Error("tenantId is required for provider task queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const limit = input?.limit ?? 20;
  const offset = input?.offset ?? 0;

  let query = supabase
    .from("tasks")
    .select(
      "id, tenant_id, assigned_to, created_by, title, description, priority, status, due_at, completed_at, created_at, updated_at",
    )
    .eq("tenant_id", tenantId)
    .order("due_at", { ascending: true });

  if (!isAdminRole(role)) {
    query = query.eq("assigned_to", profileId);
  } else if (input?.assigned_to) {
    query = query.eq("assigned_to", input.assigned_to);
  }

  if (input?.status) {
    query = query.eq("status", input.status);
  }

  if (input?.priority) {
    query = query.eq("priority", input.priority);
  }

  const { data, error } = await query.limit(500);
  const rows = error ? [] : ((data ?? []) as TaskRow[]);
  const tasks = rows.map(mapTask);
  const pagedTasks = tasks.slice(offset, offset + limit);

  return {
    data: pagedTasks,
    total: tasks.length,
    offset,
    limit,
  };
}

export async function fetchTenantProviderAlerts({
  tenantId,
  profileId,
  role,
  input,
}: ProviderAlertParams): Promise<AlertsListResponse> {
  if (!tenantId) {
    throw new Error("tenantId is required for provider alert queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const limit = input?.limit ?? 20;
  const offset = input?.offset ?? 0;

  const complianceQuery = supabase
    .from("compliance_alerts")
    .select("id, alert_type, severity, title, message, patient_id, is_resolved, created_at")
    .eq("tenant_id", tenantId)
    .eq("is_resolved", false)
    .order("created_at", { ascending: false });

  let taskQuery = supabase
    .from("tasks")
    .select("id, priority, title, description, due_at, created_at")
    .eq("tenant_id", tenantId)
    .in("priority", ["high", "urgent"])
    .in("status", ["pending", "in_progress"])
    .order("due_at", { ascending: true });

  if (!isAdminRole(role)) {
    taskQuery = taskQuery.eq("assigned_to", profileId);
  }

  const [complianceResult, taskResult] = await Promise.all([
    complianceQuery.limit(200),
    taskQuery.limit(200),
  ]);

  const alerts = [
    ...(taskResult.error ? [] : ((taskResult.data ?? []) as AlertTaskRow[]).map(mapTaskAlert)),
    ...(complianceResult.error
      ? []
      : ((complianceResult.data ?? []) as ComplianceAlertRow[]).map(mapComplianceAlert)),
  ]
    .filter((alert) =>
      input?.severity ? alert.severity === normalizeAlertSeverity(input.severity) : true,
    )
    .sort(sortAlerts);

  return {
    data: alerts.slice(offset, offset + limit),
    total: alerts.length,
  };
}
