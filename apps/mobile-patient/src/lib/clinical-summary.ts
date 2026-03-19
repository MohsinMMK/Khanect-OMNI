import type { MobilePatientClinicalSummary as PatientClinicalSummary } from '@khanect/api-client';
import type { User } from '@supabase/supabase-js';

export type ClinicalSummaryCardState =
  | {
      kind: 'loading';
      title: string;
      description: string;
    }
  | {
      kind: 'ready';
      title: string;
      description: string;
      summary: PatientClinicalSummary;
      highlights: string[];
      metadata: string[];
    }
  | {
      kind: 'consent-required' | 'unavailable' | 'error';
      title: string;
      description: string;
    };

export const LOADING_CLINICAL_SUMMARY_STATE: ClinicalSummaryCardState = {
  kind: 'loading',
  title: 'Preparing your clinical summary',
  description: 'Loading the read-only overview linked to your records.',
};

function formatShortDate(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function buildHighlights(summary: PatientClinicalSummary): string[] {
  const highlights: string[] = [];

  if (summary.blood_group) {
    highlights.push(`Blood group: ${summary.blood_group}`);
  }

  if (summary.allergies) {
    highlights.push(`Allergies: ${summary.allergies}`);
  }

  const lastVisitLabel = formatShortDate(summary.last_visit_at);
  if (lastVisitLabel) {
    highlights.push(`Last visit: ${lastVisitLabel}`);
  }

  return highlights;
}

function buildMetadata(summary: PatientClinicalSummary): string[] {
  const metadata: string[] = [];

  if (summary.recent_visits.length > 0) {
    metadata.push(
      `${summary.recent_visits.length} recent visit${summary.recent_visits.length === 1 ? '' : 's'}`,
    );
  }

  if (summary.recent_documents.length > 0) {
    metadata.push(
      `${summary.recent_documents.length} recent document${summary.recent_documents.length === 1 ? '' : 's'}`,
    );
  }

  const updatedLabel = formatShortDate(summary.updated_at);
  if (updatedLabel) {
    metadata.push(`Updated ${updatedLabel}`);
  }

  return metadata;
}

function toErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message.toLowerCase();
  }

  return String(error).toLowerCase();
}

export function resolvePatientRecordId(
  user: Pick<User, 'id' | 'app_metadata' | 'user_metadata'> | null | undefined,
): string | null {
  if (!user) {
    return null;
  }

  const candidateValues = [
    user.user_metadata?.patient_id,
    user.user_metadata?.patientId,
    user.app_metadata?.patient_id,
    user.app_metadata?.patientId,
  ];

  for (const candidate of candidateValues) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }

  return null;
}

export function buildClinicalSummaryCardState(
  summary: PatientClinicalSummary,
): ClinicalSummaryCardState {
  return {
    kind: 'ready',
    title: 'Clinical summary',
    description: 'Read-only explanation based on your latest records and visits.',
    summary,
    highlights: buildHighlights(summary),
    metadata: buildMetadata(summary),
  };
}

export async function loadClinicalSummaryCardState(
  patientId: string | null,
  fetcher: (patientId: string) => Promise<PatientClinicalSummary>,
): Promise<ClinicalSummaryCardState> {
  if (!patientId) {
    return {
      kind: 'unavailable',
      title: 'Clinical summary unavailable',
      description:
        'We could not confirm which patient record belongs to this session. Your uploaded records are still available below.',
    };
  }

  try {
    const summary = await fetcher(patientId);
    return buildClinicalSummaryCardState(summary);
  } catch (error) {
    const message = toErrorMessage(error);

    if (message.includes('consent required')) {
      return {
        kind: 'consent-required',
        title: 'Clinical summary locked',
        description:
          'Consent is required before this read-only summary can appear here. Your record files remain available below.',
      };
    }

    if (message.includes('limited to your own records') || message.includes('access denied')) {
      return {
        kind: 'unavailable',
        title: 'Clinical summary unavailable',
        description:
          'This summary is limited to your own account and is not available for the current session context.',
      };
    }

    return {
      kind: 'error',
      title: 'Clinical summary unavailable right now',
      description:
        'We could not load the explanatory summary just now. Pull to refresh and try again.',
    };
  }
}
