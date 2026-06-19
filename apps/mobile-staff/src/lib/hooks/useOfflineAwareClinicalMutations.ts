import { useCallback } from 'react';
import type { CreatePatientClinicalNoteInput, DataLayerRuntime, UpdatePatientClinicalNoteInput } from '@khanect/data-layer';
import {
  useAddClinicalNoteMutation,
  useRecordVitalMutation,
  useUpdateClinicalNoteMutation,
} from '@khanect/data-layer';
import {
  addClinicalNote,
  recordPatientVital,
  updateClinicalNote,
} from '../api/clinical';

type RecordVitalOfflineInput = Parameters<typeof recordPatientVital>[0];

export function useRecordVitalWithOfflineFallback(runtime: DataLayerRuntime, patientId: string) {
  const mutation = useRecordVitalMutation(runtime, patientId);

  const saveVital = useCallback(
    async (input: RecordVitalOfflineInput): Promise<{ usedOfflineFallback: boolean }> => {
      const hasIcuFields =
        input.cvp !== undefined ||
        input.etco2 !== undefined ||
        input.fio2 !== undefined ||
        input.peep !== undefined ||
        input.gcsTotal !== undefined ||
        input.gcsEye !== undefined ||
        input.gcsVerbal !== undefined ||
        input.gcsMotor !== undefined ||
        input.admissionId !== undefined ||
        input.bedId !== undefined ||
        input.source !== undefined;

      if (hasIcuFields) {
        await recordPatientVital(input);
        return { usedOfflineFallback: true };
      }

      try {
        await mutation.mutateAsync({
          patientId: input.patientId,
          temperatureC: input.temperatureC,
          pulseBpm: input.pulseBpm,
          systolicBp: input.systolicBp,
          diastolicBp: input.diastolicBp,
          oxygenSaturationPct: input.oxygenSaturationPct,
          respiratoryRateBpm: input.respiratoryRateBpm,
          notes: input.notes,
        });
        return { usedOfflineFallback: false };
      } catch {
        await recordPatientVital(input);
        return { usedOfflineFallback: true };
      }
    },
    [mutation],
  );

  return { saveVital, isPending: mutation.isPending };
}

export function useClinicalNoteMutationsWithOfflineFallback(runtime: DataLayerRuntime, patientId: string) {
  const addMutation = useAddClinicalNoteMutation(runtime, patientId);
  const updateMutation = useUpdateClinicalNoteMutation(runtime, patientId);

  const createNote = useCallback(
    async (input: CreatePatientClinicalNoteInput): Promise<{ usedOfflineFallback: boolean }> => {
      try {
        await addMutation.mutateAsync(input);
        return { usedOfflineFallback: false };
      } catch {
        await addClinicalNote({
          patientId: input.patientId,
          noteType: input.noteType,
          title: input.title,
          body: input.body,
        });
        return { usedOfflineFallback: true };
      }
    },
    [addMutation],
  );

  const editNote = useCallback(
    async (input: UpdatePatientClinicalNoteInput): Promise<{ usedOfflineFallback: boolean }> => {
      try {
        await updateMutation.mutateAsync(input);
        return { usedOfflineFallback: false };
      } catch {
        await updateClinicalNote({
          id: input.id,
          patientId: input.patientId,
          title: input.title,
          body: input.body,
        });
        return { usedOfflineFallback: true };
      }
    },
    [updateMutation],
  );

  return {
    createNote,
    editNote,
    isPending: addMutation.isPending || updateMutation.isPending,
  };
}