import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { CreateAppointmentInput } from '../contracts/appointments.js'
import { patientKeys } from '../query/keys.js'

export function useCreateAppointmentMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateAppointmentInput) => runtime.appointments.create(input),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) }) },
  })
}
