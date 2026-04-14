package billing

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"strings"
	"time"
)

// GotenbergClient provides a thin wrapper over the Gotenberg 8 API.
type GotenbergClient struct {
	baseURL    string
	httpClient *http.Client
}

// NewGotenbergClientFromEnv creates a GotenbergClient from environment variables.
func NewGotenbergClientFromEnv() *GotenbergClient {
	baseURL := strings.TrimSpace(os.Getenv("GOTENBERG_URL"))
	if baseURL == "" {
		return nil
	}
	return &GotenbergClient{
		baseURL:    strings.TrimSuffix(baseURL, "/"),
		httpClient: &http.Client{Timeout: 30 * time.Second},
	}
}

// ConvertHTML sends HTML content to Gotenberg and returns the generated PDF bytes.
func (c *GotenbergClient) ConvertHTML(ctx context.Context, html string) ([]byte, error) {
	if c == nil {
		return nil, fmt.Errorf("gotenberg client not configured")
	}

	var buf bytes.Buffer
	writer := multipart.NewWriter(&buf)

	part, err := writer.CreateFormFile("files", "index.html")
	if err != nil {
		return nil, err
	}
	if _, err := io.WriteString(part, html); err != nil {
		return nil, err
	}
	if err := writer.Close(); err != nil {
		return nil, err
	}

	url := c.baseURL + "/forms/chromium/convert/html"
	req, err := http.NewRequestWithContext(ctx, "POST", url, &buf)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", writer.FormDataContentType())

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("gotenberg conversion failed (%d): %s", resp.StatusCode, string(body))
	}

	return io.ReadAll(resp.Body)
}
