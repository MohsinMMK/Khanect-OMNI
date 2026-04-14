# MCP and Agent Skills in Khanect OMNI

## Overview

This document clarifies the relationship between MCP (Model Context Protocol) and Agent Skills, two concepts that are often conflated but serve different purposes in the Khanect OMNI AI architecture.

---

## What is MCP?

MCP (Model Context Protocol) is an open standard developed by Anthropic. It defines a **protocol**—a common language—for AI systems to connect to external tools, resources, and services.

**Analogy:** MCP is like HTTP. It is a specification, not a product.

**Key characteristics:**
- Uses JSON-RPC 2.0 for communication
- Model-agnostic (works with any AI client implementing the spec)
- Defines three primitives: **tools**, **resources**, and **prompts**

---

## What are MCP Servers?

MCP Servers are **implementations** of the protocol. They expose specific capabilities via the MCP standard so that AI agents can discover and call them.

**Analogy:** MCP Servers are like web servers. HTTP is the protocol; the web server is what actually responds to requests.

### MCP Servers Used in Khanect OMNI

| Server | Purpose | Command / Location |
|--------|---------|-------------------|
| **Encore MCP Server** | Deep introspection into the running backend: query databases, call endpoints, inspect traces, list services | `encore mcp start` (v1.47.0+) |
| **GitHub MCP Server** | Repository operations: read issues, create branches, review code, submit PRs | Via `github.com/modelcontextprotocol/servers` |
| **Onyx MCP Server** | Knowledge retrieval: search internal documentation, compliance manuals, architectural decisions | Onyx deployment connector |

---

## What are Agent Skills?

Agent Skills are **behavioral guidelines**, prompt packages, or best-practice encoded knowledge that teach an AI agent *how* to approach a specific domain.

**Analogy:** Agent Skills are like a senior engineer's playbook or a style guide. They shape reasoning and output, but they do not provide live API access.

### Agent Skills Used in Khanect OMNI

| Skill | What It Provides |
|-------|-----------------|
| **LiveKit Agent Skill** | Architectural guidance for building voice AI agents correctly—encoding patterns for turn detection, STT-LLM-TTS pipelines, SIP integration, and safety handling |

**Key insight:** The LiveKit Skill teaches the agent *how to think* about voice agent development. The LiveKit MCP Server (or direct API client) provides the *current API details* for implementation.

---

## The Difference

| Aspect | MCP | Agent Skills |
|--------|-----|--------------|
| **Nature** | Protocol standard | Behavioral / procedural knowledge |
| **Provides** | Live connectivity to tools and data | Best practices, architectural patterns, reasoning guidance |
| **Implementation** | MCP Servers | Prompt packages, skill files, or structured guidelines |
| **Updates** | Reflects current system state | Reflects accumulated expertise |

**They are complementary, not competing.**
- MCP gives the agent **access** to external systems
- Skills give the agent **expertise** in specific domains

---

## How They Work Together in Khanect OMNI

### Example: Voice Agent Development

1. **LiveKit Agent Skill** provides the architectural blueprint:
   - Use STT → LLM → TTS pipeline
   - Implement semantic turn detection on transcribed text
   - Configure SIP trunks via `CreateSIPParticipant`
   - Add circuit breakers and safety screening

2. **LiveKit Server SDK + API** provides the live implementation layer:
   - `github.com/livekit/server-sdk-go/v2` for room management
   - `@livekit/react-native` for mobile voice clients
   - `services/backend/agent/livekit_*.go` for token generation and agent dispatch

3. **Encore MCP Server** provides introspection:
   - Query live traces of voice API calls
   - Inspect database state for voice sessions
   - Call endpoints directly for debugging

---

## Common Misconceptions to Avoid

1. **"MCP is the arms and legs; Skills are the knowledge"**
   - Partially true, but MCP Servers *can* also expose prompts and procedural knowledge. The distinction is architectural, not functional.

2. **"Agent Skills are completely separate from MCP"**
   - Skills can be delivered via MCP (as prompts) or outside of MCP (as custom skill packages). The delivery mechanism is secondary to the content.

3. **"MCP replaces the need for Skills"**
   - False. MCP provides connectivity; Skills provide domain expertise. Both are needed for high-quality AI-assisted development.

---

## References

- MCP Specification: https://modelcontextprotocol.io/
- Encore MCP docs: https://encore.dev/docs/go/develop/mcp
- LiveKit Agent Skills: https://github.com/livekit/agent-skills
- `services/backend/agent/orchestrator-overview.md` — agent routing architecture
- `docs/architecture/agents/model-governance.md` — model selection and rollout
