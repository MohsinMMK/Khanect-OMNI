import type { MobileScheduleTimelineEvent as RemoteScheduleEvent } from '@khanect/api-client';
import { listScheduleEvents, upsertScheduleEvents } from '../../db';
import { mobileStaffTrpcClient } from '../trpc/client';
import { type ScheduleEvent, toOptionalString } from './types';

function normalizeScheduleEvent(event: RemoteScheduleEvent): ScheduleEvent {
  return {
    ...event,
    notes: toOptionalString(event.notes),
    patient_id: toOptionalString(event.patient_id),
    provider_id: toOptionalString(event.provider_id),
    assignee_id: toOptionalString(event.assignee_id),
  };
}

export async function fetchScheduleEvents(params?: {
  from?: string;
  to?: string;
  provider_id?: string;
  include_tasks?: boolean;
}): Promise<{ events: ScheduleEvent[]; total: number }> {
  const cachedEvents = await listScheduleEvents({
    from: params?.from,
    to: params?.to,
    provider_id: params?.provider_id,
  });

  const refreshFromRemote = async (): Promise<{ events: ScheduleEvent[]; total: number }> => {
    const result = await mobileStaffTrpcClient.mobile.schedule.events.list.query({
      from: params?.from,
      to: params?.to,
      provider_id: params?.provider_id,
      include_tasks: params?.include_tasks,
    });

    const remoteEvents = result.data.map((event) => normalizeScheduleEvent(event));
    await upsertScheduleEvents(remoteEvents);

    return {
      events: remoteEvents,
      total: result.total,
    };
  };

  if (cachedEvents.length > 0) {
    void refreshFromRemote().catch(() => undefined);
    return {
      events: cachedEvents,
      total: cachedEvents.length,
    };
  }

  return refreshFromRemote();
}