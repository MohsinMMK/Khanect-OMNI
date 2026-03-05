package agent

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"time"
)

type NotificationDispatcher interface {
	DispatchRetellBookingConfirmation(ctx context.Context, req *BookingNotificationRequest) map[string]any
}

type BookingNotificationRequest struct {
	TenantID      string
	PatientID     string
	Phone         string
	Email         string
	Channels      []string
	Action        string
	AppointmentID string
	ScheduledAt   *time.Time
	InitiatedBy   string
	Reason        string
	Language      string
}

type HTTPNotificationDispatcher struct {
	client *http.Client
}

func NewHTTPNotificationDispatcher(client *http.Client) *HTTPNotificationDispatcher {
	if client == nil {
		client = &http.Client{Timeout: 8 * time.Second}
	}
	return &HTTPNotificationDispatcher{client: client}
}

func (d *HTTPNotificationDispatcher) DispatchRetellBookingConfirmation(ctx context.Context, req *BookingNotificationRequest) map[string]any {
	if req == nil {
		return map[string]any{
			"dispatched": false,
			"reason":     "invalid_request",
		}
	}
	if !notificationRequired(req.Action) {
		return map[string]any{
			"dispatched": false,
			"reason":     "no_notification_required",
		}
	}

	message := buildBookingNotificationMessage(req)
	channels := normalizeNotificationChannels(req.Channels)
	attempted := make([]string, 0, len(channels))
	sent := make([]string, 0, len(channels))
	failures := make([]map[string]any, 0)

	for _, channel := range channels {
		attempted = append(attempted, channel)
		switch channel {
		case "email":
			if strings.TrimSpace(req.Email) == "" {
				failures = append(failures, map[string]any{"channel": channel, "message": "missing_email"})
				continue
			}
			if err := d.sendEmail(ctx, req.Email, message); err != nil {
				failures = append(failures, map[string]any{"channel": channel, "message": err.Error()})
				continue
			}
			sent = append(sent, channel)
		case "whatsapp":
			if strings.TrimSpace(req.Phone) == "" {
				failures = append(failures, map[string]any{"channel": channel, "message": "missing_phone"})
				continue
			}
			if err := d.sendWhatsApp(ctx, req.Phone, message); err != nil {
				failures = append(failures, map[string]any{"channel": channel, "message": err.Error()})
				continue
			}
			sent = append(sent, channel)
		default:
			failures = append(failures, map[string]any{"channel": channel, "message": "unsupported_channel"})
		}
	}

	result := map[string]any{
		"dispatched": len(sent) > 0,
		"attempted":  attempted,
		"sent":       sent,
		"message":    message,
	}
	if len(failures) > 0 {
		result["failures"] = failures
	}
	if len(sent) == 0 {
		result["reason"] = "no_notifications_sent"
	}
	return result
}

func notificationRequired(action string) bool {
	switch strings.ToLower(strings.TrimSpace(action)) {
	case "book", "reschedule", "cancel":
		return true
	default:
		return false
	}
}

func normalizeNotificationChannels(channels []string) []string {
	if len(channels) == 0 {
		return []string{"whatsapp"}
	}

	normalized := make([]string, 0, len(channels))
	seen := map[string]struct{}{}
	for _, channel := range channels {
		value := strings.ToLower(strings.TrimSpace(channel))
		if value == "" {
			continue
		}
		if _, ok := seen[value]; ok {
			continue
		}
		seen[value] = struct{}{}
		normalized = append(normalized, value)
	}
	if len(normalized) == 0 {
		return []string{"whatsapp"}
	}
	return normalized
}

func buildBookingNotificationMessage(req *BookingNotificationRequest) string {
	switch strings.ToLower(strings.TrimSpace(req.Action)) {
	case "book":
		if req.ScheduledAt != nil {
			return fmt.Sprintf("Your appointment has been booked for %s.", req.ScheduledAt.Format("02 Jan 2006 03:04 PM MST"))
		}
		return "Your appointment has been booked successfully."
	case "reschedule":
		if req.ScheduledAt != nil {
			return fmt.Sprintf("Your appointment has been rescheduled to %s.", req.ScheduledAt.Format("02 Jan 2006 03:04 PM MST"))
		}
		return "Your appointment has been rescheduled successfully."
	case "cancel":
		if strings.TrimSpace(req.AppointmentID) != "" {
			return fmt.Sprintf("Your appointment %s has been cancelled.", req.AppointmentID)
		}
		return "Your appointment has been cancelled."
	default:
		return "Your appointment request has been processed."
	}
}

func (d *HTTPNotificationDispatcher) sendEmail(ctx context.Context, email, message string) error {
	apiKey := strings.TrimSpace(os.Getenv("RESEND_API_KEY"))
	if apiKey == "" {
		return fmt.Errorf("missing_resend_api_key")
	}

	payload := map[string]any{
		"from":    firstEnvValue("RESEND_FROM_EMAIL", "notifications@khanect.health"),
		"to":      []string{email},
		"subject": "Appointment Update",
		"text":    message,
	}
	return d.postJSON(ctx, "https://api.resend.com/emails", map[string]string{
		"authorization": "Bearer " + apiKey,
		"content-type":  "application/json",
	}, payload)
}

func (d *HTTPNotificationDispatcher) sendWhatsApp(ctx context.Context, phone, message string) error {
	token := strings.TrimSpace(os.Getenv("WHATSAPP_TOKEN"))
	phoneNumberID := strings.TrimSpace(os.Getenv("WHATSAPP_PHONE_NUMBER_ID"))
	if token == "" || phoneNumberID == "" {
		return fmt.Errorf("missing_whatsapp_config")
	}

	payload := map[string]any{
		"messaging_product": "whatsapp",
		"recipient_type":    "individual",
		"to":                phone,
		"type":              "text",
		"text": map[string]any{
			"body": message,
		},
	}
	return d.postJSON(ctx, fmt.Sprintf("https://graph.facebook.com/v22.0/%s/messages", phoneNumberID), map[string]string{
		"authorization": "Bearer " + token,
		"content-type":  "application/json",
	}, payload)
}

func (d *HTTPNotificationDispatcher) postJSON(ctx context.Context, url string, headers map[string]string, payload any) error {
	body, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("marshal_notification_payload: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(body))
	if err != nil {
		return fmt.Errorf("create_notification_request: %w", err)
	}
	for key, value := range headers {
		req.Header.Set(key, value)
	}

	resp, err := d.client.Do(req)
	if err != nil {
		return fmt.Errorf("dispatch_notification_request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode >= http.StatusBadRequest {
		responseBody, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("notification_http_%d: %s", resp.StatusCode, strings.TrimSpace(string(responseBody)))
	}
	return nil
}
