package agent

import (
	"strings"
	"testing"
)

func TestTriageAssessEmergencySymptoms(t *testing.T) {
	engine := NewTriageEngine()

	response, err := engine.Assess([]string{"Chest pain", "difficulty breathing"}, nil)
	if err != nil {
		t.Fatalf("Assess() error = %v", err)
	}

	if response.Urgency != "emergency" {
		t.Fatalf("Urgency = %q, want emergency", response.Urgency)
	}
	if response.RoutingRecommendation != "ER_IMMEDIATE" {
		t.Fatalf("RoutingRecommendation = %q, want ER_IMMEDIATE", response.RoutingRecommendation)
	}
	if !strings.Contains(response.Disclaimer, "108") {
		t.Fatalf("Disclaimer = %q, want emergency contact guidance", response.Disclaimer)
	}
}

func TestTriageRecommendDepartment(t *testing.T) {
	engine := NewTriageEngine()

	recommendation := engine.RecommendDepartment([]string{"Recurring headaches with vision changes"}, "routine")
	if recommendation.RecommendedDepartment != "ophthalmology" && recommendation.RecommendedDepartment != "neurology" {
		t.Fatalf("RecommendedDepartment = %q, want ophthalmology or neurology", recommendation.RecommendedDepartment)
	}
	if recommendation.Confidence <= 0 {
		t.Fatalf("Confidence = %f, want > 0", recommendation.Confidence)
	}
}
