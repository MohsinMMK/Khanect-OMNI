package abdm

import "github.com/google/uuid"

func ProjectABDMPatientStatus(record *ABHARecord, consent *ConsentArtifact) ABDMPatientStatus {
	patientID := uuid.Nil
	if record != nil {
		patientID = record.PatientID
	}
	if consent != nil && patientID == uuid.Nil {
		patientID = consent.PatientID
	}

	status := ABDMPatientStatus{
		PatientID: patientID,
	}

	if record == nil {
		status.Status = ABDMStatusUnlinked
		return status
	}

	status.ABHANumber = record.ABHANumber
	status.ABHAAddress = record.ABHAAddress
	status.LastError = record.LastError
	if record.LinkTransactionID != "" {
		status.LinkTransaction = &ABDMLinkTransaction{
			TransactionID: record.LinkTransactionID,
			ABHANumber:    record.ABHANumber,
			Status:        "linked",
			LinkReference: record.LinkReference,
		}
	}

	switch record.Status {
	case "ERROR":
		status.Status = ABDMStatusError
		return status
	case "LINKING", "PENDING":
		status.Status = ABDMStatusLinking
		return status
	}

	if consent == nil {
		status.Status = ABDMStatusUnlinked
		return status
	}

	status.ConsentStatus = consent.Status
	switch consent.Status {
	case ConsentStatusRequested:
		status.Status = ABDMStatusConsentPending
	case ConsentStatusGranted:
		if record.RecordsSyncedAt != nil {
			status.Status = ABDMStatusReady
		} else {
			status.Status = ABDMStatusRecordsSyncing
		}
	default:
		status.Status = ABDMStatusError
	}

	return status
}
