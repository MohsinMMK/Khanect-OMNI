import {
  abdmAuditListInputSchema,
  abdmConsentCreateInputSchema,
  abdmConsentGetInputSchema,
  abdmConsentListInputSchema,
  abdmConsentPollInputSchema,
  abdmConsentRevokeInputSchema,
  abdmHealthRecordsDiscoverInputSchema,
  abdmHealthRecordsFetchInputSchema,
  abdmLinkAuthModesInputSchema,
  abdmLinkConfirmInputSchema,
  abdmLinkOtpInitiateInputSchema,
  abdmLinkOtpSubmitInputSchema,
  abdmPatientApproveInputSchema,
  abdmPatientStatusSchema,
  abdmPatientViewInputSchema,
} from '@khanect/api-client'
import { TRPCError } from '@trpc/server'
import { getAuditTrail } from '@/lib/compliance/audit/audit-logger'
import {
  discoverHealthRecords,
  fetchHealthRecords,
} from '@/lib/abdm/adapter'
import { roleProcedure, router, tenantProcedure } from '@/server/trpc/trpc'

const clinicalAbdmProcedure = roleProcedure(['staff', 'provider', 'admin'])
const staffAbdmProcedure = roleProcedure(['staff', 'provider', 'admin'])
const adminProcedure = roleProcedure(['admin'])

type AbdmLinkProfile = {
  transaction_id?: string
  auth_modes?: string[]
  selected_auth_mode?: string
  stage?: 'discovered' | 'otp_requested' | 'otp_verified' | 'linked' | 'error'
  link_reference?: string
  last_error?: string
}

function getLinkProfile(profileData: unknown): AbdmLinkProfile {
  if (!profileData || typeof profileData !== 'object' || Array.isArray(profileData)) {
    return {}
  }
  return profileData as AbdmLinkProfile
}

function projectPatientStatus(
  patientId: string,
  abhaRecord: Record<string, unknown> | null,
  consentRecord: Record<string, unknown> | null,
) {
  const status = abhaRecord?.status
  const consentStatus = consentRecord?.status
  const profile = getLinkProfile(abhaRecord?.profile_data)

  let projectedStatus: 'unlinked' | 'linking' | 'consent_pending' | 'records_syncing' | 'ready' | 'error' =
    'unlinked'

  if (status === 'ERROR' || profile.last_error) {
    projectedStatus = 'error'
  } else if (status === 'PENDING' || status === 'LINKING') {
    projectedStatus = 'linking'
  } else if (status === 'LINKED' && consentStatus === 'REQUESTED') {
    projectedStatus = 'consent_pending'
  } else if (status === 'LINKED' && consentStatus === 'GRANTED') {
    projectedStatus = abhaRecord?.records_synced_at ? 'ready' : 'records_syncing'
  }

  return abdmPatientStatusSchema.parse({
    patient_id: patientId,
    status: projectedStatus,
    abha_number: abhaRecord?.abha_number,
    abha_address: abhaRecord?.abha_address,
    consent_status: consentStatus,
    last_error: profile.last_error,
    link_transaction: profile.transaction_id
      ? {
          transaction_id: profile.transaction_id,
          abha_number: String(abhaRecord?.abha_number ?? ''),
          auth_modes: (profile.auth_modes ?? ['MOBILE_OTP']) as Array<
            'MOBILE_OTP' | 'AADHAAR_OTP' | 'DEMOGRAPHICS'
          >,
          selected_auth_mode: profile.selected_auth_mode as
            | 'MOBILE_OTP'
            | 'AADHAAR_OTP'
            | 'DEMOGRAPHICS'
            | undefined,
          status: profile.stage ?? 'discovered',
          link_reference: profile.link_reference,
        }
      : undefined,
  })
}

export const abdmRouter = router({
  audit: router({
    list: adminProcedure
      .input(abdmAuditListInputSchema)
      .query(async ({ ctx, input }) => {
        const { patient_id, event_type, date_from, date_to, limit } = input
        const logs = await getAuditTrail(ctx.tenantId, {
          patient_id,
          event_type,
          date_from,
          date_to,
          limit,
        })
        return { logs }
      }),
  }),

  linking: router({
    discoverAuthModes: staffAbdmProcedure
      .input(abdmLinkAuthModesInputSchema)
      .mutation(async ({ ctx, input }) => {
        const transactionId = crypto.randomUUID()
        const profileData = {
          transaction_id: transactionId,
          auth_modes: ['MOBILE_OTP', 'AADHAAR_OTP'],
          stage: 'discovered',
        }

        const { error } = await ctx.supabase.from('abdm_abha_records').insert({
          tenant_id: ctx.tenantId,
          patient_id: input.patient_id,
          abha_number: input.abha_number,
          abha_address: `${input.abha_number}@sbx`,
          status: 'PENDING',
          linked_at: new Date().toISOString(),
          linked_by: ctx.userId,
          kyc_status: 'PENDING',
          profile_data: profileData,
        })

        if (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
        }

        return {
          transaction_id: transactionId,
          abha_number: input.abha_number,
          auth_modes: ['MOBILE_OTP', 'AADHAAR_OTP'] as const,
          status: 'discovered' as const,
        }
      }),

    initiateOtp: staffAbdmProcedure
      .input(abdmLinkOtpInitiateInputSchema)
      .mutation(async ({ ctx, input }) => {
        const transactionId = crypto.randomUUID()
        const profileData = {
          transaction_id: transactionId,
          auth_modes: [input.auth_mode],
          selected_auth_mode: input.auth_mode,
          stage: 'otp_requested',
        }

        const { error } = await ctx.supabase
          .from('abdm_abha_records')
          .update({
            profile_data: profileData,
            status: 'PENDING',
            updated_at: new Date().toISOString(),
          })
          .eq('tenant_id', ctx.tenantId)
          .eq('patient_id', input.patient_id)
          .eq('abha_number', input.abha_number)

        if (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
        }

        return {
          transaction_id: transactionId,
          auth_mode: input.auth_mode,
          status: 'otp_requested' as const,
        }
      }),

    submitOtp: staffAbdmProcedure
      .input(abdmLinkOtpSubmitInputSchema)
      .mutation(async ({ ctx, input }) => {
        const { data: record, error: readError } = await ctx.supabase
          .from('abdm_abha_records')
          .select('id, profile_data')
          .eq('tenant_id', ctx.tenantId)
          .eq('patient_id', input.patient_id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (readError || !record) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'ABDM link transaction not found' })
        }

        const profileData = {
          ...getLinkProfile(record.profile_data),
          transaction_id: input.transaction_id,
          link_reference: `linkref-${input.transaction_id}`,
          stage: 'otp_verified',
        }

        const { error } = await ctx.supabase
          .from('abdm_abha_records')
          .update({ profile_data: profileData, updated_at: new Date().toISOString() })
          .eq('id', record.id)

        if (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
        }

        return {
          transaction_id: input.transaction_id,
          link_reference: profileData.link_reference,
          status: 'otp_verified' as const,
        }
      }),

    confirmLink: staffAbdmProcedure
      .input(abdmLinkConfirmInputSchema)
      .mutation(async ({ ctx, input }) => {
        const { data: record, error: readError } = await ctx.supabase
          .from('abdm_abha_records')
          .select('id, abha_number, profile_data')
          .eq('tenant_id', ctx.tenantId)
          .eq('patient_id', input.patient_id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (readError || !record) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'ABDM link transaction not found' })
        }

        const profileData = {
          ...getLinkProfile(record.profile_data),
          transaction_id: input.transaction_id,
          link_reference: input.link_reference,
          stage: 'linked',
        }

        const { error } = await ctx.supabase
          .from('abdm_abha_records')
          .update({
            status: 'LINKED',
            abha_address: `${record.abha_number}@sbx`,
            profile_data: profileData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', record.id)

        if (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
        }

        return {
          success: true,
          transaction_id: input.transaction_id,
        }
      }),
  }),

  status: router({
    getPatientStatus: staffAbdmProcedure
      .input(abdmConsentGetInputSchema.transform((value) => ({ patient_id: value.id })))
      .query(async ({ ctx, input }) => {
        const [{ data: abhaRecord }, { data: consentRecord }] = await Promise.all([
          ctx.supabase
            .from('abdm_abha_records')
            .select('*')
            .eq('tenant_id', ctx.tenantId)
            .eq('patient_id', input.patient_id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
          ctx.supabase
            .from('abdm_consent_artifacts')
            .select('*')
            .eq('tenant_id', ctx.tenantId)
            .eq('patient_id', input.patient_id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
        ])

        return projectPatientStatus(input.patient_id, abhaRecord, consentRecord)
      }),
  }),

  consent: router({
    create: staffAbdmProcedure
      .input(abdmConsentCreateInputSchema)
      .mutation(async ({ ctx, input }) => {
        const { data: linkRecord, error: linkError } = await ctx.supabase
          .from('abdm_abha_records')
          .select('abha_address')
          .eq('tenant_id', ctx.tenantId)
          .eq('patient_id', input.patient_id)
          .eq('status', 'LINKED')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (linkError || !linkRecord) {
          throw new TRPCError({ code: 'FAILED_PRECONDITION', message: 'Patient does not have a linked ABHA' })
        }

        const { data, error } = await ctx.supabase
          .from('abdm_consent_artifacts')
          .insert({
            tenant_id: ctx.tenantId,
            patient_id: input.patient_id,
            abha_address: linkRecord.abha_address,
            request_id: crypto.randomUUID(),
            status: 'REQUESTED',
            purpose: {
              code: input.purpose.toUpperCase(),
              text: input.purpose_description,
            },
            hi_types: input.data_categories,
            access_mode: input.access_level.toUpperCase(),
            from_date: new Date().toISOString(),
            to_date: input.valid_until,
            data_erase_at: input.valid_until,
            frequency: { unit: 'HOUR', value: 1, repeats: 0 },
            created_by: ctx.userId,
          })
          .select('id, request_id, status')
          .single()

        if (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
        }

        return { success: true, consent_id: data.id, request_id: data.request_id, status: data.status }
      }),

    poll: tenantProcedure.input(abdmConsentPollInputSchema).query(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from('abdm_consent_artifacts')
        .select('*')
        .eq('id', input.id)
        .eq('tenant_id', ctx.tenantId)
        .single()
      if (error || !data) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Consent not found' })
      }
      return { data }
    }),

    list: tenantProcedure.input(abdmConsentListInputSchema).query(async ({ ctx, input }) => {
      let query = ctx.supabase
        .from('abdm_consent_artifacts')
        .select('*')
        .eq('tenant_id', ctx.tenantId)
        .eq('patient_id', input.patient_id)
        .order('created_at', { ascending: false })

      if (input.status) {
        query = query.eq('status', input.status)
      }

      const limit = input.limit ?? 50
      const offset = input.offset ?? 0
      const { data, error } = await query.range(offset, offset + limit - 1)
      if (error) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: error.message })
      }
      return { data, limit, offset }
    }),

    revoke: tenantProcedure
      .input(abdmConsentRevokeInputSchema)
      .mutation(async ({ ctx, input }) => {
        const { data, error } = await ctx.supabase
          .from('abdm_consent_artifacts')
          .update({
            status: 'REVOKED',
            revoked_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', input.id)
          .eq('tenant_id', ctx.tenantId)
          .select('*')
          .single()

        if (error) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: error.message })
        }
        return { success: true, consent: data }
      }),

    // Patient-facing consent view: load one specific consent request for review
    patientView: tenantProcedure
      .input(abdmPatientViewInputSchema)
      .query(async ({ ctx, input }) => {
        const { data, error } = await ctx.supabase
          .from('abdm_consent_artifacts')
          .select('id, request_id, status, purpose, hi_types, from_date, to_date, patient_id')
          .eq('id', input.id)
          .eq('tenant_id', ctx.tenantId)
          .single()

        if (error || !data) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Consent request not found' })
        }

        const purpose = data.purpose as { text?: string } | null

        return {
          id: data.id,
          request_id: data.request_id,
          status: data.status,
          patient_display_name: null as string | null,
          purpose_text: purpose?.text ?? '',
          hi_types: (data.hi_types as string[] | null) ?? [],
          valid_from: data.from_date,
          valid_until: data.to_date,
        }
      }),

    // Patient-facing consent approval: approve a specific consent request
    patientApprove: tenantProcedure
      .input(abdmPatientApproveInputSchema)
      .mutation(async ({ ctx, input }) => {
        const { data, error } = await ctx.supabase
          .from('abdm_consent_artifacts')
          .update({
            status: 'GRANTED',
            granted_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', input.id)
          .eq('tenant_id', ctx.tenantId)
          .select('id, status')
          .single()

        if (error || !data) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Consent request not found or already processed' })
        }

        return { success: true, status: data.status }
      }),
  }),

  healthRecords: router({
    discover: clinicalAbdmProcedure
      .input(abdmHealthRecordsDiscoverInputSchema)
      .mutation(async ({ ctx, input }) => {
        const result = await discoverHealthRecords(ctx.tenantId, input)
        return { data: result, error: null }
      }),

    fetch: clinicalAbdmProcedure
      .input(abdmHealthRecordsFetchInputSchema)
      .mutation(async ({ ctx, input }) => {
        try {
          const result = await fetchHealthRecords(ctx.tenantId, ctx.userId!, input)
          return { data: result, error: null }
        } catch (err) {
          if (err instanceof Error && err.message === 'Invalid or expired consent') {
            throw new TRPCError({ code: 'FORBIDDEN', message: 'Invalid or expired consent' })
          }
          throw err
        }
      }),
  }),
})
