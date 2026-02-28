/**
 * Billing API Client
 * 
 * Generated from OpenAPI spec: EVID-P05-contracts-backend-billing-20260227.yaml
 * Base path: /api/v1/billing
 * 
 * @module lib/api/clients/billing
 */

import type {
  Invoice,
  InvoiceDetail,
  CreateInvoiceRequest,
  UpdateInvoiceRequest,
  CancelInvoiceRequest,
  SendInvoiceRequest,
  ListInvoicesParams,
  PaginatedInvoiceResponse,
  Payment,
  PaymentDetail,
  CreatePaymentRequest,
  RefundRequest,
  ListPaymentsParams,
  PaginatedPaymentResponse,
  InsuranceClaim,
  InsuranceClaimDetail,
  CreateInsuranceClaimRequest,
  UpdateInsuranceClaimRequest,
  UpdateClaimStatusRequest,
  ListInsuranceClaimsParams,
  PaginatedInsuranceClaimResponse,
  ClaimDocument,
  BillingSummaryReport,
  BillingSummaryParams,
} from '../types';
import type { ApiClient } from '../client';

/**
 * Billing API client factory
 * 
 * @param client - The base API client instance
 * @returns Billing API methods
 * 
 * @example
 * ```typescript
 * const api = createApiClient(supabase);
 * const billingApi = createBillingApi(api);
 * 
 * // List invoices
 * const { data } = await billingApi.invoices.list({ status: ['sent', 'overdue'] });
 * ```
 */
export function createBillingApi(client: ApiClient) {
  const BASE_PATH = '/billing';
  const INVOICES_PATH = `${BASE_PATH}/invoices`;
  const PAYMENTS_PATH = `${BASE_PATH}/payments`;
  const CLAIMS_PATH = `${BASE_PATH}/insurance-claims`;
  const REPORTS_PATH = `${BASE_PATH}/reports`;

  return {
    // ========================================================================
    // Invoice Operations
    // ========================================================================
    
    invoices: {
      /**
       * List invoices with pagination and filtering
       * 
       * @param params - Query parameters for filtering and pagination
       * @returns Paginated list of invoices
       * 
       * @example
       * ```typescript
       * const { data, error } = await billingApi.invoices.list({
       *   page: 1,
       *   limit: 20,
       *   status: ['sent', 'overdue'],
       *   fromDate: '2026-02-01',
       *   toDate: '2026-02-28'
       * });
       * ```
       */
      async list(params?: ListInvoicesParams) {
        return client.get<PaginatedInvoiceResponse>(INVOICES_PATH, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
      },

      /**
       * Get a single invoice by ID
       * 
       * @param invoiceId - The invoice ID
       * @returns Invoice details
       * 
       * @example
       * ```typescript
       * const { data: invoice } = await billingApi.invoices.get('inv_123');
       * if (invoice) {
       *   console.log(invoice.totalAmount, invoice.balanceDue);
       * }
       * ```
       */
      async get(invoiceId: string) {
        return client.get<InvoiceDetail>(`${INVOICES_PATH}/${invoiceId}`);
      },

      /**
       * Create a new invoice
       * 
       * @param data - Invoice data
       * @returns Created invoice with details
       * 
       * @example
       * ```typescript
       * const { data: newInvoice } = await billingApi.invoices.create({
       *   patientId: 'pat_123',
       *   invoiceDate: '2026-02-27',
       *   dueDate: '2026-03-13',
       *   items: [
       *     {
       *       description: 'General Consultation',
       *       quantity: 1,
       *       unitPrice: 500.00
       *     }
       *   ]
       * });
       * ```
       */
      async create(data: CreateInvoiceRequest) {
        return client.post<InvoiceDetail>(INVOICES_PATH, data);
      },

      /**
       * Update an invoice (only draft invoices)
       * 
       * @param invoiceId - The invoice ID
       * @param data - Updated invoice data
       * @returns Updated invoice with details
       * 
       * @example
       * ```typescript
       * const { data } = await billingApi.invoices.update('inv_123', {
       *   notes: 'Updated billing notes'
       * });
       * ```
       */
      async update(invoiceId: string, data: UpdateInvoiceRequest) {
        return client.patch<InvoiceDetail>(`${INVOICES_PATH}/${invoiceId}`, data);
      },

      /**
       * Cancel an invoice
       * 
       * @param invoiceId - The invoice ID
       * @param data - Optional cancellation reason
       * @returns void
       * 
       * @example
       * ```typescript
       * await billingApi.invoices.cancel('inv_123', {
       *   reason: 'Billing error - needs correction'
       * });
       * ```
       */
      async cancel(invoiceId: string, data?: CancelInvoiceRequest) {
        return client.delete<void>(`${INVOICES_PATH}/${invoiceId}`, { body: data });
      },

      /**
       * Send an invoice to patient
       * 
       * @param invoiceId - The invoice ID
       * @param data - Send options
       * @returns Updated invoice
       * 
       * @example
       * ```typescript
       * // Send via email (default)
       * await billingApi.invoices.send('inv_123');
       * 
       * // Send via WhatsApp
       * await billingApi.invoices.send('inv_123', {
       *   sendMethod: 'whatsapp'
       * });
       * ```
       */
      async send(invoiceId: string, data?: SendInvoiceRequest) {
        return client.post<InvoiceDetail>(`${INVOICES_PATH}/${invoiceId}/send`, data ?? {});
      },

      /**
       * Download invoice as PDF
       * 
       * @param invoiceId - The invoice ID
       * @returns PDF blob
       * 
       * @example
       * ```typescript
       * const { data: pdfBlob } = await billingApi.invoices.downloadPdf('inv_123');
       * // Create download link
       * const url = URL.createObjectURL(pdfBlob);
       * ```
       */
      async downloadPdf(invoiceId: string) {
        return client.get<Blob>(`${INVOICES_PATH}/${invoiceId}/pdf`);
      },
    },

    // ========================================================================
    // Payment Operations
    // ========================================================================
    
    payments: {
      /**
       * List payments with pagination and filtering
       * 
       * @param params - Query parameters for filtering and pagination
       * @returns Paginated list of payments
       * 
       * @example
       * ```typescript
       * const { data } = await billingApi.payments.list({
       *   invoiceId: 'inv_123',
       *   method: 'upi',
       *   fromDate: '2026-02-01'
       * });
       * ```
       */
      async list(params?: ListPaymentsParams) {
        return client.get<PaginatedPaymentResponse>(PAYMENTS_PATH, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
      },

      /**
       * Get a single payment by ID
       * 
       * @param paymentId - The payment ID
       * @returns Payment details
       * 
       * @example
       * ```typescript
       * const { data: payment } = await billingApi.payments.get('pay_123');
       * ```
       */
      async get(paymentId: string) {
        return client.get<PaymentDetail>(`${PAYMENTS_PATH}/${paymentId}`);
      },

      /**
       * Record a new payment
       * 
       * @param data - Payment data
       * @returns Created payment with details
       * 
       * @example
       * ```typescript
       * const { data } = await billingApi.payments.record({
       *   invoiceId: 'inv_123',
       *   amount: 5900.00,
       *   method: 'upi',
       *   transactionId: 'UPI123456789',
       *   paymentDate: '2026-02-28'
       * });
       * ```
       */
      async record(data: CreatePaymentRequest) {
        return client.post<PaymentDetail>(PAYMENTS_PATH, data);
      },

      /**
       * Refund a payment
       * 
       * @param paymentId - The payment ID
       * @param data - Refund request
       * @returns Updated payment with details
       * 
       * @example
       * ```typescript
       * const { data } = await billingApi.payments.refund('pay_123', {
       *   amount: 5900.00,
       *   reason: 'Patient request - overpayment'
       * });
       * ```
       */
      async refund(paymentId: string, data: RefundRequest) {
        return client.post<PaymentDetail>(`${PAYMENTS_PATH}/${paymentId}/refund`, data);
      },
    },

    // ========================================================================
    // Insurance Claim Operations
    // ========================================================================
    
    claims: {
      /**
       * List insurance claims with pagination and filtering
       * 
       * @param params - Query parameters for filtering and pagination
       * @returns Paginated list of claims
       * 
       * @example
       * ```typescript
       * const { data } = await billingApi.claims.list({
       *   status: ['submitted', 'pending'],
       *   patientId: 'pat_123'
       * });
       * ```
       */
      async list(params?: ListInsuranceClaimsParams) {
        return client.get<PaginatedInsuranceClaimResponse>(CLAIMS_PATH, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
      },

      /**
       * Get a single insurance claim by ID
       * 
       * @param claimId - The claim ID
       * @returns Claim details
       * 
       * @example
       * ```typescript
       * const { data: claim } = await billingApi.claims.get('clm_123');
       * ```
       */
      async get(claimId: string) {
        return client.get<InsuranceClaimDetail>(`${CLAIMS_PATH}/${claimId}`);
      },

      /**
       * Create a new insurance claim
       * 
       * @param data - Claim data
       * @returns Created claim with details
       * 
       * @example
       * ```typescript
       * const { data } = await billingApi.claims.create({
       *   patientId: 'pat_123',
       *   invoiceId: 'inv_456',
       *   insuranceProviderId: 'ins_789',
       *   claimAmount: 5000.00
       * });
       * ```
       */
      async create(data: CreateInsuranceClaimRequest) {
        return client.post<InsuranceClaimDetail>(CLAIMS_PATH, data);
      },

      /**
       * Update an insurance claim
       * 
       * @param claimId - The claim ID
       * @param data - Updated claim data
       * @returns Updated claim with details
       * 
       * @example
       * ```typescript
       * await billingApi.claims.update('clm_123', {
       *   claimAmount: 5500.00,
       *   notes: 'Updated claim amount'
       * });
       * ```
       */
      async update(claimId: string, data: UpdateInsuranceClaimRequest) {
        return client.patch<InsuranceClaimDetail>(`${CLAIMS_PATH}/${claimId}`, data);
      },

      /**
       * Update claim status
       * 
       * @param claimId - The claim ID
       * @param data - Status update data
       * @returns Updated claim with details
       * 
       * @example
       * ```typescript
       * await billingApi.claims.updateStatus('clm_123', {
       *   status: 'approved',
       *   notes: 'Claim approved by insurance provider'
       * });
       * ```
       */
      async updateStatus(claimId: string, data: UpdateClaimStatusRequest) {
        return client.patch<InsuranceClaimDetail>(`${CLAIMS_PATH}/${claimId}/status`, data);
      },

      /**
       * Upload a document for an insurance claim
       * 
       * @param claimId - The claim ID
       * @param formData - Form data with file and document type
       * @returns Created document
       * 
       * @example
       * ```typescript
       * const formData = new FormData();
       * formData.append('file', fileInput.files[0]);
       * formData.append('documentType', 'prescription');
       * 
       * const { data } = await billingApi.claims.uploadDocument('clm_123', formData);
       * ```
       */
      async uploadDocument(claimId: string, formData: FormData) {
        return client.post<ClaimDocument>(`${CLAIMS_PATH}/${claimId}/documents`, formData);
      },
    },

    // ========================================================================
    // Report Operations
    // ========================================================================
    
    reports: {
      /**
       * Get billing summary report
       * 
       * @param params - Report parameters
       * @returns Billing summary report
       * 
       * @example
       * ```typescript
       * const { data } = await billingApi.reports.summary({
       *   fromDate: '2026-02-01',
       *   toDate: '2026-02-28',
       *   groupBy: 'day'
       * });
       * 
       * if (data) {
       *   console.log(`Total: ${data.summary.totalAmount}`);
       * }
       * ```
       */
      async summary(params: BillingSummaryParams) {
        return client.get<BillingSummaryReport>(`${REPORTS_PATH}/summary`, { params: params as unknown as Record<string, string | number | boolean | null | undefined> });
      },
    },
  };
}

/** Type for the Billing API client */
export type BillingApi = ReturnType<typeof createBillingApi>;
