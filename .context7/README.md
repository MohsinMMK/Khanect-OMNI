# Context7 Integration for Khanect Omni Health
Last Updated: 2026-02-26


> **Real-time documentation context for Carl + GSD workflow**

---

## What is Context7?

Context7 indexes external documentation (FHIR specs, React docs, etc.) and retrieves relevant snippets to augment AI prompts. This ensures Carl skills use **up-to-date, accurate** technical information.

---

## Indexed Documentation

| Index | Source | Priority | Refresh |
|-------|--------|----------|---------|
| **fhir-r4** | HL7 FHIR R4 Specification | Critical | Weekly |
| **react-19** | React 19 Documentation | High | Weekly |
| **react-native-076** | React Native 0.76 Docs | High | Weekly |
| **supabase-js** | Supabase JavaScript Client | High | Weekly |
| **nextjs-16** | Next.js 16 Documentation | Medium | Weekly |
| **tailwind-v4** | Tailwind CSS v4 Docs | Medium | Monthly |
| **abdm-docs** | ABDM Sandbox Documentation | High | Weekly |
| **project-docs** | Local .planning/ docs | Critical | Daily |

---

## Integration Points

### 1. GSD Discuss Phase
```
User: "Implement FHIR Claim resource"
        ↓
Context7: Retrieves FHIR R4 Claim resource spec
        ↓
Output: Enriched requirements.md with FHIR field definitions
```

### 2. GSD Plan Phase  
```
User: "Design API architecture"
        ↓
Context7: Retrieves Supabase best practices + FHIR patterns
        ↓
Output: Architecture.md with up-to-date patterns
```

### 3. Carl Execute Phase
```
Carl Skill: superpowers/fhir-claim-create
        ↓
Context7: Injects FHIR Claim resource schema
        ↓
Output: Code matches latest FHIR R4 spec
```

---

## Usage in Prompts

### For GSD Phase Work

**Discuss Phase:**
```
"Research FHIR Claim resource requirements using Context7"
→ Retrieves Claim resource structure, must-support fields
```

**Plan Phase:**
```
"Design API using Context7 Supabase patterns"
→ Retrieves RLS best practices, connection pooling
```

### For Carl Skills

**Superpowers Skill:**
```yaml
workflow: fhir-patient-create
context7_query: "FHIR R4 Patient resource required fields"
context7_index: fhir-r4
```

**Frontend Design Skill:**
```yaml
workflow: mobile-screen
context7_query: "React Native 0.76 FlatList optimization"
context7_index: react-native-076
```

---

## Manual Queries

```bash
# Query specific index
context7 query --index fhir-r4 "Claim resource identifier field"

# Query across all indexes
context7 query "React Server Components data fetching"

# Refresh index
context7 refresh --index fhir-r4

# Check index status
context7 status
```

---

## Configuration

### API Setup

Context7 API key is configured in `.env.local`:
```env
CONTEXT7_API_KEY=ctx7sk-...
CONTEXT7_BASE_URL=https://api.context7.com/v1
```

### Index Configuration

See `config.json` for:
- Index sources and refresh intervals
- Retrieval settings (max results, min score)
- Priority levels

---

## MCP Setup

For Model Context Protocol (MCP) integration with your AI editor:

📖 **[MCP Setup Guide](./MCP_SETUP.md)** - Configure Context7 MCP for Cursor, VS Code, Claude, and more

Quick setup for Cursor (already configured in `.cursor/mcp.json`):
```bash
# Context7 MCP is ready to use!
# Just open Cursor and the MCP server will be available
```

---

## Workflow Integration

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ GSD Discuss │────▶│ Context7    │────▶│ Enriched    │
│ User Input  │     │ Research    │     │ Requirements│
└─────────────┘     └─────────────┘     └─────────────┘
                           │
                           ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ Carl Skill  │◀────│ Context7    │◀────│ GSD Plan    │
│ Execution   │     │ Context     │     │ Architecture│
└─────────────┘     └─────────────┘     └─────────────┘
```

---

**Last Updated**: 2026-02-23

