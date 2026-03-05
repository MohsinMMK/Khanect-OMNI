package agent

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"os"
	"strings"
	"sync"
	"time"

	authctx "backend/auth"
	"backend/tenant"
)

type RetellWebhookVerifier struct {
	Secret string
}

func (v RetellWebhookVerifier) Verify(payload []byte, signature string) bool {
	if v.Secret == "" || signature == "" {
		return false
	}

	digest := hmac.New(sha256.New, []byte(v.Secret))
	digest.Write(payload)
	expected := fmt.Sprintf("sha256=%x", digest.Sum(nil))
	return hmac.Equal([]byte(expected), []byte(signature))
}

type RetellEventDeduplicator struct {
	mu   sync.Mutex
	seen map[string]struct{}
}

func NewRetellEventDeduplicator() *RetellEventDeduplicator {
	return &RetellEventDeduplicator{
		seen: map[string]struct{}{},
	}
}

func (d *RetellEventDeduplicator) SeenOrMark(eventID string) bool {
	if strings.TrimSpace(eventID) == "" {
		return false
	}

	d.mu.Lock()
	defer d.mu.Unlock()
	if _, ok := d.seen[eventID]; ok {
		return true
	}
	d.seen[eventID] = struct{}{}
	return false
}

type RetellMappedAction struct {
	Action        string
	TenantID      string
	PatientID     string
	Department    string
	Date          string
	Phone         string
	Email         string
	Language      string
	RawIntent     string
	EventID       string
	AppointmentID string
	NewSlot       *SlotInfo
	Transcript    string
}

func MapRetellEventToBookingAction(event map[string]any) *RetellMappedAction {
	payload, _ := event["data"].(map[string]any)
	intent := stringValue(event["intent"])
	if intent == "" {
		intent = stringValue(payload["intent"])
	}
	if intent == "" {
		intent = stringValue(event["event_type"])
	}
	if intent == "" {
		intent = "unknown"
	}

	action := "query"
	lower := strings.ToLower(intent)
	switch {
	case strings.Contains(lower, "book"):
		action = "book"
	case strings.Contains(lower, "cancel"):
		action = "cancel"
	case strings.Contains(lower, "reschedule"):
		action = "reschedule"
	}

	mapped := &RetellMappedAction{
		Action:        action,
		TenantID:      firstNonEmpty(stringValue(event["tenant_id"]), stringValue(payload["tenant_id"])),
		PatientID:     stringValue(payload["patient_id"]),
		Department:    firstNonEmpty(stringValue(payload["department"]), "general_medicine"),
		Date:          stringValue(payload["date"]),
		Phone:         stringValue(payload["phone"]),
		Email:         stringValue(payload["email"]),
		Language:      firstNonEmpty(stringValue(payload["language"]), "en"),
		RawIntent:     intent,
		EventID:       firstNonEmpty(stringValue(event["event_id"]), stringValue(payload["event_id"])),
		AppointmentID: stringValue(payload["appointment_id"]),
		Transcript:    stringValue(payload["transcript"]),
	}

	if newSlot, ok := payload["new_slot"].(map[string]any); ok {
		mapped.NewSlot = slotInfoFromMap(newSlot)
	}

	return mapped
}

func buildRetellContext(ctx context.Context, mapped *RetellMappedAction) context.Context {
	tenantID := firstNonEmpty(mapped.TenantID, "00000000-0000-0000-0000-000000000001")
	userID := firstNonEmpty(mapped.PatientID, "00000000-0000-0000-0000-000000000002")

	ctx = tenant.WithTenantContext(ctx, &tenant.TenantContext{
		TenantID: tenantID,
	})
	ctx = authctx.WithUserContext(ctx, &authctx.UserContext{
		UserID:   userID,
		TenantID: tenantID,
		Role:     "patient",
	})
	return ctx
}

func retellLanguages() []string {
	raw := strings.TrimSpace(os.Getenv("RETELL_DEFAULT_LANGUAGES"))
	if raw == "" {
		return []string{"en"}
	}
	return splitCSV(raw)
}

func buildRetellNotificationRequest(mapped *RetellMappedAction, actionResult map[string]any) *BookingNotificationRequest {
	if mapped == nil {
		return &BookingNotificationRequest{}
	}
	if !notificationRequired(mapped.Action) {
		return &BookingNotificationRequest{Action: mapped.Action}
	}

	request := &BookingNotificationRequest{
		TenantID:      mapped.TenantID,
		PatientID:     mapped.PatientID,
		Phone:         mapped.Phone,
		Email:         mapped.Email,
		Channels:      []string{"whatsapp"},
		Action:        mapped.Action,
		AppointmentID: firstNonEmpty(mapped.AppointmentID, stringValue(actionResult["appointment_id"])),
		InitiatedBy:   "ai-retell",
		Reason:        "retell-booking-confirmation",
		Language:      mapped.Language,
	}

	if details, ok := actionResult["details"].(map[string]any); ok {
		if scheduledAt := parseNotificationTime(stringValue(details["scheduled_at"])); scheduledAt != nil {
			request.ScheduledAt = scheduledAt
		}
	}
	if request.ScheduledAt == nil {
		if draft, ok := actionResult["draft"].(map[string]any); ok {
			if scheduledAt := parseNotificationTime(stringValue(draft["scheduled_at"])); scheduledAt != nil {
				request.ScheduledAt = scheduledAt
			}
		}
	}

	return request
}

func parseNotificationTime(value string) *time.Time {
	if strings.TrimSpace(value) == "" {
		return nil
	}
	parsed, err := time.Parse(time.RFC3339, value)
	if err != nil {
		return nil
	}
	return &parsed
}

func slotInfoFromMap(value map[string]any) *SlotInfo {
	if value == nil {
		return nil
	}
	return &SlotInfo{
		SlotID:          stringValue(value["slot_id"]),
		DoctorID:        stringValue(value["doctor_id"]),
		DoctorName:      stringValue(value["doctor_name"]),
		Department:      stringValue(value["department"]),
		StartTime:       stringValue(value["start_time"]),
		EndTime:         stringValue(value["end_time"]),
		DurationMinutes: intValue(value["duration_minutes"]),
		Date:            stringValue(value["date"]),
	}
}

func stringValue(value any) string {
	if str, ok := value.(string); ok {
		return str
	}
	return ""
}

func intValue(value any) int {
	switch typed := value.(type) {
	case int:
		return typed
	case float64:
		return int(typed)
	default:
		return 0
	}
}

func firstNonEmpty(values ...string) string {
	for _, value := range values {
		if strings.TrimSpace(value) != "" {
			return value
		}
	}
	return ""
}

func marshalRetellResult(value any) map[string]any {
	if value == nil {
		return map[string]any{}
	}

	data, err := json.Marshal(value)
	if err != nil {
		return map[string]any{"message": fmt.Sprintf("%v", value)}
	}

	result := map[string]any{}
	if err := json.Unmarshal(data, &result); err != nil {
		return map[string]any{"message": fmt.Sprintf("%v", value)}
	}
	return result
}
