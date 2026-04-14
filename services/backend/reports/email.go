package reports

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

// EmailClient sends emails via the Resend API.
type EmailClient struct {
	apiKey string
	from   string
	client *http.Client
}

// NewEmailClientFromEnv creates an EmailClient from environment variables.
// Returns nil if Resend is not configured (graceful degradation).
func NewEmailClientFromEnv() *EmailClient {
	apiKey := strings.TrimSpace(os.Getenv("RESEND_API_KEY"))
	if apiKey == "" {
		return nil
	}
	from := strings.TrimSpace(os.Getenv("RESEND_FROM_EMAIL"))
	if from == "" {
		from = "reports@khanect.health"
	}
	return &EmailClient{
		apiKey: apiKey,
		from:   from,
		client: &http.Client{Timeout: 30 * time.Second},
	}
}

// SendEmail sends a simple text email to the given recipients.
func (c *EmailClient) SendEmail(ctx context.Context, to []string, subject, body string) error {
	if c == nil || c.apiKey == "" {
		return fmt.Errorf("email client not configured")
	}
	if len(to) == 0 {
		return fmt.Errorf("no recipients")
	}

	payload := map[string]any{
		"from":    c.from,
		"to":      to,
		"subject": subject,
		"text":    body,
	}

	b, err := json.Marshal(payload)
	if err != nil {
		return err
	}

	req, err := http.NewRequestWithContext(ctx, "POST", "https://api.resend.com/emails", bytes.NewReader(b))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+c.apiKey)
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.client.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		rb, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("resend error (%d): %s", resp.StatusCode, string(rb))
	}
	return nil
}
