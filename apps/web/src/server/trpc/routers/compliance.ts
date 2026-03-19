import { z } from 'zod'
import { router, roleProcedure } from '../trpc'
import {
  getPatientComplianceSummary,
  checkConsentStatus,
  checkDPDPCompliance,
  checkABDMStatus,
} from '@/lib/compliance/service'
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
})
