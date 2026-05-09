-- Drop triggers
DROP TRIGGER IF EXISTS update_ophthal_eye_exams_updated_at ON ophthal_eye_exams;
DROP TRIGGER IF EXISTS update_ophthal_visual_acuity_updated_at ON ophthal_visual_acuity;
DROP TRIGGER IF EXISTS update_ophthal_iop_updated_at ON ophthal_iop_monitoring;
DROP TRIGGER IF EXISTS update_ophthal_cataract_updated_at ON ophthal_cataract_surgeries;
DROP TRIGGER IF EXISTS update_ophthal_retinal_updated_at ON ophthal_retinal_imaging;
DROP TRIGGER IF EXISTS update_ophthal_optical_updated_at ON ophthal_optical_dispensing;
DROP TRIGGER IF EXISTS update_ophthal_contact_updated_at ON ophthal_contact_lens;
DROP TRIGGER IF EXISTS update_ophthal_glaucoma_updated_at ON ophthal_glaucoma_monitoring;
DROP TRIGGER IF EXISTS update_ophthal_pediatric_updated_at ON ophthal_pediatric_eye;
DROP TRIGGER IF EXISTS update_ophthal_cornea_updated_at ON ophthal_cornea_clinic;
DROP TRIGGER IF EXISTS update_ophthal_low_vision_updated_at ON ophthal_low_vision;
DROP TRIGGER IF EXISTS update_ophthal_oculoplasty_updated_at ON ophthal_oculoplasty;

-- Drop policies
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_eye_exams;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_visual_acuity;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_iop_monitoring;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_cataract_surgeries;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_retinal_imaging;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_optical_dispensing;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_contact_lens;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_glaucoma_monitoring;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_pediatric_eye;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_cornea_clinic;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_low_vision;
DROP POLICY IF EXISTS tenant_isolation_policy ON ophthal_oculoplasty;

-- Drop tables
DROP TABLE IF EXISTS ophthal_oculoplasty;
DROP TABLE IF EXISTS ophthal_low_vision;
DROP TABLE IF EXISTS ophthal_cornea_clinic;
DROP TABLE IF EXISTS ophthal_pediatric_eye;
DROP TABLE IF EXISTS ophthal_glaucoma_monitoring;
DROP TABLE IF EXISTS ophthal_contact_lens;
DROP TABLE IF EXISTS ophthal_optical_dispensing;
DROP TABLE IF EXISTS ophthal_retinal_imaging;
DROP TABLE IF EXISTS ophthal_cataract_surgeries;
DROP TABLE IF EXISTS ophthal_iop_monitoring;
DROP TABLE IF EXISTS ophthal_visual_acuity;
DROP TABLE IF EXISTS ophthal_eye_exams;
