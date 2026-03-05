package agent

import (
	"fmt"
	"strings"
)

type TriageEngine struct{}

func NewTriageEngine() *TriageEngine {
	return &TriageEngine{}
}

var emergencySymptoms = []string{
	"chest pain", "heart attack", "stroke", "severe bleeding", "unconscious",
	"not breathing", "difficulty breathing", "severe chest pain", "seizure",
	"severe allergic reaction", "anaphylaxis", "poisoning", "overdose",
	"severe burn", "major trauma", "head injury", "neck injury", "spinal injury",
	"suicidal", "homicidal", "psychosis", "severe dehydration",
	"severe abdominal pain", "sudden vision loss", "sudden weakness",
	"slurred speech", "facial droop", "one-sided weakness", "numbness",
	"blue lips", "blue fingers", "cold clammy skin", "severe headache",
	"thunderclap headache", "stiff neck with fever",
}

var urgentSymptoms = []string{
	"high fever", "persistent fever", "severe sore throat", "ear pain",
	"eye pain", "vision changes", "urinary pain", "abdominal pain",
	"back pain", "joint swelling", "minor burns", "cuts needing stitches",
	"sprains", "fractures", "dehydration", "vomiting", "diarrhea",
	"persistent cough", "wheezing", "asthma attack", "skin rash",
	"animal bite", "insect bite", "minor allergic reaction",
	"medication side effects", "worsening chronic condition",
	"pregnancy complications", "decreased fetal movement",
}

var selfCareSymptoms = []string{
	"mild cold", "runny nose", "sneezing", "mild cough", "sore throat",
	"mild headache", "muscle aches", "mild fever", "mild nausea",
	"minor cut", "scrapes", "bruises", "mild sunburn", "chapped lips",
	"dry skin", "minor rash", "allergies", "hay fever", "indigestion",
	"heartburn", "constipation", "mild diarrhea", "insomnia", "stress",
	"mild anxiety", "menstrual cramps", "minor back strain",
}

var departmentRouting = map[string]string{
	"chest pain":   "emergency",
	"heart":        "cardiology",
	"cardiac":      "cardiology",
	"breathing":    "pulmonology",
	"lung":         "pulmonology",
	"asthma":       "pulmonology",
	"skin":         "dermatology",
	"rash":         "dermatology",
	"eye":          "ophthalmology",
	"vision":       "ophthalmology",
	"ear":          "ent",
	"hearing":      "ent",
	"nose":         "ent",
	"throat":       "ent",
	"bone":         "orthopedics",
	"joint":        "orthopedics",
	"fracture":     "orthopedics",
	"sprain":       "orthopedics",
	"back pain":    "orthopedics",
	"brain":        "neurology",
	"headache":     "neurology",
	"migraine":     "neurology",
	"seizure":      "neurology",
	"mental":       "psychiatry",
	"depression":   "psychiatry",
	"anxiety":      "psychiatry",
	"pregnancy":    "obgyn",
	"gynecology":   "obgyn",
	"urinary":      "urology",
	"kidney":       "nephrology",
	"stomach":      "gastroenterology",
	"digestion":    "gastroenterology",
	"diabetes":     "endocrinology",
	"thyroid":      "endocrinology",
	"child":        "pediatrics",
	"baby":         "pediatrics",
	"elderly":      "geriatrics",
	"cancer":       "oncology",
	"tumor":        "oncology",
	"infection":    "infectious_disease",
	"fever":        "general_medicine",
	"checkup":      "general_medicine",
	"physical":     "general_medicine",
	"vaccination":  "general_medicine",
	"immunization": "general_medicine",
	"dental":       "dentistry",
	"tooth":        "dentistry",
}

func (e *TriageEngine) Assess(symptoms []string, _ map[string]any) (*TriageResponse, error) {
	if len(symptoms) == 0 {
		return nil, fmt.Errorf("at least one symptom is required")
	}

	normalized := make([]string, 0, len(symptoms))
	for _, symptom := range symptoms {
		normalized = append(normalized, strings.ToLower(strings.TrimSpace(symptom)))
	}

	urgency := "routine"
	confidence := 0.72
	routing := "PRIMARY_CARE"
	disclaimer := "This assessment is for informational purposes only and is not a diagnosis. If you feel unsafe or symptoms worsen, seek in-person medical care immediately."
	redFlags := []string{}

	if matched, flags := matchSymptoms(normalized, emergencySymptoms, "Emergency indicator"); matched {
		urgency = "emergency"
		confidence = 0.92
		routing = "ER_IMMEDIATE"
		disclaimer = "This assessment is for informational purposes only and is not a diagnosis. For emergency symptoms, call 108 or go to the nearest emergency department immediately."
		redFlags = flags
	} else if matched, flags := matchSymptoms(normalized, urgentSymptoms, "Urgent indicator"); matched {
		urgency = "urgent"
		confidence = 0.84
		routing = "URGENT_CARE_SAME_DAY"
		redFlags = flags
	} else if matched, _ := matchSymptoms(normalized, selfCareSymptoms, "Self-care indicator"); matched {
		urgency = "self_care"
		confidence = 0.78
		routing = "SELF_CARE_HOME_MONITORING"
	}

	return &TriageResponse{
		Urgency:               urgency,
		Confidence:            confidence,
		RoutingRecommendation: routing,
		RedFlags:              redFlags,
		Disclaimer:            disclaimer,
	}, nil
}

func (e *TriageEngine) RecommendDepartment(symptoms []string, urgency string) *DepartmentRecommendation {
	if strings.EqualFold(urgency, "emergency") {
		return &DepartmentRecommendation{
			RecommendedDepartment:  "emergency",
			AlternativeDepartments: []string{"general_medicine"},
			Confidence:             0.98,
			Rationale:              "Emergency symptoms should be routed to emergency care first.",
		}
	}

	symptomText := strings.ToLower(strings.Join(symptoms, " "))
	for key, department := range departmentRouting {
		if strings.Contains(symptomText, key) {
			return &DepartmentRecommendation{
				RecommendedDepartment:  department,
				AlternativeDepartments: []string{"general_medicine"},
				Confidence:             0.82,
				Rationale:              fmt.Sprintf("Symptoms matched the %s specialty routing rules.", department),
			}
		}
	}

	return &DepartmentRecommendation{
		RecommendedDepartment:  "general_medicine",
		AlternativeDepartments: []string{"family_medicine"},
		Confidence:             0.65,
		Rationale:              "No specialty-specific pattern matched, so general medicine is the safest default.",
	}
}

func matchSymptoms(symptoms []string, candidates []string, prefix string) (bool, []string) {
	flags := []string{}
	for _, symptom := range symptoms {
		for _, candidate := range candidates {
			if strings.Contains(symptom, candidate) || strings.Contains(candidate, symptom) {
				flags = append(flags, fmt.Sprintf("%s: %s", prefix, candidate))
			}
		}
	}
	return len(flags) > 0, flags
}
