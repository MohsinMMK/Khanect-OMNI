import type {
  StatisticsReportData,
  StatisticsReportFilters,
} from "../../components/statistics/StatisticsReportsDashboard";

function escapeCsv(value: string | number | null | undefined) {
  const normalized = value == null ? "" : String(value);
  const escaped = normalized.replace(/"/g, '""');
  return `"${escaped}"`;
}

function buildRows(
  title: string,
  headers: string[],
  values: Array<Array<string | number | null | undefined>>,
) {
  return [[title], headers, ...values, []];
}

export function buildStatisticsCsv(data: StatisticsReportData, filters: StatisticsReportFilters) {
  const rows: Array<Array<string | number | null | undefined>> = [];

  rows.push(["Statistics & Reports Export"]);
  rows.push(["Generated At", data.generatedAt]);
  rows.push(["Date Range", filters.dateRange]);
  rows.push(["Persona", filters.persona]);
  rows.push(["Department", filters.department]);
  rows.push([]);

  rows.push(
    ...buildRows(
      "Overview KPIs",
      ["Label", "Value", "Delta", "Trend", "Note"],
      data.overview.kpis.map((item) => [item.label, item.value, item.delta, item.trend, item.note]),
    ),
  );

  rows.push(
    ...buildRows(
      "Overview Trends",
      ["Label", "Appointments", "Tasks", "Revenue", "Occupancy"],
      data.overview.trends.map((item) => [
        item.label,
        item.appointments,
        item.tasks,
        item.revenue,
        item.occupancy,
      ]),
    ),
  );

  rows.push(
    ...buildRows(
      "Personas",
      ["Key", "Label", "Workload", "Throughput", "Backlog", "SLA", "Status", "Highlight"],
      data.personas.map((item) => [
        item.key,
        item.label,
        item.workload,
        item.throughput,
        item.backlog,
        item.sla,
        item.status,
        item.highlight,
      ]),
    ),
  );

  rows.push(
    ...buildRows(
      "Departments",
      [
        "Name",
        "Code",
        "Occupancy",
        "Staff Count",
        "Patient Load",
        "Revenue",
        "Compliance Risk",
        "Trend",
      ],
      data.departments.map((item) => [
        item.name,
        item.code,
        item.occupancy,
        item.staffCount,
        item.patientLoad,
        item.revenue ?? "Unavailable",
        item.complianceRisk ?? "Unavailable",
        item.trend,
      ]),
    ),
  );

  rows.push(
    ...buildRows(
      "Financial Summary",
      [
        "Paid Revenue",
        "Pending Revenue",
        "Overdue Invoices",
        "Average Invoice Value",
        "Collection Rate",
      ],
      [
        [
          data.financial.paidRevenue,
          data.financial.pendingRevenue,
          data.financial.overdueInvoices,
          data.financial.averageInvoiceValue,
          data.financial.collectionRate,
        ],
      ],
    ),
  );

  rows.push(
    ...buildRows(
      "Compliance Summary",
      ["Compliant", "Non-Compliant", "Pending", "Due Soon", "Critical"],
      [
        [
          data.compliance.compliant,
          data.compliance.nonCompliant,
          data.compliance.pending,
          data.compliance.dueSoon,
          data.compliance.critical,
        ],
      ],
    ),
  );

  return rows.map((row) => row.map((cell) => escapeCsv(cell)).join(",")).join("\n");
}

export function downloadStatisticsFile(csv: string, filename: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function downloadStatisticsCsv(
  data: StatisticsReportData,
  filters: StatisticsReportFilters,
) {
  const csv = buildStatisticsCsv(data, filters);
  const stamp = new Date(data.generatedAt).toISOString().slice(0, 10);
  downloadStatisticsFile(csv, `statistics-report-${stamp}.csv`);
}
