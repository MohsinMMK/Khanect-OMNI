/**
 * Web runtime adapter for `@khanect/data-layer`.
 *
 * Implements `DataLayerRuntime` by delegating to TanStack Start server
 * functions defined in `../server-fns/`. This keeps the shared hooks in
 * `@khanect/data-layer` completely surface-agnostic; only this file knows
 * about Start's `createServerFn` API.
 */
import { getTenantSessionServerFn } from '../server-fns/tenant';
import { listScheduleWindowServerFn, listScheduleFormOptionsServerFn, setScheduleEventStatusServerFn, } from '../server-fns/schedule';
import { listFacilitiesJobsServerFn, listFacilitiesAlertsServerFn, listFacilitiesHistoryServerFn, } from '../server-fns/facilities';
import { listPatientsServerFn, getPatientByIdServerFn } from '../server-fns/patients';
import { listStaffServerFn } from '../server-fns/staff';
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
export function createWebRuntime() {
    return {
        tenant: {
            async getSession() {
                try {
                    return await getTenantSessionServerFn();
                }
                catch {
                    // getTenantSessionServerFn throws a redirect on unauthenticated requests.
                    // Return null here so that query hooks can handle the missing session
                    // gracefully (e.g., redirect or show an empty state).
                    return null;
                }
            },
        },
        schedule: {
            async listWindow(input) {
                const result = await listScheduleWindowServerFn({
                    data: input,
                });
                // Map from server-local ScheduleEventItem to data-layer ScheduleEvent.
                // Extra fields (patientName, startTime, endTime, dayIndex) are intentionally
                // dropped here as the contracts type does not include them.
                return {
                    events: result.events.map((e) => ({
                        id: e.id,
                        providerId: e.providerId,
                        patientId: e.patientId ?? undefined,
                        scheduledAt: e.scheduledAt,
                        durationMinutes: e.durationMinutes,
                        status: e.status,
                        reason: e.reason ?? undefined,
                        notes: e.notes ?? undefined,
                    })),
                    warning: result.warning ?? undefined,
                };
            },
            async listFormOptions(_tenantId) {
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
            async setStatus(input) {
                await setScheduleEventStatusServerFn({ data: input });
                // The server function returns { success: true }. We echo back the
                // input shape as a minimal reconciled event so callers can do
                // optimistic cache invalidation if needed.
                return {
                    id: input.id,
                    providerId: '',
                    scheduledAt: new Date().toISOString(),
                    durationMinutes: 30,
                    status: input.status,
                };
            },
        },
        facilities: {
            async listJobs(input) {
                return listFacilitiesJobsServerFn({ data: input });
            },
            async listAlerts(input) {
                return listFacilitiesAlertsServerFn({ data: input });
            },
            async listHistory(input) {
                return listFacilitiesHistoryServerFn({ data: input });
            },
        },
        patients: {
            async list(_input) {
                return listPatientsServerFn();
            },
            async getById(id) {
                return getPatientByIdServerFn({ data: { id } });
            },
        },
        staff: {
            async list(_input) {
                return listStaffServerFn();
            },
        },
    };
}
