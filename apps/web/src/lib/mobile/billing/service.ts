import type { SupabaseClient } from '@supabase/supabase-js'
import { authorizeAccess } from '@/lib/auth/openfga'
import { logAuditEvent } from '@/lib/compliance/audit/audit-logger'

// Billing data types
interface Invoice {
  id: string
  invoice_number: string
  invoice_date: string
  due_date: string
  total_amount: number
  amount_paid: number
  balance_due: number
  status: string
  currency: string
}

interface Payment {
  id: string
  amount: number
  method: string
  payment_date: string
  status: string
}

interface BillingSummary {
  patient_id: string
  display_name: string
  current_balance: number
  total_invoiced: number
  total_paid: number
  invoices: Invoice[]
  payments: Payment[]
  summary: string
  disclaimer: string
}

// Convert paisa to rupees for display
function paisaToRupees(paisa: number): number {
  return paisa / 100
}

// Format currency for display
function formatCurrency(amount: number, currency: string): string {
  const rupees = paisaToRupees(amount)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency || 'INR',
  }).format(rupees)
}

// Build explanatory billing summary narrative
function buildBillingSummaryNarrative(input: {
  displayName: string
  invoiceCount: number
  currentBalance: number
  totalPaid: number
  currency: string
}): string {
  const balanceText =
    input.currentBalance > 0
      ? `outstanding balance of ${formatCurrency(input.currentBalance, input.currency)}`
      : input.currentBalance < 0
        ? `credit balance of ${formatCurrency(Math.abs(input.currentBalance), input.currency)}`
        : 'zero outstanding balance'

  const sections = [
    `Hello ${input.displayName}, here is your billing summary.`,
    `You have ${input.invoiceCount} invoice(s) on record with a ${balanceText}.`,
  ]

  if (input.totalPaid > 0) {
    sections.push(`Total payments recorded: ${formatCurrency(input.totalPaid, input.currency)}.`)
  }

  sections.push('For questions about specific charges, please contact our billing department.')

  return sections.join(' ')
}

/**
 * Get patient billing summary (self-read only)
 * Patients can only view their own billing information
 */
export async function getPatientBillingSummary(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  selfPatientId: string | null,
  patientId: string
): Promise<{ data: BillingSummary }> {
  // Self-read enforcement: patients can only view their own billing
  if (!selfPatientId || selfPatientId !== patientId) {
    throw new Error('FORBIDDEN:Billing access is limited to your own records')
  }

  // Authorization check
  const readDecision = await authorizeAccess({
    action: 'patient.read',
    userId,
    tenantId,
    role,
    patientId,
    isPatientSelf: true,
    isAssignedProvider: false,
  })
  if (!readDecision.allowed) {
    throw new Error('FORBIDDEN:Access denied by authorization policy')
  }

  // Get patient info
  const { data: patient, error: patientError } = await supabase
    .from('patients')
    .select('id, first_name, last_name')
    .eq('id', patientId)
    .eq('tenant_id', tenantId)
    .single()

  if (patientError || !patient) {
    throw new Error('Patient not found')
  }

  // Get invoices for patient
  const { data: invoices, error: invoicesError } = await supabase
    .from('invoices')
    .select(
      'id, invoice_number, invoice_date, due_date, total_amount, amount_paid, balance_due, status, currency'
    )
    .eq('patient_id', patientId)
    .eq('tenant_id', tenantId)
    .order('invoice_date', { ascending: false })

  if (invoicesError) {
    throw new Error(`Failed to fetch invoices: ${invoicesError.message}`)
  }

  // Get payments for patient
  const { data: payments, error: paymentsError } = await supabase
    .from('payments')
    .select('id, amount, method, payment_date, status')
    .eq('patient_id', patientId)
    .eq('tenant_id', tenantId)
    .order('payment_date', { ascending: false })

  if (paymentsError) {
    throw new Error(`Failed to fetch payments: ${paymentsError.message}`)
  }

  // Calculate totals
  const invoiceList: Invoice[] = (invoices || []).map((inv) => ({
    id: inv.id,
    invoice_number: inv.invoice_number,
    invoice_date: inv.invoice_date,
    due_date: inv.due_date,
    total_amount: inv.total_amount,
    amount_paid: inv.amount_paid,
    balance_due: inv.balance_due,
    status: inv.status,
    currency: inv.currency,
  }))

  const paymentList: Payment[] = (payments || []).map((pay) => ({
    id: pay.id,
    amount: pay.amount,
    method: pay.method,
    payment_date: pay.payment_date,
    status: pay.status,
  }))

  const totalInvoiced = invoiceList.reduce((sum, inv) => sum + inv.total_amount, 0)
  const totalPaid = paymentList.reduce((sum, pay) => sum + pay.amount, 0)
  const currentBalance = invoiceList.reduce((sum, inv) => sum + inv.balance_due, 0)

  const displayName = `${patient.first_name} ${patient.last_name}`.trim()
  const currency = invoiceList[0]?.currency || 'INR'

  // Build summary narrative
  const summary = buildBillingSummaryNarrative({
    displayName,
    invoiceCount: invoiceList.length,
    currentBalance,
    totalPaid,
    currency,
  })

  // Audit logging
  try {
    await logAuditEvent({
      event_type: 'data_access',
      actor_id: userId,
      actor_type: 'user',
      tenant_id: tenantId,
      patient_id: patientId,
      resource_type: 'patient_billing_summary',
      resource_id: patientId,
      action: 'read',
      reason: 'patient_self_billing_summary',
      data_categories: ['financial'],
      metadata: {
        invoice_count: invoiceList.length,
        payment_count: paymentList.length,
        summary_version: 'phase16-v1',
      },
    })
  } catch {
    // Audit failures must not widen access or break safe self-reads
  }

  return {
    data: {
      patient_id: patient.id,
      display_name: displayName,
      current_balance: currentBalance,
      total_invoiced: totalInvoiced,
      total_paid: totalPaid,
      invoices: invoiceList,
      payments: paymentList,
      summary,
      disclaimer:
        'This billing summary is for informational purposes only. For detailed questions about charges, payment plans, or insurance, please contact our billing department.',
    },
  }
}
