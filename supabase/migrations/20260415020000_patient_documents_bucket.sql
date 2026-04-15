-- Patient documents storage bucket
INSERT INTO storage.buckets (id, name, public, avif_autodetection)
VALUES ('patient-documents', 'patient-documents', false, false)
ON CONFLICT (id) DO NOTHING;

-- patient-documents: SELECT policy
CREATE POLICY "patient_documents_tenant_isolation_select" ON storage.objects
    FOR SELECT
    USING (
        bucket_id = 'patient-documents'
        AND (storage.foldername(name))[1] = current_setting('app.current_tenant')::text
    );

-- patient-documents: INSERT policy
CREATE POLICY "patient_documents_tenant_isolation_insert" ON storage.objects
    FOR INSERT
    WITH CHECK (
        bucket_id = 'patient-documents'
        AND (storage.foldername(name))[1] = current_setting('app.current_tenant')::text
    );

-- patient-documents: DELETE policy
CREATE POLICY "patient_documents_tenant_isolation_delete" ON storage.objects
    FOR DELETE
    USING (
        bucket_id = 'patient-documents'
        AND (storage.foldername(name))[1] = current_setting('app.current_tenant')::text
    );
