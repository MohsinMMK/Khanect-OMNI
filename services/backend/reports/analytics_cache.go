package reports

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
)

const (
	cacheTypeBedOccupancyForecast   = "bed_occupancy_forecast"
	cacheTypeRevenueLeakage         = "revenue_leakage"
	cacheTypeVoiceEscalationMetrics = "voice_escalation_metrics"
)

func (s *Service) getAnalyticsCache(ctx context.Context, tenantID uuid.UUID, cacheType string, dest any) (bool, error) {
	var payload []byte
	err := s.db.QueryRow(ctx, `
		SELECT data_json
		FROM analytics_cache
		WHERE tenant_id = $1
		  AND cache_type = $2
		  AND expires_at > $3
		ORDER BY computed_at DESC
		LIMIT 1
	`, tenantID, cacheType, s.now()).Scan(&payload)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, fmt.Errorf("read analytics cache: %w", err)
	}
	if err := json.Unmarshal(payload, dest); err != nil {
		return false, fmt.Errorf("decode analytics cache: %w", err)
	}
	return true, nil
}

func (s *Service) setAnalyticsCache(ctx context.Context, tenantID uuid.UUID, cacheType string, value any, ttl time.Duration) error {
	payload, err := json.Marshal(value)
	if err != nil {
		return fmt.Errorf("encode analytics cache: %w", err)
	}
	now := s.now()
	_, err = s.db.Exec(ctx, `
		INSERT INTO analytics_cache (tenant_id, cache_type, data_json, computed_at, expires_at)
		VALUES ($1, $2, $3, $4, $5)
	`, tenantID, cacheType, payload, now, now.Add(ttl))
	if err != nil {
		return fmt.Errorf("write analytics cache: %w", err)
	}
	return nil
}

func (s *Service) withAnalyticsCache(
	ctx context.Context,
	tenantID uuid.UUID,
	cacheType string,
	ttl time.Duration,
	compute func() (any, error),
) (any, error) {
	var cached any
	switch cacheType {
	case cacheTypeBedOccupancyForecast:
		cached = &BedOccupancyForecast{}
	case cacheTypeRevenueLeakage:
		cached = &RevenueLeakageReport{}
	case cacheTypeVoiceEscalationMetrics:
		cached = &VoiceEscalationMetrics{}
	default:
		return compute()
	}

	if ok, err := s.getAnalyticsCache(ctx, tenantID, cacheType, cached); err != nil {
		return nil, err
	} else if ok {
		return cached, nil
	}

	value, err := compute()
	if err != nil {
		return nil, err
	}
	if err := s.setAnalyticsCache(ctx, tenantID, cacheType, value, ttl); err != nil {
		// Cache write failures should not break reads.
		_ = err
	}
	return value, nil
}
