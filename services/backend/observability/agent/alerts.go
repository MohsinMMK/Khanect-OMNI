// Package agent provides Prometheus alert definitions for voice agent observability.
//
// These alert rules should be deployed to your Prometheus instance.
// Copy the YAML below to infra/prometheus/alerts-agent.yml
//
// Alert Rules:
//
//	groups:
//	  - name: agent_alerts
//	    rules:
//	      # High escalation rate
//	      - alert: AgentHighEscalationRate
//	        expr: |
//	          sum(rate(khanect_agent_escalations_total[5m]))
//	          / sum(rate(khanect_agent_voice_sessions_total[5m])) > 0.3
//	        for: 5m
//	        labels:
//	          severity: warning
//	        annotations:
//	          summary: "High agent escalation rate"
//	          description: "More than 30% of voice sessions are escalating"
//
//	      # P0 Emergency detected
//	      - alert: AgentP0Emergency
//	        expr: increase(khanect_agent_p0_triggers_total[1m]) > 0
//	        for: 0m
//	        labels:
//	          severity: critical
//	        annotations:
//	          summary: "P0 emergency keyword detected"
//	          description: "Emergency escalation triggered"
//
//	      # Circuit breaker open
//	      - alert: AgentCircuitBreakerOpen
//	        expr: khanect_agent_circuit_breaker_state == 1
//	        for: 1m
//	        labels:
//	          severity: warning
//	        annotations:
//	          summary: "Circuit breaker open for {{ $labels.service }}"
//
//	      # High latency
//	      - alert: AgentHighLatency
//	        expr: |
//	          histogram_quantile(0.99,
//	            sum(rate(khanect_agent_request_duration_seconds_bucket[5m])) by (le, operation)
//	          ) > 5
//	        for: 5m
//	        labels:
//	          severity: warning
//	        annotations:
//	          summary: "High latency for {{ $labels.operation }}"
//
//	      # No sessions (outage detection)
//	      - alert: AgentNoSessions
//	        expr: sum(rate(khanect_agent_voice_sessions_total[10m])) == 0
//	        for: 10m
//	        labels:
//	          severity: warning
//	        annotations:
//	          summary: "No voice sessions detected"
//	          description: "Verify voice service is operational"
//
package agent
