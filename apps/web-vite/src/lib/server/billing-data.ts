/**
 * Server-only billing data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";

// ---------------------------------------------------------------------------
// Row types (internal) - matching the actual DB schema
// ---------------------------------------------------------------------------

interface InvoiceRow {
  id: string;
  tenant_id: string;
  invoice_number: string;
  patient_id: string;
  invoice_date: string;
  due_date: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  status: string;
  currency: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

interface InvoiceItemRow {
  id: string;
  invoice_id: string;
  tenant_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  tax_percent: number;
  tax_amount: number;
  discount_amount: number;
  total: number;
}

interface PatientRow {
  id: string;
  full_name: string;
  avatar_url: string | null;
}

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  patient_name: string;
  patient_avatar: string | null;
  invoice_date: string;
  due_date: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  status: string;
  currency: string;
  notes: string | null;
  items: InvoiceItem[];
  created_at: string;
}

export interface BillingListResult {
  invoices: Invoice[];
  summary: BillingSummary;
  warning: string | null;
}

export interface BillingSummary {
  totalRevenue: number;
  revenueChange: number;
  totalProfit: number;
  profitChange: number;
}

export interface BillingDataContext {
  tenantId: string;
  userId: string;
  role: string;
}

// ---------------------------------------------------------------------------
// Helper: Format patient name
// ---------------------------------------------------------------------------

type SupabaseClient = Awaited<ReturnType<typeof createRequestSupabaseServerClient>>;

async function getPatientNames(
  supabase: SupabaseClient,
  patientIds: string[],
  tenantId: string
): Promise<Map<string, { name: string; avatar: string | null }>> {
  if (patientIds.length === 0) return new Map();

  const uniqueIds = [...new Set(patientIds)];
  const { data, error } = await supabase
    .from("patients")
    .select("id, full_name, avatar_url")
    .in("id", uniqueIds)
    .eq("tenant_id", tenantId);

  if (error || !data) {
    return new Map();
  }

  const map = new Map<string, { name: string; avatar: string | null }>();
  for (const patient of data as PatientRow[]) {
    map.set(patient.id, { name: patient.full_name, avatar: patient.avatar_url });
  }
  return map;
}

// ---------------------------------------------------------------------------
// Helper: Fetch invoice items
// ---------------------------------------------------------------------------

async function getInvoiceItems(
  supabase: SupabaseClient,
  invoiceIds: string[],
  tenantId: string
): Promise<Map<string, InvoiceItem[]>> {
  if (invoiceIds.length === 0) return new Map();

  const { data, error } = await supabase
    .from("invoice_items")
    .select("id, invoice_id, description, quantity, unit_price, total")
    .in("invoice_id", invoiceIds)
    .eq("tenant_id", tenantId);

  if (error || !data) {
    return new Map();
  }

  const map = new Map<string, InvoiceItem[]>();
  for (const item of data as InvoiceItemRow[]) {
    const existing = map.get(item.invoice_id) || [];
    existing.push({
      id: item.id,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: item.total,
    });
    map.set(item.invoice_id, existing);
  }
  return map;
}

// ---------------------------------------------------------------------------
// fetchTenantBilling - Full invoice data with items and patient info
// ---------------------------------------------------------------------------

/**
 * Returns full invoice data including line items and patient details.
 * Tenant-scoped via RLS and explicit tenant_id filtering.
 */
export async function fetchTenantBilling(
  ctx: BillingDataContext
): Promise<BillingListResult> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required for billing queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const warnings: string[] = [];

  // Get current month date range for summary
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  // lastDayOfLastMonth used for future date range queries if needed

  // Fetch invoices for current and last month for summary
  const { data: summaryData, error: summaryError } = await supabase
    .from("invoices")
    .select("total_amount, amount_paid, created_at")
    .eq("tenant_id", ctx.tenantId)
    .gte("created_at", firstDayOfLastMonth.toISOString())
    .order("created_at", { ascending: false });

  if (summaryError) {
    warnings.push("summary");
  }

  // Calculate summary
  let currentMonthRevenue = 0;
  let lastMonthRevenue = 0;
  let currentMonthProfit = 0;
  let lastMonthProfit = 0;

  for (const inv of (summaryData || []) as { total_amount: number; amount_paid: number; created_at: string }[]) {
    const date = new Date(inv.created_at);
    const isCurrentMonth = date >= firstDayOfMonth;
    const isLastMonth = date >= firstDayOfLastMonth && date < firstDayOfMonth;

    if (isCurrentMonth) {
      currentMonthRevenue += inv.total_amount;
      currentMonthProfit += inv.amount_paid;
    } else if (isLastMonth) {
      lastMonthRevenue += inv.total_amount;
      lastMonthProfit += inv.amount_paid;
    }
  }

  // Fetch main invoice list
  const { data: invoicesData, error: invoicesError } = await supabase
    .from("invoices")
    .select(
      "id, tenant_id, invoice_number, patient_id, invoice_date, due_date, subtotal, tax_amount, discount_amount, total_amount, amount_paid, balance_due, status, currency, notes, created_at, updated_at, created_by, updated_by"
    )
    .eq("tenant_id", ctx.tenantId)
    .order("created_at", { ascending: false })
    .limit(100);

  if (invoicesError) {
    warnings.push("invoices");
  }

  const invoiceRows = (invoicesData || []) as InvoiceRow[];

  // Get patient info
  const patientIds = invoiceRows.map((inv) => inv.patient_id);
  const patientMap = await getPatientNames(supabase, patientIds, ctx.tenantId);

  // Get invoice items
  const invoiceIds = invoiceRows.map((inv) => inv.id);
  const itemsMap = await getInvoiceItems(supabase, invoiceIds, ctx.tenantId);

  // Build invoice objects
  const invoices: Invoice[] = invoiceRows.map((row) => {
    const patient = patientMap.get(row.patient_id);
    return {
      id: row.id,
      invoice_number: row.invoice_number,
      patient_id: row.patient_id,
      patient_name: patient?.name || "Unknown Patient",
      patient_avatar: patient?.avatar || null,
      invoice_date: row.invoice_date,
      due_date: row.due_date,
      subtotal: row.subtotal,
      tax_amount: row.tax_amount,
      discount_amount: row.discount_amount,
      total_amount: row.total_amount,
      amount_paid: row.amount_paid,
      balance_due: row.balance_due,
      status: row.status,
      currency: row.currency,
      notes: row.notes,
      items: itemsMap.get(row.id) || [],
      created_at: row.created_at,
    };
  });

  return {
    invoices,
    summary: {
      totalRevenue: currentMonthRevenue,
      revenueChange: currentMonthRevenue - lastMonthRevenue,
      totalProfit: currentMonthProfit,
      profitChange: currentMonthProfit - lastMonthProfit,
    },
    warning: warnings.length > 0 ? `Some data could not be loaded: ${warnings.join(", ")}` : null,
  };
}

// ---------------------------------------------------------------------------
// recordPayment - Create a payment record
// ---------------------------------------------------------------------------

export interface RecordPaymentInput {
  invoiceId: string;
  amount: number; // in paisa
  method: string;
  notes?: string;
}

export async function recordPayment(
  ctx: BillingDataContext,
  input: RecordPaymentInput
): Promise<{ success: boolean; error?: string }> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required");
  }

  const supabase = await createRequestSupabaseServerClient();

  // Get current invoice
  const { data: invoice, error: fetchError } = await supabase
    .from("invoices")
    .select("amount_paid, total_amount, patient_id")
    .eq("id", input.invoiceId)
    .eq("tenant_id", ctx.tenantId)
    .single();

  if (fetchError || !invoice) {
    return { success: false, error: "Invoice not found" };
  }

  const newAmountPaid = (invoice.amount_paid || 0) + input.amount;
  const newBalanceDue = Math.max(0, (invoice.total_amount || 0) - newAmountPaid);

  // Determine new status
  let newStatus = "partial";
  if (newBalanceDue <= 0) {
    newStatus = "paid";
  }

  // Insert payment
  const { error: paymentError } = await supabase.from("payments").insert({
    tenant_id: ctx.tenantId,
    invoice_id: input.invoiceId,
    patient_id: invoice.patient_id,
    amount: input.amount,
    method: input.method,
    payment_date: new Date().toISOString().split("T")[0],
    status: "completed",
    notes: input.notes || null,
    created_by: ctx.userId,
  });

  if (paymentError) {
    return { success: false, error: "Failed to record payment" };
  }

  // Update invoice
  const { error: updateError } = await supabase
    .from("invoices")
    .update({
      amount_paid: newAmountPaid,
      balance_due: newBalanceDue,
      status: newStatus,
      updated_at: new Date().toISOString(),
      updated_by: ctx.userId,
    })
    .eq("id", input.invoiceId)
    .eq("tenant_id", ctx.tenantId);

  if (updateError) {
    return { success: false, error: "Failed to update invoice" };
  }

  return { success: true };
}
