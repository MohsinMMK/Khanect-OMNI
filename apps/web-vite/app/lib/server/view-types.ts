/**
 * Web view-model types consumed by routes and components.
 *
 * Server functions and *-data modules remain the implementation layer;
 * UI code should import presentation types from here instead of reaching
 * into server/*-data directly.
 */

export type { AlertItem } from "./alerts-data";
export type { PatientBillingSummaryResult, PaymentLedgerEntry } from "./billing-data";
export type { Reminder } from "./engagement-data";
export type {
  DashboardStatsResult,
  PersonaReportingStat,
  StatisticsTrendDatum,
} from "./statistics-data";