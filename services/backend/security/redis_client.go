package security

import (
	"context"
	"time"

	"github.com/redis/go-redis/v9"
)

// TCPRedisClient wraps go-redis to implement the jwt.RedisClient interface.
type TCPRedisClient struct {
	client *redis.Client
}

// NewTCPRedisClient creates a new TCP Redis client.
func NewTCPRedisClient(addr string, password string, db int) *TCPRedisClient {
	rdb := redis.NewClient(&redis.Options{
		Addr:         addr,
		Password:     password,
		DB:           db,
		DialTimeout:  5 * time.Second,
		ReadTimeout:  2 * time.Second,
		WriteTimeout: 2 * time.Second,
	})
	return &TCPRedisClient{client: rdb}
}

// Get retrieves a value by key.
func (c *TCPRedisClient) Get(ctx context.Context, key string) (string, error) {
	return c.client.Get(ctx, key).Result()
}

// Set stores a key-value pair with expiration.
func (c *TCPRedisClient) Set(ctx context.Context, key string, value string, ttl time.Duration) error {
	return c.client.Set(ctx, key, value, ttl).Err()
}

// Exists checks if a key exists.
func (c *TCPRedisClient) Exists(ctx context.Context, key string) (bool, error) {
	n, err := c.client.Exists(ctx, key).Result()
	return n > 0, err
}

// Close closes the Redis connection.
func (c *TCPRedisClient) Close() error {
	return c.client.Close()
}

// Ping checks Redis connectivity.
func (c *TCPRedisClient) Ping(ctx context.Context) error {
	return c.client.Ping(ctx).Err()
}
