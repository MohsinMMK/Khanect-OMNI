package auth

// trustedIdentityIDs resolves authorization identities from app_metadata only.
// Supabase users can edit user_metadata, including on an otherwise valid JWT,
// so it must never bind a caller to patient or staff records.
func trustedIdentityIDs(userID string, appMetadata map[string]any) (patientID, staffID string) {
	patientID, _ = appMetadata["patient_id"].(string)
	staffID, _ = appMetadata["staff_id"].(string)
	if staffID == "" {
		staffID = userID
	}
	return patientID, staffID
}
