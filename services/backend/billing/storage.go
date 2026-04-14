package billing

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

// StorageClient provides a thin wrapper over the Supabase Storage API.
type StorageClient struct {
	baseURL    string
	apiKey     string
	httpClient *http.Client
}

type signedURLResponse struct {
	Data []struct {
		SignedURL string `json:"signedURL"`
		Path      string `json:"path"`
	} `json:"data"`
}

// NewStorageClientFromEnv creates a StorageClient from environment variables.
// Returns nil if storage is not configured (graceful degradation for local dev).
func NewStorageClientFromEnv() (*StorageClient, error) {
	baseURL := strings.TrimSpace(os.Getenv("SUPABASE_URL"))
	if baseURL == "" {
		baseURL = strings.TrimSpace(os.Getenv("VITE_SUPABASE_URL"))
	}
	apiKey := strings.TrimSpace(os.Getenv("SUPABASE_SERVICE_ROLE_KEY"))

	if baseURL == "" || apiKey == "" {
		return nil, nil
	}

	return &StorageClient{
		baseURL:    strings.TrimSuffix(baseURL, "/") + "/storage/v1",
		apiKey:     apiKey,
		httpClient: &http.Client{Timeout: 30 * time.Second},
	}, nil
}

// UploadFile uploads raw bytes to the given bucket/path.
func (c *StorageClient) UploadFile(ctx context.Context, bucket, path string, data []byte, contentType string) error {
	url := fmt.Sprintf("%s/object/%s/%s", c.baseURL, bucket, path)
	req, err := http.NewRequestWithContext(ctx, "POST", url, bytes.NewReader(data))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+c.apiKey)
	if contentType != "" {
		req.Header.Set("Content-Type", contentType)
	}
	req.Header.Set("x-upsert", "true")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("storage upload failed (%d): %s", resp.StatusCode, string(body))
	}
	return nil
}

// CreateSignedURL generates a temporary signed URL for the given bucket/path.
func (c *StorageClient) CreateSignedURL(ctx context.Context, bucket, path string, expiresIn int) (string, error) {
	url := fmt.Sprintf("%s/object/sign/%s", c.baseURL, bucket)
	body := map[string]interface{}{
		"expiresIn": expiresIn,
		"paths":     []string{path},
	}
	bodyBytes, err := json.Marshal(body)
	if err != nil {
		return "", err
	}

	req, err := http.NewRequestWithContext(ctx, "POST", url, bytes.NewReader(bodyBytes))
	if err != nil {
		return "", err
	}
	req.Header.Set("Authorization", "Bearer "+c.apiKey)
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		body, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("storage sign failed (%d): %s", resp.StatusCode, string(body))
	}

	var result signedURLResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return "", err
	}
	if len(result.Data) == 0 {
		return "", fmt.Errorf("no signed URL returned")
	}

	signedPath := result.Data[0].SignedURL
	// signedPath is relative (e.g. /object/sign/...), prepend the Supabase project URL
	projectURL := strings.TrimSuffix(c.baseURL, "/storage/v1")
	return projectURL + signedPath, nil
}
