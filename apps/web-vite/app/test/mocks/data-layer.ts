import { vi } from "vite-plus/test";
import type { TenantSession, TenantRecord, TenantProfile } from "@khanect/data-layer";

export const mockMutate = vi.fn();
export const mockIsPending = { value: false };

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function createMockTenantRecord(overrides: Partial<TenantRecord> = {}): TenantRecord {
  const name = overrides.name ?? "Test Hospital";
  return {
    id: overrides.id ?? generateUUID(),
    name,
    slug: overrides.slug ?? name.toLowerCase().replace(/\s+/g, "-"),
  };
}

export function createMockTenantProfile(overrides: Partial<TenantProfile> = {}): TenantProfile {
  return {
    id: overrides.id ?? generateUUID(),
    fullName: overrides.fullName,
    role: overrides.role ?? "admin",
    isSuperAdmin: overrides.isSuperAdmin ?? false,
  };
}

export function createMockTenantSession(overrides: Partial<TenantSession> = {}): TenantSession {
  return {
    tenantId: overrides.tenantId ?? generateUUID(),
    userId: overrides.userId ?? generateUUID(),
    tenant: overrides.tenant ?? createMockTenantRecord(),
    profile: overrides.profile ?? createMockTenantProfile(),
  };
}

export const dataLayerMockFactory = async () => {
  const actual = await vi.importActual<typeof import("@khanect/data-layer")>("@khanect/data-layer");
  return {
    ...actual,
    // Dashboard route mocks
    useTenantSessionQuery: vi.fn().mockReturnValue({ data: null, isLoading: false }),
    useScheduleWindowQuery: vi.fn().mockReturnValue({ data: undefined, isLoading: false }),
    createWebRuntime: vi.fn().mockReturnValue({
      tenant: { getSession: vi.fn() },
      schedule: { listWindow: vi.fn(), listFormOptions: vi.fn(), setStatus: vi.fn() },
    }),
    // Patient workspace + dialog mocks
    useRecordVitalMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
    useAddClinicalNoteMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
    useCreateClinicalNoteMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
    useAddDiagnosisMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
    useCreateDiagnosisMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
    useUpdateDiagnosisMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
    usePrescribeMedicationMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
    useCreatePrescriptionMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
    useUpdatePatientMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
    useUploadPatientDocumentMutation: () => ({
      mutate: mockMutate,
      isPending: mockIsPending.value,
    }),
    useCreateAppointmentMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
  };
};
