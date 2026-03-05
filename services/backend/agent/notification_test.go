package agent

import (
	"context"
	"io"
	"net/http"
	"strings"
	"testing"
	"time"
)

type roundTripFunc func(*http.Request) (*http.Response, error)

func (f roundTripFunc) RoundTrip(req *http.Request) (*http.Response, error) {
	return f(req)
}

func TestHTTPNotificationDispatcherSkipsWhenNoNotificationRequired(t *testing.T) {
	dispatcher := NewHTTPNotificationDispatcher(&http.Client{
		Transport: roundTripFunc(func(req *http.Request) (*http.Response, error) {
			t.Fatalf("unexpected outbound request: %s", req.URL.String())
			return nil, nil
		}),
	})

	result := dispatcher.DispatchRetellBookingConfirmation(context.Background(), &BookingNotificationRequest{
		Action: "query",
	})

	if dispatched, _ := result["dispatched"].(bool); dispatched {
		t.Fatal("expected dispatched=false")
	}
	if reason, _ := result["reason"].(string); reason != "no_notification_required" {
		t.Fatalf("reason = %q, want no_notification_required", reason)
	}
}

func TestHTTPNotificationDispatcherSendsWhatsApp(t *testing.T) {
	t.Setenv("WHATSAPP_TOKEN", "whatsapp-token")
	t.Setenv("WHATSAPP_PHONE_NUMBER_ID", "phone-number-id")

	var (
		requestURL  string
		requestBody string
	)
	dispatcher := NewHTTPNotificationDispatcher(&http.Client{
		Transport: roundTripFunc(func(req *http.Request) (*http.Response, error) {
			requestURL = req.URL.String()
			body, err := io.ReadAll(req.Body)
			if err != nil {
				t.Fatalf("io.ReadAll() error = %v", err)
			}
			requestBody = string(body)
			return &http.Response{
				StatusCode: http.StatusOK,
				Body:       io.NopCloser(strings.NewReader(`{"messages":[{"id":"msg-1"}]}`)),
				Header:     make(http.Header),
			}, nil
		}),
	})

	scheduledAt := time.Date(2026, 3, 20, 9, 0, 0, 0, time.UTC)
	result := dispatcher.DispatchRetellBookingConfirmation(context.Background(), &BookingNotificationRequest{
		Action:      "book",
		Phone:       "+919999999999",
		Channels:    []string{"whatsapp"},
		ScheduledAt: &scheduledAt,
	})

	if dispatched, _ := result["dispatched"].(bool); !dispatched {
		t.Fatalf("expected dispatched=true, got %v", result)
	}
	if !strings.Contains(requestURL, "graph.facebook.com") {
		t.Fatalf("requestURL = %q, want WhatsApp API URL", requestURL)
	}
	if !strings.Contains(requestBody, "+919999999999") {
		t.Fatalf("requestBody = %q, want recipient phone", requestBody)
	}
}
