/**
 * Web runtime adapter for `@khanect/data-layer`.
 *
 * Implements `DataLayerRuntime` by delegating to TanStack Start server
 * functions defined in `../server-fns/`. This keeps the shared hooks in
 * `@khanect/data-layer` completely surface-agnostic; only this file knows
 * about Start's `createServerFn` API.
 */

import type { DataLayerRuntime, ScheduleWindowResult, BillingSummary } from "@khanect/data-layer";
import type {
  TenantSession,
  ScheduleFormOptions,
  ScheduleEvent,
  ScheduleWindowInput,
  ScheduleSetStatusInput,
  FacilitiesJobListInput,
  FacilitiesAlertListInput,
  FacilitiesHistoryListInput,
  FacilitiesJobListResult,
  FacilitiesAlertListResult,
  FacilitiesHistoryListResult,
  PatientListResult,
  PatientListInput,
  PatientDetail,
  PatientRecordDetail,
  PatientMedicationsListResult,
  PatientVital,
  PatientClinicalNote,
  PatientDiagnosis,
  PatientMedication,
  CreatePatientVitalInput,
  CreatePatientClinicalNoteInput,
  CreatePatientDiagnosisInput,
  CreatePatientMedicationInput,
  UpdatePatientInput,
  UpdatePatientDiagnosisInput,
  UpdatePatientClinicalNoteInput,
  StaffListResult,
  StaffListInput,
  FulfillmentQueueListInput,
  FulfillmentInventoryListInput,
  FulfillmentAlertListInput,
  AdjustStockInput,
  CreateQueueItemInput,
  UpdateQueueItemStatusInput,
  AcknowledgeAlertInput,
  TaskListInput,
  AlertsListInput,
  PatientDocument,
  CreatePatientDocumentInput,
  Appointment,
  CreateAppointmentInput,
} from "@khanect/data-layer";
import {
  listScheduleWindowServerFn,
  listScheduleFormOptionsServerFn,
  setScheduleEventStatusServerFn,
  createAppointmentServerFn,
} from "../server-fns/schedule";
import { listTasksServerFn } from "../server-fns/tasks";
import { listAlertsServerFn } from "../server-fns/alerts";
import {
  listFacilitiesJobsServerFn,
  listFacilitiesAlertsServerFn,
  listFacilitiesHistoryServerFn,
} from "../server-fns/facilities";
import { listWardsServerFn } from "../server-fns/wards";
import {
  admitPatientServerFn,
  dischargePatientServerFn,
  updateBedStatusServerFn,
} from "../server-fns/inpatient";
import {
  listPatientsServerFn,
  getPatientByIdServerFn,
  getPatientRecordByIdServerFn,
  listPatientMedicationsServerFn,
  recordPatientVitalServerFn,
  addPatientClinicalNoteServerFn,
  updatePatientClinicalNoteServerFn,
  addPatientDiagnosisServerFn,
  updatePatientDiagnosisServerFn,
  prescribeMedicationServerFn,
  updatePatientServerFn,
  uploadPatientDocumentServerFn,
  getPatientDocumentSignedUrlServerFn,
} from "../server-fns/patients";
import { listStaffServerFn } from "../server-fns/staff";
import { listBillingServerFn, getPatientBillingSummaryServerFn } from "../server-fns/billing";
import { listComplianceServerFn, getComplianceSummaryServerFn } from "../server-fns/compliance";
import { listDocumentsServerFn } from "../server-fns/documents";
import { getDashboardStatsServerFn } from "../server-fns/statistics";
import {
  listFulfillmentBoardServerFn,
  listFulfillmentQueueServerFn,
  listFulfillmentInventoryServerFn,
  listFulfillmentAlertsServerFn,
  listExpiringItemsServerFn,
  createQueueItemServerFn,
  updateQueueItemStatusServerFn,
  acknowledgeAlertServerFn,
  adjustStockServerFn,
} from "../server-fns/fulfillment";
import { queryAiServerFn, streamAiServerFn } from "../server-fns/ai";
import { getDashboardLayoutServerFn, saveDashboardLayoutServerFn } from "../server-fns/dashboard";
import {
  listLabPanelsServerFn,
  listPatientLabResultsServerFn,
  createLabOrderServerFn,
  enterLabResultServerFn,
  approveLabResultsServerFn,
  getLabOrderResultsServerFn,
} from "../server-fns/lab";
import {
  getBedOccupancyForecastServerFn,
  getRevenueLeakageServerFn,
  getVoiceEscalationMetricsServerFn,
} from "../server-fns/analytics";
import {
  listReferralsServerFn,
  getReferralServerFn,
  createReferralServerFn,
  updateReferralStatusServerFn,
  listNetworkHospitalsServerFn,
} from "../server-fns/referrals";
import {
  getNetworkOccupancyServerFn,
  getNetworkRevenueServerFn,
  getNetworkSatisfactionServerFn,
} from "../server-fns/network";
import {
  getPatientConsentsServerFn,
  getAuditLogsServerFn,
  getComplianceReportsServerFn,
  getAnonymizationJobsServerFn,
  createConsentServerFn,
  updateConsentServerFn,
  generateReportServerFn,
  createAnonymizationJobServerFn,
} from "../server-fns/compliance-extended";
import {
  getHealthTimelineServerFn,
  getAppointmentRemindersServerFn,
  createReminderServerFn,
  updateReminderServerFn,
  deleteReminderServerFn,
  getHealthEducationServerFn,
} from "../server-fns/engagement";
import {
  listClaimsServerFn,
  getClaimServerFn,
  createClaimServerFn,
  updateClaimServerFn,
  updateClaimStatusServerFn,
  uploadClaimDocumentServerFn,
} from "../server-fns/claims";

function matchInvoiceStatus(
  rawStatus: string,
  balanceDue: number,
): "paid" | "cancelled" | "pending" | "overdue" {
  switch (rawStatus) {
    case "paid":
      return "paid";
    case "cancelled":
      return "cancelled";
    default:
      return balanceDue > 0 ? "pending" : "overdue";
  }
}

/**
 * Creates a `DataLayerRuntime` adapter for the web-vite surface.
 *
 * The adapter bridges the shared data-layer hooks to TanStack Start server
 * functions. Each method maps exactly one server function call; no local
 * transport logic lives here.
 *
 * @example
 * ```tsx
 * const runtime = createWebRuntime()
 * const { data: session } = useTenantSessionQuery(runtime)
 * ```
 */
export function createWebRuntime(): DataLayerRuntime {
  return {
    tenant: {
      async getSession(): Promise<TenantSession | null> {
        const { getBrowserTenantSession } = await import("../auth/browser-session");
        return getBrowserTenantSession();
      },
    },
    ai: {
      async query(input) {
        return queryAiServerFn({ data: input });
      },
      async stream(input) {
        return streamAiServerFn({ data: input });
      },
    },
    schedule: {
      async listWindow(input: ScheduleWindowInput): Promise<ScheduleWindowResult> {
        const result = await listScheduleWindowServerFn({
          data: input,
        });
        // Map from server-local ScheduleEventItem to data-layer ScheduleEvent.
        // Extra fields (patientName, startTime, endTime, dayIndex) are intentionally
        // dropped here as the contracts type does not include them.
        return {
          events: result.events.map(
            (e): ScheduleEvent => ({
              id: e.id,
              kind: e.kind,
              providerId: e.providerId,
              patientId: e.patientId ?? undefined,
              scheduledAt: e.scheduledAt,
              durationMinutes: e.durationMinutes,
              status: e.status as ScheduleEvent["status"],
              reason: e.reason ?? undefined,
              notes: e.notes ?? undefined,
            }),
          ),
          warning: result.warning ?? undefined,
          truncated: result.truncated,
        };
      },

      async listFormOptions(_tenantId: string): Promise<ScheduleFormOptions> {
        // tenantId is ignored at call time because tenantFunctionMiddleware
        // derives tenant context from the session server-side. The parameter
        // exists on the interface so callers can pass the session tenantId
        // for cache-key purposes via scheduleFormOptionsQueryOptions().
        const result = await listScheduleFormOptionsServerFn();
        return {
          patients: result.patients,
          providers: result.providers,
          warning: result.warning ?? undefined,
        };
      },

      async setStatus(input: ScheduleSetStatusInput): Promise<ScheduleEvent> {
        await setScheduleEventStatusServerFn({ data: input });
        // The server function returns { success: true }. We echo back the
        // input shape as a minimal reconciled event so callers can do
        // optimistic cache invalidation if needed.
        return {
          id: input.id,
          providerId: "",
          scheduledAt: new Date().toISOString(),
          durationMinutes: 30,
          status: input.status,
        };
      },
    },
    facilities: {
      async listJobs(input?: FacilitiesJobListInput): Promise<FacilitiesJobListResult> {
        return listFacilitiesJobsServerFn({ data: input ?? {} });
      },
      async listAlerts(input?: FacilitiesAlertListInput): Promise<FacilitiesAlertListResult> {
        return listFacilitiesAlertsServerFn({ data: input ?? {} });
      },
      async listHistory(input?: FacilitiesHistoryListInput): Promise<FacilitiesHistoryListResult> {
        return listFacilitiesHistoryServerFn({ data: input ?? {} });
      },
    },
    patients: {
      async list(input: PatientListInput = {}): Promise<PatientListResult> {
        return listPatientsServerFn({ data: input });
      },
      async getById(id: string): Promise<PatientDetail> {
        return getPatientByIdServerFn({ data: { id } });
      },
      async getRecord(id: string): Promise<PatientRecordDetail> {
        return getPatientRecordByIdServerFn({ data: { id } });
      },
      async listMedications(patientId: string): Promise<PatientMedicationsListResult> {
        return listPatientMedicationsServerFn({ data: { id: patientId } });
      },
      async recordVital(input: CreatePatientVitalInput): Promise<PatientVital> {
        return recordPatientVitalServerFn({ data: input });
      },
      async addClinicalNote(input: CreatePatientClinicalNoteInput): Promise<PatientClinicalNote> {
        return addPatientClinicalNoteServerFn({ data: input });
      },
      async updateClinicalNote(
        input: UpdatePatientClinicalNoteInput,
      ): Promise<PatientClinicalNote> {
        return updatePatientClinicalNoteServerFn({ data: input });
      },
      async addDiagnosis(input: CreatePatientDiagnosisInput): Promise<PatientDiagnosis> {
        return addPatientDiagnosisServerFn({ data: input });
      },
      async updateDiagnosis(input: UpdatePatientDiagnosisInput): Promise<PatientDiagnosis> {
        return updatePatientDiagnosisServerFn({ data: input });
      },
      async prescribeMedication(input: CreatePatientMedicationInput): Promise<PatientMedication> {
        return prescribeMedicationServerFn({ data: input });
      },
      async markMedicationAdministered(): Promise<PatientMedication> {
        throw new Error("markMedicationAdministered not supported on web runtime");
      },
      async updatePatient(input: UpdatePatientInput): Promise<PatientDetail> {
        return updatePatientServerFn({ data: input });
      },
      uploadDocument: (input: CreatePatientDocumentInput): Promise<PatientDocument> =>
        uploadPatientDocumentServerFn({ data: input }),
      getDocumentSignedUrl: (documentId: string) =>
        getPatientDocumentSignedUrlServerFn({ data: { documentId } }),
    },
    appointments: {
      async create(input: CreateAppointmentInput): Promise<Appointment> {
        return createAppointmentServerFn({ data: input });
      },
    },
    staff: {
      async list(input: StaffListInput = {}): Promise<StaffListResult> {
        return listStaffServerFn({ data: input });
      },
    },
    billing: {
      async list() {
        const result = await listBillingServerFn();
        return result.invoices.map((invoice) => {
          const status: "paid" | "cancelled" | "pending" | "overdue" = matchInvoiceStatus(
            invoice.status,
            invoice.balance_due,
          );
          return {
            id: invoice.id,
            patientName: invoice.patient_name,
            description: invoice.notes ?? undefined,
            amount: invoice.total_amount / 100,
            status,
            createdAt: invoice.created_at,
          };
        });
      },
      async summary(patientId: string): Promise<BillingSummary> {
        const result = await getPatientBillingSummaryServerFn({ data: { patientId } });
        return {
          patient_id: patientId,
          display_name: "",
          current_balance: result.balanceDue,
          total_invoiced: result.totalInvoiced,
          total_paid: result.totalPaid,
          invoices: result.invoices.map((inv) => ({
            id: inv.id,
            invoice_number: inv.invoice_number,
            invoice_date: inv.invoice_date,
            due_date: inv.due_date,
            total_amount: inv.total_amount,
            amount_paid: inv.amount_paid,
            balance_due: inv.balance_due,
            status: inv.status as BillingSummary["invoices"][number]["status"],
            currency: inv.currency,
          })),
          payments: [],
          summary: "",
          disclaimer: "",
        };
      },
    },
    compliance: {
      async list() {
        const result = await listComplianceServerFn();
        return result.items.map((item) => ({
          ...item,
          status: item.status as "compliant" | "non_compliant" | "pending_review",
          description: item.description ?? undefined,
        }));
      },
      async summary(patientId: string) {
        return getComplianceSummaryServerFn({ data: { patientId } });
      },
    },
    documents: {
      async list() {
        const result = await listDocumentsServerFn();
        return result.documents.map(
          (document: {
            id: string;
            name: string;
            type: string;
            patientId?: string | null;
            uploadedBy: string;
            createdAt: string;
            sizeBytes: number;
          }) => ({
            ...document,
            type: document.type as
              | "pdf"
              | "image"
              | "lab_report"
              | "prescription"
              | "consent_form"
              | "other",
            patientId: document.patientId ?? undefined,
          }),
        );
      },
    },
    statistics: {
      async getOverview() {
        const result = await getDashboardStatsServerFn();
        return {
          patientCount: result.overview.patientCount,
          appointmentsTodayCount: result.overview.appointmentsTodayCount,
          staffCount: result.overview.staffCount,
          revenueThisMonth: result.overview.revenueThisMonth ?? undefined,
        };
      },
    },
    fulfillment: {
      async getBoard(_tenantId: string) {
        return listFulfillmentBoardServerFn();
      },
      async listQueue(_tenantId: string, input: FulfillmentQueueListInput = {}) {
        return listFulfillmentQueueServerFn({ data: input });
      },
      async listInventory(_tenantId: string, input: FulfillmentInventoryListInput = {}) {
        return listFulfillmentInventoryServerFn({ data: input });
      },
      async listAlerts(_tenantId: string, input: FulfillmentAlertListInput = {}) {
        return listFulfillmentAlertsServerFn({ data: input });
      },
      async listExpiringItems(_tenantId: string, input: FulfillmentInventoryListInput = {}) {
        return listExpiringItemsServerFn({ data: input });
      },
      async adjustStock(input: AdjustStockInput) {
        return adjustStockServerFn({ data: input });
      },
      async createQueueItem(input: CreateQueueItemInput) {
        const result = await createQueueItemServerFn({ data: input });
        return result as import("@khanect/data-layer").FulfillmentQueueItem;
      },
      async updateQueueItemStatus(input: UpdateQueueItemStatusInput) {
        return updateQueueItemStatusServerFn({ data: input });
      },
      async acknowledgeAlert(input: AcknowledgeAlertInput) {
        return acknowledgeAlertServerFn({ data: input });
      },
    },
    tasks: {
      async list(input?: TaskListInput) {
        return listTasksServerFn({ data: input });
      },
      async update() {
        throw new Error("tasks.update not supported on web runtime");
      },
    },
    wards: {
      async list(input) {
        return listWardsServerFn({ data: input ?? {} });
      },
    },
    inpatient: {
      async admit(input) {
        return admitPatientServerFn({ data: input });
      },
      async discharge(input) {
        return dischargePatientServerFn({ data: input });
      },
      async updateBedStatus(input) {
        const result = await updateBedStatusServerFn({ data: input });
        return { success: result.success };
      },
    },
    alerts: {
      async list(input?: AlertsListInput) {
        const items = await listAlertsServerFn({ data: input });
        return {
          data: items.map((item) => ({
            id: item.id,
            type: item.source,
            severity: item.severity as "high" | "low" | "medium" | "urgent",
            title: item.title,
            description: item.message ?? "",
            createdAt: item.created_at,
            entityId: "",
            entityType: "",
          })),
          total: items.length,
        };
      },
    },
    lab: {
      async listPanels() {
        return listLabPanelsServerFn();
      },
      async listPatientResults(patientId: string) {
        return listPatientLabResultsServerFn({ data: { patientId } });
      },
      async createOrder(input) {
        return createLabOrderServerFn({ data: input });
      },
      async enterResult(input) {
        return enterLabResultServerFn({ data: input });
      },
      async approveResults(input) {
        return approveLabResultsServerFn({ data: input });
      },
      async getOrderResults(input) {
        return getLabOrderResultsServerFn({ data: { fulfillmentItemId: input.fulfillmentItemId } });
      },
    },
    analytics: {
      async getBedOccupancyForecast() {
        return getBedOccupancyForecastServerFn();
      },
      async getRevenueLeakage() {
        return getRevenueLeakageServerFn();
      },
      async getVoiceEscalationMetrics() {
        return getVoiceEscalationMetricsServerFn();
      },
    },
    referrals: {
      async list(direction?: string) {
        return listReferralsServerFn({ data: { direction } });
      },
      async get(id: string) {
        return getReferralServerFn({ data: { id } });
      },
      async create(input) {
        return createReferralServerFn({ data: input });
      },
      async updateStatus(id: string, input) {
        return updateReferralStatusServerFn({ data: { id, input } });
      },
    },
    claims: {
      async list(criteria) {
        return listClaimsServerFn({ data: criteria });
      },
      async get(id) {
        return getClaimServerFn({ data: { id } });
      },
      async create(input) {
        return createClaimServerFn({ data: input });
      },
      async update(id, input) {
        return updateClaimServerFn({ data: { id, input } });
      },
      async updateStatus(id, input) {
        return updateClaimStatusServerFn({ data: { id, input } });
      },
      async uploadDocument(id, input) {
        return uploadClaimDocumentServerFn({ data: { id, input } });
      },
    },
    network: {
      async listHospitals() {
        return listNetworkHospitalsServerFn();
      },
      async getOccupancy() {
        return getNetworkOccupancyServerFn();
      },
      async getRevenue() {
        return getNetworkRevenueServerFn();
      },
      async getSatisfaction() {
        return getNetworkSatisfactionServerFn();
      },
    },
    engagement: {
      async getHealthTimeline(patientId: string) {
        return getHealthTimelineServerFn({ data: { patientId } });
      },
      async getReminders(patientId: string) {
        return getAppointmentRemindersServerFn({ data: { patientId } });
      },
      async getHealthEducation(input = {}) {
        return getHealthEducationServerFn({ data: input });
      },
      async createReminder(input) {
        return createReminderServerFn({ data: input });
      },
      async updateReminder(id: string, input) {
        return updateReminderServerFn({ data: { id, input } });
      },
      async deleteReminder(id: string) {
        return deleteReminderServerFn({ data: { id } });
      },
    },
    complianceExtended: {
      async getPatientConsents(patientId: string) {
        return getPatientConsentsServerFn({ data: { patientId } });
      },
      async getAuditLogs(input = {}) {
        return getAuditLogsServerFn({ data: input });
      },
      async getComplianceReports(_tenantId: string) {
        return getComplianceReportsServerFn();
      },
      async getAnonymizationJobs(_tenantId: string) {
        return getAnonymizationJobsServerFn();
      },
      async createConsent(input) {
        return createConsentServerFn({ data: input });
      },
      async updateConsent(id: string, input) {
        return updateConsentServerFn({ data: { id, input } });
      },
      async generateReport(input) {
        return generateReportServerFn({ data: input });
      },
      async createAnonymizationJob(input) {
        return createAnonymizationJobServerFn({ data: input });
      },
    },
    shifts: {
      async list() {
        return { data: [] } as any;
      },
      async clockIn(id: string) {
        return { id, status: "in_progress" } as any;
      },
      async clockOut(id: string) {
        return { id, status: "completed" } as any;
      },
    },
    dashboardLayout: {
      async get() {
        return getDashboardLayoutServerFn();
      },
      async update(input) {
        return saveDashboardLayoutServerFn({ data: input });
      },
    },
  };
}
