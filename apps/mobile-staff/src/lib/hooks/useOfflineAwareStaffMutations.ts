import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { DataLayerRuntime, Task, TaskStatus } from '@khanect/data-layer';
import { patientMedicationsListQueryOptions } from '@khanect/data-layer';
import { updateTaskStatus } from '../api/tasks';
import { fetchMedications, markMedicationAdministered } from '../api/clinical';

/**
 * Task status updates have no data-layer mutation yet.
 * Routes through the offline-capable tasks API (optimistic DB + sync queue).
 */
export function useUpdateTaskStatusWithOfflineFallback() {
  const updateStatus = useCallback(
    async (taskId: string, status: Extract<TaskStatus, 'in_progress' | 'completed'>): Promise<Task> => {
      return updateTaskStatus(taskId, status);
    },
    [],
  );

  return { updateStatus };
}

/**
 * Medication administration has no data-layer mutation yet.
 * Routes through the offline-capable clinical API (optimistic DB + sync queue).
 */
export function useMarkMedicationAdministeredWithOfflineFallback() {
  const administer = useCallback(async (medicationId: string, patientId: string) => {
    return markMedicationAdministered(medicationId, patientId);
  }, []);

  return { administer };
}

/**
 * Loads medications via data-layer; falls back to WatermelonDB-backed clinical API on failure.
 */
export function usePatientMedicationsWithOfflineFallback(runtime: DataLayerRuntime, patientId: string) {
  const baseOptions = patientMedicationsListQueryOptions(runtime, patientId);

  return useQuery({
    ...baseOptions,
    queryFn: async () => {
      try {
        return await runtime.patients.listMedications(patientId);
      } catch {
        const medications = await fetchMedications(patientId);
        return { medications, warning: undefined };
      }
    },
  });
}