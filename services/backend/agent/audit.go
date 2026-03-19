package agent

import (
	"context"
	"encoding/json"
	"strings"
	"time"

	"encore.dev/storage/sqldb"
	"github.com/google/uuid"
)

type AgentAuditLogEntry struct {
	TenantID        uuid.UUID
	SessionID       *uuid.UUID
	UserID          *uuid.UUID
	AgentName       string
	ActionType      string
	ActionSubtype   string
	RequestPayload  json.RawMessage
	ResponsePayload json.RawMessage
	CorrelationID   string
	CreatedAt       time.Time
}

type AgentAuditWriter interface {
	Write(ctx context.Context, entry AgentAuditLogEntry) error
}

type SQLAgentAuditWriter struct {
	db *sqldb.Database
}

func NewAgentAuditWriter(db *sqldb.Database) AgentAuditWriter {
	if db == nil {
		return nil
	}
	return &SQLAgentAuditWriter{db: db}
}

func (w *SQLAgentAuditWriter) Write(ctx context.Context, entry AgentAuditLogEntry) error {
	_, err := w.db.Exec(ctx, `
		INSERT INTO agent_audit_logs (
			tenant_id,
			session_id,
			user_id,
			agent_name,
			action_type,
			action_subtype,
			request_payload,
			response_payload,
			correlation_id,
			created_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10
		)
	`,
		entry.TenantID,
		entry.SessionID,
		entry.UserID,
		entry.AgentName,
		entry.ActionType,
		entry.ActionSubtype,
		entry.RequestPayload,
		entry.ResponsePayload,
		entry.CorrelationID,
		entry.CreatedAt,
	)
	return err
}

func (s *Service) auditClinicalMutations(ctx context.Context, identity *Identity, req *AgentQueryRequest, response *AgentQueryResponse) {
	if s == nil || s.auditWriter == nil || identity == nil || req == nil || response == nil {
		return
	}

	catalog := s.toolCatalog
	if catalog == nil {
		catalog = NewToolCatalog(s.featureFlags)
	}

	for _, entry := range buildClinicalMutationAuditEntries(identity, req, response, catalog) {
		_ = s.auditWriter.Write(ctx, entry)
	}
}

func (s *Service) auditComplianceMutations(ctx context.Context, identity *Identity, req *AgentQueryRequest, response *AgentQueryResponse) {
	if s == nil || s.auditWriter == nil || identity == nil || req == nil || response == nil {
		return
	}

	catalog := s.toolCatalog
	if catalog == nil {
		catalog = NewToolCatalog(s.featureFlags)
	}

	for _, entry := range buildComplianceMutationAuditEntries(identity, req, response, catalog) {
		_ = s.auditWriter.Write(ctx, entry)
	}
}

func buildClinicalMutationAuditEntries(identity *Identity, req *AgentQueryRequest, response *AgentQueryResponse, catalog *ToolCatalog) []AgentAuditLogEntry {
	if identity == nil || req == nil || response == nil || catalog == nil {
		return nil
	}

	tenantID, err := uuid.Parse(strings.TrimSpace(identity.TenantID))
	if err != nil {
		return nil
	}

	correlationID := strings.TrimSpace(response.TraceID)
	if correlationID == "" {
		correlationID = uuid.NewString()
	}

	agentName := strings.TrimSpace(response.AgentName)
	if agentName == "" {
		agentName = "clinical_copilot"
	}

	entries := make([]AgentAuditLogEntry, 0, len(response.ToolCalls))
	for _, toolCall := range response.ToolCalls {
		definition, ok := catalog.Definition(toolCall.ToolName)
		if !ok || definition.AgentType != "clinical" || definition.ReadOnly {
			continue
		}

		requestPayload, err := json.Marshal(map[string]any{
			"tool_name":        toolCall.ToolName,
			"tool_arguments":   sanitizeToolArguments(toolCall.Arguments),
			"query_session_id": strings.TrimSpace(req.SessionID),
		})
		if err != nil {
			continue
		}

		responsePayload, err := json.Marshal(map[string]any{
			"tool_name":         toolCall.ToolName,
			"had_error":         strings.TrimSpace(toolCall.Error) != "",
			"execution_time_ms": toolCall.ExecutionTimeMS,
		})
		if err != nil {
			continue
		}

		entries = append(entries, AgentAuditLogEntry{
			TenantID:        tenantID,
			SessionID:       parseOptionalUUID(req.SessionID),
			UserID:          parseOptionalUUID(identity.UserID),
			AgentName:       agentName,
			ActionType:      "query",
			ActionSubtype:   toolCall.ToolName,
			RequestPayload:  requestPayload,
			ResponsePayload: responsePayload,
			CorrelationID:   correlationID,
			CreatedAt:       time.Now().UTC(),
		})
	}

	return entries
}

func buildComplianceMutationAuditEntries(identity *Identity, req *AgentQueryRequest, response *AgentQueryResponse, catalog *ToolCatalog) []AgentAuditLogEntry {
	if identity == nil || req == nil || response == nil || catalog == nil {
		return nil
	}

	tenantID, err := uuid.Parse(strings.TrimSpace(identity.TenantID))
	if err != nil {
		return nil
	}

	correlationID := strings.TrimSpace(response.TraceID)
	if correlationID == "" {
		correlationID = uuid.NewString()
	}

	agentName := strings.TrimSpace(response.AgentName)
	if agentName == "" {
		agentName = "compliance_copilot"
	}

	entries := make([]AgentAuditLogEntry, 0, len(response.ToolCalls))
	for _, toolCall := range response.ToolCalls {
		definition, ok := catalog.Definition(toolCall.ToolName)
		if !ok || definition.AgentType != "compliance" || definition.ReadOnly {
			continue
		}

		requestPayload, err := json.Marshal(map[string]any{
			"tool_name":        toolCall.ToolName,
			"tool_arguments":   sanitizeToolArguments(toolCall.Arguments),
			"query_session_id": strings.TrimSpace(req.SessionID),
		})
		if err != nil {
			continue
		}

		responsePayload, err := json.Marshal(map[string]any{
			"tool_name":         toolCall.ToolName,
			"had_error":         strings.TrimSpace(toolCall.Error) != "",
			"execution_time_ms": toolCall.ExecutionTimeMS,
		})
		if err != nil {
			continue
		}

		entries = append(entries, AgentAuditLogEntry{
			TenantID:        tenantID,
			SessionID:       parseOptionalUUID(req.SessionID),
			UserID:          parseOptionalUUID(identity.UserID),
			AgentName:       agentName,
			ActionType:      "query",
			ActionSubtype:   toolCall.ToolName,
			RequestPayload:  requestPayload,
			ResponsePayload: responsePayload,
			CorrelationID:   correlationID,
			CreatedAt:       time.Now().UTC(),
		})
	}

	return entries
}

func sanitizeToolArguments(arguments map[string]any) map[string]any {
	if len(arguments) == 0 {
		return nil
	}

	sanitized := map[string]any{}
	for key, value := range arguments {
		normalizedKey := strings.ToLower(strings.TrimSpace(key))
		if !isAuditSafeArgumentKey(normalizedKey) {
			continue
		}
		if normalizedValue, ok := normalizeAuditValue(value); ok {
			sanitized[normalizedKey] = normalizedValue
		}
	}

	if len(sanitized) == 0 {
		return nil
	}
	return sanitized
}

func isAuditSafeArgumentKey(key string) bool {
	switch key {
	case "patientid", "appointmentid", "careplanid", "recordid", "resourceid", "consentid", "auditid", "reportid":
		return true
	default:
		return strings.HasSuffix(key, "_id")
	}
}

func normalizeAuditValue(value any) (any, bool) {
	switch typed := value.(type) {
	case string:
		normalized := strings.TrimSpace(typed)
		if normalized == "" {
			return nil, false
		}
		return normalized, true
	case bool:
		return typed, true
	case float64:
		return typed, true
	case float32:
		return typed, true
	case int:
		return typed, true
	case int32:
		return typed, true
	case int64:
		return typed, true
	default:
		return nil, false
	}
}

func parseOptionalUUID(value string) *uuid.UUID {
	normalized := strings.TrimSpace(value)
	if normalized == "" {
		return nil
	}
	parsed, err := uuid.Parse(normalized)
	if err != nil {
		return nil
	}
	return &parsed
}
