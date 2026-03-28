import * as v from 'valibot'

const IsoTimestampSchema = v.pipe(
  v.string(),
  v.regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/,
    'Expected an ISO-8601 timestamp.',
  ),
)

const UuidSchema = v.pipe(v.string(), v.uuid())
const OptionalTextSchema = v.optional(v.pipe(v.string(), v.minLength(1)))

export const BillingStatusSchema = v.picklist([
  'pending',
  'paid',
  'overdue',
  'cancelled',
] as const)

export const BillingRecordSchema = v.object({
  id: UuidSchema,
  patientName: v.pipe(v.string(), v.minLength(1)),
  description: OptionalTextSchema,
  amount: v.pipe(v.number(), v.minValue(0)),
  status: BillingStatusSchema,
  createdAt: IsoTimestampSchema,
})

export const parseBillingRecord = v.parser(BillingRecordSchema)
export const safeParseBillingRecord = (input: unknown) =>
  v.safeParse(BillingRecordSchema, input)

export type BillingStatus = v.InferOutput<typeof BillingStatusSchema>
export type BillingRecord = v.InferOutput<typeof BillingRecordSchema>

// --- Mobile summary schemas (Phase 32) ---

export const BillingInvoiceStatusSchema = v.picklist([
  'draft',
  'sent',
  'partial',
  'paid',
  'overdue',
  'cancelled',
  'refunded',
] as const)

export const BillingPaymentMethodSchema = v.picklist([
  'cash',
  'card',
  'upi',
  'bank_transfer',
  'insurance',
  'wallet',
  'other',
] as const)

export const BillingPaymentStatusSchema = v.picklist([
  'pending',
  'completed',
  'failed',
  'refunded',
] as const)

export const BillingInvoiceSchema = v.object({
  id: v.string(),
  invoice_number: v.string(),
  invoice_date: v.string(),
  due_date: v.string(),
  total_amount: v.number(),
  amount_paid: v.number(),
  balance_due: v.number(),
  status: BillingInvoiceStatusSchema,
  currency: v.string(),
})

export const BillingPaymentSchema = v.object({
  id: v.string(),
  amount: v.number(),
  method: BillingPaymentMethodSchema,
  payment_date: v.string(),
  status: BillingPaymentStatusSchema,
})

export const BillingSummarySchema = v.object({
  patient_id: v.string(),
  display_name: v.string(),
  current_balance: v.number(),
  total_invoiced: v.number(),
  total_paid: v.number(),
  invoices: v.array(BillingInvoiceSchema),
  payments: v.array(BillingPaymentSchema),
  summary: v.string(),
  disclaimer: v.string(),
})

export const parseBillingSummary = v.parser(BillingSummarySchema)
export const safeParseBillingSummary = (input: unknown) =>
  v.safeParse(BillingSummarySchema, input)

export type BillingInvoiceStatus = v.InferOutput<typeof BillingInvoiceStatusSchema>
export type BillingPaymentMethod = v.InferOutput<typeof BillingPaymentMethodSchema>
export type BillingInvoice = v.InferOutput<typeof BillingInvoiceSchema>
export type BillingPayment = v.InferOutput<typeof BillingPaymentSchema>
export type BillingSummary = v.InferOutput<typeof BillingSummarySchema>
