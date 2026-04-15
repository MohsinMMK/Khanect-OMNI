-- Add storage tracking columns to documents table
ALTER TABLE documents
ADD COLUMN IF NOT EXISTS storage_path text,
ADD COLUMN IF NOT EXISTS file_url text;

-- Index for faster patient-scoped lookups
CREATE INDEX IF NOT EXISTS idx_documents_patient_id ON documents(patient_id);
