import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { DataLayerRuntime, Task, TaskStatus } from '@khanect/data-layer';
import {
  patientMedicationsListQueryOptions,
  useMarkMedicationAdministeredMutation,
  useUpdateTaskMutation,
} from '@khanect/data-layer';
import { updateTaskStatus } from '../api/tasks';
import { fetchMedications, markMedicationAdministered } from '../api/clinical';

/**
 * Tries data-layer task update first; falls back to offline-capable tasks API on failure.
 */
export function useUpdateTaskStatusWithOfflineFallback(runtime: DataLayerRuntime) {
  const mutation = useUpdateTaskMutation(runtime);

  const updateStatus = useCallback(
    async (
      taskId: string,
      status: Extract<TaskStatus, 'in_progress' | 'completed'>,
      lockVersion?: number,
    ): Promise<Task> => {
      try {
        return await mutation.mutateAsync({ id: taskId, status, lockVersion });
      } catch {
        return updateTaskStatus(taskId, status);
      }
    },
    [mutation],
  );

  return { updateStatus, isPending: mutation.isPending };
}

/**
 * Tries data-layer medication administration first; falls back to offline clinical API on failure.
 */
export function useMarkMedicationAdministeredWithOfflineFallback(
  runtime: DataLayerRuntime,
  patientId: string,
) {
  const mutation = useMarkMedicationAdministeredMutation(runtime, patientId);

  const administer = useCallback(
    async (medicationId: string, targetPatientId: string = patientId) => {
      try {
        return await mutation.mutateAsync({ id: medicationId, patientId: targetPatientId });
      } catch {
        return markMedicationAdministered(medicationId, targetPatientId);
      }
    },
    [mutation, patientId],
  );

  return { administer, isPending: mutation.isPending };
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