/**
 * Factory for mobile runtime adapters.
 *
 * Eliminates duplication between mobile-patient and mobile-staff by
 * accepting injected dependencies (supabase client, tenant resolver,
 * tRPC client) and returning a fully-wired `DataLayerRuntime`.
 */
function mapEvent(e) {
    return {
        id: e.id,
        providerId: e.provider_id ?? '',
        patientId: e.patient_id ?? undefined,
        scheduledAt: e.starts_at,
        durationMinutes: 30,
        status: e.status ?? 'scheduled',
        reason: e.title || undefined,
        notes: e.notes ?? undefined,
    };
}
export function createMobileRuntime(deps) {
    return {
        tenant: {
            async getSession() {
                try {
                    const { data: { user } } = await deps.auth.getUser();
                    if (!user)
                        return null;
                    const tenantId = await deps.getTenantId();
                    if (!tenantId)
                        return null;
                    const role = user.user_metadata?.role ?? deps.defaultRole;
                    return {
                        tenantId,
                        userId: user.id,
                        tenant: {
                            id: tenantId,
                            name: user.user_metadata?.tenant_name ?? 'Hospital',
                            slug: user.user_metadata?.tenant_slug ?? tenantId,
                        },
                        profile: {
                            id: user.id,
                            fullName: user.user_metadata?.full_name,
                            role,
                            isSuperAdmin: false,
                        },
                    };
                }
                catch {
                    return null;
                }
            },
        },
        schedule: {
            async listWindow(input) {
                const result = await deps.listEvents({
                    from: input.from,
                    to: input.to,
                    provider_id: input.providerId,
                    patient_id: input.patientId,
                });
                const rows = deps.eventFilter ? result.data.filter(deps.eventFilter) : result.data;
                const events = rows.map(mapEvent);
                return { events };
            },
            async listFormOptions(_tenantId) {
                return { patients: [], providers: [] };
            },
            async setStatus(input) {
                const result = await deps.setEventStatus({ id: input.id, status: input.status });
                return {
                    id: result.data.id ?? input.id,
                    providerId: '',
                    scheduledAt: result.data.scheduled_at ?? new Date().toISOString(),
                    durationMinutes: 30,
                    status: input.status,
                };
            },
        },
    };
}
