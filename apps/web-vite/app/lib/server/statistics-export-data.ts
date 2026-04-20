import { buildStatisticsReportData } from "../statistics/reporting-view-model";
import { buildStatisticsCsv } from "../statistics/export";
import type { StatisticsReportFilters } from "../../components/statistics/StatisticsReportsDashboard";
import { fetchTenantDashboardStats, type StatisticsDataContext } from "./statistics-data";
import { createRequestSupabaseServerClient } from "../supabase/request.server";

type ReportHistoryRow = {
  id: string;
  report_type: string;
  format: string;
  generated_at: string;
  generated_by: string | null;
  period_start: string | null;
  period_end: string | null;
  file_size: number | null;
};

export type StatisticsReportHistoryRecord = {
  id: string;
  reportType: string;
  format: string;
  generatedAt: string;
  generatedBy: string | null;
  fileSize: number | null;
  periodLabel: string;
};

export type StatisticsExportResult = {
  history: StatisticsReportHistoryRecord;
  csv: string;
  filename: string;
};

function resolveDateRangeWindow(dateRange: string) {
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);

  switch (dateRange) {
    case "7d":
      start.setDate(start.getDate() - 6);
      break;
    case "90d":
      start.setDate(start.getDate() - 89);
      break;
    case "30d":
    default:
      start.setDate(start.getDate() - 29);
      break;
  }

  return {
    start,
    end,
  };
}

function formatDateOnly(value: Date | string | null) {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value.slice(0, 10);
  }

  return value.toISOString().slice(0, 10);
}

function formatPeriodLabel(periodStart: string | null, periodEnd: string | null) {
  if (periodStart && periodEnd) {
    return `${periodStart} to ${periodEnd}`;
  }

  return "Custom export";
}

function buildFilename(generatedAt: string) {
  return `statistics-report-${generatedAt.slice(0, 10)}.csv`;
}

function normalizeHistoryRow(row: ReportHistoryRow): StatisticsReportHistoryRecord {
  return {
    id: row.id,
    reportType: row.report_type,
    format: row.format,
    generatedAt: row.generated_at,
    generatedBy: row.generated_by,
    fileSize: row.file_size,
    periodLabel: formatPeriodLabel(row.period_start, row.period_end),
  };
}

export async function createStatisticsExport(input: {
  tenantId: string;
  userId: string;
  filters: StatisticsReportFilters;
  csv: string;
}): Promise<StatisticsReportHistoryRecord> {
  const supabase = await createRequestSupabaseServerClient();
  const window = resolveDateRangeWindow(input.filters.dateRange);

  const { data, error } = await supabase
    .from("report_history")
    .insert({
      tenant_id: input.tenantId,
      report_type: "statistics",
      format: "csv",
      generated_by: input.userId,
      period_start: formatDateOnly(window.start),
      period_end: formatDateOnly(window.end),
      file_size: Buffer.byteLength(input.csv, "utf8"),
    })
    .select(
      "id, report_type, format, generated_at, generated_by, period_start, period_end, file_size",
    )
    .single();

  if (error || !data) {
    throw new Error("Failed to persist statistics export");
  }

  return normalizeHistoryRow(data as ReportHistoryRow);
}

export async function listStatisticsReportHistory(input: {
  tenantId: string;
}): Promise<StatisticsReportHistoryRecord[]> {
  const supabase = await createRequestSupabaseServerClient();
  const { data, error } = await supabase
    .from("report_history")
    .select(
      "id, report_type, format, generated_at, generated_by, period_start, period_end, file_size",
    )
    .eq("tenant_id", input.tenantId)
    .eq("report_type", "statistics")
    .order("generated_at", { ascending: false })
    .limit(5);

  if (error) {
    throw new Error("Failed to load statistics report history");
  }

  return ((data ?? []) as ReportHistoryRow[]).map(normalizeHistoryRow);
}

export async function generateStatisticsExport(
  ctx: StatisticsDataContext & { filters: StatisticsReportFilters },
): Promise<StatisticsExportResult> {
  const stats = await fetchTenantDashboardStats(ctx);
  const reportData = buildStatisticsReportData(stats, ctx.filters);
  const csv = buildStatisticsCsv(reportData, ctx.filters);
  const history = await createStatisticsExport({
    tenantId: ctx.tenantId,
    userId: ctx.userId,
    filters: ctx.filters,
    csv,
  });

  return {
    history,
    csv,
    filename: buildFilename(history.generatedAt),
  };
}
