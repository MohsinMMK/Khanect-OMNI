-- Billing storage buckets for claim documents and invoice PDFs
INSERT INTO storage.buckets (id, name, public, avif_autodetection)
VALUES 
    ('claim-documents', 'claim-documents', false, false),
    ('invoice-pdfs', 'invoice-pdfs', false, false)
ON CONFLICT (id) DO NOTHING;

-- Helper to ensure path-based tenant isolation
-- Paths are expected as: {tenant_id}/.../

-- claim-documents: SELECT policy
CREATE POLICY "claim_documents_tenant_isolation_select" ON storage.objects
    FOR SELECT
    USING (
        bucket_id = 'claim-documents'
        AND (storage.foldername(name))[1] = current_setting('app.current_tenant')::text
    );

-- claim-documents: INSERT policy
CREATE POLICY "claim_documents_tenant_isolation_insert" ON storage.objects
    FOR INSERT
    WITH CHECK (
        bucket_id = 'claim-documents'
        AND (storage.foldername(name))[1] = current_setting('app.current_tenant')::text
    );

-- claim-documents: DELETE policy
CREATE POLICY "claim_documents_tenant_isolation_delete" ON storage.objects
    FOR DELETE
    USING (
        bucket_id = 'claim-documents'
        AND (storage.foldername(name))[1] = current_setting('app.current_tenant')::text
    );

-- invoice-pdfs: SELECT policy
CREATE POLICY "invoice_pdfs_tenant_isolation_select" ON storage.objects
    FOR SELECT
    USING (
        bucket_id = 'invoice-pdfs'
        AND (storage.foldername(name))[1] = current_setting('app.current_tenant')::text
    );

-- invoice-pdfs: INSERT policy
CREATE POLICY "invoice_pdfs_tenant_isolation_insert" ON storage.objects
    FOR INSERT
    WITH CHECK (
        bucket_id = 'invoice-pdfs'
        AND (storage.foldername(name))[1] = current_setting('app.current_tenant')::text
    );

-- invoice-pdfs: DELETE policy
CREATE POLICY "invoice_pdfs_tenant_isolation_delete" ON storage.objects
    FOR DELETE
    USING (
        bucket_id = 'invoice-pdfs'
        AND (storage.foldername(name))[1] = current_setting('app.current_tenant')::text
    );
