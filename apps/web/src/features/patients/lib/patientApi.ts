'use client'

import { getWebTrpcClient } from '@/lib/trpc/client'

export interface CreatePatientPayload {
  first_name: string
  last_name: string
  date_of_birth?: string
  gender: 'male' | 'female' | 'other' | 'unknown'
  phone: string
  email?: string
  address?: string
  emergency_contact_name?: string
  emergency_contact_phone?: string
  blood_group?: string
  allergies?: string
}

export interface CreatePatientRecord {
  id: string
  first_name: string
  last_name: string
}

export interface CreatePatientResponse {
  data: CreatePatientRecord
}

export class PatientApiError extends Error {
  status: number
  code: string

  constructor({
    status,
    code,
    message,
  }: {
    status: number
    code: string
    message: string
  }) {
    super(message)
    this.name = 'PatientApiError'
    this.status = status
    this.code = code
  }
}

function toPatientApiError(error: unknown): PatientApiError {
  if (error instanceof PatientApiError) {
    return error
  }

  const defaultMessage = error instanceof Error ? error.message : 'Patient request failed'
  const raw = error as {
    data?: { httpStatus?: number; code?: string }
    shape?: { data?: { httpStatus?: number; code?: string } }
    message?: string
  }

  return new PatientApiError({
    status: raw?.data?.httpStatus ?? raw?.shape?.data?.httpStatus ?? 500,
    code: raw?.data?.code ?? raw?.shape?.data?.code ?? 'INTERNAL_SERVER_ERROR',
    message: raw?.message ?? defaultMessage,
  })
}

export async function createPatient(payload: CreatePatientPayload): Promise<CreatePatientResponse> {
  try {
    const trpc = getWebTrpcClient()
    return await trpc.mobile.patients.create.mutate(payload) as CreatePatientResponse
  } catch (error) {
    throw toPatientApiError(error)
  }
}
