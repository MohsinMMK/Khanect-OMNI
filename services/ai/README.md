# Khanect AI Service

AI-powered service for Khanect Omni Health platform using FastAPI and Agno framework.

## Features

- **Multi-tenant Architecture**: JWT-based tenant isolation with role-based access control
- **AI Agent Framework**: Extensible base agent class with tool registry
- **Safety Guardrails**: PII redaction, cross-tenant protection, content filtering
- **Observability**: Structured logging with correlation IDs, request tracing
- **Healthcare Compliance**: ABHA/Aadhaar redaction, HIPAA-aligned safety controls

## Architecture

```
services/ai/
├── app/              # FastAPI application
│   ├── main.py       # Application entry point
│   ├── auth.py       # JWT authentication
│   ├── config.py     # Configuration management
│   ├── middleware.py # Request middleware
│   └── dependencies.py # FastAPI dependencies
├── agents/           # AI agent implementations
│   └── base.py       # Base agent class
├── tools/            # Agent tools
│   ├── registry.py   # Tool registration
│   └── safety.py     # Safety guardrails
├── models/           # Pydantic schemas
│   └── schemas.py    # Data models
└── tests/            # Test suite
```

## Quick Start

### Installation

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Configuration

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### Running

```bash
# Development with auto-reload
uvicorn app.main:app --reload

# Production
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Docker

```bash
# Build production image
docker build --target production -t khanect-ai:latest .

# Run container
docker run -p 8000:8000 --env-file .env khanect-ai:latest
```

## API Endpoints

### Health Checks
- `GET /health` - Service health status
- `GET /ready` - Kubernetes readiness probe

### Authentication
- `GET /api/ai/tenant` - Get current tenant context

### Agent
- `POST /api/ai/query` - Query the AI agent
- `POST /api/ai/query/stream` - Stream agent response

### Tools
- `GET /api/ai/tools` - List available tools
- `GET /api/ai/tools/categories` - List tool categories

### Safety
- `POST /api/ai/safety/check` - Check content for PII

### Admin
- `GET /api/ai/admin/stats` - Service statistics (admin only)

## Testing

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=app --cov-report=html

# Run specific test file
pytest tests/test_auth.py

# Run with markers
pytest -m "unit"
pytest -m "safety"
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `JWT_SECRET` | Supabase JWT secret | Required |
| `OPENAI_API_KEY` | OpenAI API key | Required |
| `ANTHROPIC_API_KEY` | Claude API key | Optional |
| `ALLOWED_ORIGINS` | CORS origins | `https://app.khanect.in` |
| `PII_REDACTION_ENABLED` | Enable PII redaction | `true` |
| `LOG_LEVEL` | Logging level | `INFO` |

## Creating Custom Agents

```python
from agents.base import BaseAgent, AgentResponse

class MyCustomAgent(BaseAgent):
    async def process(self, query: str, context: dict | None = None) -> AgentResponse:
        # Your agent logic here
        return AgentResponse(
            content=f"Response to: {query}",
            tool_calls=[],
            tokens_used=100,
            safety_checks_passed=True,
        )
```

## Registering Tools

```python
from tools.registry import registry
from models.schemas import UserRole

@registry.register(
    name="my_tool",
    description="My custom tool",
    required_role=UserRole.PROVIDER,
    read_only=True,
)
async def my_tool(param: str) -> dict:
    return {"result": param}
```

## License

Proprietary - Khanect Health Technologies
