# Graph Report - services/backend/abdm/**/*  (2026-06-02)

## Corpus Check
- 20 files · ~19,918 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 407 nodes · 847 edges · 18 communities
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 121 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-abdm 0|backend-abdm 0]]
- [[_COMMUNITY_backend-abdm 1|backend-abdm 1]]
- [[_COMMUNITY_backend-abdm 2|backend-abdm 2]]
- [[_COMMUNITY_backend-abdm 3|backend-abdm 3]]
- [[_COMMUNITY_backend-abdm 4|backend-abdm 4]]
- [[_COMMUNITY_backend-abdm 5|backend-abdm 5]]
- [[_COMMUNITY_backend-abdm 6|backend-abdm 6]]
- [[_COMMUNITY_backend-abdm 7|backend-abdm 7]]
- [[_COMMUNITY_backend-abdm 8|backend-abdm 8]]
- [[_COMMUNITY_backend-abdm 9|backend-abdm 9]]
- [[_COMMUNITY_backend-abdm 10|backend-abdm 10]]
- [[_COMMUNITY_backend-abdm 11|backend-abdm 11]]
- [[_COMMUNITY_backend-abdm 12|backend-abdm 12]]
- [[_COMMUNITY_backend-abdm 13|backend-abdm 13]]
- [[_COMMUNITY_backend-abdm 14|backend-abdm 14]]
- [[_COMMUNITY_backend-abdm 15|backend-abdm 15]]

## God Nodes (most connected - your core abstractions)
1. `T` - 24 edges
2. `mockRepository` - 23 edges
3. `Repository` - 20 edges
4. `Context` - 18 edges
5. `Context` - 17 edges
6. `NewSecurityManager()` - 16 edges
7. `newMockRepository()` - 16 edges
8. `Time` - 16 edges
9. `Client` - 14 edges
10. `UUID` - 14 edges

## Surprising Connections (you probably didn't know these)
- `TestHandleHIPDataRequest_DeduplicatesAndKeepsTenantScope()` --calls--> `GenerateX25519KeyPair()`  [INFERRED]
  callback_integration_test.go → security.go
- `newSandboxService()` --calls--> `NewClient()`  [INFERRED]
  e2e_sandbox_test.go → client.go
- `TestPushHIPData_PostsEncryptedPayloadToDataPushURL()` --calls--> `NewClient()`  [INFERRED]
  exchange_test.go → client.go
- `initService()` --calls--> `NewClient()`  [INFERRED]
  service.go → client.go
- `newSandboxService()` --calls--> `NewSecurityManager()`  [INFERRED]
  e2e_sandbox_test.go → security.go

## Import Cycles
- None detected.

## Communities (18 total, 0 thin omitted)

### Community 0 - "backend-abdm 0"
Cohesion: 0.08
Nodes (41): Service, ABHAStatusResponse, Context, CreateABHARequest, CreateABHAResponse, LinkABHARequest, LinkABHAResponse, SearchABHARequest (+33 more)

### Community 1 - "backend-abdm 1"
Cohesion: 0.10
Nodes (43): B, T, TestHandleHIPConsent_InvalidHMAC_ReturnsPermissionDenied(), TestHandleHIPConsent_MissingSignature_ReturnsPermissionDenied(), TestHandleHIPConsent_ResolvesTenantAndTransitionsConsent(), TestHandleHIPConsent_ValidHMAC_SucceedsWithVerificationEnabled(), TestHandleHIPDataRequest_DeduplicatesAndKeepsTenantScope(), TestHandleHIUNotify_ResolvesConsentTenantAndUpdatesStatus() (+35 more)

### Community 2 - "backend-abdm 2"
Cohesion: 0.10
Nodes (29): EncryptedPayload, SecurityError, SecurityManager, TestSandboxEncryption(), T, TestAESGCM_EncryptsAndDecryptsPayload(), TestDocumentBundle_CompositionFirstAndResolvableReferences(), TestHKDF_DerivesStableSessionKey() (+21 more)

### Community 3 - "backend-abdm 3"
Cohesion: 0.11
Nodes (22): Client, ConsentResponse, requestConfig, RequestOption, encodeSHA256(), generateRandomString(), generateRequestID(), ABDMConfig (+14 more)

### Community 4 - "backend-abdm 4"
Cohesion: 0.06
Nodes (31): ABDMConfig, ABHAAddress, ABHAStatusResponse, ConsentManagerRef, ConsentSearchCriteria, CreateABHARequest, CreateABHAResponse, DataNotification (+23 more)

### Community 5 - "backend-abdm 5"
Cohesion: 0.18
Nodes (12): Repository, Database, ABHARecord, CallbackLog, ConsentArtifact, ConsentSearchCriteria, ConsentStatus, Context (+4 more)

### Community 6 - "backend-abdm 6"
Cohesion: 0.11
Nodes (26): ABDMHealthResponse, abhaRepository, Service, T, hashSHA256(), newSandboxService(), skipIfNoSandboxCreds(), TestSandboxCallbackSignatureVerification() (+18 more)

### Community 7 - "backend-abdm 7"
Cohesion: 0.19
Nodes (13): mockRepository, ABHARecord, CallbackLog, ConsentArtifact, ConsentSearchCriteria, ConsentStatus, Context, RawMessage (+5 more)

### Community 8 - "backend-abdm 8"
Cohesion: 0.11
Nodes (24): Interface, CreateABHA(), GetABHAStatus(), GetConsentStatus(), ABDMHealthResponse, ABHAStatusResponse, ConsentListResponse, ConsentRequest (+16 more)

### Community 9 - "backend-abdm 9"
Cohesion: 0.14
Nodes (18): ConsentAccessMode, ConsentArtifact, ConsentDetail, ConsentFrequency, ConsentHiType, ConsentListResponse, ConsentPurpose, ConsentRequest (+10 more)

### Community 10 - "backend-abdm 10"
Cohesion: 0.14
Nodes (14): abhaRepository, linkTransaction, ABDMLinkTransaction, ConfirmLinkRequest, InitiateLinkOTPRequest, InitiateLinkOTPResponse, LinkAuthModeRequest, LinkAuthModeResponse (+6 more)

### Community 11 - "backend-abdm 11"
Cohesion: 0.11
Nodes (19): DateRange, DHPublicKey, GatewayErrorRequest, HIPConsentRequest, HIPDataRequest, HIPDataResponse, HIPFHIRDocumentInput, HIRequest (+11 more)

### Community 12 - "backend-abdm 12"
Cohesion: 0.25
Nodes (9): ABHARecord, CallbackLog, ConfirmLinkRequest, LinkABHARequest, LinkABHAResponse, LinkAuthModeRequest, SubmitLinkOTPRequest, RawMessage (+1 more)

### Community 13 - "backend-abdm 13"
Cohesion: 0.29
Nodes (7): ABDMLinkTransaction, ABDMPatientStatus, ABDMStatus, InitiateLinkOTPRequest, InitiateLinkOTPResponse, LinkAuthMode, LinkAuthModeResponse

### Community 14 - "backend-abdm 14"
Cohesion: 0.40
Nodes (4): ABDMPatientStatus, ABHARecord, ConsentArtifact, ProjectABDMPatientStatus()

### Community 15 - "backend-abdm 15"
Cohesion: 0.50
Nodes (3): ABHAProfile, SearchABHAResponse, ABHAAddress

## Knowledge Gaps
- **110 isolated node(s):** `CreateABHARequest`, `CreateABHAResponse`, `LinkABHARequest`, `LinkABHAResponse`, `SearchABHARequest` (+105 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `initService()` connect `backend-abdm 6` to `backend-abdm 0`, `backend-abdm 1`, `backend-abdm 5`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Why does `NewClient()` connect `backend-abdm 1` to `backend-abdm 2`, `backend-abdm 3`, `backend-abdm 6`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Why does `NewSecurityManager()` connect `backend-abdm 1` to `backend-abdm 2`, `backend-abdm 6`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **What connects `CreateABHARequest`, `CreateABHAResponse`, `LinkABHARequest` to the rest of the system?**
  _110 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-abdm 0` be split into smaller, more focused modules?**
  _Cohesion score 0.08441558441558442 - nodes in this community are weakly interconnected._
- **Should `backend-abdm 1` be split into smaller, more focused modules?**
  _Cohesion score 0.10144927536231885 - nodes in this community are weakly interconnected._
- **Should `backend-abdm 2` be split into smaller, more focused modules?**
  _Cohesion score 0.09716599190283401 - nodes in this community are weakly interconnected._