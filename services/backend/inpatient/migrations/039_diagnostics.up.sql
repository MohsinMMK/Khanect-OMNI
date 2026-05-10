-- v0.40 Diagnostics & Imaging Deep

CREATE TABLE IF NOT EXISTS diagnostics_radiology_scheduling (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    order_date TIMESTAMPTZ NOT NULL,
    scheduled_date TIMESTAMPTZ,
    modality TEXT NOT NULL,
    body_part TEXT NOT NULL,
    procedure_code TEXT,
    contrast_required BOOLEAN DEFAULT FALSE,
    contrast_type TEXT,
    allergies_checked BOOLEAN DEFAULT FALSE,
    referring_physician_id UUID,
    radiologist_id UUID,
    technician_id UUID,
    priority TEXT DEFAULT 'routine',
    indications TEXT,
    clinical_history TEXT,
    status TEXT NOT NULL DEFAULT 'ordered' CHECK (status IN ('ordered', 'scheduled', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_ct_workflow (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    study_date TIMESTAMPTZ NOT NULL,
    scan_type TEXT NOT NULL,
    body_region TEXT NOT NULL,
    protocol TEXT,
    slices INT,
    contrast_used BOOLEAN DEFAULT FALSE,
    contrast_phase TEXT,
    radiation_dose_msv NUMERIC(8,4),
    images_acquired INT,
    reconstructed_images INT,
    pacs_study_uid TEXT,
    radiologist_id UUID,
    status TEXT NOT NULL DEFAULT 'acquired' CHECK (status IN ('acquired', 'reconstructed', 'reported', 'verified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_mri_workflow (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    study_date TIMESTAMPTZ NOT NULL,
    scan_type TEXT NOT NULL,
    body_region TEXT NOT NULL,
    field_strength TEXT,
    sequences JSONB,
    contrast_used BOOLEAN DEFAULT FALSE,
    contrast_agent TEXT,
    scan_duration_minutes INT,
    images_acquired INT,
    pacs_study_uid TEXT,
    radiologist_id UUID,
    status TEXT NOT NULL DEFAULT 'acquired' CHECK (status IN ('acquired', 'reconstructed', 'reported', 'verified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_ultrasound_workflow (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    study_date TIMESTAMPTZ NOT NULL,
    scan_type TEXT NOT NULL,
    body_region TEXT NOT NULL,
    probe_frequency TEXT,
    cine_loops INT,
    images_acquired INT,
    measurements JSONB,
    doppler_findings TEXT,
    elastography BOOLEAN DEFAULT FALSE,
    pacs_study_uid TEXT,
    sonographer_id UUID,
    radiologist_id UUID,
    status TEXT NOT NULL DEFAULT 'acquired' CHECK (status IN ('acquired', 'reported', 'verified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_dicom_viewer (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    series_number INT,
    instance_number INT,
    sop_instance_uid TEXT,
    modality TEXT,
    body_part TEXT,
    image_width INT,
    image_height INT,
    file_path TEXT,
    file_size_bytes INT,
    transfer_syntax TEXT,
    window_center NUMERIC(10,4),
    window_width NUMERIC(10,4),
    slice_thickness NUMERIC(8,4),
    pixel_spacing_x NUMERIC(8,4),
    pixel_spacing_y NUMERIC(8,4),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_radiologist_worklist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    modality TEXT NOT NULL,
    body_part TEXT NOT NULL,
    priority TEXT DEFAULT 'routine',
    received_at TIMESTAMPTZ NOT NULL,
    assigned_to UUID,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    report_text TEXT,
    impression TEXT,
    critical_findings BOOLEAN DEFAULT FALSE,
    notification_sent BOOLEAN DEFAULT FALSE,
    peer_review_required BOOLEAN DEFAULT FALSE,
    peer_reviewed_by UUID,
    turnaround_time_minutes INT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'verified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_tat_monitoring (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    modality TEXT NOT NULL,
    ordered_at TIMESTAMPTZ NOT NULL,
    scheduled_at TIMESTAMPTZ,
    acquired_at TIMESTAMPTZ,
    reported_at TIMESTAMPTZ,
    verified_at TIMESTAMPTZ,
    order_to_schedule_minutes INT,
    schedule_to_acquisition_minutes INT,
    acquisition_to_report_minutes INT,
    report_to_verification_minutes INT,
    total_turnaround_minutes INT,
    target_met BOOLEAN DEFAULT FALSE,
    delay_reason TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'reviewed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_imaging_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    period TEXT NOT NULL,
    modality TEXT NOT NULL,
    total_studies INT,
    total_contrast_studies INT,
    avg_turnaround_minutes NUMERIC(8,2),
    studies_within_target INT,
    studies_exceeding_target INT,
    critical_findings_count INT,
    peer_review_compliance_percent NUMERIC(5,2),
    radiation_dose_avg_msv NUMERIC(8,4),
    contrast_reaction_count INT,
    equipment_utilization_percent NUMERIC(5,2),
    radiologist_productivity JSONB,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_nuclear_medicine (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    study_date TIMESTAMPTZ NOT NULL,
    scan_type TEXT NOT NULL,
    radiopharmaceutical TEXT NOT NULL,
    administered_activity_mci NUMERIC(8,4),
    injection_time TIMESTAMPTZ,
    uptake_period_minutes INT,
    camera_type TEXT,
    collimator TEXT,
    images_acquired INT,
    pacs_study_uid TEXT,
    technologist_id UUID,
    radiologist_id UUID,
    status TEXT NOT NULL DEFAULT 'acquired' CHECK (status IN ('acquired', 'processed', 'reported', 'verified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_mammography (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    study_date TIMESTAMPTZ NOT NULL,
    view_type TEXT NOT NULL,
    breast_density TEXT,
    compression_force NUMERIC(6,2),
    radiation_dose_mgy NUMERIC(8,4),
    findings TEXT,
    bi_rads_category TEXT,
    recall_recommended BOOLEAN DEFAULT FALSE,
    comparison_prior DATE,
    pacs_study_uid TEXT,
    radiologist_id UUID,
    status TEXT NOT NULL DEFAULT 'acquired' CHECK (status IN ('acquired', 'reported', 'verified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_interventional_radiology (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    procedure_date TIMESTAMPTZ NOT NULL,
    procedure_type TEXT NOT NULL,
    indication TEXT,
    anesthesia_type TEXT,
    access_site TEXT,
    devices_used JSONB,
    contrast_volume_ml INT,
    fluoroscopy_time_minutes NUMERIC(6,2),
    radiation_dose_mgy NUMERIC(8,4),
    complications TEXT,
    outcome TEXT,
    interventional_radiologist_id UUID,
    assistant_id UUID,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS diagnostics_pacs_integration (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    pacs_server_url TEXT NOT NULL,
    server_name TEXT,
    ae_title TEXT,
    port INT,
    modality_supported JSONB,
    storage_capacity_gb INT,
    used_storage_gb INT,
    last_sync_at TIMESTAMPTZ,
    sync_status TEXT DEFAULT 'active',
    error_log TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'error')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_diagnostics_rad_sched_tenant ON diagnostics_radiology_scheduling(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_ct_tenant ON diagnostics_ct_workflow(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_mri_tenant ON diagnostics_mri_workflow(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_us_tenant ON diagnostics_ultrasound_workflow(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_dicom_tenant ON diagnostics_dicom_viewer(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_worklist_tenant ON diagnostics_radiologist_worklist(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_tat_tenant ON diagnostics_tat_monitoring(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_analytics_tenant ON diagnostics_imaging_analytics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_nuc_med_tenant ON diagnostics_nuclear_medicine(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_mammo_tenant ON diagnostics_mammography(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_ir_tenant ON diagnostics_interventional_radiology(tenant_id);
CREATE INDEX IF NOT EXISTS idx_diagnostics_pacs_tenant ON diagnostics_pacs_integration(tenant_id);

ALTER TABLE diagnostics_radiology_scheduling ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_radiology_scheduling FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_ct_workflow ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_ct_workflow FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_mri_workflow ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_mri_workflow FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_ultrasound_workflow ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_ultrasound_workflow FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_dicom_viewer ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_dicom_viewer FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_radiologist_worklist ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_radiologist_worklist FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_tat_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_tat_monitoring FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_imaging_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_imaging_analytics FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_nuclear_medicine ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_nuclear_medicine FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_mammography ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_mammography FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_interventional_radiology ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_interventional_radiology FORCE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_pacs_integration ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnostics_pacs_integration FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON diagnostics_radiology_scheduling USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_ct_workflow USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_mri_workflow USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_ultrasound_workflow USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_dicom_viewer USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_radiologist_worklist USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_tat_monitoring USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_imaging_analytics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_nuclear_medicine USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_mammography USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_interventional_radiology USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON diagnostics_pacs_integration USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_diagnostics_rad_sched_updated_at BEFORE UPDATE ON diagnostics_radiology_scheduling FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_ct_updated_at BEFORE UPDATE ON diagnostics_ct_workflow FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_mri_updated_at BEFORE UPDATE ON diagnostics_mri_workflow FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_us_updated_at BEFORE UPDATE ON diagnostics_ultrasound_workflow FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_dicom_updated_at BEFORE UPDATE ON diagnostics_dicom_viewer FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_worklist_updated_at BEFORE UPDATE ON diagnostics_radiologist_worklist FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_tat_updated_at BEFORE UPDATE ON diagnostics_tat_monitoring FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_analytics_updated_at BEFORE UPDATE ON diagnostics_imaging_analytics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_nuc_med_updated_at BEFORE UPDATE ON diagnostics_nuclear_medicine FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_mammo_updated_at BEFORE UPDATE ON diagnostics_mammography FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_ir_updated_at BEFORE UPDATE ON diagnostics_interventional_radiology FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diagnostics_pacs_updated_at BEFORE UPDATE ON diagnostics_pacs_integration FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
