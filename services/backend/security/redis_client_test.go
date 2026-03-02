package security

import (
	"context"
	"testing"
	"time"
)

func TestTCPRedisClient_NewClient(t *testing.T) {
	// Unit test: just verify construction doesn't panic
	client := NewTCPRedisClient("localhost:6379", "", 0)
	if client == nil {
		t.Fatal("expected non-nil client")
	}
	defer client.Close()
}

func TestTCPRedisClient_Integration(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test in short mode")
	}

	addr := "localhost:6379"
	client := NewTCPRedisClient(addr, "", 0)
	defer client.Close()

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := client.Ping(ctx); err != nil {
		t.Skipf("Redis not available at %s: %v", addr, err)
	}

	// Test Set/Get/Exists
	key := "test:redis_client:" + t.Name()
	if err := client.Set(ctx, key, "hello", 10*time.Second); err != nil {
		t.Fatalf("Set failed: %v", err)
	}

	val, err := client.Get(ctx, key)
	if err != nil {
		t.Fatalf("Get failed: %v", err)
	}
	if val != "hello" {
		t.Fatalf("expected 'hello', got %q", val)
	}

	exists, err := client.Exists(ctx, key)
	if err != nil {
		t.Fatalf("Exists failed: %v", err)
	}
	if !exists {
		t.Fatal("expected key to exist")
	}
}
