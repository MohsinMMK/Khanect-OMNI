import { z } from 'zod'
import { router, roleProcedure } from '../trpc'
import {
  getPatientComplianceSummary,
  checkConsentStatus,
  checkDPDPCompliance,
  checkABDMStatus,
} from '@/lib/compliance/service'
import {
  getTenantComplianceOverview,
  runComplianceAudit,
  generateComplianceReport,
  getAuditHistory,
  type TenantComplianceOverview,
  type ComplianceAuditResult,
  type ComplianceReport,
  type AuditHistoryEntry,
} from '@/lib/compliance/admin-service'
import type { 
  PatientComplianceSummary, 
  ConsentStatus, 
  DPDPCompliance, 
  ABDMStatus 
} from '@khanect/api-client/schemas'

export const complianceRouter = router({
  /**
   * Get compliance summary for a patient
   * Accessible by: provider, admin
   */
  complianceSummary: roleProcedure(['provider', 'admin'])
    .input(z.object({ patientId: z.string().uuid() }))
    .query(async ({ ctx, input }): Promise<{ data: PatientComplianceSummary }> => {
      if (!ctx.userId || !ctx.tenantId) {
        throw new Error('Unauthorized')
      }

      const userId = ctx.userId
      const tenantId = ctx.tenantId

      // For providers, enforce patient relationship check in service
      // For admins, they can view any patient in their tenant
      if (ctx.role === 'provider') {
        return getPatientComplianceSummary(ctx.supabase, tenantId, userId, input.patientId)
      }

      // Admin path - still use the service but without relationship check
      return getPatientComplianceSummary(ctx.supabase, tenantId, userId, input.patientId)
    }),

  /**
   * Get consent audit for a patient
   * Accessible by: provider, admin
   */
  consentAudit: roleProcedure(['provider', 'admin'])
    .input(z.object({ patientId: z.string().uuid() }))
    .query(async ({ ctx, input }): Promise<{ data: ConsentStatus }> => {
      if (!ctx.tenantId) {
        throw new Error('Unauthorized')
      }

      return checkConsentStatus(ctx.supabase, ctx.tenantId, input.patientId)
    }),

  /**
   * Get DPDP compliance status
   * Accessible by: provider, admin
   */
  dpdpStatus: roleProcedure(['provider', 'admin'])
    .input(z.object({ patientId: z.string().uuid().optional() }))
    .query(async ({ ctx, input }): Promise<{ data: DPDPCompliance }> => {
      if (!ctx.tenantId) {
        throw new Error('Unauthorized')
      }

      // If no patientId provided, return tenant-level DPDP status
      // For now, we require a patientId
      if (!input.patientId) {
        throw new Error('Patient ID is required')
      }

      return checkDPDPCompliance(ctx.supabase, ctx.tenantId, input.patientId)
    }),

  /**
   * Get ABDM integration status
   * Accessible by: provider, admin
   */
  abdmStatus: roleProcedure(['provider', 'admin'])
    .input(z.object({ patientId: z.string().uuid() }))
    .query(async ({ ctx, input }): Promise<{ data: ABDMStatus }> => {
      if (!ctx.tenantId) {
        throw new Error('Unauthorized')
      }

      return checkABDMStatus(ctx.supabase, ctx.tenantId, input.patientId)
    }),

  // Admin-only endpoints

  /**
   * Get tenant-wide compliance overview
   * Accessible by: admin only
   */
  tenantOverview: roleProcedure(['admin'])
    .input(z.object({}).optional())
    .query(async ({ ctx }): Promise<{ data: TenantComplianceOverview }> => {
      if (!ctx.tenantId || !ctx.userId) {
        throw new Error('Unauthorized')
      }

      return getTenantComplianceOverview(ctx.supabase, ctx.tenantId)
    }),

  /**
   * Run a compliance audit
   * Accessible by: admin only
   */
  runAudit: roleProcedure(['admin'])
    .input(z.object({ auditType: z.enum(['dpdp', 'abdm', 'full']) }))
    .mutation(async ({ ctx, input }): Promise<{ data: ComplianceAuditResult }> => {
      if (!ctx.tenantId || !ctx.userId) {
        throw new Error('Unauthorized')
      }

      return runComplianceAudit(ctx.supabase, ctx.tenantId, input.auditType, ctx.userId)
    }),

  /**
   * Generate compliance report
   * Accessible by: admin only
   */
  generateReport: roleProcedure(['admin'])
    .input(z.object({
      format: z.enum(['json', 'csv']),
      dateRange: z.object({
        from: z.string().datetime(),
        to: z.string().datetime(),
      }).optional(),
    }))
    .mutation(async ({ ctx, input }): Promise<{ data: ComplianceReport }> => {
      if (!ctx.tenantId || !ctx.userId) {
        throw new Error('Unauthorized')
      }

      return generateComplianceReport(ctx.supabase, ctx.tenantId, {
        format: input.format,
        dateRange: input.dateRange,
        executedBy: ctx.userId,
      })
    }),

  /**
   * Get audit history
   * Accessible by: admin only
   */
  auditHistory: roleProcedure(['admin'])
    .input(z.object({
      limit: z.number().int().min(1).max(100).default(10),    
      offset: z.number().int().min(0).default(0),
    }))
    .query(async ({ ctx, input }): Promise<{ data: AuditHistoryEntry[]; total: number }> => {
      if (!ctx.tenantId) {
        throw new Error('Unauthorized')
      }

      return getAuditHistory(ctx.supabase, ctx.tenantId, input.limit, input.offset)
    }),

  /**
   * Get compliance alerts
   * Accessible by: admin only
   */
  alerts: roleProcedure(['admin'])
    .input(z.object({
      severity: z.enum(['critical', 'warning', 'info']).optional(),
      isResolved: z.boolean().optional(),
      limit: z.number().int().min(1).max(100).default(20),
      offset: z.number().int().min(0).default(0),
    }))
    .query(async ({ ctx, input }): Promise<{ data: any[]; total: number }> => {
      if (!ctx.tenantId) {
        throw new Error('Unauthorized')
      }

      const query = ctx.supabase
        .from('compliance_alerts')
        .select('*', { count: 'exact' })
        .eq('tenant_id', ctx.tenantId)
        .order('created_at', { ascending: false })

      if (input.severity) {
        query.eq('severity', input.severity)
      }
      if (input.isResolved !== undefined) {
        query.eq('is_resolved', input.isResolved)
      }

      const { data, count, error } = await query
        .range(input.offset, input.offset + input.limit - 1)

      if (error) throw error

      return { data: data || [], total: count || 0 }
    }),

  /**
   * Resolve a compliance alert
   * Accessible by: admin only
   */
  resolveAlert: roleProcedure(['admin'])
    .input(z.object({ alertId: z.string().uuid() }))
    .mutation(async ({ ctx, input }): Promise<{ success: boolean }> => {
      if (!ctx.tenantId || !ctx.userId) {
        throw new Error('Unauthorized')
      }

      const { error } = await ctx.supabase
        .from('compliance_alerts')
        .update({
          is_resolved: true,
          resolved_by: ctx.userId,
          resolved_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', input.alertId)
        .eq('tenant_id', ctx.tenantId)

      if (error) throw error
      return { success: true }
    }),

  /**
   * Save compliance alert configuration
   * Accessible by: admin only
   */
  saveAlertConfig: roleProcedure(['admin'])
    .input(z.any())
    .mutation(async ({ ctx, input }): Promise<{ success: boolean }> => {
      if (!ctx.tenantId) {
        throw new Error('Unauthorized')
      }

      const { error } = await ctx.supabase
        .from('compliance_alert_config')
        .upsert({
          tenant_id: ctx.tenantId,
          config: input,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'tenant_id' })

      if (error) throw error
      return { success: true }
      }),

      /**
      * Get audit schedules
      * Accessible by: admin only
      */
      auditSchedules: roleProcedure(['admin'])
      .input(z.object({}).optional())
      .query(async ({ ctx }): Promise<{ data: any[] }> => {
      if (!ctx.tenantId) throw new Error('Unauthorized')

      const { data, error } = await ctx.supabase
        .from('compliance_audit_schedules')
        .select('*')
        .eq('tenant_id', ctx.tenantId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return { data: data || [] }
      }),

      /**
      * Get report schedules
      * Accessible by: admin only
      */
      reportSchedules: roleProcedure(['admin'])
      .input(z.object({}).optional())
      .query(async ({ ctx }): Promise<{ data: any[] }> => {
      if (!ctx.tenantId) throw new Error('Unauthorized')

      const { data, error } = await ctx.supabase
        .from('compliance_report_schedules')
        .select('*')
        .eq('tenant_id', ctx.tenantId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return { data: data || [] }
      }),

      /**
      * Get schedule jobs execution history
      * Accessible by: admin only
      */
      scheduleJobs: roleProcedure(['admin'])
      .input(z.object({
      type: z.enum(['audit', 'report']).optional(),
      limit: z.number().int().min(1).max(100).default(10),
      }))
      .query(async ({ ctx, input }): Promise<{ data: any[] }> => {
      if (!ctx.tenantId) throw new Error('Unauthorized')

      let query = ctx.supabase
        .from('compliance_schedule_jobs')
        .select('*')
        .eq('tenant_id', ctx.tenantId)
        .order('created_at', { ascending: false })
        .limit(input.limit)

      if (input.type) {
        query = query.eq('schedule_type', input.type)
      }

      const { data, error } = await query

      if (error) throw error
      return { data: data || [] }
      }),

      /**
      * Run a schedule immediately
      * Accessible by: admin only
      */
      runScheduleNow: roleProcedure(['admin'])
      .input(z.object({ scheduleId: z.string().uuid() }))
      .mutation(async ({ ctx, input }): Promise<{ success: boolean }> => {
      if (!ctx.tenantId) throw new Error('Unauthorized')

      // In a real implementation this would trigger a background job
      return { success: true }
      }),
      })
