# Semantic Overlay

- concepts: 20
- semantic edges: 30

## Concepts
- `web_dashboard` — Web Dashboard (TanStack Start)
- `backend_services` — Go Encore Backend Services
- `mobile_patient` — Patient Mobile App
- `mobile_staff` — Staff Mobile App
- `data_layer` — Shared Data Layer
- `ui_package` — Shared UI Package
- `api_client` — API Client Package
- `supabase_db` — Supabase/Postgres Database
- `openfga_auth` — OpenFGA Authorization
- `tenant_isolation` — Tenant Isolation/RLS
- `patient_domain` — Patient Domain
- `inpatient_domain` — Inpatient Domain
- `billing_domain` — Billing Domain
- `appointments_domain` — Appointments Domain
- `agent_ai` — AI/Voice Agent
- `livekit_voice` — LiveKit Voice
- `docs_planning` — Docs & Planning Corpus
- `infra_ops` — Infra/Ops Manifests
- `scripts_ops` — Operational Scripts
- `graphify_batches` — Graphify Batch Corpus

## Edges
- `Web Dashboard (TanStack Start)` --calls_server_functions_to_backend--> `Go Encore Backend Services` [INFERRED 0.8]
- `Web Dashboard (TanStack Start)` --uses--> `Shared Data Layer` [EXTRACTED 0.9]
- `Web Dashboard (TanStack Start)` --uses--> `Shared UI Package` [EXTRACTED 0.9]
- `Web Dashboard (TanStack Start)` --uses--> `API Client Package` [EXTRACTED 0.8]
- `Patient Mobile App` --uses--> `API Client Package` [INFERRED 0.75]
- `Staff Mobile App` --uses--> `API Client Package` [INFERRED 0.75]
- `Patient Mobile App` --uses--> `Shared Data Layer` [INFERRED 0.75]
- `Staff Mobile App` --uses--> `Shared Data Layer` [INFERRED 0.75]
- `Go Encore Backend Services` --persists_to--> `Supabase/Postgres Database` [EXTRACTED 0.9]
- `Go Encore Backend Services` --checks_authorization_with--> `OpenFGA Authorization` [EXTRACTED 0.85]
- `OpenFGA Authorization` --implements--> `Tenant Isolation/RLS` [EXTRACTED 0.9]
- `Supabase/Postgres Database` --enforces--> `Tenant Isolation/RLS` [EXTRACTED 0.9]
- `Patient Domain` --requires--> `Tenant Isolation/RLS` [EXTRACTED 0.95]
- `Inpatient Domain` --extends--> `Patient Domain` [INFERRED 0.8]
- `Billing Domain` --references--> `Patient Domain` [INFERRED 0.8]
- `Appointments Domain` --references--> `Patient Domain` [INFERRED 0.8]
- `Go Encore Backend Services` --implements--> `Patient Domain` [EXTRACTED 0.85]
- `Go Encore Backend Services` --implements--> `Inpatient Domain` [EXTRACTED 0.85]
- `Go Encore Backend Services` --implements--> `Billing Domain` [EXTRACTED 0.85]
- `Go Encore Backend Services` --implements--> `Appointments Domain` [EXTRACTED 0.85]
- `AI/Voice Agent` --integrates_with--> `Go Encore Backend Services` [EXTRACTED 0.8]
- `AI/Voice Agent` --uses--> `LiveKit Voice` [EXTRACTED 0.9]
- `Infra/Ops Manifests` --deploys--> `LiveKit Voice` [EXTRACTED 0.8]
- `Infra/Ops Manifests` --deploys--> `Go Encore Backend Services` [INFERRED 0.75]
- `Operational Scripts` --syncs_models_and_tuples--> `OpenFGA Authorization` [EXTRACTED 0.85]
- `Docs & Planning Corpus` --documents--> `Graphify Batch Corpus` [EXTRACTED 0.8]
- `Graphify Batch Corpus` --maps--> `Web Dashboard (TanStack Start)` [EXTRACTED 1.0]
- `Graphify Batch Corpus` --maps--> `Go Encore Backend Services` [EXTRACTED 1.0]
- `Graphify Batch Corpus` --maps--> `Patient Mobile App` [EXTRACTED 1.0]
- `Graphify Batch Corpus` --maps--> `Staff Mobile App` [EXTRACTED 1.0]
