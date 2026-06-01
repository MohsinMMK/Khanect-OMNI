# Graph Report - apps/mobile-patient/src  (2026-06-02)

## Corpus Check
- 138 files · ~55,254 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 744 nodes · 1738 edges · 51 communities (44 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_mobile-patient-src 0|mobile-patient-src 0]]
- [[_COMMUNITY_mobile-patient-src 1|mobile-patient-src 1]]
- [[_COMMUNITY_mobile-patient-src 2|mobile-patient-src 2]]
- [[_COMMUNITY_mobile-patient-src 3|mobile-patient-src 3]]
- [[_COMMUNITY_mobile-patient-src 4|mobile-patient-src 4]]
- [[_COMMUNITY_mobile-patient-src 5|mobile-patient-src 5]]
- [[_COMMUNITY_mobile-patient-src 6|mobile-patient-src 6]]
- [[_COMMUNITY_mobile-patient-src 7|mobile-patient-src 7]]
- [[_COMMUNITY_mobile-patient-src 8|mobile-patient-src 8]]
- [[_COMMUNITY_mobile-patient-src 9|mobile-patient-src 9]]
- [[_COMMUNITY_mobile-patient-src 10|mobile-patient-src 10]]
- [[_COMMUNITY_mobile-patient-src 11|mobile-patient-src 11]]
- [[_COMMUNITY_mobile-patient-src 12|mobile-patient-src 12]]
- [[_COMMUNITY_mobile-patient-src 13|mobile-patient-src 13]]
- [[_COMMUNITY_mobile-patient-src 14|mobile-patient-src 14]]
- [[_COMMUNITY_mobile-patient-src 15|mobile-patient-src 15]]
- [[_COMMUNITY_mobile-patient-src 16|mobile-patient-src 16]]
- [[_COMMUNITY_mobile-patient-src 17|mobile-patient-src 17]]
- [[_COMMUNITY_mobile-patient-src 18|mobile-patient-src 18]]
- [[_COMMUNITY_mobile-patient-src 19|mobile-patient-src 19]]
- [[_COMMUNITY_mobile-patient-src 20|mobile-patient-src 20]]
- [[_COMMUNITY_mobile-patient-src 21|mobile-patient-src 21]]
- [[_COMMUNITY_mobile-patient-src 22|mobile-patient-src 22]]
- [[_COMMUNITY_mobile-patient-src 23|mobile-patient-src 23]]
- [[_COMMUNITY_mobile-patient-src 24|mobile-patient-src 24]]
- [[_COMMUNITY_mobile-patient-src 25|mobile-patient-src 25]]
- [[_COMMUNITY_mobile-patient-src 26|mobile-patient-src 26]]
- [[_COMMUNITY_mobile-patient-src 27|mobile-patient-src 27]]
- [[_COMMUNITY_mobile-patient-src 28|mobile-patient-src 28]]
- [[_COMMUNITY_mobile-patient-src 29|mobile-patient-src 29]]
- [[_COMMUNITY_mobile-patient-src 30|mobile-patient-src 30]]
- [[_COMMUNITY_mobile-patient-src 31|mobile-patient-src 31]]
- [[_COMMUNITY_mobile-patient-src 32|mobile-patient-src 32]]
- [[_COMMUNITY_mobile-patient-src 33|mobile-patient-src 33]]
- [[_COMMUNITY_mobile-patient-src 34|mobile-patient-src 34]]
- [[_COMMUNITY_mobile-patient-src 35|mobile-patient-src 35]]
- [[_COMMUNITY_mobile-patient-src 36|mobile-patient-src 36]]
- [[_COMMUNITY_mobile-patient-src 37|mobile-patient-src 37]]
- [[_COMMUNITY_mobile-patient-src 38|mobile-patient-src 38]]
- [[_COMMUNITY_mobile-patient-src 39|mobile-patient-src 39]]
- [[_COMMUNITY_mobile-patient-src 40|mobile-patient-src 40]]
- [[_COMMUNITY_mobile-patient-src 41|mobile-patient-src 41]]
- [[_COMMUNITY_mobile-patient-src 43|mobile-patient-src 43]]
- [[_COMMUNITY_mobile-patient-src 44|mobile-patient-src 44]]
- [[_COMMUNITY_mobile-patient-src 45|mobile-patient-src 45]]
- [[_COMMUNITY_mobile-patient-src 46|mobile-patient-src 46]]
- [[_COMMUNITY_mobile-patient-src 47|mobile-patient-src 47]]

## God Nodes (most connected - your core abstractions)
1. `colors` - 43 edges
2. `useHaptics()` - 37 edges
3. `useAuthStore` - 29 edges
4. `useToast()` - 28 edges
5. `FadeIn()` - 26 edges
6. `cn()` - 23 edges
7. `useNetworkStatus()` - 17 edges
8. `AnimatedPressable()` - 15 edges
9. `getStoredTokens()` - 13 edges
10. `Card()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `TabLayout()` --calls--> `useNotifications()`  [EXTRACTED]
  app/(tabs)/_layout.tsx → hooks/useNotifications.ts
- `LabsScreen()` --calls--> `useNetworkStatus()`  [EXTRACTED]
  app/(tabs)/care/labs.tsx → hooks/useNetworkStatus.ts
- `RootLayout()` --calls--> `useAuthStore`  [EXTRACTED]
  app/_layout.tsx → stores/authStore.ts
- `BillingScreen()` --calls--> `useAuthStore`  [EXTRACTED]
  app/billing.tsx → stores/authStore.ts
- `ComplianceScreen()` --calls--> `useAuthStore`  [EXTRACTED]
  app/compliance.tsx → stores/authStore.ts

## Import Cycles
- None detected.

## Communities (51 total, 7 thin omitted)

### Community 0 - "mobile-patient-src 0"
Cohesion: 0.12
Nodes (25): MobileApiError, ParsedError, parseMobileError(), cacheKey(), getMyLabResults(), getMyTimeline(), getMyVitals(), getPatientId() (+17 more)

### Community 1 - "mobile-patient-src 1"
Cohesion: 0.08
Nodes (16): RootLayout(), VoiceProviderWrapper(), ErrorBoundary, Props, State, setupGlobalErrorHandler(), SafeAreaErrorFallback(), SafeAreaErrorFallbackProps (+8 more)

### Community 2 - "mobile-patient-src 2"
Cohesion: 0.11
Nodes (18): useAuth(), useAuthState(), useRequireAuth(), ConfirmScreen(), OfflineBanner(), useNetworkStatus(), useAuthStore, HomeScreen() (+10 more)

### Community 3 - "mobile-patient-src 3"
Cohesion: 0.15
Nodes (17): FadeIn(), BookingScreen(), FindCareScreen(), ForgotPasswordScreen(), LoginScreen(), SignupScreen(), TimelineScreen(), useToast() (+9 more)

### Community 4 - "mobile-patient-src 4"
Cohesion: 0.15
Nodes (22): VoiceContext, VoiceContextValue, VoiceProvider(), VoiceProviderProps, EmergencyState, EscalationData, EscalationReason, HAPTIC_INTERVALS (+14 more)

### Community 5 - "mobile-patient-src 5"
Cohesion: 0.12
Nodes (22): getCachedAppointmentById(), SyncQueueItem, asString(), buildCreatePayload(), buildSetStatusPayload(), calculateRetryDelayMs(), drainPatientSyncQueue(), drainWithLock() (+14 more)

### Community 6 - "mobile-patient-src 6"
Cohesion: 0.16
Nodes (25): purgeLegacyPlaintextKey(), asNumber(), asOptionalString(), asString(), bootstrapDatabase(), enqueueCreateScheduleEventSync(), enqueueSetScheduleEventStatusSync(), isRecord() (+17 more)

### Community 7 - "mobile-patient-src 7"
Cohesion: 0.14
Nodes (15): AuthClient, AuthHeaders, base64UrlDecode(), buildAuthHeaders(), decodeJwtPatientId(), decodeJwtTenantId(), GatewayTokens, getValidAccessToken() (+7 more)

### Community 8 - "mobile-patient-src 8"
Cohesion: 0.12
Nodes (14): STATE_COLORS, STATE_LABELS, VoiceCallScreen(), useVoice(), BookingConfirmation(), EmergencyButton(), EmergencyButtonProps, defaultLabels (+6 more)

### Community 9 - "mobile-patient-src 9"
Cohesion: 0.16
Nodes (19): AsyncStorageLike, clearPatientReconciliationTelemetryEvents(), getLastPatientReconciliationTelemetryEvents(), getStorage(), isRecord(), normalizeStoredEvent(), PatientReconciliationTelemetryClearSummary, PatientReconciliationTelemetryCommand (+11 more)

### Community 10 - "mobile-patient-src 10"
Cohesion: 0.14
Nodes (15): AUDIO_CONFIG, RecordingState, DataMessage, DataMessageType, EmergencyPayload, ErrorPayload, HandoffOption, SessionState (+7 more)

### Community 11 - "mobile-patient-src 11"
Cohesion: 0.22
Nodes (16): API_BASE, Appointment, AppointmentListResponse, AvailabilityResponse, cancelAppointment(), checkInAppointment(), createAppointment(), getAppointment() (+8 more)

### Community 12 - "mobile-patient-src 12"
Cohesion: 0.22
Nodes (18): AppointmentSyncState, asNumber(), asOptionalString(), asString(), isRecord(), isSyncState(), listCachedAppointments(), markAppointmentSynced() (+10 more)

### Community 13 - "mobile-patient-src 13"
Cohesion: 0.20
Nodes (18): AppointmentCachePayload, CachedAppointment, buildOptimisticScheduleEvent(), createScheduleEvent(), CreateScheduleEventInput, fetchScheduleEvents(), fromCachedAppointment(), isScheduleStatus() (+10 more)

### Community 14 - "mobile-patient-src 14"
Cohesion: 0.14
Nodes (11): AnimatedPressable(), AnimatedPressableProps, AnimatedPressableView, AnimatedView, FadeInProps, AnimatedScrollView, ParallaxScrollView(), ParallaxScrollViewProps (+3 more)

### Community 15 - "mobile-patient-src 15"
Cohesion: 0.17
Nodes (18): getGatewayTokens(), getTokenStatus(), asString(), asUnixSeconds(), clearTokens(), extractSessionMetadata(), getAllLegacyKeys(), getRefreshToken() (+10 more)

### Community 16 - "mobile-patient-src 16"
Cohesion: 0.15
Nodes (8): colors, DischargeSummary, TabLayout(), circularActionShadow, dockShadow, FloatingDock(), FloatingDockProps, TABS

### Community 17 - "mobile-patient-src 17"
Cohesion: 0.12
Nodes (10): BillingContent(), BillingScreen(), formatCurrency(), runtime, ComplianceScreen(), getStatusBadgeStyle(), runtime, StatusBadge() (+2 more)

### Community 18 - "mobile-patient-src 18"
Cohesion: 0.20
Nodes (12): fetchPatientClinicalSummary(), buildClinicalSummaryCardState(), buildHighlights(), buildMetadata(), ClinicalSummaryCardState, formatShortDate(), loadClinicalSummaryCardState(), LOADING_CLINICAL_SUMMARY_STATE (+4 more)

### Community 19 - "mobile-patient-src 19"
Cohesion: 0.13
Nodes (10): AppointmentCard(), AppointmentsScreen(), formatDateTime(), getSafeMessage(), ListItem, mobileRuntime, PAST_STATUSES, statusClasses (+2 more)

### Community 20 - "mobile-patient-src 20"
Cohesion: 0.19
Nodes (11): NotificationItem, useNotifications(), cn(), NotificationCenter(), NotificationCenterProps, GradientScreen(), GradientScreenProps, SpecialtyTile() (+3 more)

### Community 21 - "mobile-patient-src 21"
Cohesion: 0.16
Nodes (10): LabResult, LabGroup, LabRow(), LabsScreen(), parseNumericValue(), Timeframe, TIMEFRAMES, clamp() (+2 more)

### Community 22 - "mobile-patient-src 22"
Cohesion: 0.21
Nodes (11): Vital, lastValue(), Timeframe, TIMEFRAMES, VitalSection(), VitalSectionProps, VitalsScreen(), BpChart() (+3 more)

### Community 23 - "mobile-patient-src 23"
Cohesion: 0.26
Nodes (11): authenticateWithBiometric(), BiometricError, enrollBiometricCredential(), getDeviceId(), isBiometricEnrolled(), revokeBiometricCredential(), BiometricAuthResult, authenticateAsyncResult (+3 more)

### Community 24 - "mobile-patient-src 24"
Cohesion: 0.22
Nodes (9): SPECIALTIES, BookingConfirmationSheet(), BookingConfirmationSheetProps, Button(), ButtonProps, Input(), InputProps, SwipeableRow() (+1 more)

### Community 25 - "mobile-patient-src 25"
Cohesion: 0.27
Nodes (5): VoiceAnalytics, VoiceEventType, VoiceSessionEvent, generateSessionId(), VoiceAnalyticsImpl

### Community 26 - "mobile-patient-src 26"
Cohesion: 0.19
Nodes (9): SkeletonCard(), SkeletonProps, TimelineEvent, filterChips, FilterKind, TimelineSection, kindConfig, TimelineItem() (+1 more)

### Community 27 - "mobile-patient-src 27"
Cohesion: 0.23
Nodes (6): formatDateTimeIST(), RescheduleScreen(), cancelAppointmentReminders(), getScheduledNotificationIds(), getStorageKey(), scheduleAppointmentReminder()

### Community 28 - "mobile-patient-src 28"
Cohesion: 0.24
Nodes (8): clearTokens(), hasValidTokens(), initializeFromSession(), UseAuthReturn, ExpoSecureStoreAdapter, secureStoreOptions, supabase, AuthState

### Community 29 - "mobile-patient-src 29"
Cohesion: 0.17
Nodes (10): AVAILABILITY, DOCTOR, DoctorProfileScreen(), profileRowStyle, raisedShadow, reviewHeaderStyle, REVIEWS, TABS (+2 more)

### Community 30 - "mobile-patient-src 30"
Cohesion: 0.26
Nodes (10): escapePragmaString(), getDatabase(), getEncryptedOfflineItem(), getOrCreateDatabaseKey(), legacyPlaintextKeysPurged, OfflineRow, openEncryptedDatabase(), removeEncryptedOfflineItem() (+2 more)

### Community 31 - "mobile-patient-src 31"
Cohesion: 0.18
Nodes (10): AnimatedView, toastBg, ToastContext, ToastContextType, toastIcons, ToastMessage, ToastProvider(), toastText (+2 more)

### Community 32 - "mobile-patient-src 32"
Cohesion: 0.18
Nodes (7): Skeleton(), SlotsScreen(), AppointmentApiError, TimeSlot, authState, mocks, routeParams

### Community 33 - "mobile-patient-src 33"
Cohesion: 0.23
Nodes (6): getTenantId(), AppointmentStatus, getProjectId(), registerDevicePushToken(), resolvePlatform(), mobilePatientTrpcClient

### Community 34 - "mobile-patient-src 34"
Cohesion: 0.33
Nodes (6): voiceAnalytics, createVoiceError(), reportVoiceError(), VoiceError, VoiceErrorType, mockFetch

### Community 35 - "mobile-patient-src 35"
Cohesion: 0.20
Nodes (8): DAYS, doctorCardStyle, DOCTORS, doctorTextStyle, raisedShadow, AnimatedImage, Avatar(), AvatarProps

### Community 36 - "mobile-patient-src 36"
Cohesion: 0.29
Nodes (7): bootstrapDatabase(), AppointmentModel, createAdapter(), createLokiAdapter(), initializePatientDatabase(), SyncQueueModel, patientDbSchema

### Community 37 - "mobile-patient-src 37"
Cohesion: 0.31
Nodes (6): AppointmentDetailScreen(), formatDateTimeIST(), isMoreThanTwoHoursBefore(), isWithinFifteenMinutes(), statusClasses, toTimestamp()

### Community 38 - "mobile-patient-src 38"
Cohesion: 0.22
Nodes (4): isAuthError(), TokenError, mockGetSessionFn, mockRefreshSessionFn

### Community 43 - "mobile-patient-src 43"
Cohesion: 0.50
Nodes (3): GlassSurface(), GlassSurfaceProps, variantClasses

## Knowledge Gaps
- **175 isolated node(s):** `mobileRuntime`, `PAST_STATUSES`, `statusClasses`, `ListItem`, `CareActionProps` (+170 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `colors` connect `mobile-patient-src 16` to `mobile-patient-src 1`, `mobile-patient-src 2`, `mobile-patient-src 3`, `mobile-patient-src 8`, `mobile-patient-src 14`, `mobile-patient-src 17`, `mobile-patient-src 18`, `mobile-patient-src 19`, `mobile-patient-src 20`, `mobile-patient-src 21`, `mobile-patient-src 22`, `mobile-patient-src 24`, `mobile-patient-src 26`, `mobile-patient-src 27`, `mobile-patient-src 29`, `mobile-patient-src 31`, `mobile-patient-src 32`, `mobile-patient-src 34`, `mobile-patient-src 35`, `mobile-patient-src 37`, `mobile-patient-src 40`, `mobile-patient-src 43`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Why does `useAuthStore` connect `mobile-patient-src 2` to `mobile-patient-src 0`, `mobile-patient-src 1`, `mobile-patient-src 3`, `mobile-patient-src 16`, `mobile-patient-src 17`, `mobile-patient-src 18`, `mobile-patient-src 19`, `mobile-patient-src 23`, `mobile-patient-src 27`, `mobile-patient-src 28`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Why does `useHaptics()` connect `mobile-patient-src 3` to `mobile-patient-src 32`, `mobile-patient-src 2`, `mobile-patient-src 37`, `mobile-patient-src 16`, `mobile-patient-src 18`, `mobile-patient-src 19`, `mobile-patient-src 20`, `mobile-patient-src 22`, `mobile-patient-src 24`, `mobile-patient-src 26`, `mobile-patient-src 27`, `mobile-patient-src 29`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **What connects `mobileRuntime`, `PAST_STATUSES`, `statusClasses` to the rest of the system?**
  _175 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mobile-patient-src 0` be split into smaller, more focused modules?**
  _Cohesion score 0.11586452762923351 - nodes in this community are weakly interconnected._
- **Should `mobile-patient-src 1` be split into smaller, more focused modules?**
  _Cohesion score 0.08064516129032258 - nodes in this community are weakly interconnected._
- **Should `mobile-patient-src 2` be split into smaller, more focused modules?**
  _Cohesion score 0.10591133004926108 - nodes in this community are weakly interconnected._