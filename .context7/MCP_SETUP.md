# Context7 MCP Setup Guide

> **Model Context Protocol (MCP) integration for Context7 documentation retrieval**

---

## What is MCP?

MCP (Model Context Protocol) is an open protocol that enables AI assistants to connect with external data sources and tools. The Context7 MCP server allows your AI assistant to retrieve up-to-date documentation for libraries and frameworks.

---

## Prerequisites

1. **Node.js >= 18.0.0** - [Download here](https://nodejs.org/)
2. **Context7 API Key** (optional, for higher rate limits) - [Get yours](https://context7.com/dashboard)

---

## Quick Setup by Editor

### 🎯 Cursor

**Option 1: Global Config (Recommended)**
```bash
# Edit ~/.cursor/mcp.json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}
```

**Option 2: Project Config**
The file `.cursor/mcp.json` has already been created in this project.

**Option 3: Remote Server**
```json
{
  "mcpServers": {
    "context7": {
      "url": "https://mcp.context7.com/mcp",
      "headers": {
        "CONTEXT7_API_KEY": "your-api-key"
      }
    }
  }
}
```

---

### 📝 VS Code

**With Cline Extension:**
1. Open Cline → Click ☰ → **MCP Servers**
2. Go to **Marketplace** tab
3. Search for **Context7**
4. Click **Install**

**Or manual config** (`.vscode/mcp.json` already created):
```json
{
  "servers": {
    "context7": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}
```

---

### 🖥️ Claude Code

```bash
# Local server
claude mcp add context7 -- npx -y @upstash/context7-mcp

# With API key
claude mcp add context7 -- npx -y @upstash/context7-mcp --api-key YOUR_API_KEY

# Or remote server
claude mcp add --transport http context7 https://mcp.context7.com/mcp
```

---

### 🖥️ Claude Desktop

Edit `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}
```

Location:
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%/Claude/claude_desktop_config.json`

---

### 🌊 Windsurf

Add to Windsurf MCP config:
```json
{
  "Context7": {
    "command": "npx",
    "args": ["-y", "@upstash/context7-mcp"],
    "env": {},
    "working_directory": null,
    "start_on_launch": true
  }
}
```

---

### 🧠 GitHub Copilot (VS Code)

Add to Copilot settings:
```json
{
  "mcp": {
    "servers": {
      "context7": {
        "type": "stdio",
        "command": "npx",
        "args": ["-y", "@upstash/context7-mcp"]
      }
    }
  }
}
```

---

## Available Tools

Once connected, Context7 MCP provides these tools:

| Tool | Description |
|------|-------------|
| `get-library-docs` | Retrieve documentation for a specific library |
| `resolve-library-id` | Resolve library name to Context7 ID |
| `search-library` | Search within a library's documentation |

---

## Usage Examples

### Query React Documentation
```
"Use Context7 to get the latest React 19 use() hook documentation"
```

### Query FHIR R4
```
"Get FHIR R4 Patient resource structure from Context7"
```

### Query Supabase
```
"Search Context7 for Supabase RLS best practices"
```

---

## Project Configuration

This project has Context7 configured for:

| Library | Priority | Use Case |
|---------|----------|----------|
| **FHIR R4** | Critical | Healthcare data exchange |
| **React 19** | High | Frontend development |
| **React Native 0.76** | High | Mobile apps |
| **Supabase** | High | Database & auth |
| **Next.js 16** | High | Web framework |
| **Tailwind v4** | Medium | Styling |
| **Zod** | High | Validation |
| **ABDM Docs** | High | Indian health standards |

See `.context7/config.json` for full configuration.

---

## Verification

After setup, verify MCP is working:

```bash
# Check MCP server status (varies by client)
# In Cursor: Settings → MCP → Check Context7 status
# In Claude Code: claude mcp list
```

Test with a query:
```
"What are the required fields for FHIR R4 Patient resource?"
```

---

## Troubleshooting

### "command not found: npx"
```bash
# Install Node.js first
npm install -g npx
```

### Windows-specific issues
If you get timeout errors on Windows, use:
```json
{
  "mcpServers": {
    "context7": {
      "command": "cmd",
      "args": ["/c", "npx", "-y", "@upstash/context7-mcp"]
    }
  }
}
```

### Rate Limiting
Without an API key, you may hit rate limits. Get a free API key at [context7.com/dashboard](https://context7.com/dashboard)

---

## Resources

- [Context7 Website](https://context7.com)
- [Context7 MCP GitHub](https://github.com/upstash/context7-mcp)
- [MCP Documentation](https://modelcontextprotocol.io)
- [Project Context7 Config](./config.json)

---

**Last Updated**: 2026-03-11
