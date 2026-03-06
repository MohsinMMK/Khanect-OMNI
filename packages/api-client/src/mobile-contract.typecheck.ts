import { createApiTrpcProxyClient, type MobileAppRouter } from './index.js'

const mobileClient = createApiTrpcProxyClient<MobileAppRouter>({
  baseUrl: 'https://example.com',
})

void mobileClient.mobile.tasks.list.query({
  status: ['pending'],
  priority: ['high'],
})

void mobileClient.mobile.schedule.events.create.mutate({
  patient_id: '550e8400-e29b-41d4-a716-446655440000',
  provider_id: '550e8400-e29b-41d4-a716-446655440001',
  scheduled_at: '2026-03-06T12:00:00.000Z',
  duration_minutes: 30,
})

// @ts-expect-error invalid task status must not compile
void mobileClient.mobile.tasks.list.query({ status: ['not-a-real-status'] })

// @ts-expect-error unknown route must not compile
void mobileClient.mobile.schedule.unknown.query({})
