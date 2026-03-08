// Statistics page mock data - all deterministic (no Math.random)

// ─── Interfaces ──────────────────────────────────────────────

export interface KpiItem {
  label: string;
  value: string;
  change: number;
  trend: "up" | "down";
}

export interface OccupancyPoint {
  date: string;
  occupancy: number;
}

export interface PatientFlowPoint {
  date: string;
  admissions: number;
  discharges: number;
  transfers: number;
}

export interface WaitTimeItem {
  department: string;
  waitTime: number;
}

export interface DepartmentLoadItem {
  department: string;
  capacity: number;
  current: number;
}

export interface RevenuePoint {
  month: string;
  revenue: number;
  expenses: number;
}

export interface BillingData {
  pending: { count: number; amount: number };
  completed: { count: number; amount: number };
  overdue: { count: number; amount: number };
}

export interface CostPoint {
  month: string;
  staff: number;
  supplies: number;
  equipment: number;
  overhead: number;
}

export interface InsuranceSlice {
  name: string;
  value: number;
  color: string;
}

export interface OutcomesData {
  improved: number;
  stable: number;
  declined: number;
}

export interface ReadmissionPoint {
  month: string;
  rate: number;
  target: number;
}

export interface DiagnosisItem {
  name: string;
  count: number;
}

export interface TreatmentPoint {
  month: string;
  successRate: number;
}

// ─── Generators ──────────────────────────────────────────────

export function generateKpiData(): KpiItem[] {
  return [
    { label: "Total Patients", value: "1,284", change: 12.5, trend: "up" },
    { label: "Revenue", value: "$2.4M", change: 8.2, trend: "up" },
    { label: "Avg Stay", value: "4.2 days", change: -3.1, trend: "down" },
    { label: "Satisfaction", value: "94.7%", change: 2.3, trend: "up" },
  ];
}

export function generateOccupancyData(days = 14): OccupancyPoint[] {
  const occupancies = [78, 82, 85, 79, 88, 91, 87, 84, 90, 93, 86, 81, 77, 83];
  const baseDate = new Date(2026, 0, 24); // Jan 24, 2026
  return Array.from({ length: days }, (_, i) => ({
    date: new Date(baseDate.getTime() + i * 86400000)
      .toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    occupancy: occupancies[i % occupancies.length],
  }));
}

export function generatePatientFlowData(): PatientFlowPoint[] {
  const dates = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const admissions = [42, 38, 45, 40, 36, 28, 24];
  const discharges = [35, 40, 38, 42, 39, 30, 22];
  const transfers = [8, 5, 10, 7, 6, 4, 3];
  return dates.map((date, i) => ({
    date,
    admissions: admissions[i],
    discharges: discharges[i],
    transfers: transfers[i],
  }));
}

export function generateWaitTimesData(): WaitTimeItem[] {
  return [
    { department: "Emergency", waitTime: 34 },
    { department: "Surgery", waitTime: 52 },
    { department: "Pediatrics", waitTime: 22 },
    { department: "General Medicine", waitTime: 41 },
    { department: "ICU", waitTime: 18 },
  ];
}

export function generateDepartmentLoadData(): DepartmentLoadItem[] {
  return [
    { department: "Emergency", capacity: 60, current: 48 },
    { department: "Surgery", capacity: 30, current: 27 },
    { department: "Pediatrics", capacity: 40, current: 28 },
    { department: "General Medicine", capacity: 80, current: 65 },
    { department: "ICU", capacity: 20, current: 18 },
    { department: "Cardiology", capacity: 35, current: 24 },
    { department: "Oncology", capacity: 25, current: 19 },
  ];
}

export function generateRevenueData(months = 6): RevenuePoint[] {
  const labels = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
  const revenues = [380000, 420000, 395000, 450000, 410000, 440000];
  const expenses = [310000, 335000, 320000, 360000, 340000, 350000];
  return labels.slice(0, months).map((month, i) => ({
    month,
    revenue: revenues[i],
    expenses: expenses[i],
  }));
}

export function generateBillingData(): BillingData {
  return {
    pending: { count: 142, amount: 284000 },
    completed: { count: 1038, amount: 1870000 },
    overdue: { count: 37, amount: 89000 },
  };
}

export function generateCostData(): CostPoint[] {
  const months = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
  const staff = [185000, 190000, 188000, 195000, 192000, 198000];
  const supplies = [52000, 58000, 54000, 62000, 56000, 60000];
  const equipment = [38000, 42000, 35000, 55000, 40000, 45000];
  const overhead = [35000, 45000, 43000, 48000, 52000, 47000];
  return months.map((month, i) => ({
    month,
    staff: staff[i],
    supplies: supplies[i],
    equipment: equipment[i],
    overhead: overhead[i],
  }));
}

export function generateInsuranceData(): InsuranceSlice[] {
  return [
    { name: "Approved", value: 68, color: "var(--chart-series-4)" },
    { name: "Pending", value: 22, color: "var(--chart-series-2)" },
    { name: "Denied", value: 10, color: "var(--chart-series-1)" },
  ];
}

export function generateOutcomesData(): OutcomesData {
  return {
    improved: 742,
    stable: 389,
    declined: 53,
  };
}

export function generateReadmissionData(months = 6): ReadmissionPoint[] {
  const labels = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
  const rates = [6.2, 5.8, 5.4, 5.1, 4.9, 4.7];
  return labels.slice(0, months).map((month, i) => ({
    month,
    rate: rates[i],
    target: 5,
  }));
}

export function generateDiagnosisData(): DiagnosisItem[] {
  return [
    { name: "Hypertension", count: 186 },
    { name: "Type 2 Diabetes", count: 154 },
    { name: "Pneumonia", count: 112 },
    { name: "Heart Failure", count: 98 },
    { name: "COPD", count: 87 },
    { name: "Fractures", count: 76 },
    { name: "Asthma", count: 64 },
    { name: "UTI", count: 58 },
  ];
}

export function generateTreatmentData(): TreatmentPoint[] {
  const months = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
  const rates = [88.2, 89.5, 90.1, 89.8, 91.3, 92.0];
  return months.map((month, i) => ({
    month,
    successRate: rates[i],
  }));
}
