/**
 * Navigation module — shared route constants, deep link parser, typed hooks,
 * and analytics contracts for mobile apps.
 */

// Route constants and helpers
export {
  PATIENT_ROUTES,
  STAFF_ROUTES,
  getPatientRoute,
  getStaffRoute,
  isValidPatientRoute,
  isValidStaffRoute,
} from './routes.js';
export type {
  PatientRouteName,
  StaffRouteName,
  RouteParams,
} from './routes.js';

// Deep link parser
export {
  DEEP_LINK_SCHEME,
  DEEP_LINK_FALLBACK_PATH,
  parseDeepLink,
  resolveDeepLinkPath,
  AppIdentifierSchema,
  DeepLinkIdSchema,
  DeepLinkPayloadSchema,
} from './deep-link.js';
export type {
  AppIdentifier,
  DeepLinkErrorCode,
  DeepLinkPayload,
  DeepLinkResult,
} from './deep-link.js';

// Typed navigation hooks and factories
export { createTypedRouter } from './hooks.js';
export type {
  TypedRouter,
  DeepLinkHookResult,
} from './hooks.js';

// Navigation analytics contract and factory
export { createNavigationAnalytics } from './analytics.js';
export type {
  NavigationEventType,
  ScreenViewEvent,
  NavigationTimingEvent,
  GestureEvent,
  NavigationErrorEvent,
  NavigationEvent,
  NavigationAnalytics,
} from './analytics.js';
