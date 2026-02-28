# Architecture Plan: Stack Migration Program

> GSD Phase: 02-Plan

## Target Topology
- Web: Next.js shell + generated API clients
- Backend: Encore.go modular monolith
- AI: FastAPI + Agno
- Data/Auth: Self-hosted Supabase
- Async: Redis + Temporal

## API Boundaries
- /api/v1/* domain services
- /api/ai/* AI services
