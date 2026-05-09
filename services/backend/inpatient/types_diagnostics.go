package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type DiagnosticsRadScheduling struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	OrderDate             time.Time  `json:"order_date"`
	ScheduledDate         *time.Time `json:"scheduled_date,omitempty"`
	Modality              string     `json:"modality"`
	BodyPart              string     `json:"body_part"`
	ProcedureCode         *string    `json:"procedure_code,omitempty"`
	ContrastRequired      *bool      `json:"contrast_required,omitempty"`
	ContrastType          *string    `json:"contrast_type,omitempty"`
	AllergiesChecked      *bool      `json:"allergies_checked,omitempty"`
	ReferringPhysicianID  *uuid.UUID `json:"referring_physician_id,omitempty"`
	RadiologistID         *uuid.UUID `json:"radiologist_id,omitempty"`
	TechnicianID          *uuid.UUID `json:"technician_id,omitempty"`
	Priority              *string    `json:"priority,omitempty"`
	Indications           *string    `json:"indications,omitempty"`
	ClinicalHistory       *string    `json:"clinical_history,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type DiagnosticsCTWorkflow struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	StudyDate           time.Time  `json:"study_date"`
	ScanType            string     `json:"scan_type"`
	BodyRegion          string     `json:"body_region"`
	Protocol            *string    `json:"protocol,omitempty"`
	Slices              *int       `json:"slices,omitempty"`
	ContrastUsed        *bool      `json:"contrast_used,omitempty"`
	ContrastPhase       *string    `json:"contrast_phase,omitempty"`
	RadiationDoseMSv    *float64   `json:"radiation_dose_msv,omitempty"`
	ImagesAcquired      *int       `json:"images_acquired,omitempty"`
	ReconstructedImages *int       `json:"reconstructed_images,omitempty"`
	PACSStudyUID        *string    `json:"pacs_study_uid,omitempty"`
	RadiologistID       *uuid.UUID `json:"radiologist_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type DiagnosticsMRIWorkflow struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	StudyDate           time.Time  `json:"study_date"`
	ScanType            string     `json:"scan_type"`
	BodyRegion          string     `json:"body_region"`
	FieldStrength       *string    `json:"field_strength,omitempty"`
	Sequences           []byte     `json:"sequences,omitempty"`
	ContrastUsed        *bool      `json:"contrast_used,omitempty"`
	ContrastAgent       *string    `json:"contrast_agent,omitempty"`
	ScanDurationMinutes *int       `json:"scan_duration_minutes,omitempty"`
	ImagesAcquired      *int       `json:"images_acquired,omitempty"`
	PACSStudyUID        *string    `json:"pacs_study_uid,omitempty"`
	RadiologistID       *uuid.UUID `json:"radiologist_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type DiagnosticsUltrasoundWorkflow struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	StudyDate       time.Time  `json:"study_date"`
	ScanType        string     `json:"scan_type"`
	BodyRegion      string     `json:"body_region"`
	ProbeFrequency  *string    `json:"probe_frequency,omitempty"`
	CineLoops       *int       `json:"cine_loops,omitempty"`
	ImagesAcquired  *int       `json:"images_acquired,omitempty"`
	Measurements    []byte     `json:"measurements,omitempty"`
	DopplerFindings *string    `json:"doppler_findings,omitempty"`
	Elastography    *bool      `json:"elastography,omitempty"`
	PACSStudyUID    *string    `json:"pacs_study_uid,omitempty"`
	SonographerID   *uuid.UUID `json:"sonographer_id,omitempty"`
	RadiologistID   *uuid.UUID `json:"radiologist_id,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type DiagnosticsDICOMViewer struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	StudyID           uuid.UUID  `json:"study_id"`
	SeriesNumber      *int       `json:"series_number,omitempty"`
	InstanceNumber    *int       `json:"instance_number,omitempty"`
	SOPInstanceUID    *string    `json:"sop_instance_uid,omitempty"`
	Modality          *string    `json:"modality,omitempty"`
	BodyPart          *string    `json:"body_part,omitempty"`
	ImageWidth        *int       `json:"image_width,omitempty"`
	ImageHeight       *int       `json:"image_height,omitempty"`
	FilePath          *string    `json:"file_path,omitempty"`
	FileSizeBytes     *int       `json:"file_size_bytes,omitempty"`
	TransferSyntax    *string    `json:"transfer_syntax,omitempty"`
	WindowCenter      *float64   `json:"window_center,omitempty"`
	WindowWidth       *float64   `json:"window_width,omitempty"`
	SliceThickness    *float64   `json:"slice_thickness,omitempty"`
	PixelSpacingX     *float64   `json:"pixel_spacing_x,omitempty"`
	PixelSpacingY     *float64   `json:"pixel_spacing_y,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type DiagnosticsRadiologistWorklist struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	StudyID            uuid.UUID  `json:"study_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	Modality           string     `json:"modality"`
	BodyPart           string     `json:"body_part"`
	Priority           *string    `json:"priority,omitempty"`
	ReceivedAt         time.Time  `json:"received_at"`
	AssignedTo         *uuid.UUID `json:"assigned_to,omitempty"`
	StartedAt          *time.Time `json:"started_at,omitempty"`
	CompletedAt        *time.Time `json:"completed_at,omitempty"`
	ReportText         *string    `json:"report_text,omitempty"`
	Impression         *string    `json:"impression,omitempty"`
	CriticalFindings   *bool      `json:"critical_findings,omitempty"`
	NotificationSent   *bool      `json:"notification_sent,omitempty"`
	PeerReviewRequired *bool      `json:"peer_review_required,omitempty"`
	PeerReviewedBy     *uuid.UUID `json:"peer_reviewed_by,omitempty"`
	TurnaroundTimeMinutes *int    `json:"turnaround_time_minutes,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type DiagnosticsTATMonitoring struct {
	ID                            uuid.UUID  `json:"id"`
	TenantID                      uuid.UUID  `json:"tenant_id"`
	StudyID                       uuid.UUID  `json:"study_id"`
	Modality                      string     `json:"modality"`
	OrderedAt                     time.Time  `json:"ordered_at"`
	ScheduledAt                   *time.Time `json:"scheduled_at,omitempty"`
	AcquiredAt                    *time.Time `json:"acquired_at,omitempty"`
	ReportedAt                    *time.Time `json:"reported_at,omitempty"`
	VerifiedAt                    *time.Time `json:"verified_at,omitempty"`
	OrderToScheduleMinutes        *int       `json:"order_to_schedule_minutes,omitempty"`
	ScheduleToAcquisitionMinutes  *int       `json:"schedule_to_acquisition_minutes,omitempty"`
	AcquisitionToReportMinutes    *int       `json:"acquisition_to_report_minutes,omitempty"`
	ReportToVerificationMinutes   *int       `json:"report_to_verification_minutes,omitempty"`
	TotalTurnaroundMinutes        *int       `json:"total_turnaround_minutes,omitempty"`
	TargetMet                     *bool      `json:"target_met,omitempty"`
	DelayReason                   *string    `json:"delay_reason,omitempty"`
	Status                        string     `json:"status"`
	CreatedAt                     time.Time  `json:"created_at"`
	UpdatedAt                     time.Time  `json:"updated_at"`
}

type DiagnosticsImagingAnalytics struct {
	ID                          uuid.UUID  `json:"id"`
	TenantID                    uuid.UUID  `json:"tenant_id"`
	Period                      string     `json:"period"`
	Modality                    string     `json:"modality"`
	TotalStudies                *int       `json:"total_studies,omitempty"`
	TotalContrastStudies        *int       `json:"total_contrast_studies,omitempty"`
	AvgTurnaroundMinutes        *float64   `json:"avg_turnaround_minutes,omitempty"`
	StudiesWithinTarget         *int       `json:"studies_within_target,omitempty"`
	StudiesExceedingTarget      *int       `json:"studies_exceeding_target,omitempty"`
	CriticalFindingsCount       *int       `json:"critical_findings_count,omitempty"`
	PeerReviewCompliancePercent *float64   `json:"peer_review_compliance_percent,omitempty"`
	RadiationDoseAvgMSv         *float64   `json:"radiation_dose_avg_msv,omitempty"`
	ContrastReactionCount       *int       `json:"contrast_reaction_count,omitempty"`
	EquipmentUtilizationPercent *float64   `json:"equipment_utilization_percent,omitempty"`
	RadiologistProductivity     []byte     `json:"radiologist_productivity,omitempty"`
	Status                      string     `json:"status"`
	CreatedAt                   time.Time  `json:"created_at"`
	UpdatedAt                   time.Time  `json:"updated_at"`
}

type DiagnosticsNuclearMedicine struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	StudyDate             time.Time  `json:"study_date"`
	ScanType              string     `json:"scan_type"`
	Radiopharmaceutical   string     `json:"radiopharmaceutical"`
	AdministeredActivityMCI *float64 `json:"administered_activity_mci,omitempty"`
	InjectionTime         *time.Time `json:"injection_time,omitempty"`
	UptakePeriodMinutes   *int       `json:"uptake_period_minutes,omitempty"`
	CameraType            *string    `json:"camera_type,omitempty"`
	Collimator            *string    `json:"collimator,omitempty"`
	ImagesAcquired        *int       `json:"images_acquired,omitempty"`
	PACSStudyUID          *string    `json:"pacs_study_uid,omitempty"`
	TechnologistID        *uuid.UUID `json:"technologist_id,omitempty"`
	RadiologistID         *uuid.UUID `json:"radiologist_id,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type DiagnosticsMammography struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	StudyDate          time.Time  `json:"study_date"`
	ViewType           string     `json:"view_type"`
	BreastDensity      *string    `json:"breast_density,omitempty"`
	CompressionForce   *float64   `json:"compression_force,omitempty"`
	RadiationDoseMGy   *float64   `json:"radiation_dose_mgy,omitempty"`
	Findings           *string    `json:"findings,omitempty"`
	BIRADSCategory     *string    `json:"bi_rads_category,omitempty"`
	RecallRecommended  *bool      `json:"recall_recommended,omitempty"`
	ComparisonPrior    *time.Time `json:"comparison_prior,omitempty"`
	PACSStudyUID       *string    `json:"pacs_study_uid,omitempty"`
	RadiologistID      *uuid.UUID `json:"radiologist_id,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type DiagnosticsInterventionalRadiology struct {
	ID                         uuid.UUID  `json:"id"`
	TenantID                   uuid.UUID  `json:"tenant_id"`
	PatientID                  uuid.UUID  `json:"patient_id"`
	ProcedureDate              time.Time  `json:"procedure_date"`
	ProcedureType              string     `json:"procedure_type"`
	Indication                 *string    `json:"indication,omitempty"`
	AnesthesiaType             *string    `json:"anesthesia_type,omitempty"`
	AccessSite                 *string    `json:"access_site,omitempty"`
	DevicesUsed                []byte     `json:"devices_used,omitempty"`
	ContrastVolumeML           *int       `json:"contrast_volume_ml,omitempty"`
	FluoroscopyTimeMinutes     *float64   `json:"fluoroscopy_time_minutes,omitempty"`
	RadiationDoseMGy           *float64   `json:"radiation_dose_mgy,omitempty"`
	Complications              *string    `json:"complications,omitempty"`
	Outcome                    *string    `json:"outcome,omitempty"`
	InterventionalRadiologistID *uuid.UUID `json:"interventional_radiologist_id,omitempty"`
	AssistantID                *uuid.UUID `json:"assistant_id,omitempty"`
	Status                     string     `json:"status"`
	CreatedAt                  time.Time  `json:"created_at"`
	UpdatedAt                  time.Time  `json:"updated_at"`
}

type DiagnosticsPACSIntegration struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PACSServerURL      string     `json:"pacs_server_url"`
	ServerName         *string    `json:"server_name,omitempty"`
	AETitle            *string    `json:"ae_title,omitempty"`
	Port               *int       `json:"port,omitempty"`
	ModalitySupported  []byte     `json:"modality_supported,omitempty"`
	StorageCapacityGB  *int       `json:"storage_capacity_gb,omitempty"`
	UsedStorageGB      *int       `json:"used_storage_gb,omitempty"`
	LastSyncAt         *time.Time `json:"last_sync_at,omitempty"`
	SyncStatus         *string    `json:"sync_status,omitempty"`
	ErrorLog           *string    `json:"error_log,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type DiagnosticsRadSchedulingListResponse struct{ Data []DiagnosticsRadScheduling `json:"data"` }
type DiagnosticsCTWorkflowListResponse struct{ Data []DiagnosticsCTWorkflow `json:"data"` }
type DiagnosticsMRIWorkflowListResponse struct{ Data []DiagnosticsMRIWorkflow `json:"data"` }
type DiagnosticsUltrasoundWorkflowListResponse struct{ Data []DiagnosticsUltrasoundWorkflow `json:"data"` }
type DiagnosticsDICOMViewerListResponse struct{ Data []DiagnosticsDICOMViewer `json:"data"` }
type DiagnosticsRadiologistWorklistListResponse struct{ Data []DiagnosticsRadiologistWorklist `json:"data"` }
type DiagnosticsTATMonitoringListResponse struct{ Data []DiagnosticsTATMonitoring `json:"data"` }
type DiagnosticsImagingAnalyticsListResponse struct{ Data []DiagnosticsImagingAnalytics `json:"data"` }
type DiagnosticsNuclearMedicineListResponse struct{ Data []DiagnosticsNuclearMedicine `json:"data"` }
type DiagnosticsMammographyListResponse struct{ Data []DiagnosticsMammography `json:"data"` }
type DiagnosticsInterventionalRadiologyListResponse struct{ Data []DiagnosticsInterventionalRadiology `json:"data"` }
type DiagnosticsPACSIntegrationListResponse struct{ Data []DiagnosticsPACSIntegration `json:"data"` }
