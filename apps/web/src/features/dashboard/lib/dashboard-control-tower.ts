import { z } from 'zod'
import {
  adminActionCards,
  adminAttentionItems,
  adminMetrics,
  lowerSummaryCards,
  providerShortcuts,
  sharedShortcuts,
} from '../components/dashboard-fixtures'

const dashboardMetricSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  note: z.string().min(1),
})

const actionCardSchema = z.object({
  href: z.string().min(1),
  label: z.string().min(1),
  description: z.string().min(1),
  meta: z.string().min(1),
})

const attentionItemSchema = z.object({
  title: z.string().min(1),
  owner: z.string().min(1),
  due: z.string().min(1),
  status: z.enum(['Critical', 'Today', 'Monitor']),
})

const summaryCardSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  note: z.string().min(1),
})

export const dashboardControlTowerDataSchema = z.object({
  metrics: z.array(dashboardMetricSchema),
  attentionItems: z.array(attentionItemSchema),
  actionCards: z.array(actionCardSchema),
  summaryCards: z.array(summaryCardSchema),
  sharedShortcuts: z.array(actionCardSchema),
  providerShortcuts: z.array(actionCardSchema),
})

export type DashboardControlTowerData = z.infer<typeof dashboardControlTowerDataSchema>

function createDashboardControlTowerData(
  overrides: Partial<DashboardControlTowerData> = {}
): DashboardControlTowerData {
  return dashboardControlTowerDataSchema.parse({
    metrics: adminMetrics,
    attentionItems: adminAttentionItems,
    actionCards: adminActionCards,
    summaryCards: lowerSummaryCards,
    sharedShortcuts,
    providerShortcuts,
    ...overrides,
  })
}

export async function getDashboardControlTowerData(): Promise<DashboardControlTowerData> {
  return createDashboardControlTowerData()
}

export function getDashboardControlTowerFallbackData(): DashboardControlTowerData {
  return createDashboardControlTowerData({
    metrics: [],
    attentionItems: [],
  })
}
