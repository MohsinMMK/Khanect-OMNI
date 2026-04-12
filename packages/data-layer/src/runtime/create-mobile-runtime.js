/**
 * Factory for mobile runtime adapters.
 *
 * Eliminates duplication between mobile-patient and mobile-staff by
 * accepting injected dependencies (supabase client, tenant resolver,
 * tRPC client) and returning a fully-wired `DataLayerRuntime`.
 *
 * All Phase 32 domain transport deps are optional so the factory is
 * backwards-compatible with app runtimes that wire only a subset.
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
function mapPatient(row) {
    return {
        id: row.id,
        first_name: row.first_name,
        last_name: row.last_name,
        date_of_birth: row.date_of_birth ?? undefined,
        phone: row.phone ?? undefined,
        created_at: row.created_at,
    };
}
function mapPatientDetail(row) {
    return {
        id: row.id,
        first_name: row.first_name,
        last_name: row.last_name,
        date_of_birth: row.date_of_birth ?? undefined,
        phone: row.phone ?? undefined,
        email: row.email ?? undefined,
        created_at: row.created_at,
        address: row.address ?? undefined,
        emergency_contact_name: row.emergency_contact_name ?? undefined,
        emergency_contact_phone: row.emergency_contact_phone ?? undefined,
        blood_group: row.blood_group ?? undefined,
        allergies: row.allergies ?? undefined,
        medical_history: row.medical_history ?? undefined,
        updated_at: row.updated_at,
        appointments: row.appointments?.map((a) => ({
            id: a.id,
            scheduled_at: a.scheduled_at,
            status: a.status,
            reason: a.reason ?? undefined,
            notes: a.notes ?? undefined,
        })),
        tasks: row.tasks?.map((t) => ({
            id: t.id,
            title: t.title,
            status: t.status,
            priority: t.priority,
            due_at: t.due_at ?? undefined,
        })),
        currentBed: row.currentBed ?? undefined,
    };
}
function emptyPageInfo() {
    return { limit: 0, offset: 0, total: 0, hasMore: false };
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
        ai: {
            async query() {
                throw new Error('AI query not implemented on mobile in this phase');
            },
            async stream() {
                throw new Error('AI stream not implemented on mobile in this phase');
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
                return { events: rows.map(mapEvent) };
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
        patients: {
            async list(input) {
                if (!deps.listPatients) {
                    return { patients: [], pageInfo: emptyPageInfo() };
                }
                const result = await deps.listPatients({
                    limit: input?.limit,
                    offset: input?.offset,
                    search: input?.search,
                });
                return {
                    patients: result.data.map(mapPatient),
                    pageInfo: {
                        limit: result.limit,
                        offset: result.offset,
                        total: result.total,
                        hasMore: result.offset + result.data.length < result.total,
                    },
                };
            },
            async getById(id) {
                if (!deps.getPatientById) {
                    return { id, first_name: '', last_name: '', created_at: new Date().toISOString() };
                }
                const result = await deps.getPatientById({ id });
                return mapPatientDetail(result.data);
            },
            async getRecord(id) {
                const patient = deps.getPatientById
                    ? mapPatientDetail((await deps.getPatientById({ id })).data)
                    : { id, first_name: '', last_name: '', created_at: new Date().toISOString() };
                return {
                    patient,
                    appointments: patient.appointments ?? [],
                    documents: [],
                    tasks: patient.tasks ?? [],
                    vitals: [],
                    labResults: [],
                    diagnoses: [],
                    imagingStudies: [],
                    clinicalNotes: [],
                    abdm: { linked: Boolean(patient.abha_id) },
                    warnings: [],
                };
            },
        },
        staff: {
            async list() {
                // No mobile.staff.list endpoint — staff app uses WatermelonDB for staff lookup
                return { staff: [], pageInfo: emptyPageInfo() };
            },
        },
        billing: {
            async list() {
                return [];
            },
            async summary(patientId) {
                if (!deps.getBillingSummary) {
                    return {
                        patient_id: patientId,
                        display_name: '',
                        current_balance: 0,
                        total_invoiced: 0,
                        total_paid: 0,
                        invoices: [],
                        payments: [],
                        summary: '',
                        disclaimer: '',
                    };
                }
                const result = await deps.getBillingSummary({ id: patientId });
                return result.data;
            },
        },
        compliance: {
            async list() {
                return [];
            },
            async summary(patientId) {
                if (!deps.getComplianceSummary) {
                    throw new Error('compliance.summary: getComplianceSummary dep not injected. Wire it via MobileRuntimeDeps.');
                }
                const result = await deps.getComplianceSummary({ patient_id: patientId });
                return result.data;
            },
        },
        tasks: {
            async list(input) {
                if (!deps.listTasks) {
                    return { data: [], total: 0, offset: 0, limit: 20 };
                }
                const result = await deps.listTasks({
                    status: input?.status,
                    priority: input?.priority,
                    assigned_to: input?.assigned_to,
                    limit: input?.limit,
                    offset: input?.offset,
                });
                return { data: result.data, total: result.total, offset: result.offset, limit: result.limit };
            },
        },
        wards: {
            async list(input) {
                if (!deps.listWards) {
                    return { data: [], totalBeds: 0, occupiedBeds: 0, availableBeds: 0 };
                }
                const result = await deps.listWards({ limit: input?.limit, offset: input?.offset });
                return { data: result.data, totalBeds: result.totalBeds, occupiedBeds: result.occupiedBeds, availableBeds: result.availableBeds };
            },
        },
        alerts: {
            async list(input) {
                if (!deps.listAlerts) {
                    return { data: [], total: 0 };
                }
                const result = await deps.listAlerts({
                    severity: input?.severity,
                    limit: input?.limit,
                    offset: input?.offset,
                });
                return { data: result.data, total: result.total };
            },
        },
        documents: {
            async list() {
                return [];
            },
        },
        statistics: {
            async getOverview() {
                return {
                    patientCount: 0,
                    appointmentsTodayCount: 0,
                    staffCount: 0,
                };
            },
        },
        fulfillment: {
            async getBoard() {
                return {
                    stats: { queue_count: 0, alert_count: 0, completed_today: 0 },
                    recent_queue: [],
                    recent_alerts: [],
                };
            },
            async listQueue() {
                return { items: [], pageInfo: emptyPageInfo() };
            },
            async listInventory() {
                return { items: [], pageInfo: emptyPageInfo() };
            },
            async listAlerts() {
                return { items: [], pageInfo: emptyPageInfo() };
            },
        },
        facilities: {
            async listJobs() {
                return { jobs: [], pageInfo: emptyPageInfo() };
            },
            async listAlerts() {
                return { alerts: [], pageInfo: emptyPageInfo() };
            },
            async listHistory() {
                return { items: [], pageInfo: emptyPageInfo() };
            },
        },
    };
}
