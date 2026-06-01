# Graph Report - apps/mobile-staff misc  (2026-06-02)

## Corpus Check
- 14 files · ~2,268 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 211 nodes · 237 edges · 14 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_mobile-staff-misc 0|mobile-staff-misc 0]]
- [[_COMMUNITY_mobile-staff-misc 1|mobile-staff-misc 1]]
- [[_COMMUNITY_mobile-staff-misc 2|mobile-staff-misc 2]]
- [[_COMMUNITY_mobile-staff-misc 3|mobile-staff-misc 3]]
- [[_COMMUNITY_mobile-staff-misc 4|mobile-staff-misc 4]]
- [[_COMMUNITY_mobile-staff-misc 5|mobile-staff-misc 5]]
- [[_COMMUNITY_mobile-staff-misc 6|mobile-staff-misc 6]]
- [[_COMMUNITY_mobile-staff-misc 7|mobile-staff-misc 7]]
- [[_COMMUNITY_mobile-staff-misc 8|mobile-staff-misc 8]]
- [[_COMMUNITY_mobile-staff-misc 9|mobile-staff-misc 9]]

## God Nodes (most connected - your core abstractions)
1. `expo` - 17 edges
2. `scripts` - 10 edges
3. `getAccessToken()` - 8 edges
4. `refreshAccessToken()` - 7 edges
5. `ios` - 6 edges
6. `targets` - 6 edges
7. `compilerOptions` - 6 edges
8. `development` - 5 edges
9. `android` - 5 edges
10. `clearSession()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `apiRequest()` --calls--> `clearSession()`  [EXTRACTED]
  lib/api/client.ts → lib/auth/token.ts
- `apiRequest()` --calls--> `getAuthHeader()`  [EXTRACTED]
  lib/api/client.ts → lib/auth/token.ts
- `apiRequest()` --calls--> `refreshAccessToken()`  [EXTRACTED]
  lib/api/client.ts → lib/auth/token.ts

## Import Cycles
- 1-file cycle: `metro.config.js -> metro.config.js`

## Communities (14 total, 0 thin omitted)

### Community 0 - "mobile-staff-misc 0"
Cohesion: 0.05
Nodes (40): dependencies, date-fns, expo, expo-camera, expo-constants, expo-crypto, expo-device, expo-document-picker (+32 more)

### Community 1 - "mobile-staff-misc 1"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, projectId, expo, android, assetBundlePatterns (+21 more)

### Community 2 - "mobile-staff-misc 2"
Cohesion: 0.15
Nodes (24): api, ApiError, apiRequest(), staffApi, AuthContext, AuthContextType, useAuth(), useRequireAuth() (+16 more)

### Community 3 - "mobile-staff-misc 3"
Cohesion: 0.08
Nodes (27): buildType, serviceAccountKeyPath, track, build, development, preview, production, cli (+19 more)

### Community 4 - "mobile-staff-misc 4"
Cohesion: 0.10
Nodes (22): executor, options, executor, options, executor, options, name, command (+14 more)

### Community 5 - "mobile-staff-misc 5"
Cohesion: 0.11
Nodes (17): devDependencies, @babel/core, happy-dom, react-test-renderer, tailwindcss, @testing-library/react, @testing-library/react-native, @types/react (+9 more)

### Community 6 - "mobile-staff-misc 6"
Cohesion: 0.15
Nodes (3): Animated, Extrapolation, FadeInDown

### Community 7 - "mobile-staff-misc 7"
Cohesion: 0.17
Nodes (11): compilerOptions, jsx, paths, skipLibCheck, strict, types, extends, include (+3 more)

### Community 8 - "mobile-staff-misc 8"
Cohesion: 0.20
Nodes (10): scripts, android, e2e, ios, lint, start, test, test:run (+2 more)

### Community 9 - "mobile-staff-misc 9"
Cohesion: 0.50
Nodes (4): { applyMonorepoResolver }, config, { getDefaultConfig }, { withNativeWind }

## Knowledge Gaps
- **128 isolated node(s):** `Animated`, `Extrapolation`, `FadeInDown`, `name`, `slug` (+123 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `mobile-staff-misc 0` to `mobile-staff-misc 5`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `scripts` connect `mobile-staff-misc 8` to `mobile-staff-misc 5`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **What connects `Animated`, `Extrapolation`, `FadeInDown` to the rest of the system?**
  _128 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mobile-staff-misc 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._
- **Should `mobile-staff-misc 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Should `mobile-staff-misc 2` be split into smaller, more focused modules?**
  _Cohesion score 0.1455026455026455 - nodes in this community are weakly interconnected._
- **Should `mobile-staff-misc 3` be split into smaller, more focused modules?**
  _Cohesion score 0.08465608465608465 - nodes in this community are weakly interconnected._