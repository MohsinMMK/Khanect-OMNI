import { describe, expect, it, vi } from 'vitest';
import {
  LOADING_CLINICAL_SUMMARY_STATE,
  buildClinicalSummaryCardState,
  loadClinicalSummaryCardState,
  resolvePatientRecordId,
} from './clinical-summary';

describe('clinical-summary', () => {
  it('keeps a stable loading state copy', () => {
    expect(LOADING_CLINICAL_SUMMARY_STATE.kind).toBe('loading');
    expect(LOADING_CLINICAL_SUMMARY_STATE.title).toContain('clinical summary');
  });

  it('resolves the patient record id from auth metadata', () => {
    expect(
      resolvePatientRecordId({
        id: 'user-1',
        app_metadata: {},
        user_metadata: { patient_id: 'patient-42' },
      } as never),
    ).toBe('patient-42');

    expect(
      resolvePatientRecordId({
        id: 'user-1',
        app_metadata: { patientId: 'patient-43' },
        user_metadata: {},
      } as never),
    ).toBe('patient-43');

    expect(resolvePatientRecordId(null)).toBeNull();
  });

  it('builds a ready state with explanatory highlights', () => {
    const state = buildClinicalSummaryCardState({
      patient_id: 'patient-1',
      display_name: 'Asha Reddy',
      summary: 'This summary explains information already recorded in your account.',
      disclaimer: 'For information only.',
      blood_group: 'B+',
      allergies: 'Penicillin',
      last_visit_at: '2026-03-10T10:00:00.000Z',
      recent_visits: [
        {
          id: 'visit-1',
          scheduled_at: '2026-03-10T10:00:00.000Z',
          status: 'completed',
          reason: 'Follow-up',
        },
      ],
      recent_documents: [
        {
          id: 'doc-1',
          title: 'Blood Test Results',
          mime_type: 'application/pdf',
          created_at: '2026-03-11T10:00:00.000Z',
        },
      ],
      updated_at: '2026-03-12T09:00:00.000Z',
    });

    expect(state.kind).toBe('ready');
    if (state.kind !== 'ready') {
      throw new Error('Expected ready state');
    }
    expect(state.highlights).toContain('Blood group: B+');
    expect(state.highlights).toContain('Allergies: Penicillin');
    expect(state.metadata).toContain('1 recent visit');
    expect(state.metadata).toContain('1 recent document');
  });

  it('maps consent-required errors into a visible consent state', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('Clinical summary consent required'));

    await expect(loadClinicalSummaryCardState('patient-1', fetcher)).resolves.toEqual(
      expect.objectContaining({
        kind: 'consent-required',
      }),
    );
  });

  it('returns unavailable when there is no linked patient record', async () => {
    await expect(loadClinicalSummaryCardState(null, vi.fn())).resolves.toEqual(
      expect.objectContaining({
        kind: 'unavailable',
      }),
    );
  });
});
