package abdm

import (
	"fmt"
	"time"
)

func BuildFHIRDocumentBundle(input HIPFHIRDocumentInput) (*FHIRBundle, error) {
	if input.TransactionID == "" {
		return nil, fmt.Errorf("transaction ID is required")
	}
	if input.Patient.ID == "" {
		return nil, fmt.Errorf("patient ID is required")
	}
	if input.Encounter.ID == "" {
		return nil, fmt.Errorf("encounter ID is required")
	}

	composition := map[string]any{
		"resourceType": "Composition",
		"id":           fmt.Sprintf("composition-%s", input.TransactionID),
		"status":       "final",
		"type": map[string]any{
			"text": "ABDM Clinical Document",
		},
		"date": input.GeneratedAt.UTC().Format(time.RFC3339),
		"subject": map[string]string{
			"reference": fmt.Sprintf("Patient/%s", input.Patient.ID),
		},
		"encounter": map[string]string{
			"reference": fmt.Sprintf("Encounter/%s", input.Encounter.ID),
		},
	}

	sectionEntries := make([]map[string]string, 0, len(input.Documents))
	for _, document := range input.Documents {
		sectionEntries = append(sectionEntries, map[string]string{
			"reference": fmt.Sprintf("DocumentReference/%s", document.ID),
		})
	}
	composition["section"] = []map[string]any{
		{
			"title": "Supporting documents",
			"entry": sectionEntries,
		},
	}

	bundle := &FHIRBundle{
		ResourceType: "Bundle",
		Type:         "document",
		Timestamp:    input.GeneratedAt.UTC().Format(time.RFC3339),
		Identifier: map[string]string{
			"value": input.TransactionID,
		},
		Entry: []FHIRBundleEntry{
			{
				FullURL:  fmt.Sprintf("Composition/composition-%s", input.TransactionID),
				Resource: composition,
			},
			{
				FullURL: fmt.Sprintf("Patient/%s", input.Patient.ID),
				Resource: map[string]any{
					"resourceType": "Patient",
					"id":           input.Patient.ID,
					"identifier": []map[string]string{
						{"value": input.Patient.ABHAID},
					},
					"name": []map[string]any{
						{
							"given":  []string{input.Patient.GivenName},
							"family": input.Patient.FamilyName,
						},
					},
					"gender":    input.Patient.Gender,
					"birthDate": input.Patient.BirthDate,
				},
			},
			{
				FullURL: fmt.Sprintf("Encounter/%s", input.Encounter.ID),
				Resource: map[string]any{
					"resourceType": "Encounter",
					"id":           input.Encounter.ID,
					"status":       input.Encounter.Status,
					"class": map[string]string{
						"code": input.Encounter.ClassCode,
					},
					"subject": map[string]string{
						"reference": fmt.Sprintf("Patient/%s", input.Patient.ID),
					},
					"period": map[string]string{
						"start": input.Encounter.StartedAt,
						"end":   input.Encounter.FinishedAt,
					},
				},
			},
		},
	}

	for _, document := range input.Documents {
		bundle.Entry = append(bundle.Entry, FHIRBundleEntry{
			FullURL: fmt.Sprintf("DocumentReference/%s", document.ID),
			Resource: map[string]any{
				"resourceType": "DocumentReference",
				"id":           document.ID,
				"status":       "current",
				"subject": map[string]string{
					"reference": fmt.Sprintf("Patient/%s", input.Patient.ID),
				},
				"content": []map[string]any{
					{
						"attachment": map[string]string{
							"contentType": document.ContentType,
							"url":         document.URL,
							"title":       document.Title,
							"creation":    document.CreatedAt,
						},
					},
				},
			},
		})
	}

	return bundle, nil
}
