# Graph Report - infra yaml/docs  (2026-06-02)

## Corpus Check
- 41 files · ~17,304 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 70 nodes · 57 edges · 14 communities (10 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_infra-docs 0|infra-docs 0]]
- [[_COMMUNITY_infra-docs 1|infra-docs 1]]
- [[_COMMUNITY_infra-docs 2|infra-docs 2]]
- [[_COMMUNITY_infra-docs 3|infra-docs 3]]
- [[_COMMUNITY_infra-docs 4|infra-docs 4]]
- [[_COMMUNITY_infra-docs 5|infra-docs 5]]
- [[_COMMUNITY_infra-docs 6|infra-docs 6]]
- [[_COMMUNITY_infra-docs 7|infra-docs 7]]
- [[_COMMUNITY_infra-docs 8|infra-docs 8]]
- [[_COMMUNITY_infra-docs 9|infra-docs 9]]
- [[_COMMUNITY_infra-docs 10|infra-docs 10]]
- [[_COMMUNITY_infra-docs 11|infra-docs 11]]
- [[_COMMUNITY_infra-docs 12|infra-docs 12]]
- [[_COMMUNITY_infra-docs 13|infra-docs 13]]

## God Nodes (most connected - your core abstractions)
1. `LiveKit Self-Hosted Infrastructure` - 9 edges
2. `Change Log` - 9 edges
3. `Kustomization` - 1 edges
4. `Openfga` - 1 edges
5. `=============================================================================` - 1 edges
6. `Deployments` - 1 edges
7. `Ingress + TLS for Supabase API at db.khanect.com` - 1 edges
8. `Kustomization` - 1 edges
9. `=============================================================================` - 1 edges
10. `=============================================================================` - 1 edges

## Surprising Connections (you probably didn't know these)
- `infra/livekit` --references--> `LiveKit Self-Hosted Infrastructure`  [EXTRACTED]
  infra/livekit → infra/livekit/README.md  _Bridges community 5 → community 2_

## Import Cycles
- None detected.

## Communities (14 total, 4 thin omitted)

### Community 0 - "infra-docs 0"
Cohesion: 0.18
Nodes (11): infra/terraform/.terraform/providers/registry.terraform.io/digitalocean/digitalocean/2.87.0/darwin_arm64, Change Log, 2.44.1, 2.45.0, 2.46.0, 2.46.1, 2.47.0, 2.48.0 (+3 more)

### Community 1 - "infra-docs 1"
Cohesion: 0.20
Nodes (10): infra/k8s/base, =============================================================================, Deployments, Ingress + TLS for Supabase API at db.khanect.com, Kustomization, =============================================================================, =============================================================================, ============================================================================= (+2 more)

### Community 2 - "infra-docs 2"
Cohesion: 0.22
Nodes (9): LiveKit Self-Hosted Infrastructure, Architecture, DPDP Compliance Statement, Files, Installation, Network Requirements, Overview, Prerequisites (+1 more)

### Community 3 - "infra-docs 3"
Cohesion: 0.25
Nodes (8): infra/k8s/supabase, CloudNativePG Cluster — in-cluster PostgreSQL 16, GoTrue — Supabase Auth service, Kong — Supabase API Gateway, Kustomization, PostgREST — Supabase REST API, Realtime — Supabase Realtime (WebSocket subscriptions), Supabase secrets — override via sealed-secrets or external-secrets in production

### Community 4 - "infra-docs 4"
Cohesion: 0.29
Nodes (7): infra/k8s/web-vite/base, Deployment, Ingress, Kustomization, Secrets, Service Canary, Service

### Community 5 - "infra-docs 5"
Cohesion: 0.40
Nodes (5): infra/livekit, Ingress.Production, Service.Production, Service.Turn, =============================================================================

### Community 6 - "infra-docs 6"
Cohesion: 0.67
Nodes (3): infra/k8s/billing, Gotenberg 8 — HTML-to-PDF conversion service for billing, Kustomization

### Community 7 - "infra-docs 7"
Cohesion: 0.67
Nodes (3): infra/k8s/auth, Kustomization, Openfga

### Community 8 - "infra-docs 8"
Cohesion: 0.67
Nodes (3): infra/k8s/web-vite/overlays/production, Canary ingress patch for nginx ingress controller, Kustomization

### Community 9 - "infra-docs 9"
Cohesion: 0.67
Nodes (3): infra/observability/livekit, Prometheus alert rules for LiveKit voice infrastructure, Prometheus scrape configuration for LiveKit self-hosted server

## Knowledge Gaps
- **39 isolated node(s):** `Kustomization`, `Openfga`, `=============================================================================`, `Deployments`, `Ingress + TLS for Supabase API at db.khanect.com` (+34 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `LiveKit Self-Hosted Infrastructure` connect `infra-docs 2` to `infra-docs 5`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `Kustomization`, `Openfga`, `=============================================================================` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._