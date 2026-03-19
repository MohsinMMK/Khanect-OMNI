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
})
