//go:build encore

package auditlog

import (
	"encoding/json"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// TestEntry represents a test resource for audit logging
type TestResource struct {
	ID        uuid.UUID `json:"id"`
	Name      string    `json:"name"`
	Value     int       `json:"value"`
	CreatedAt time.Time `json:"created_at"`
}

func TestCalculateChanges(t *testing.T) {
	tests := []struct {
		name     string
		old      interface{}
		new      interface{}
		expected map[string]interface{}
	}{
		{
			name: "basic change detection",
			old: TestResource{
				ID:        uuid.MustParse("550e8400-e29b-41d4-a716-446655440000"),
				Name:      "Old Name",
				Value:     100,
				CreatedAt: time.Date(2024, 1, 1, 0, 0, 0, 0, time.UTC),
			},
			new: TestResource{
				ID:        uuid.MustParse("550e8400-e29b-41d4-a716-446655440000"),
				Name:      "New Name",
				Value:     200,
				CreatedAt: time.Date(2024, 1, 1, 0, 0, 0, 0, time.UTC),
			},
			expected: map[string]interface{}{
				"name":  map[string]interface{}{"from": "Old Name", "to": "New Name"},
				"value": map[string]interface{}{"from": float64(100), "to": float64(200)},
			},
		},
		{
			name: "no changes",
			old: TestResource{
				ID:   uuid.MustParse("550e8400-e29b-41d4-a716-446655440000"),
				Name: "Same Name",
			},
			new: TestResource{
				ID:   uuid.MustParse("550e8400-e29b-41d4-a716-446655440000"),
				Name: "Same Name",
			},
			expected: map[string]interface{}{},
		},
		{
			name:     "nil values",
			old:      nil,
			new:      nil,
			expected: nil,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			changes := calculateChanges(tt.old, tt.new)
			assert.Equal(t, tt.expected, changes)
		})
	}
}

func TestStructToMap(t *testing.T) {
	resource := TestResource{
		ID:        uuid.MustParse("550e8400-e29b-41d4-a716-446655440000"),
		Name:      "Test",
		Value:     42,
		CreatedAt: time.Date(2024, 1, 1, 0, 0, 0, 0, time.UTC),
	}

	m, ok := structToMap(resource)
	require.True(t, ok)
	assert.Equal(t, "Test", m["name"])
	assert.Equal(t, float64(42), m["value"])
}

func TestLoggerWithoutDB(t *testing.T) {
	// Create logger without database (should use fallback logging)
	logger := NewLogger(nil)
	require.NotNil(t, logger)

	resourceID := uuid.New()

	// These should not panic even without a database
	entry := Entry{
		ID:           resourceID,
		TenantID:     uuid.New(),
		UserID:       uuid.New(),
		Action:       "TEST_CREATED",
		ResourceType: "test_resource",
		ResourceID:   resourceID,
		NewValues:    json.RawMessage(`{"key":"value"}`),
		CreatedAt:    time.Now().UTC(),
	}

	err := logger.Log(nil, entry)
	assert.NoError(t, err)
}

func TestEntrySerialization(t *testing.T) {
	entry := Entry{
		ID:           uuid.New(),
		TenantID:     uuid.New(),
		UserID:       uuid.New(),
		Action:       "TEST_ACTION",
		ResourceType: "test_resource",
		ResourceID:   uuid.New(),
		OldValues:    json.RawMessage(`{"name":"old"}`),
		NewValues:    json.RawMessage(`{"name":"new"}`),
		Changes:      json.RawMessage(`{"name":{"from":"old","to":"new"}}`),
		CreatedAt:    time.Now().UTC(),
	}

	// Test JSON serialization
	data, err := json.Marshal(entry)
	require.NoError(t, err)

	var deserialized Entry
	err = json.Unmarshal(data, &deserialized)
	require.NoError(t, err)

	assert.Equal(t, entry.ID, deserialized.ID)
	assert.Equal(t, entry.Action, deserialized.Action)
	assert.Equal(t, entry.ResourceType, deserialized.ResourceType)
}

func TestQueryCriteria(t *testing.T) {
	now := time.Now()
	resourceID := uuid.New()
	userID := uuid.New()

	criteria := QueryCriteria{
		TenantID:     uuid.New(),
		ResourceType: "test_resource",
		ResourceID:   &resourceID,
		UserID:       &userID,
		Action:       "TEST_ACTION",
		FromDate:     &now,
		ToDate:       &now,
		Limit:        50,
		Offset:       10,
	}

	assert.NotEqual(t, uuid.Nil, criteria.TenantID)
	assert.Equal(t, "test_resource", criteria.ResourceType)
	assert.NotNil(t, criteria.ResourceID)
	assert.NotNil(t, criteria.UserID)
	assert.Equal(t, "TEST_ACTION", criteria.Action)
	assert.NotNil(t, criteria.FromDate)
	assert.NotNil(t, criteria.ToDate)
	assert.Equal(t, 50, criteria.Limit)
	assert.Equal(t, 10, criteria.Offset)
}

func TestQueryResult(t *testing.T) {
	result := &QueryResult{
		Entries: []Entry{
			{ID: uuid.New(), Action: "ACTION_1"},
			{ID: uuid.New(), Action: "ACTION_2"},
		},
		Total: 100,
	}

	assert.Len(t, result.Entries, 2)
	assert.Equal(t, 100, result.Total)
}

func TestActionTypes(t *testing.T) {
	assert.Equal(t, ActionType("CREATE"), ActionCreate)
	assert.Equal(t, ActionType("UPDATE"), ActionUpdate)
	assert.Equal(t, ActionType("DELETE"), ActionDelete)
	assert.Equal(t, ActionType("READ"), ActionRead)
}
