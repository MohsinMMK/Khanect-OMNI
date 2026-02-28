# Omni Health 2026 — Technical Stack Reference

> **Last Updated:** February 27, 2026
> **Target:** 5–10 hospitals in Hyderabad, India
> **Architecture:** Modular monolith + AI sidecar
> **Deploy Region:** DigitalOcean BLR1 (Bangalore) for DPDP Act 2023 compliance

---

## Table of Contents

- [1. Architecture Overview](#1-architecture-overview)
- [2. Monorepo Structure](#2-monorepo-structure)
- [3. Frontend ? Next.js 16.1.6](#3-frontend--nextjs-1616)
- [4. Backend — Go Modular Monolith with Encore.go](#4-backend--go-modular-monolith-with-encorego)
- [5. AI Services ? Python + FastAPI + Agno](#5-ai-services--python--fastapi--agno)
- [6. Database — Self-Hosted Supabase on DOKS BLR1](#6-database--self-hosted-supabase-on-doks-blr1)
- [7. ABDM Integration — ABDMc (EHR.Network)](#7-abdm-integration--abdmc-ehrnetwork)
- [8. Voice AI — Retell AI + Agno](#8-voice-ai--retell-ai--agno)
- [9. Mobile ? React Native 0.82 + Expo SDK 54](#9-mobile--react-native-082--expo-sdk-54)
- [10. Cache & Queues — Redis + pgboss](#10-cache--queues--redis--pgboss)
- [11. Infrastructure & DevOps](#11-infrastructure--devops)
- [12. Security](#12-security)
- [13. Observability](#13-observability)
- [14. Environment Variables & Secrets](#14-environment-variables--secrets)
- [15. API Design Conventions](#15-api-design-conventions)
- [16. Testing Strategy](#16-testing-strategy)
- [17. Scaling Triggers — When to Upgrade](#17-scaling-triggers--when-to-upgrade)
- [18. Cost Breakdown](#18-cost-breakdown)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENTS                                  │
│  Next.js 16.1.6 Web App  │  Expo SDK 54 Mobile  │  WhatsApp Bot  │
└──────────┬──────────────┴──────────┬───────────┴───────┬────────┘
           │ tRPC / REST             │ tRPC               │ Webhook
           ▼                         ▼                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    CLOUDFLARE (DDoS + WAF)                       │
└──────────┬──────────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│              DOKS BLR1 (DigitalOcean Kubernetes)                 │
│                                                                  │
│  ┌──────────────────────┐    ┌────────────────────────────────┐ │
│  │   Go Modular Monolith │    │     AI Services (Python)       │ │
│  │   (Encore.go)         │    │     FastAPI + Agno        │ │
│  │                       │    │                                │ │
│  │  ├── billing/         │◄──►│  ├── triage_agent              │ │
│  │  ├── appointments/    │    │  ├── booking_agent             │ │
│  │  ├── patients/        │    │  ├── billing_copilot           │ │
│  │  ├── abdm/            │    │  ├── clinical_copilot          │ │
│  │  ├── inventory/       │    │  ├── compliance_agent          │ │
│  │  ├── reports/         │    │  └── MCP servers               │ │
│  │  └── auth/            │    │      ├── fhir_mcp              │ │
│  └──────────┬────────────┘    │      └── billing_mcp           │ │
│             │                  └──────────────┬─────────────────┘ │
│             ▼                                  ▼                  │
│  ┌──────────────────────────────────────────────────────────────┐│
│  │              Supabase (Self-Hosted)                           ││
│  │  PostgreSQL 16 + GoTrue Auth + Storage + Realtime            ││
│  └──────────────────────────────────────────────────────────────┘│
│  ┌───────────────────┐  ┌────────────────────────────────────┐  │
│  │ DO Managed Redis   │  │ DO Spaces BLR1 (DICOM/backups)    │  │
│  └───────────────────┘  └────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
           │
           ▼ (ABDM APIs)
┌─────────────────────────────────────────────────────────────────┐
│           ABDMc (EHR.Network ABDM Connect)                       │
│   Pre-certified M1/M2/M3 — FHIR R4 — Consent Management        │
└─────────────────────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────────────┐
│              Retell AI (Voice Telephony)                          │
│   Hindi/English/Telugu STT/TTS — Turn-taking — PSTN/SIP         │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Monorepo Structure

**Tooling:** Nx (latest) with pnpm workspaces

```
omni-health/
├── nx.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
│
├── apps/
│   ├── web/                          # Next.js 16.1.6 hospital dashboard
│   │   ├── app/                      # App Router (no pages/ directory)
│   │   │   ├── (auth)/               # Auth route group
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   ├── (dashboard)/          # Main dashboard route group
│   │   │   │   ├── patients/
│   │   │   │   ├── appointments/
│   │   │   │   ├── billing/
│   │   │   │   ├── inventory/
│   │   │   │   ├── reports/
│   │   │   │   └── settings/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── ui/                   # shadcn/ui components
│   │   │   ├── agents/               # AI agent UI (thinking states, streaming)
│   │   │   ├── appointments/
│   │   │   ├── billing/
│   │   │   └── patients/
│   │   ├── lib/
│   │   │   ├── trpc.ts              # tRPC client setup
│   │   │   ├── supabase.ts          # Supabase browser client
│   │   │   └── utils.ts
│   │   ├── next.config.ts           # Turbopack is default, no flag needed
│   │   ├── tailwind.config.ts       # Tailwind CSS v4
│   │   └── package.json
│   │
│   └── mobile/                       # Expo SDK 54 React Native app
│       ├── app/                      # Expo Router (file-based routing)
│       │   ├── (tabs)/
│       │   │   ├── appointments.tsx
│       │   │   ├── patients.tsx
│       │   │   └── profile.tsx
│       │   ├── _layout.tsx
│       │   └── index.tsx
│       ├── components/
│       ├── lib/
│       │   ├── trpc.ts
│       │   ├── supabase.ts
│       │   └── watermelon.ts        # WatermelonDB for offline-first
│       ├── app.json
│       └── package.json
│
├── packages/
│   ├── shared-types/                 # Shared TypeScript types
│   │   ├── src/
│   │   │   ├── patient.ts           # Patient type definitions
│   │   │   ├── appointment.ts
│   │   │   ├── billing.ts
│   │   │   ├── fhir.ts             # FHIR R4 type definitions
│   │   │   └── index.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── api-client/                   # tRPC client + Zod schemas
│   │   ├── src/
│   │   │   ├── router.ts           # tRPC router type imports
│   │   │   ├── schemas/            # Zod validation schemas
│   │   │   │   ├── patient.ts
│   │   │   │   ├── appointment.ts
│   │   │   │   └── billing.ts
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   └── ui/                           # Shared UI primitives (if needed)
│       ├── src/
│       └── package.json
│
├── services/
│   ├── backend/                      # Go modular monolith (Encore.go)
│   │   ├── encore.app
│   │   ├── go.mod
│   │   ├── go.sum
│   │   ├── billing/
│   │   │   ├── billing.go          # Service definition
│   │   │   ├── gst.go              # GST calculation logic
│   │   │   ├── invoice.go
│   │   │   ├── migrations/
│   │   │   │   └── 001_create_invoices.up.sql
│   │   │   └── billing_test.go
│   │   ├── appointments/
│   │   │   ├── appointments.go
│   │   │   ├── slots.go            # Slot management + double-booking prevention
│   │   │   ├── waitlist.go
│   │   │   └── migrations/
│   │   ├── patients/
│   │   │   ├── patients.go
│   │   │   ├── abha.go             # ABHA ID linking via ABDMc
│   │   │   ├── consent.go          # Consent management
│   │   │   └── migrations/
│   │   ├── abdm/
│   │   │   ├── abdm.go             # Thin adapter calling ABDMc APIs
│   │   │   ├── fhir_mapper.go      # Hospital data → FHIR R4 bundles
│   │   │   └── callbacks.go        # ABDM callback handlers
│   │   ├── inventory/
│   │   │   ├── inventory.go
│   │   │   ├── drugs.go            # Drug database + interaction checks
│   │   │   └── reorder.go
│   │   ├── reports/
│   │   │   ├── reports.go
│   │   │   ├── mis.go              # MIS dashboard queries
│   │   │   └── compliance.go
│   │   └── auth/
│   │       ├── auth.go             # Supabase JWT verification middleware
│   │       └── rbac.go             # Role-based access control
│   │
│   └── ai/                          # Python AI services
│       ├── pyproject.toml           # uv/poetry project config
│       ├── Dockerfile
│       ├── main.py                  # FastAPI app entry point
│       ├── agents/
│       │   ├── __init__.py
│       │   ├── triage.py           # Triage Agent (symptom → department routing)
│       │   ├── booking.py          # Booking Agent (voice/WhatsApp scheduling)
│       │   ├── billing_copilot.py  # Billing Copilot (invoice + eligibility)
│       │   ├── clinical_copilot.py # Clinical Copilot (notes + prescriptions)
│       │   └── compliance.py       # Compliance Agent (FHIR validation)
│       ├── mcp_servers/
│       │   ├── __init__.py
│       │   ├── fhir_server.py      # MCP server exposing FHIR resources
│       │   └── billing_server.py   # MCP server exposing billing APIs
│       ├── tools/
│       │   ├── __init__.py
│       │   ├── icd11.py            # ICD-11 coding tool
│       │   ├── drug_interactions.py
│       │   ├── slot_checker.py     # Real-time slot availability
│       │   └── gst_calculator.py
│       ├── knowledge/
│       │   ├── drug_database.py    # Drug knowledge base for Agno
│       │   └── icd11_codes.py
│       └── config.py
│
├── infra/
│   ├── k8s/
│   │   ├── base/
│   │   │   ├── namespace.yaml
│   │   │   ├── backend-deployment.yaml
│   │   │   ├── ai-deployment.yaml
│   │   │   ├── supabase/          # Supabase K8s manifests
│   │   │   └── redis.yaml         # If not using DO Managed
│   │   ├── overlays/
│   │   │   ├── staging/
│   │   │   └── production/
│   │   └── kustomization.yaml
│   ├── terraform/                  # DO infrastructure
│   │   ├── main.tf
│   │   ├── doks.tf               # DOKS cluster config
│   │   ├── spaces.tf             # DO Spaces for DICOM
│   │   ├── redis.tf              # Managed Redis
│   │   └── variables.tf
│   └── docker/
│       ├── backend.Dockerfile
│       ├── ai.Dockerfile
│       └── docker-compose.local.yaml  # Local dev environment
│
├── docs/
│   ├── TECH_STACK.md              # THIS FILE
│   ├── API.md
│   ├── ABDM_INTEGRATION.md
│   └── DEPLOYMENT.md
│
└── .github/
    └── workflows/
        ├── ci.yaml                # Lint + test + build
        ├── deploy-staging.yaml
        └── deploy-production.yaml
```

---

## 3. Frontend ? Next.js 16.1.6

### Versions (Pinned)

```json
{
  "next": "16.1.6",
  "react": "19.2.3",
  "react-dom": "19.2.3",
  "typescript": "5.9.2",
  "tailwindcss": "4.0.14",
  "@base-ui/react": "1.2.0",
  "@base-ui-components/react": "1.0.0-rc.0",
  "framer-motion": "12.20.4",
  "recharts": "3.7.0",
  "@supabase/supabase-js": "2.97.0",
  "zod": "4.3.6"
}
```

> Context7 API snapshot (2026-02-27): Next.js `16.1.6`, TypeScript `5.9.3`, Zod `4.0.1`, Supabase JS `2.58.0` (index metadata can lag package registries).

### Key Configurations

**next.config.ts** — Turbopack is default in 16.x, no --turbopack flag needed:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Turbopack is the default bundler — no flag needed
  // PPR is stable — no experimental flag needed
  reactCompiler: true, // Stable in 16.x — auto-memoization

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "*.digitaloceanspaces.com" },
    ],
  },

  // Connect to Go backend
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: `${process.env.BACKEND_URL}/api/v1/:path*` },
      { source: "/api/ai/:path*", destination: `${process.env.AI_SERVICE_URL}/api/ai/:path*` },
    ];
  },
};

export default nextConfig;
```

### UI Stack

| Library | Purpose | Version |
|---------|---------|---------|
| Base UI (`@base-ui/react`, `@base-ui-components/react`) | Accessible primitives and overlays | 1.2.0 / 1.0.0-rc.0 |
| Tailwind CSS v4 | Utility-first CSS with new `@theme` directive | 4.0.14 |
| Framer Motion | Agent "thinking" animations, page transitions | 12.20.4 |
| Recharts | Dashboard charts for MIS reports | 3.7.0 |
| Supabase JS | Web and mobile data/auth client | 2.97.0 |
| Zod | Runtime validation | 4.3.6 (web), 3.22.4 (shared legacy) |

### AI Agent UI Pattern

```typescript
// components/agents/AgentChat.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useChat } from "@/lib/useAgentChat"; // Custom hook wrapping Agno streaming

export function AgentChat({ agentType }: { agentType: "triage" | "billing" | "clinical" }) {
  const { messages, isThinking, sendMessage } = useChat(agentType);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        <AnimatePresence>
          {isThinking && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 text-muted-foreground"
            >
              <ThinkingDots />
              <span>Agent is thinking...</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <ChatInput onSend={sendMessage} disabled={isThinking} />
    </div>
  );
}
```

### Authentication Flow

```typescript
// lib/supabase.ts
import { createBrowserClient } from "@supabase/ssr";

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Middleware checks JWT and hospital_id RLS context
// See: services/backend/auth/auth.go for JWT verification
```

---

## 4. Backend — Go Modular Monolith with Encore.go

### Version & Setup

```
Go: 1.23+
Encore CLI: latest (encore.dev)
```

**Install:**

```bash
# Install Encore CLI
curl -L https://encore.dev/install.sh | bash

# Create project
encore app create omni-health-backend
```

### Service Example — Appointments

```go
// services/backend/appointments/appointments.go
package appointments

import (
    "context"
    "time"

    "encore.dev/beta/errs"
    "encore.dev/rlog"
    "encore.dev/storage/sqldb"
)

// Database — Encore auto-provisions and manages connection pool
var db = sqldb.NewDatabase("appointments", sqldb.DatabaseConfig{
    Migrations: "./migrations",
})

// BookSlot books an appointment slot with double-booking prevention
//
//encore:api auth method=POST path=/api/v1/appointments/book
func BookSlot(ctx context.Context, req *BookRequest) (*BookResponse, error) {
    // Redis distributed lock for slot
    lockKey := fmt.Sprintf("slot:%s:%s", req.DoctorID, req.SlotTime.Format(time.RFC3339))
    acquired, err := acquireSlotLock(ctx, lockKey, 30*time.Second)
    if err != nil {
        return nil, errs.Wrap(err, "failed to acquire slot lock")
    }
    if !acquired {
        return nil, &errs.Error{
            Code:    errs.ResourceExhausted,
            Message: "Slot is currently being booked by another user",
        }
    }
    defer releaseSlotLock(ctx, lockKey)

    // Check slot availability
    var count int
    err = db.QueryRow(ctx, `
        SELECT COUNT(*) FROM appointments
        WHERE doctor_id = $1
        AND slot_time = $2
        AND status != 'cancelled'
        AND hospital_id = $3
    `, req.DoctorID, req.SlotTime, req.HospitalID).Scan(&count)
    if err != nil {
        return nil, errs.Wrap(err, "failed to check slot")
    }
    if count > 0 {
        return nil, &errs.Error{
            Code:    errs.AlreadyExists,
            Message: "Slot already booked",
        }
    }

    // Insert appointment
    var apptID string
    err = db.QueryRow(ctx, `
        INSERT INTO appointments (patient_id, doctor_id, hospital_id, slot_time, status, created_by)
        VALUES ($1, $2, $3, $4, 'confirmed', $5)
        RETURNING id
    `, req.PatientID, req.DoctorID, req.HospitalID, req.SlotTime, req.CreatedBy).Scan(&apptID)
    if err != nil {
        return nil, errs.Wrap(err, "failed to create appointment")
    }

    rlog.Info("appointment booked",
        "appointment_id", apptID,
        "hospital_id", req.HospitalID,
        "doctor_id", req.DoctorID,
    )

    return &BookResponse{
        AppointmentID: apptID,
        Status:        "confirmed",
        SlotTime:      req.SlotTime,
    }, nil
}

// Types
type BookRequest struct {
    PatientID  string    `json:"patient_id"`
    DoctorID   string    `json:"doctor_id"`
    HospitalID string    `json:"hospital_id"`
    SlotTime   time.Time `json:"slot_time"`
    CreatedBy  string    `json:"created_by"`
}

type BookResponse struct {
    AppointmentID string    `json:"appointment_id"`
    Status        string    `json:"status"`
    SlotTime      time.Time `json:"slot_time"`
}
```

### Service Example — ABDM Adapter

```go
// services/backend/abdm/abdm.go
package abdm

import (
    "context"
    "encoding/json"
    "net/http"

    "encore.dev/beta/errs"
    "encore.dev/config"
)

// ABDMc base URL from config
var abdmcBaseURL = config.Value[string]("abdmc_base_url")

// CreateABHA creates an ABHA ID via ABDMc (Milestone 1)
//
//encore:api auth method=POST path=/api/v1/abdm/abha/create
func CreateABHA(ctx context.Context, req *CreateABHARequest) (*ABHAResponse, error) {
    // ABDMc converts async ABDM APIs to sync REST endpoints
    resp, err := abdmcClient.Post(ctx,
        abdmcBaseURL.Get()+"/api/v1/abha/create",
        req,
    )
    if err != nil {
        return nil, errs.Wrap(err, "ABDMc: failed to create ABHA")
    }

    var abhaResp ABHAResponse
    if err := json.NewDecoder(resp.Body).Decode(&abhaResp); err != nil {
        return nil, errs.Wrap(err, "ABDMc: failed to decode response")
    }

    return &abhaResp, nil
}

// LinkHealthRecords links patient records via ABDMc (Milestone 2)
//
//encore:api auth method=POST path=/api/v1/abdm/records/link
func LinkHealthRecords(ctx context.Context, req *LinkRecordsRequest) (*LinkResponse, error) {
    // Build FHIR R4 Composition bundle
    fhirBundle := buildFHIRBundle(ctx, req)

    // ABDMc handles FHIR validation, encryption, and ABDM protocol
    resp, err := abdmcClient.Post(ctx,
        abdmcBaseURL.Get()+"/api/v1/records/link",
        &ABDMcLinkRequest{
            PatientABHA: req.ABHANumber,
            FHIRBundle:  fhirBundle,
            ConsentID:   req.ConsentID,
        },
    )
    if err != nil {
        return nil, errs.Wrap(err, "ABDMc: failed to link records")
    }

    // ... decode response
    return &LinkResponse{Status: "linked"}, nil
}
```

### Service Boundaries — Internal Communication

```go
// Encore.go handles inter-service calls as typed function calls
// No HTTP client needed — Encore auto-generates the wiring

// From billing service, call appointments service:
import "omni-health-backend/appointments"

func GenerateInvoice(ctx context.Context, apptID string) error {
    // This is a direct function call — Encore handles it as internal RPC
    appt, err := appointments.GetAppointment(ctx, &appointments.GetRequest{ID: apptID})
    if err != nil {
        return err
    }
    // ... generate invoice using appointment data
}
```

### Database Migrations

```sql
-- services/backend/appointments/migrations/001_create_appointments.up.sql
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    hospital_id UUID NOT NULL,
    slot_time TIMESTAMPTZ NOT NULL,
    duration_minutes INT DEFAULT 30,
    status TEXT NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled', 'completed', 'no_show')),
    reason TEXT,
    notes TEXT,
    created_by UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Prevent double-booking at DB level
    CONSTRAINT unique_doctor_slot UNIQUE (doctor_id, slot_time, hospital_id)
        DEFERRABLE INITIALLY IMMEDIATE
);

-- RLS policy (enforced via Supabase)
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hospital isolation" ON appointments
    USING (hospital_id = current_setting('app.current_hospital_id')::uuid);

-- Indexes
CREATE INDEX idx_appointments_doctor_time ON appointments (doctor_id, slot_time)
    WHERE status != 'cancelled';
CREATE INDEX idx_appointments_patient ON appointments (patient_id);
CREATE INDEX idx_appointments_hospital ON appointments (hospital_id, slot_time);
```

---

## 5. AI Services ? Python + FastAPI + Agno

### Versions (Pinned)

```toml
# pyproject.toml
[project]
name = "omni-health-ai"
requires-python = ">=3.12"

[project.dependencies]
# Context7 API index snapshot: 2026-02-27
fastapi = "0.128.0"
uvicorn = { version = ">=0.34", extras = ["standard"] }  # Context7 has no explicit version list
agno = "2.5.3"  # Context7 entry has no explicit version list
httpx = ">=0.28"
pydantic = ">=2.10"  # Context7 has no explicit version list
supabase = ">=2.12"
redis = ">=5.2"  # Context7 has no explicit version list
python-multipart = ">=0.0.18"
```

### FastAPI App Entry Point

```python
# services/ai/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from agents.triage import triage_router
from agents.booking import booking_router
from agents.billing_copilot import billing_router
from agents.clinical_copilot import clinical_router
from agents.compliance import compliance_router
from config import settings

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: warm up agent connections
    print("🚀 AI Services starting...")
    yield
    # Shutdown
    print("👋 AI Services shutting down...")

app = FastAPI(
    title="Omni Health AI Services",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount agent routers
app.include_router(triage_router, prefix="/api/ai/triage", tags=["Triage"])
app.include_router(booking_router, prefix="/api/ai/booking", tags=["Booking"])
app.include_router(billing_router, prefix="/api/ai/billing", tags=["Billing"])
app.include_router(clinical_router, prefix="/api/ai/clinical", tags=["Clinical"])
app.include_router(compliance_router, prefix="/api/ai/compliance", tags=["Compliance"])

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "omni-health-ai"}
```

### Agent Example — Triage Agent

```python
# services/ai/agents/triage.py
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from agno.agent import Agent
from agno.models.anthropic import Claude
from agno.tools.custom import tool

from tools.icd11 import ICD11CodingTool
from config import settings

triage_router = APIRouter()

# ICD-11 coding tool
@tool
def code_symptoms(symptoms: str) -> str:
    """Code patient symptoms to ICD-11 categories for department routing."""
    # ... ICD-11 lookup logic
    pass

@tool
def get_department_availability(department: str, hospital_id: str) -> str:
    """Check real-time department availability including doctor schedules."""
    # ... query appointments service
    pass

# Triage Agent definition
triage_agent = Agent(
    name="Omni Triage Agent",
    model=Claude(id="claude-sonnet-4-5-20250929"),
    tools=[code_symptoms, get_department_availability],
    description="You are a medical triage assistant for Indian hospitals.",
    instructions=[
        "Assess patient symptoms and route to the correct department.",
        "Use ICD-11 coding for standardized symptom classification.",
        "Always check department availability before recommending.",
        "For emergencies, immediately flag and route to Emergency department.",
        "Communicate in the patient's preferred language (Hindi, English, or Telugu).",
        "Never provide diagnosis — only route to the appropriate specialist.",
        "Include ABHA number in all routing recommendations if available.",
    ],
    markdown=True,
    show_tool_calls=False,
)


class TriageRequest(BaseModel):
    symptoms: str
    patient_id: str | None = None
    hospital_id: str
    language: str = "en"  # en, hi, te


@triage_router.post("/assess")
async def assess_symptoms(req: TriageRequest):
    """Assess symptoms and recommend department routing."""
    prompt = f"""
    Patient symptoms: {req.symptoms}
    Hospital ID: {req.hospital_id}
    Preferred language: {req.language}

    Assess the symptoms, code them using ICD-11, check department availability,
    and recommend the appropriate department with available time slots.
    """

    response = triage_agent.run(prompt)
    return {
        "recommendation": response.content,
        "patient_id": req.patient_id,
        "hospital_id": req.hospital_id,
    }


@triage_router.post("/assess/stream")
async def assess_symptoms_stream(req: TriageRequest):
    """Stream triage assessment for real-time UI updates."""
    prompt = f"Patient symptoms: {req.symptoms}\nHospital: {req.hospital_id}"

    async def generate():
        for chunk in triage_agent.run(prompt, stream=True):
            if chunk.content:
                yield f"data: {chunk.content}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")
```

### Agent Example — Booking Agent (Voice + WhatsApp)

```python
# services/ai/agents/booking.py
from agno.agent import Agent
from agno.models.openai import OpenAIChat
from agno.tools.custom import tool

import httpx
import redis.asyncio as redis

from config import settings

redis_client = redis.from_url(settings.REDIS_URL)

@tool
def check_available_slots(doctor_id: str, date: str, hospital_id: str) -> str:
    """Check available appointment slots for a specific doctor and date."""
    response = httpx.get(
        f"{settings.BACKEND_URL}/api/v1/appointments/slots",
        params={"doctor_id": doctor_id, "date": date, "hospital_id": hospital_id},
    )
    return response.json()

@tool
def book_appointment(patient_id: str, doctor_id: str, slot_time: str, hospital_id: str) -> str:
    """Book an appointment slot. Returns confirmation or error."""
    response = httpx.post(
        f"{settings.BACKEND_URL}/api/v1/appointments/book",
        json={
            "patient_id": patient_id,
            "doctor_id": doctor_id,
            "slot_time": slot_time,
            "hospital_id": hospital_id,
            "created_by": "ai_booking_agent",
        },
    )
    return response.json()

@tool
def search_doctors(specialty: str, hospital_id: str) -> str:
    """Search for doctors by specialty in a hospital."""
    response = httpx.get(
        f"{settings.BACKEND_URL}/api/v1/doctors/search",
        params={"specialty": specialty, "hospital_id": hospital_id},
    )
    return response.json()


booking_agent = Agent(
    name="Omni Booking Agent",
    model=OpenAIChat(id="gpt-4.1"),
    tools=[check_available_slots, book_appointment, search_doctors],
    description="You are a friendly hospital appointment booking assistant.",
    instructions=[
        "Help patients book, reschedule, or cancel appointments.",
        "Always confirm the patient's identity (name + ABHA number or phone).",
        "Search for the right doctor based on the patient's needs.",
        "Show available slots and let the patient choose.",
        "After booking, provide a confirmation with appointment ID, doctor name, date/time.",
        "Handle Hindi, English, and Telugu naturally.",
        "If all slots are full, offer to add the patient to a waitlist.",
        "For Retell AI voice calls: keep responses concise (1-2 sentences max).",
        "For WhatsApp: can use slightly longer responses with formatting.",
    ],
    markdown=False,  # Plain text for voice
)
```

### MCP Server — FHIR Resources

```python
# services/ai/mcp_servers/fhir_server.py
from agno.tools.mcp import MCPServer

fhir_mcp = MCPServer(
    name="omni-fhir",
    description="Access FHIR R4 resources for patient health records",
    tools=[
        {
            "name": "get_patient_record",
            "description": "Retrieve a patient's FHIR R4 record by ABHA number",
            "parameters": {
                "abha_number": {"type": "string", "description": "Patient's 14-digit ABHA number"},
                "record_type": {
                    "type": "string",
                    "enum": ["DischargeSummary", "OPConsultation", "Prescription", "DiagnosticReport"],
                },
            },
        },
        {
            "name": "validate_fhir_bundle",
            "description": "Validate a FHIR R4 Composition bundle against ABDM IG v6.5",
            "parameters": {
                "bundle": {"type": "object", "description": "FHIR Bundle JSON"},
            },
        },
        {
            "name": "search_observations",
            "description": "Search patient observations (vitals, lab results) by code",
            "parameters": {
                "patient_id": {"type": "string"},
                "loinc_code": {"type": "string", "description": "LOINC code for the observation"},
                "date_from": {"type": "string", "description": "ISO date"},
            },
        },
    ],
)
```

### AgentOS Pattern (Omni SaaS with Personas)

```python
# services/ai/agent_os.py
# This maps to your Deel-like personas architecture

from agno.agent import Agent, AgentOS

# Import all agents
from agents.triage import triage_agent
from agents.booking import booking_agent
from agents.billing_copilot import billing_agent
from agents.clinical_copilot import clinical_agent
from agents.compliance import compliance_agent

# Import MCP servers
from mcp_servers.fhir_server import fhir_mcp
from mcp_servers.billing_server import billing_mcp

# Define the AgentOS — your Omni SaaS operating system
omni_health_os = AgentOS(
    description="Omni Health AI Operating System for Hospital Management",
    agents=[
        triage_agent,
        booking_agent,
        billing_agent,
        clinical_agent,
        compliance_agent,
    ],
    # Teams for complex multi-agent workflows
    teams=[],  # Add when needed: e.g., insurance_claims_team
    # Workflows for multi-step processes
    workflows=[],  # Add: patient_onboarding_workflow, discharge_workflow
    # MCP servers as standardized tool interfaces
    mcp_servers=[fhir_mcp, billing_mcp],
)
```

---

## 6. Database — Self-Hosted Supabase on DOKS BLR1

### Why Self-Hosted

- **DPDP Act 2023:** All patient data must stay in India (BLR1 region)
- **Supabase Cloud** doesn't have a Bangalore region
- **Self-hosting** gives full control over data residency and backup policies

### Self-Host Setup

```bash
# Clone Supabase Docker setup
git clone --depth 1 https://github.com/supabase/supabase
cd supabase/docker

# Configure for production
cp .env.example .env
# Edit .env with production secrets (see Environment Variables section)

# Deploy to DOKS via Helm or raw K8s manifests
# See: infra/k8s/base/supabase/
```

### Core Schema Design

```sql
-- Multi-tenant hospital isolation via RLS
-- Every table has hospital_id for tenant isolation

-- Hospitals (tenant table)
CREATE TABLE hospitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    abdm_facility_id TEXT UNIQUE,  -- Health Facility Registry ID
    address JSONB,
    phone TEXT,
    license_number TEXT,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Patients
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospitals(id),
    abha_number TEXT,              -- 14-digit ABHA ID
    abha_address TEXT,             -- user@abdm format
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other')),
    phone TEXT NOT NULL,
    email TEXT,
    blood_group TEXT,
    address JSONB,
    emergency_contact JSONB,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hospital isolation" ON patients
    USING (hospital_id = current_setting('app.current_hospital_id')::uuid);
CREATE INDEX idx_patients_abha ON patients (abha_number) WHERE abha_number IS NOT NULL;
CREATE INDEX idx_patients_phone ON patients (phone, hospital_id);

-- Doctors
CREATE TABLE doctors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospitals(id),
    hpr_id TEXT,                   -- Health Professional Registry ID
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    qualification TEXT,
    consultation_fee DECIMAL(10,2),
    slot_duration_minutes INT DEFAULT 30,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hospital isolation" ON doctors
    USING (hospital_id = current_setting('app.current_hospital_id')::uuid);

-- Invoices (GST compliant)
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospitals(id),
    patient_id UUID NOT NULL REFERENCES patients(id),
    appointment_id UUID REFERENCES appointments(id),
    invoice_number TEXT NOT NULL,   -- Sequential per hospital: HOSP-2026-00001
    subtotal DECIMAL(12,2) NOT NULL,
    cgst_amount DECIMAL(12,2) DEFAULT 0,
    sgst_amount DECIMAL(12,2) DEFAULT 0,
    igst_amount DECIMAL(12,2) DEFAULT 0,
    total DECIMAL(12,2) NOT NULL,
    gst_rate DECIMAL(5,2) DEFAULT 0, -- Healthcare services: 0% or 5%
    status TEXT DEFAULT 'draft'
        CHECK (status IN ('draft', 'issued', 'paid', 'cancelled', 'refunded')),
    payment_method TEXT,
    line_items JSONB NOT NULL,      -- [{description, quantity, rate, amount, sac_code}]
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hospital isolation" ON invoices
    USING (hospital_id = current_setting('app.current_hospital_id')::uuid);

-- ABDM Consents
CREATE TABLE abdm_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospitals(id),
    patient_id UUID NOT NULL REFERENCES patients(id),
    consent_id TEXT NOT NULL,       -- ABDM consent artifact ID
    purpose TEXT NOT NULL,          -- 'CareManagement', 'BreakTheGlass', etc.
    hi_types TEXT[] NOT NULL,       -- ['DischargeSummary', 'Prescription', ...]
    status TEXT DEFAULT 'requested'
        CHECK (status IN ('requested', 'granted', 'denied', 'revoked', 'expired')),
    granted_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Backup Strategy

```bash
# pgBackRest config for Supabase PostgreSQL
# Primary backups: DO Spaces BLR1 (same region)
# DR backups: DO Spaces SGP1 (Singapore)

# Full backup: Weekly (Sunday 2 AM IST)
# Differential: Daily (2 AM IST)
# WAL archiving: Continuous to BLR1 Spaces

# RPO: < 5 minutes (WAL archiving)
# RTO: < 30 minutes (restore from BLR1)
# DR RTO: < 2 hours (restore from SGP1)
```

---

## 7. ABDM Integration — ABDMc (EHR.Network)

### Integration Architecture

```
Your Go Backend                ABDMc                    ABDM Gateway
┌──────────────┐    REST      ┌──────────┐   Async     ┌───────────┐
│ abdm/ service │───────────►│ ABDMc    │◄──────────►│ NHA ABDM  │
│ (Encore.go)   │◄───────────│ Gateway  │            │ Sandbox/  │
│               │   Sync      │          │            │ Production│
└──────────────┘  responses   └──────────┘            └───────────┘
```

### Milestone Checklist

| Milestone | Scope | ABDMc Feature | Status |
|-----------|-------|---------------|--------|
| M1 | ABHA ID creation + verification + link token | `/api/v1/abha/*` | Pre-certified |
| M2 | Health records: discovery, linking, data transfer | `/api/v1/records/*` | Pre-certified |
| M3 | Consent management + health data sharing | `/api/v1/consent/*` | Pre-certified |
| PHR | Personal Health Records app integration | `/api/v1/phr/*` | Optional |

### FHIR R4 Bundle Types (ABDM IG v6.5)

| HI Type | FHIR Resource | Your Data Source |
|---------|---------------|------------------|
| DischargeSummary | Composition (DischargeSummaryRecord) | appointments + clinical_notes |
| OPConsultation | Composition (OPConsultRecord) | appointments + prescriptions |
| Prescription | Composition (PrescriptionRecord) | prescriptions table |
| DiagnosticReport | Composition (DiagnosticReportRecord) | lab_results table |
| ImmunizationRecord | Composition (ImmunizationRecord) | immunizations table |
| HealthDocumentRecord | Composition (HealthDocumentRecord) | uploaded documents |

### ABDMc API Usage

```go
// ABDMc simplifies ABDM's complex async callbacks to sync REST
// No need to implement callback servers, token management, or FHIR validation

// Create ABHA ID
POST {ABDMC_URL}/api/v1/abha/create
Body: { "aadhaar_number": "...", "mobile": "..." }
Response: { "abha_number": "14-digit", "abha_address": "user@abdm" }

// Link health record
POST {ABDMC_URL}/api/v1/records/link
Body: { "patient_abha": "...", "fhir_bundle": {...}, "consent_id": "..." }
Response: { "status": "linked", "record_id": "..." }

// Handle consent request
POST {ABDMC_URL}/api/v1/consent/process
Body: { "consent_artifact": {...}, "action": "grant" }
Response: { "status": "granted" }
```

---

## 8. Voice AI — Retell AI + Agno

### Architecture

```
Patient Phone Call ──► Retell AI (STT/TTS/Turn-taking)
                              │
                              ▼ (Webhook)
                       Agno Booking Agent
                              │
                              ▼ (Tool calls)
                     Go Backend APIs
                    (slots, booking, patient lookup)
```

### Retell AI Configuration

```json
{
  "agent_id": "omni-booking-agent",
  "voice": {
    "provider": "elevenlabs",
    "voice_id": "hindi-female-natural",
    "language": "hi-IN"
  },
  "llm_webhook_url": "https://api.omnihealth.in/api/ai/booking/retell-webhook",
  "begin_message": "Namaste! Omni Health mein aapka swagat hai. Main aapki appointment booking mein madad kar sakti hoon.",
  "interruption_sensitivity": 0.7,
  "end_call_after_silence_ms": 15000,
  "max_call_duration_ms": 300000
}
```

### WhatsApp Integration (Meta Business API)

```python
# Same Agno booking_agent serves WhatsApp via different interface
# Webhook endpoint for Meta Business API

@booking_router.post("/whatsapp/webhook")
async def whatsapp_webhook(req: WhatsAppWebhookRequest):
    message = extract_message(req)

    # Same agent, different response format
    response = booking_agent.run(
        message.text,
        session_id=f"wa-{message.from_number}",
    )

    # Send response via Meta Business API
    await send_whatsapp_message(
        to=message.from_number,
        text=response.content,
    )
```

---

## 9. Mobile ? React Native 0.82 + Expo SDK 54

### Versions

```json
{
  "expo": "54.0.0",
  "react-native": "0.82.0",
  "expo-router": "5.0.0",
  "@supabase/supabase-js": "2.97.0",
  "@tanstack/react-query": "5.66.0",
  "nativewind": "4.1.0",
  "tailwindcss": "3.4.0"
}
```

> Context7 API snapshot (2026-02-27): Expo index tracks `sdk-54`; React Native versions list reports `0.81.5` (metadata may lag installed releases).

### Offline-First with WatermelonDB

```typescript
// lib/watermelon.ts
// Critical for Indian hospital WiFi reliability

import { Database } from "@nozbe/watermelondb";
import SQLiteAdapter from "@nozbe/watermelondb/adapters/sqlite";
import { schema } from "./schema";
import { Appointment, Patient } from "./models";

const adapter = new SQLiteAdapter({
  schema,
  jsi: true, // Use JSI for performance
  onSetUpError: (error) => console.error("WatermelonDB setup error:", error),
});

export const database = new Database({
  adapter,
  modelClasses: [Appointment, Patient],
});

// Sync strategy:
// 1. All reads from local WatermelonDB (instant)
// 2. Writes go to local DB + queue for server sync
// 3. Background sync via Supabase Realtime subscription
// 4. Conflict resolution: server wins for appointments, client wins for drafts
```

---

## 10. Cache & Queues — Redis + pgboss

### Redis Usage

```
DO Managed Redis (BLR1 region)
Plan: $15/month (1 GB, primary + standby)
```

| Use Case | Key Pattern | TTL |
|----------|------------|-----|
| Appointment slot locks | `slot:{doctor_id}:{slot_time}` | 30 seconds |
| Agent session state | `agent:session:{session_id}` | 30 minutes |
| OTP verification | `otp:{phone}` | 5 minutes |
| Rate limiting | `ratelimit:{ip}:{endpoint}` | 1 minute |
| Doctor availability cache | `availability:{doctor_id}:{date}` | 5 minutes |

### Background Jobs — pgboss

```typescript
// Use pgboss (PostgreSQL-based) instead of Temporal for now
// Runs inside the Go backend via pg_boss Go client

// Job types:
// - send_appointment_reminder (30 min before)
// - generate_daily_mis_report (daily 6 AM)
// - sync_abdm_records (on new clinical note)
// - process_insurance_claim (async)
// - send_whatsapp_notification (appointment confirmation)
```

**Upgrade trigger:** Move to Temporal.io when you need multi-day durable workflows (insurance claims with human-in-the-loop spanning days/weeks).

---

## 11. Infrastructure & DevOps

### DigitalOcean Resources

| Resource | Spec | Monthly Cost |
|----------|------|-------------|
| DOKS cluster | 3x CPU-optimized nodes (4 vCPU, 8 GB each) | $144 |
| GPU Droplet | 1x (for AI inference) — NVIDIA A10G or H100 | $130–200 |
| Managed Redis | 1 GB primary + standby | $15 |
| Spaces (BLR1) | DICOM images + backups + documents | $20–40 |
| Container Registry (DOCR) | Basic plan | $5 |

### Kubernetes Namespace Layout

```yaml
# Namespaces
- omni-prod          # Production workloads
- omni-staging       # Staging environment
- omni-system        # Supabase, Redis, monitoring
- cert-manager       # TLS certificates
```

### CI/CD Pipeline

```yaml
# .github/workflows/deploy-production.yaml
name: Deploy Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      # Frontend tests
      - uses: pnpm/action-setup@v4
      - run: pnpm install --frozen-lockfile
      - run: pnpm -F web test
      - run: pnpm -F web build

      # Go backend tests
      - uses: encore-dev/setup-encore@v1
      - run: cd services/backend && encore test ./...

      # Python AI tests
      - uses: actions/setup-python@v5
        with: { python-version: "3.12" }
      - run: cd services/ai && pip install -e ".[test]" && pytest

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      # Build and push images to DOCR
      - uses: digitalocean/action-doctl@v2
        with: { token: "${{ secrets.DIGITALOCEAN_ACCESS_TOKEN }}" }

      - run: doctl registry login

      - name: Build and push backend
        run: |
          docker build -f infra/docker/backend.Dockerfile -t registry.digitalocean.com/omni/backend:${{ github.sha }} .
          docker push registry.digitalocean.com/omni/backend:${{ github.sha }}

      - name: Build and push AI service
        run: |
          docker build -f infra/docker/ai.Dockerfile -t registry.digitalocean.com/omni/ai:${{ github.sha }} .
          docker push registry.digitalocean.com/omni/ai:${{ github.sha }}

      # Deploy to DOKS
      - name: Update K8s deployments
        run: |
          doctl kubernetes cluster kubeconfig save omni-prod-blr1
          kubectl set image deployment/backend backend=registry.digitalocean.com/omni/backend:${{ github.sha }} -n omni-prod
          kubectl set image deployment/ai-service ai=registry.digitalocean.com/omni/ai:${{ github.sha }} -n omni-prod
          kubectl rollout status deployment/backend -n omni-prod --timeout=300s
          kubectl rollout status deployment/ai-service -n omni-prod --timeout=300s
```

### Dockerfiles

```dockerfile
# infra/docker/backend.Dockerfile
FROM golang:1.23-alpine AS builder
WORKDIR /app
COPY services/backend/ .
RUN go build -o /omni-backend .

FROM alpine:3.20
RUN apk --no-cache add ca-certificates
COPY --from=builder /omni-backend /omni-backend
EXPOSE 4000
CMD ["/omni-backend"]
```

```dockerfile
# infra/docker/ai.Dockerfile
FROM python:3.12-slim

WORKDIR /app
COPY services/ai/pyproject.toml services/ai/uv.lock ./
RUN pip install uv && uv pip install --system -r pyproject.toml

COPY services/ai/ .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

---

## 12. Security

### Authentication Flow

```
User Login → Supabase GoTrue (JWT) → Go Backend (verify JWT middleware)
                                    → AI Service (forward JWT for context)
```

### Row-Level Security (RLS)

Every table uses `hospital_id` for tenant isolation. The Go backend sets the session context:

```go
// auth/middleware.go
func SetHospitalContext(ctx context.Context, hospitalID string) error {
    _, err := db.Exec(ctx,
        "SET LOCAL app.current_hospital_id = $1",
        hospitalID,
    )
    return err
}
```

### Network Security

```
Internet → Cloudflare (DDoS + WAF + SSL termination)
         → DOKS Ingress (nginx-ingress-controller)
         → K8s NetworkPolicies (pod-to-pod isolation)
         → Supabase RLS (row-level data isolation)
```

### Data Encryption

| State | Method |
|-------|--------|
| In transit | TLS 1.3 (Cloudflare → Ingress → Pods) |
| At rest (PostgreSQL) | AES-256 via DO Managed Database encryption |
| At rest (Spaces) | AES-256 server-side encryption |
| ABDM health records | AES-256-GCM (ABDMc handles encryption for ABDM protocol) |
| Backups | AES-256 encrypted pgBackRest archives |

### RBAC Roles

```sql
-- Role hierarchy
-- super_admin: Khanect AI team (platform management)
-- hospital_admin: Hospital IT admin (hospital settings, user management)
-- doctor: Clinical access (patients, prescriptions, clinical notes)
-- nurse: Limited clinical (vitals, appointments, basic records)
-- receptionist: Front desk (appointments, registration, billing)
-- pharmacist: Inventory + prescriptions
-- lab_tech: Lab results + diagnostic reports
-- patient: Self-service (own records, appointments, payments)

CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    hospital_id UUID NOT NULL REFERENCES hospitals(id),
    role TEXT NOT NULL CHECK (role IN (
        'super_admin', 'hospital_admin', 'doctor', 'nurse',
        'receptionist', 'pharmacist', 'lab_tech', 'patient'
    )),
    UNIQUE (user_id, hospital_id)
);
```

---

## 13. Observability

### Stack

| Tool | Purpose | Cost |
|------|---------|------|
| Encore.go built-in tracing | Distributed tracing for Go services | Free |
| Grafana Cloud (free tier) | Dashboards, alerts | Free (up to 10K metrics) |
| Loki (via Grafana Cloud) | Log aggregation | Free tier |
| Supabase Dashboard | Database monitoring, realtime metrics | Free (self-hosted) |

### Key Metrics to Monitor

```
# Application metrics
- api_request_duration_seconds{service, endpoint, status}
- appointment_bookings_total{hospital_id, channel}  # voice, whatsapp, web
- agent_response_time_seconds{agent_type}
- agent_tool_calls_total{agent, tool}
- abdm_api_latency_seconds{endpoint, status}

# Infrastructure metrics
- container_cpu_usage_seconds_total
- container_memory_working_set_bytes
- postgresql_connections_active
- redis_connected_clients
- redis_memory_used_bytes

# Business metrics
- patients_registered_total{hospital_id}
- invoices_generated_total{hospital_id, status}
- abha_ids_created_total{hospital_id}
- ai_copilot_usage_total{agent_type, hospital_id}
```

### Alerting Rules

```yaml
# Critical alerts (PagerDuty/Slack)
- alert: HighAPILatency
  expr: histogram_quantile(0.95, api_request_duration_seconds) > 2
  for: 5m

- alert: DatabaseConnectionsHigh
  expr: postgresql_connections_active > 80
  for: 2m

- alert: ABDMAPIFailure
  expr: rate(abdm_api_errors_total[5m]) > 0.1
  for: 3m

- alert: SlotDoubleBooking
  expr: increase(double_booking_attempts_total[1h]) > 0
  for: 0m  # Immediate alert
```

---

## 14. Environment Variables & Secrets

### Application Config

```bash
# .env.production (stored in DO Secrets / K8s ConfigMaps)

# ── Supabase ──
SUPABASE_URL=http://supabase-kong.omni-system.svc.cluster.local:8000
SUPABASE_ANON_KEY=eyJ...  # Public key for client-side
SUPABASE_SERVICE_KEY=eyJ...  # Service role key for backend
SUPABASE_DB_URL=postgresql://postgres:${DB_PASSWORD}@supabase-db.omni-system.svc.cluster.local:5432/postgres

# ── Frontend (public) ──
NEXT_PUBLIC_SUPABASE_URL=https://api.omnihealth.in
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# ── Backend ──
BACKEND_URL=http://backend.omni-prod.svc.cluster.local:4000
AI_SERVICE_URL=http://ai-service.omni-prod.svc.cluster.local:8000

# ── Redis ──
REDIS_URL=rediss://default:${REDIS_PASSWORD}@redis-blr1.db.ondigitalocean.com:25061

# ── ABDMc (EHR.Network) ──
ABDMC_BASE_URL=https://abdmc.ehr.network/api
ABDMC_API_KEY=your-abdmc-api-key
ABDMC_FACILITY_ID=your-abdm-facility-id

# ── AI Models ──
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...

# ── Retell AI ──
RETELL_API_KEY=key_...
RETELL_AGENT_ID=agent_...

# ── Meta Business API (WhatsApp) ──
WHATSAPP_TOKEN=EAAG...
WHATSAPP_PHONE_NUMBER_ID=1234567890
WHATSAPP_VERIFY_TOKEN=your-verify-token

# ── Cloudflare ──
CLOUDFLARE_ZONE_ID=...
CLOUDFLARE_API_TOKEN=...

# ── DO Spaces (DICOM/backups) ──
SPACES_ENDPOINT=https://blr1.digitaloceanspaces.com
SPACES_KEY=DO...
SPACES_SECRET=...
SPACES_BUCKET=omni-health-blr1
```

---

## 15. API Design Conventions

### URL Structure

```
# Go Backend (Encore.go)
GET    /api/v1/patients                    # List patients (paginated)
POST   /api/v1/patients                    # Create patient
GET    /api/v1/patients/:id                # Get patient
PUT    /api/v1/patients/:id                # Update patient
GET    /api/v1/appointments/slots          # Available slots
POST   /api/v1/appointments/book           # Book appointment
GET    /api/v1/billing/invoices            # List invoices
POST   /api/v1/billing/invoices            # Create invoice
POST   /api/v1/abdm/abha/create           # Create ABHA ID
POST   /api/v1/abdm/records/link          # Link health records

# AI Services (FastAPI)
POST   /api/ai/triage/assess              # Triage assessment
POST   /api/ai/triage/assess/stream       # Streaming triage
POST   /api/ai/booking/chat               # Booking agent chat
POST   /api/ai/booking/retell-webhook     # Retell AI webhook
POST   /api/ai/booking/whatsapp/webhook   # WhatsApp webhook
POST   /api/ai/billing/assist             # Billing copilot
POST   /api/ai/clinical/assist            # Clinical copilot
```

### Response Format

```json
{
  "data": { ... },
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 150
  },
  "error": null
}
```

### Error Format

```json
{
  "data": null,
  "error": {
    "code": "SLOT_ALREADY_BOOKED",
    "message": "This appointment slot has already been booked",
    "details": {
      "doctor_id": "...",
      "slot_time": "2026-02-27T10:00:00+05:30"
    }
  }
}
```

---

## 16. Testing Strategy

### Test Pyramid

| Layer | Tool | Coverage Target |
|-------|------|----------------|
| Unit (Go) | `go test` + testify | 80% for business logic |
| Unit (Python) | pytest + pytest-asyncio | 80% for agent tools |
| Unit (TypeScript) | Vitest | 70% for UI components |
| Integration | Encore.go test infra + Supabase local | Critical paths |
| E2E | Playwright (web) + Detox (mobile) | Happy paths only |
| Agent evals | Agno built-in evals | Accuracy + reliability |

### Agent Evaluation Pattern

```python
# tests/test_triage_agent.py
import pytest
from agno.eval import AgentEvaluator

from agents.triage import triage_agent

evaluator = AgentEvaluator(agent=triage_agent)

test_cases = [
    {
        "input": "Patient has severe chest pain and shortness of breath",
        "expected_department": "Emergency",
        "expected_urgency": "critical",
    },
    {
        "input": "Patient needs routine eye checkup, no complaints",
        "expected_department": "Ophthalmology",
        "expected_urgency": "low",
    },
    {
        "input": "Bachche ko tez bukhar hai aur ulti ho rahi hai",  # Hindi
        "expected_department": "Pediatrics",
        "expected_urgency": "high",
    },
]

@pytest.mark.parametrize("case", test_cases)
async def test_triage_routing(case):
    result = await evaluator.run(case["input"])
    assert case["expected_department"].lower() in result.content.lower()
```

---

## 17. Scaling Triggers — When to Upgrade

| Current | Trigger | Upgrade To | Est. Hospital Count |
|---------|---------|-----------|-------------------|
| Supabase PostgreSQL | Cross-region consistency needed | CockroachDB v24.2+ | 50–100+ |
| Go billing module | >10K invoices/day, need zero-GC | Rust + Actix Web 4.12 | 50+ |
| Agno workflows | Multi-day insurance claims + HITL | LangGraph + Temporal.io | 20+ with insurance |
| pg_notify | >50K events/sec, cross-service CDC | Redpanda | 10+ microservices |
| DO Managed Redis | >1M ops/sec | DragonflyDB | 100+ concurrent agents |
| Supabase Auth | Enterprise SSO/SAML required | WorkOS | Hospital chains w/ AD |
| Grafana Cloud free | >10K active metrics | Self-hosted LGTM stack | 30+ hospitals |
| kubectl apply | >20 services, complex rollbacks | ArgoCD GitOps | 20+ K8s deployments |
| K8s NetworkPolicies | Need full mTLS mesh | Linkerd service mesh | 10+ microservices |

---

## 18. Cost Breakdown

### Monthly Cost (5–10 Hospitals)

| Component | Spec | USD/month |
|-----------|------|-----------|
| DOKS cluster (3 nodes) | 4 vCPU, 8 GB each, CPU-optimized | $144 |
| GPU Droplet (1x) | AI inference | $130–200 |
| DO Managed Redis | 1 GB, primary + standby | $15 |
| DO Spaces (BLR1) | ~100 GB DICOM + backups | $20–40 |
| DOCR (Container Registry) | Basic | $5 |
| Cloudflare Pro | DDoS + WAF | $20 |
| Grafana Cloud | Free tier | $0 |
| ABDMc (EHR.Network) | Per-facility plan | $50–150 |
| LLM APIs (Claude + GPT) | ~500K tokens/day | $200–400 |
| Retell AI | Voice minutes | $50–100 |
| Meta Business API | WhatsApp messages | $20–50 |
| **TOTAL** | | **$650–1,100/month** |

### Comparison with Full Vision Stack

| | Pragmatic (5–10) | Full Vision (100+) |
|---|---|---|
| Monthly cost | $650–1,100 | $8,000–12,000 |
| Services to operate | 5 | 15+ |
| Team size needed | 3–5 | 8–15 |
| Time to production | 12 weeks | 6–12 months |
| ABDM compliance | Day 1 (via ABDMc) | 3–6 months (custom) |

---

## Quick Reference — Key Commands

```bash
# Local development
pnpm dev                           # Start Next.js dev server
cd services/backend && encore run  # Start Go backend
cd services/ai && uvicorn main:app --reload  # Start AI service

# Testing
pnpm -F web test                   # Frontend tests
cd services/backend && encore test ./...  # Backend tests
cd services/ai && pytest           # AI tests

# Deploy
git push origin main               # Triggers CI/CD pipeline

# Database
encore db shell                    # Connect to local dev DB
kubectl exec -it supabase-db-0 -- psql  # Connect to production DB

# Monitoring
kubectl logs -f deployment/backend -n omni-prod
kubectl logs -f deployment/ai-service -n omni-prod
kubectl top pods -n omni-prod
```

---

> **Build for 10 hospitals. Architect for 1,000. Ship in 12 weeks.**
