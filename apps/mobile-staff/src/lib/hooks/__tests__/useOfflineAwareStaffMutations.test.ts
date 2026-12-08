/**
 * @vitest-environment happy-dom
 */
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { DataLayerRuntime } from "@khanect/data-layer";
import { createElement, type ReactNode } from "react";

const updateMutateAsync = vi.fn();
const administerMutateAsync = vi.fn();

vi.mock("@khanect/data-layer", async () => {
  const actual = await vi.importActual<typeof import("@khanect/data-layer")>("@khanect/data-layer");
  return {
    ...actual,
    useUpdateTaskMutation: () => ({
      mutateAsync: updateMutateAsync,
      isPending: false,
    }),
    useMarkMedicationAdministeredMutation: () => ({
      mutateAsync: administerMutateAsync,
      isPending: false,
    }),
  };
});

vi.mock("../../api/tasks", () => ({
  updateTaskStatus: vi.fn().mockResolvedValue({ id: "task-1", status: "in_progress" }),
}));

vi.mock("../../api/clinical", () => ({
  fetchMedications: vi
    .fn()
    .mockResolvedValue([
      { id: "med-1", name: "Paracetamol", status: "active", prescribedAt: "2026-01-01T00:00:00Z" },
    ]),
  markMedicationAdministered: vi.fn().mockResolvedValue({
    id: "med-1",
    name: "Paracetamol",
    status: "administered",
    prescribedAt: "2026-01-01T00:00:00Z",
  }),
}));

import { updateTaskStatus } from "../../api/tasks";
import { fetchMedications, markMedicationAdministered } from "../../api/clinical";
import {
  useMarkMedicationAdministeredWithOfflineFallback,
  usePatientMedicationsWithOfflineFallback,
  useUpdateTaskStatusWithOfflineFallback,
} from "../useOfflineAwareStaffMutations";

const runtime = {
  patients: {
    listMedications: vi.fn(),
  },
} as unknown as DataLayerRuntime;

const patientId = "00000000-0000-0000-0000-000000000001";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children);
  };
}

describe("useUpdateTaskStatusWithOfflineFallback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses data-layer mutation when online", async () => {
    updateMutateAsync.mockResolvedValueOnce({ id: "task-1", status: "in_progress" });
    const { result } = renderHook(() => useUpdateTaskStatusWithOfflineFallback(runtime));

    await act(async () => {
      await result.current.updateStatus("task-1", "in_progress", 2);
    });

    expect(updateMutateAsync).toHaveBeenCalledWith({
      id: "task-1",
      status: "in_progress",
      lockVersion: 2,
    });
    expect(updateTaskStatus).not.toHaveBeenCalled();
  });

  it("falls back to offline tasks API when data-layer mutation fails", async () => {
    updateMutateAsync.mockRejectedValueOnce(new Error("network"));
    const { result } = renderHook(() => useUpdateTaskStatusWithOfflineFallback(runtime));

    await act(async () => {
      await result.current.updateStatus("task-1", "in_progress");
    });

    expect(updateTaskStatus).toHaveBeenCalledWith("task-1", "in_progress");
  });
});

describe("useMarkMedicationAdministeredWithOfflineFallback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses data-layer mutation when online", async () => {
    administerMutateAsync.mockResolvedValueOnce({
      id: "med-1",
      name: "Paracetamol",
      status: "administered",
      prescribedAt: "2026-01-01T00:00:00Z",
    });
    const { result } = renderHook(() =>
      useMarkMedicationAdministeredWithOfflineFallback(runtime, patientId),
    );

    await act(async () => {
      await result.current.administer("med-1", patientId);
    });

    expect(administerMutateAsync).toHaveBeenCalledWith({ id: "med-1", patientId });
    expect(markMedicationAdministered).not.toHaveBeenCalled();
  });

  it("falls back to offline clinical API when data-layer mutation fails", async () => {
    administerMutateAsync.mockRejectedValueOnce(new Error("network"));
    const { result } = renderHook(() =>
      useMarkMedicationAdministeredWithOfflineFallback(runtime, patientId),
    );

    await act(async () => {
      await result.current.administer("med-1", patientId);
    });

    expect(markMedicationAdministered).toHaveBeenCalledWith("med-1", patientId);
  });
});

describe("usePatientMedicationsWithOfflineFallback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads medications from data-layer when online", async () => {
    vi.mocked(runtime.patients.listMedications).mockResolvedValueOnce({
      medications: [
        { id: "med-2", name: "Ibuprofen", status: "active", prescribedAt: "2026-01-02T00:00:00Z" },
      ],
      warning: "Stale cache",
    });

    const { result } = renderHook(
      () => usePatientMedicationsWithOfflineFallback(runtime, patientId),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(runtime.patients.listMedications).toHaveBeenCalledWith(patientId);
    expect(fetchMedications).not.toHaveBeenCalled();
    expect(result.current.data?.medications).toHaveLength(1);
    expect(result.current.data?.warning).toBe("Stale cache");
  });

  it("falls back to offline clinical API when data-layer query fails", async () => {
    vi.mocked(runtime.patients.listMedications).mockRejectedValueOnce(new Error("network"));

    const { result } = renderHook(
      () => usePatientMedicationsWithOfflineFallback(runtime, patientId),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(fetchMedications).toHaveBeenCalledWith(patientId);
    expect(result.current.data?.medications).toHaveLength(1);
  });
});
