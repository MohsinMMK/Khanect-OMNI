# Graph Report - services/backend/engagement/**/*  (2026-06-02)

## Corpus Check
- 6 files · ~2,480 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 51 nodes · 100 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-engagement 0|backend-engagement 0]]
- [[_COMMUNITY_backend-engagement 1|backend-engagement 1]]
- [[_COMMUNITY_backend-engagement 2|backend-engagement 2]]
- [[_COMMUNITY_backend-engagement 3|backend-engagement 3]]
- [[_COMMUNITY_backend-engagement 4|backend-engagement 4]]
- [[_COMMUNITY_backend-engagement 5|backend-engagement 5]]
- [[_COMMUNITY_backend-engagement 6|backend-engagement 6]]
- [[_COMMUNITY_backend-engagement 7|backend-engagement 7]]
- [[_COMMUNITY_backend-engagement 8|backend-engagement 8]]
- [[_COMMUNITY_backend-engagement 9|backend-engagement 9]]
- [[_COMMUNITY_backend-engagement 10|backend-engagement 10]]

## God Nodes (most connected - your core abstractions)
1. `Service` - 12 edges
2. `requireTenant()` - 11 edges
3. `Context` - 10 edges
4. `Context` - 8 edges
5. `Reminder` - 8 edges
6. `HealthTimelineEvent` - 5 edges
7. `UUID` - 5 edges
8. `Time` - 5 edges
9. `CreateTimelineEvent()` - 4 edges
10. `CreateReminder()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `GetHealthTimeline()` --references--> `Context`  [EXTRACTED]
  encore.gen.go → encore.gen.go  _Bridges community 4 → community 5_
- `CreateReminder()` --references--> `Context`  [EXTRACTED]
  encore.gen.go → encore.gen.go  _Bridges community 5 → community 3_
- `CreateTimelineEvent()` --references--> `Context`  [EXTRACTED]
  encore.gen.go → encore.gen.go  _Bridges community 5 → community 6_
- `ListHealthEducation()` --references--> `Context`  [EXTRACTED]
  encore.gen.go → encore.gen.go  _Bridges community 5 → community 7_
- `ListReminders()` --references--> `Context`  [EXTRACTED]
  encore.gen.go → encore.gen.go  _Bridges community 5 → community 10_

## Import Cycles
- None detected.

## Communities (11 total, 1 thin omitted)

### Community 0 - "backend-engagement 0"
Cohesion: 0.42
Nodes (4): Database, Service, Context, requireTenant()

### Community 1 - "backend-engagement 1"
Cohesion: 0.33
Nodes (6): GetHealthTimelineRequest, GetHealthTimelineResponse, HealthTimelineEvent, ListHealthEducationRequest, ListRemindersRequest, initService()

### Community 2 - "backend-engagement 2"
Cohesion: 0.40
Nodes (4): ListAllRemindersResponse, ListRemindersResponse, Reminder, UpdateReminderRequest

### Community 3 - "backend-engagement 3"
Cohesion: 0.40
Nodes (5): CreateReminderRequest, CreateReminder(), UpdateReminder(), Reminder, UpdateReminderRequest

### Community 4 - "backend-engagement 4"
Cohesion: 0.50
Nodes (3): GetHealthTimeline(), Interface, GetHealthTimelineResponse

### Community 5 - "backend-engagement 5"
Cohesion: 0.50
Nodes (4): DeleteReminder(), Context, ListAllReminders(), ListAllRemindersResponse

### Community 6 - "backend-engagement 6"
Cohesion: 0.67
Nodes (3): CreateTimelineEventRequest, CreateTimelineEvent(), HealthTimelineEvent

### Community 7 - "backend-engagement 7"
Cohesion: 0.67
Nodes (3): ListHealthEducation(), ListHealthEducationRequest, ListHealthEducationResponse

### Community 8 - "backend-engagement 8"
Cohesion: 0.67
Nodes (3): CreateReminderRequest, CreateTimelineEventRequest, Time

### Community 9 - "backend-engagement 9"
Cohesion: 0.67
Nodes (3): HealthEducationArticle, ListHealthEducationResponse, UUID

## Knowledge Gaps
- **13 isolated node(s):** `GetHealthTimelineResponse`, `CreateTimelineEventRequest`, `HealthTimelineEvent`, `ListRemindersResponse`, `CreateReminderRequest` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Service` connect `backend-engagement 0` to `backend-engagement 1`, `backend-engagement 2`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Why does `Context` connect `backend-engagement 5` to `backend-engagement 3`, `backend-engagement 4`, `backend-engagement 6`, `backend-engagement 7`, `backend-engagement 10`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Why does `requireTenant()` connect `backend-engagement 0` to `backend-engagement 1`, `backend-engagement 2`, `backend-engagement 9`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **What connects `GetHealthTimelineResponse`, `CreateTimelineEventRequest`, `HealthTimelineEvent` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._