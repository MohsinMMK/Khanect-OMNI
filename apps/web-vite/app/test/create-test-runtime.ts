import { vi } from "vite-plus/test";
import type { DataLayerRuntime } from "@khanect/data-layer";

/**
 * Creates a stubbed DataLayerRuntime for testing.
 *
 * All methods return resolved promises with empty defaults.
 * Override specific domains by passing partial overrides.
 *
 * @example
 * const runtime = createTestRuntime({
 *   referrals: {
 *     list: () => Promise.resolve({ referrals: [mockReferral], count: 1 }),
 *   },
 * });
 */
export function createTestRuntime(
  overrides?: Partial<Pick<DataLayerRuntime, "referrals" | "network" | "lab" | "claims">>,
): DataLayerRuntime {
  const base = {} as unknown as DataLayerRuntime;

  base.referrals = {
    list: vi.fn(() => Promise.resolve({ referrals: [], count: 0 })),
    get: vi.fn(),
    create: vi.fn(),
    updateStatus: vi.fn(),
  };

  base.network = {
    listHospitals: vi.fn(() => Promise.resolve({ hospitals: [] })),
    getOccupancy: vi.fn(),
    getRevenue: vi.fn(),
    getSatisfaction: vi.fn(),
  };

  base.lab = {
    listPanels: vi.fn(() => Promise.resolve({ panels: [] })),
    listPatientResults: vi.fn(() => Promise.resolve({ orders: [] })),
    createOrder: vi.fn(),
    enterResult: vi.fn(),
    approveResults: vi.fn(),
    getOrderResults: vi.fn(),
  };

  base.claims = {
    list: vi.fn(() => Promise.resolve({ data: [], total: 0, page: 1, limit: 20, total_pages: 0 })),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateStatus: vi.fn(),
    uploadDocument: vi.fn(),
  };

  if (overrides?.referrals) {
    Object.assign(base.referrals, overrides.referrals);
  }
  if (overrides?.network) {
    Object.assign(base.network, overrides.network);
  }
  if (overrides?.lab) {
    Object.assign(base.lab, overrides.lab);
  }
  if (overrides?.claims) {
    Object.assign(base.claims, overrides.claims);
  }

  return base;
}
