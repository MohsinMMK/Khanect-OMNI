# Graph Report - apps/mobile-patient misc  (2026-06-02)

## Corpus Check
- 13 files · ~2,380 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 212 nodes · 238 edges · 14 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_mobile-patient-misc 0|mobile-patient-misc 0]]
- [[_COMMUNITY_mobile-patient-misc 1|mobile-patient-misc 1]]
- [[_COMMUNITY_mobile-patient-misc 2|mobile-patient-misc 2]]
- [[_COMMUNITY_mobile-patient-misc 3|mobile-patient-misc 3]]
- [[_COMMUNITY_mobile-patient-misc 4|mobile-patient-misc 4]]
- [[_COMMUNITY_mobile-patient-misc 5|mobile-patient-misc 5]]
- [[_COMMUNITY_mobile-patient-misc 6|mobile-patient-misc 6]]
- [[_COMMUNITY_mobile-patient-misc 7|mobile-patient-misc 7]]
- [[_COMMUNITY_mobile-patient-misc 8|mobile-patient-misc 8]]
- [[_COMMUNITY_mobile-patient-misc 9|mobile-patient-misc 9]]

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

### Community 0 - "mobile-patient-misc 0"
Cohesion: 0.04
Nodes (53): dependencies, @config-plugins/react-native-webrtc, date-fns, expo, expo-asset, expo-av, expo-blur, expo-constants (+45 more)

### Community 1 - "mobile-patient-misc 1"
Cohesion: 0.08
Nodes (27): buildType, serviceAccountKeyPath, track, build, development, preview, production, cli (+19 more)

### Community 2 - "mobile-patient-misc 2"
Cohesion: 0.15
Nodes (23): api, ApiError, apiRequest(), patientApi, AuthContext, AuthContextType, useAuth(), useRequireAuth() (+15 more)

### Community 3 - "mobile-patient-misc 3"
Cohesion: 0.08
Nodes (24): projectId, expo, assetBundlePatterns, extra, icon, ios, name, orientation (+16 more)

### Community 4 - "mobile-patient-misc 4"
Cohesion: 0.10
Nodes (22): executor, options, executor, options, executor, options, name, command (+14 more)

### Community 5 - "mobile-patient-misc 5"
Cohesion: 0.11
Nodes (18): devDependencies, @babel/core, happy-dom, react-test-renderer, tailwindcss, @testing-library/react, @testing-library/react-native, @types/react (+10 more)

### Community 6 - "mobile-patient-misc 6"
Cohesion: 0.17
Nodes (11): compilerOptions, jsx, paths, skipLibCheck, strict, types, extends, include (+3 more)

### Community 7 - "mobile-patient-misc 7"
Cohesion: 0.20
Nodes (10): scripts, android, e2e, ios, lint, start, test, test:run (+2 more)

### Community 8 - "mobile-patient-misc 8"
Cohesion: 0.33
Nodes (6): backgroundColor, foregroundImage, adaptiveIcon, package, permissions, android

### Community 9 - "mobile-patient-misc 9"
Cohesion: 0.50
Nodes (4): { applyMonorepoResolver }, config, { getDefaultConfig }, { withNativeWind }

## Knowledge Gaps
- **140 isolated node(s):** `name`, `slug`, `version`, `orientation`, `icon` (+135 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `mobile-patient-misc 0` to `mobile-patient-misc 5`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **Why does `scripts` connect `mobile-patient-misc 7` to `mobile-patient-misc 5`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **What connects `name`, `slug`, `version` to the rest of the system?**
  _140 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mobile-patient-misc 0` be split into smaller, more focused modules?**
  _Cohesion score 0.03773584905660377 - nodes in this community are weakly interconnected._
- **Should `mobile-patient-misc 1` be split into smaller, more focused modules?**
  _Cohesion score 0.08465608465608465 - nodes in this community are weakly interconnected._
- **Should `mobile-patient-misc 3` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
- **Should `mobile-patient-misc 4` be split into smaller, more focused modules?**
  _Cohesion score 0.10276679841897234 - nodes in this community are weakly interconnected._