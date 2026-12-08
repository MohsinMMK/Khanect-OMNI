/**
 * @vitest-environment happy-dom
 */
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { renderHook, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { DataLayerRuntime } from "@khanect/data-layer";
import { createElement, type ReactNode } from "react";

const mutateAsync = vi.fn();
const addMutateAsync = vi.fn();
const updateMutateAsync = vi.fn();

vi.mock("@khanect/data-layer", async () => {
  const actual = await vi.importActual<typeof import("@khanect/data-layer")>("@khanect/data-layer");
  return {
    ...actual,
    useRecordVitalMutation: () => ({
      mutateAsync,
      isPending: false,
    }),
    useAddClinicalNoteMutation: () => ({
      mutateAsync: addMutateAsync,
      isPending: false,
    }),
    useUpdateClinicalNoteMutation: () => ({
      mutateAsync: updateMutateAsync,
      isPending: false,
    }),
  };
});

vi.mock("../../api/clinical", () => ({
  recordPatientVital: vi.fn().mockResolvedValue({ id: "local-1" }),
  addClinicalNote: vi.fn().mockResolvedValue({ id: "local-note" }),
  updateClinicalNote: vi.fn().mockResolvedValue({ id: "local-note" }),
}));

import { recordPatientVital, addClinicalNote, updateClinicalNote } from "../../api/clinical";
import {
  useClinicalNoteMutationsWithOfflineFallback,
  useRecordVitalWithOfflineFallback,
} from "../useOfflineAwareClinicalMutations";

const runtime = {} as DataLayerRuntime;
const patientId = "00000000-0000-0000-0000-000000000001";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children);
  };
}

describe("useRecordVitalWithOfflineFallback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses data-layer mutation for basic vitals when online", async () => {
    mutateAsync.mockResolvedValueOnce({ id: "vital-1" });
    const { result } = renderHook(() => useRecordVitalWithOfflineFallback(runtime, patientId), {
      wrapper: createWrapper(),
    });

    let response: { usedOfflineFallback: boolean } | undefined;
    await act(async () => {
      response = await result.current.saveVital({
        patientId,
        temperatureC: 37,
        pulseBpm: 72,
      });
    });

    expect(mutateAsync).toHaveBeenCalledOnce();
    expect(recordPatientVital).not.toHaveBeenCalled();
    expect(response?.usedOfflineFallback).toBe(false);
  });

  it("falls back to offline clinical api when data-layer mutation fails", async () => {
    mutateAsync.mockRejectedValueOnce(new Error("network"));
    const { result } = renderHook(() => useRecordVitalWithOfflineFallback(runtime, patientId), {
      wrapper: createWrapper(),
    });

    let response: { usedOfflineFallback: boolean } | undefined;
    await act(async () => {
      response = await result.current.saveVital({
        patientId,
        temperatureC: 37,
      });
    });

    expect(recordPatientVital).toHaveBeenCalledOnce();
    expect(response?.usedOfflineFallback).toBe(true);
  });

  it("uses data-layer mutation for ICU vitals when online", async () => {
    mutateAsync.mockResolvedValueOnce({ id: "vital-icu" });
    const { result } = renderHook(() => useRecordVitalWithOfflineFallback(runtime, patientId), {
      wrapper: createWrapper(),
    });

    let response: { usedOfflineFallback: boolean } | undefined;
    await act(async () => {
      response = await result.current.saveVital({
        patientId,
        cvp: 8,
        source: "manual",
      });
    });

    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        patientId,
        cvp: 8,
        source: "manual",
      }),
    );
    expect(recordPatientVital).not.toHaveBeenCalled();
    expect(response?.usedOfflineFallback).toBe(false);
  });

  it("falls back to offline clinical api for ICU vitals when data-layer fails", async () => {
    mutateAsync.mockRejectedValueOnce(new Error("network"));
    const { result } = renderHook(() => useRecordVitalWithOfflineFallback(runtime, patientId), {
      wrapper: createWrapper(),
    });

    let response: { usedOfflineFallback: boolean } | undefined;
    await act(async () => {
      response = await result.current.saveVital({
        patientId,
        cvp: 8,
        source: "manual",
      });
    });

    expect(recordPatientVital).toHaveBeenCalledOnce();
    expect(response?.usedOfflineFallback).toBe(true);
  });
});

describe("useClinicalNoteMutationsWithOfflineFallback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates notes through data-layer when online", async () => {
    addMutateAsync.mockResolvedValueOnce({ id: "note-1" });
    const { result } = renderHook(
      () => useClinicalNoteMutationsWithOfflineFallback(runtime, patientId),
      {
        wrapper: createWrapper(),
      },
    );

    let response: { usedOfflineFallback: boolean } | undefined;
    await act(async () => {
      response = await result.current.createNote({
        patientId,
        noteType: "progress",
        title: "Daily note",
        body: "Patient stable",
      });
    });

    expect(addMutateAsync).toHaveBeenCalledOnce();
    expect(addClinicalNote).not.toHaveBeenCalled();
    expect(response?.usedOfflineFallback).toBe(false);
  });

  it("falls back to offline clinical api when create fails", async () => {
    addMutateAsync.mockRejectedValueOnce(new Error("network"));
    const { result } = renderHook(
      () => useClinicalNoteMutationsWithOfflineFallback(runtime, patientId),
      {
        wrapper: createWrapper(),
      },
    );

    let response: { usedOfflineFallback: boolean } | undefined;
    await act(async () => {
      response = await result.current.createNote({
        patientId,
        noteType: "progress",
        title: "Daily note",
        body: "Patient stable",
      });
    });

    expect(addClinicalNote).toHaveBeenCalledOnce();
    expect(response?.usedOfflineFallback).toBe(true);
  });

  it("falls back to offline clinical api when update fails", async () => {
    updateMutateAsync.mockRejectedValueOnce(new Error("network"));
    const { result } = renderHook(
      () => useClinicalNoteMutationsWithOfflineFallback(runtime, patientId),
      {
        wrapper: createWrapper(),
      },
    );

    let response: { usedOfflineFallback: boolean } | undefined;
    await act(async () => {
      response = await result.current.editNote({
        id: "00000000-0000-0000-0000-000000000099",
        patientId,
        title: "Updated",
        body: "Updated body",
      });
    });

    expect(updateClinicalNote).toHaveBeenCalledOnce();
    expect(response?.usedOfflineFallback).toBe(true);
  });
});
