/**
 * Reports API Client
 * 
 * Generated from OpenAPI spec (Phase 05 contracts)
 * Base path: /api/v1/reports
 * 
 * @module lib/api/clients/reports
 */

import type { ApiClient } from '../client';
import type { PaginationParams, PaginatedResponse } from '../types';

// ============================================================================
// Report Types
// ============================================================================

/** Report category */
export type ReportCategory = 
  | 'clinical' 
  | 'financial' 
  | 'operational' 
  | 'administrative' 
  | 'compliance';

/** Report format */
export type ReportFormat = 'json' | 'csv' | 'pdf' | 'excel';

/** Report schedule frequency */
export type ReportFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

/** Saved report entity */
export interface SavedReport {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  category: ReportCategory;
  parameters: Record<string, unknown>;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  lastRunAt?: string;
}

/** Report run result */
export interface ReportRunResult {
  id: string;
  reportId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: string;
  completedAt?: string;
  downloadUrl?: string;
  expiresAt?: string;
  rowCount?: number;
  errorMessage?: string;
}

/** Scheduled report */
export interface ScheduledReport {
  id: string;
  tenantId: string;
  reportId: string;
  name: string;
  frequency: ReportFrequency;
  recipients: string[];
  nextRunAt?: string;
  lastRunAt?: string;
  isActive: boolean;
  createdAt: string;
}

/** Patient demographics report */
export interface PatientDemographicsReport {
  totalPatients: number;
  newPatientsThisMonth: number;
  ageDistribution: Array<{
    range: string;
    count: number;
    percentage: number;
  }>;
  genderDistribution: Array<{
    gender: string;
    count: number;
    percentage: number;
  }>;
  bloodGroupDistribution: Array<{
    bloodGroup: string;
    count: number;
  }>;
  topConditions: Array<{
    condition: string;
    count: number;
  }>;
}

/** Appointment analytics report */
export interface AppointmentAnalyticsReport {
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  noShowAppointments: number;
  completionRate: number;
  averageWaitTimeMinutes: number;
  appointmentsByDay: Array<{
    date: string;
    count: number;
  }>;
  appointmentsByDepartment: Array<{
    department: string;
    count: number;
  }>;
  topProviders: Array<{
    providerId: string;
    providerName: string;
    appointmentCount: number;
  }>;
}

/** Revenue report */
export interface RevenueReport {
  period: {
    from: string;
    to: string;
  };
  totalRevenue: number;
  totalInvoices: number;
  averageInvoiceValue: number;
  revenueByService: Array<{
    service: string;
    revenue: number;
    percentage: number;
  }>;
  revenueByDay: Array<{
    date: string;
    revenue: number;
  }>;
  outstandingAmount: number;
  collectionRate: number;
}

/** Operational metrics report */
export interface OperationalMetricsReport {
  bedOccupancyRate: number;
  averageLengthOfStay: number;
  emergencyVisits: number;
  surgeryCount: number;
  pharmacyOrders: number;
  labTestsConducted: number;
  departmentUtilization: Array<{
    department: string;
    utilizationRate: number;
  }>;
}

/** Dashboard summary */
export interface DashboardSummary {
  patients: {
    total: number;
    admitted: number;
    outpatients: number;
    newToday: number;
  };
  appointments: {
    today: number;
    upcoming: number;
    completed: number;
    cancelled: number;
  };
  revenue: {
    today: number;
    thisWeek: number;
    thisMonth: number;
    outstanding: number;
  };
  inventory: {
    totalItems: number;
    lowStock: number;
    outOfStock: number;
  };
  tasks: {
    pending: number;
    inProgress: number;
    completed: number;
    overdue: number;
  };
}

/** Query parameters for listing reports */
export interface ListReportsParams extends PaginationParams {
  category?: ReportCategory;
  q?: string;
}

/** Request to create saved report */
export interface CreateSavedReportRequest {
  name: string;
  description?: string;
  category: ReportCategory;
  parameters: Record<string, unknown>;
}

/** Request to schedule report */
export interface ScheduleReportRequest {
  reportId: string;
  name: string;
  frequency: ReportFrequency;
  recipients: string[];
}

/** Request to run report */
export interface RunReportRequest {
  reportId: string;
  format?: ReportFormat;
  parameters?: Record<string, unknown>;
}

/** Date range for reports */
export interface DateRangeParams {
  from: string;
  to: string;
}

// ============================================================================
// Reports API Client
// ============================================================================

/**
 * Reports API client factory
 * 
 * @param client - The base API client instance
 * @returns Reports API methods
 * 
 * @example
 * ```typescript
 * const api = createApiClient(supabase);
 * const reportsApi = createReportsApi(api);
 * 
 * // Get dashboard summary
 * const { data } = await reportsApi.dashboard.summary();
 * ```
 */
export function createReportsApi(client: ApiClient) {
  const BASE_PATH = '/reports';

  return {
    // ========================================================================
    // Dashboard Operations
    // ========================================================================
    
    dashboard: {
      /**
       * Get dashboard summary
       * 
       * @returns Dashboard summary data
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.dashboard.summary();
       * if (data) {
       *   console.log(`Today's appointments: ${data.appointments.today}`);
       *   console.log(`Today's revenue: ${data.revenue.today}`);
       * }
       * ```
       */
      async summary() {
        return client.get<DashboardSummary>(`${BASE_PATH}/dashboard/summary`);
      },
    },

    // ========================================================================
    // Patient Reports
    // ========================================================================
    
    patients: {
      /**
       * Get patient demographics report
       * 
       * @returns Patient demographics report
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.patients.demographics();
       * ```
       */
      async demographics(params?: DateRangeParams) {
        return client.get<PatientDemographicsReport>(`${BASE_PATH}/patients/demographics`,
          params ? { params: params as unknown as Record<string, string | number | boolean | null | undefined> } : undefined
        );
      },
    },

    // ========================================================================
    // Appointment Reports
    // ========================================================================
    
    appointments: {
      /**
       * Get appointment analytics report
       * 
       * @param params - Date range parameters
       * @returns Appointment analytics report
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.appointments.analytics({
       *   from: '2026-02-01',
       *   to: '2026-02-28'
       * });
       * ```
       */
      async analytics(params: DateRangeParams) {
        return client.get<AppointmentAnalyticsReport>(`${BASE_PATH}/appointments/analytics`, {
          params: params as unknown as Record<string, string | number | boolean | null | undefined>,
        });
      },
    },

    // ========================================================================
    // Revenue Reports
    // ========================================================================
    
    revenue: {
      /**
       * Get revenue report
       * 
       * @param params - Date range parameters
       * @returns Revenue report
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.revenue.summary({
       *   from: '2026-02-01',
       *   to: '2026-02-28'
       * });
       * ```
       */
      async summary(params: DateRangeParams) {
        return client.get<RevenueReport>(`${BASE_PATH}/revenue`, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
      },
    },

    // ========================================================================
    // Operational Reports
    // ========================================================================
    
    operational: {
      /**
       * Get operational metrics report
       * 
       * @param params - Date range parameters
       * @returns Operational metrics report
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.operational.metrics({
       *   from: '2026-02-01',
       *   to: '2026-02-28'
       * });
       * ```
       */
      async metrics(params: DateRangeParams) {
        return client.get<OperationalMetricsReport>(`${BASE_PATH}/operational/metrics`, {
          params: params as unknown as Record<string, string | number | boolean | null | undefined>,
        });
      },
    },

    // ========================================================================
    // Saved Reports Management
    // ========================================================================
    
    saved: {
      /**
       * List saved reports
       * 
       * @param params - Query parameters
       * @returns Paginated list of saved reports
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.saved.list({ category: 'clinical' });
       * ```
       */
      async list(params?: ListReportsParams) {
        return client.get<PaginatedResponse<SavedReport>>(`${BASE_PATH}/saved`, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
      },

      /**
       * Get a saved report
       * 
       * @param reportId - The report ID
       * @returns Saved report
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.saved.get('rep_123');
       * ```
       */
      async get(reportId: string) {
        return client.get<SavedReport>(`${BASE_PATH}/saved/${reportId}`);
      },

      /**
       * Create a saved report
       * 
       * @param data - Report data
       * @returns Created report
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.saved.create({
       *   name: 'Monthly Patient Summary',
       *   category: 'clinical',
       *   parameters: { month: '2026-02' }
       * });
       * ```
       */
      async create(data: CreateSavedReportRequest) {
        return client.post<SavedReport>(`${BASE_PATH}/saved`, data);
      },

      /**
       * Update a saved report
       * 
       * @param reportId - The report ID
       * @param data - Updated report data
       * @returns Updated report
       * 
       * @example
       * ```typescript
       * await reportsApi.saved.update('rep_123', {
       *   name: 'Updated Report Name'
       * });
       * ```
       */
      async update(reportId: string, data: Partial<CreateSavedReportRequest>) {
        return client.patch<SavedReport>(`${BASE_PATH}/saved/${reportId}`, data);
      },

      /**
       * Delete a saved report
       * 
       * @param reportId - The report ID
       * @returns void
       * 
       * @example
       * ```typescript
       * await reportsApi.saved.delete('rep_123');
       * ```
       */
      async delete(reportId: string) {
        return client.delete<void>(`${BASE_PATH}/saved/${reportId}`);
      },

      /**
       * Run a saved report
       * 
       * @param request - Run report request
       * @returns Report run result
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.saved.run({
       *   reportId: 'rep_123',
       *   format: 'pdf'
       * });
       * ```
       */
      async run(request: RunReportRequest) {
        return client.post<ReportRunResult>(`${BASE_PATH}/saved/run`, request);
      },
    },

    // ========================================================================
    // Scheduled Reports
    // ========================================================================
    
    scheduled: {
      /**
       * List scheduled reports
       * 
       * @returns Array of scheduled reports
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.scheduled.list();
       * ```
       */
      async list() {
        return client.get<ScheduledReport[]>(`${BASE_PATH}/scheduled`);
      },

      /**
       * Schedule a report
       * 
       * @param data - Schedule data
       * @returns Scheduled report
       * 
       * @example
       * ```typescript
       * const { data } = await reportsApi.scheduled.create({
       *   reportId: 'rep_123',
       *   name: 'Weekly Summary',
       *   frequency: 'weekly',
       *   recipients: ['admin@hospital.com']
       * });
       * ```
       */
      async create(data: ScheduleReportRequest) {
        return client.post<ScheduledReport>(`${BASE_PATH}/scheduled`, data);
      },

      /**
       * Update a scheduled report
       * 
       * @param scheduleId - The schedule ID
       * @param data - Updated schedule data
       * @returns Updated scheduled report
       * 
       * @example
       * ```typescript
       * await reportsApi.scheduled.update('sch_123', {
       *   frequency: 'monthly'
       * });
       * ```
       */
      async update(scheduleId: string, data: Partial<ScheduleReportRequest>) {
        return client.patch<ScheduledReport>(`${BASE_PATH}/scheduled/${scheduleId}`, data);
      },

      /**
       * Delete a scheduled report
       * 
       * @param scheduleId - The schedule ID
       * @returns void
       * 
       * @example
       * ```typescript
       * await reportsApi.scheduled.delete('sch_123');
       * ```
       */
      async delete(scheduleId: string) {
        return client.delete<void>(`${BASE_PATH}/scheduled/${scheduleId}`);
      },
    },
  };
}

/** Type for the Reports API client */
export type ReportsApi = ReturnType<typeof createReportsApi>;
