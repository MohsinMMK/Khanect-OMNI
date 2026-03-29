/**
 * Navigation analytics event contract.
 *
 * Defines the shared event types and payload shapes that both mobile apps
 * use for navigation tracking. Delivery implementation lives in each app.
 *
 * Per D-15: screen views, navigation timing, gesture events, navigation errors.
 */

// ---------------------------------------------------------------------------
// Event Types
// ---------------------------------------------------------------------------

export type NavigationEventType =
  | 'screen_view'
  | 'navigation_timing'
  | 'gesture'
  | 'navigation_error';

// ---------------------------------------------------------------------------
// Event Payloads
// ---------------------------------------------------------------------------

export interface ScreenViewEvent {
  type: 'screen_view';
  /** Timestamp in ISO 8601 format */
  timestamp: string;
  /** The route that was viewed */
  route: string;
  /** App identifier */
  app: 'patient' | 'staff';
  /** Optional previous route (for tracking flow) */
  previousRoute?: string;
}

export interface NavigationTimingEvent {
  type: 'navigation_timing';
  timestamp: string;
  /** The source route */
  fromRoute: string;
  /** The destination route */
  toRoute: string;
  /** Duration in milliseconds */
  durationMs: number;
  app: 'patient' | 'staff';
}

export interface GestureEvent {
  type: 'gesture';
  timestamp: string;
  /** The gesture that occurred */
  gesture: 'swipe_back' | 'tab_switch' | 'pull_to_refresh' | 'long_press';
  /** The route where the gesture occurred */
  route: string;
  app: 'patient' | 'staff';
  /** Optional metadata (e.g., which tab was switched to) */
  metadata?: Record<string, string>;
}

export interface NavigationErrorEvent {
  type: 'navigation_error';
  timestamp: string;
  /** The error message */
  error: string;
  /** The route that was attempted */
  attemptedRoute: string;
  app: 'patient' | 'staff';
  /** Optional error code */
  code?: string;
}

/** Union of all navigation event payloads */
export type NavigationEvent =
  | ScreenViewEvent
  | NavigationTimingEvent
  | GestureEvent
  | NavigationErrorEvent;

// ---------------------------------------------------------------------------
// Analytics Interface
// ---------------------------------------------------------------------------

/**
 * Contract for navigation analytics implementations.
 *
 * Each app provides its own implementation that handles delivery
 * (e.g., to an API endpoint, local buffer, or third-party service).
 * All methods MUST fail silently — analytics should never block navigation.
 */
export interface NavigationAnalytics {
  /** Track a screen view */
  trackScreenView(route: string, previousRoute?: string): void;

  /** Track navigation timing between two routes */
  trackTiming(fromRoute: string, toRoute: string, durationMs: number): void;

  /** Track a navigation gesture */
  trackGesture(
    gesture: GestureEvent['gesture'],
    route: string,
    metadata?: Record<string, string>
  ): void;

  /** Track a navigation error */
  trackError(error: string, attemptedRoute: string, code?: string): void;
}

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

/**
 * Create a NavigationAnalytics instance that delegates event delivery
 * to a provided sender function.
 *
 * The sender receives fully-formed events. If the sender throws, the
 * error is swallowed — analytics MUST NOT break navigation.
 *
 * @param app - The app identifier ('patient' or 'staff')
 * @param sendEvent - Async or sync function that handles event delivery
 */
export function createNavigationAnalytics(
  app: 'patient' | 'staff',
  sendEvent: (event: NavigationEvent) => void | Promise<void>
): NavigationAnalytics {
  function safeSend(event: NavigationEvent): void {
    try {
      const result = sendEvent(event);
      // If sendEvent returns a promise, catch rejections silently
      if (result && typeof (result as Promise<void>).catch === 'function') {
        (result as Promise<void>).catch(() => {
          // Fail silently — analytics must not block navigation
        });
      }
    } catch {
      // Fail silently
    }
  }

  return {
    trackScreenView(route: string, previousRoute?: string): void {
      safeSend({
        type: 'screen_view',
        timestamp: new Date().toISOString(),
        route,
        app,
        previousRoute,
      });
    },

    trackTiming(
      fromRoute: string,
      toRoute: string,
      durationMs: number
    ): void {
      safeSend({
        type: 'navigation_timing',
        timestamp: new Date().toISOString(),
        fromRoute,
        toRoute,
        durationMs,
        app,
      });
    },

    trackGesture(
      gesture: GestureEvent['gesture'],
      route: string,
      metadata?: Record<string, string>
    ): void {
      safeSend({
        type: 'gesture',
        timestamp: new Date().toISOString(),
        gesture,
        route,
        app,
        metadata,
      });
    },

    trackError(
      error: string,
      attemptedRoute: string,
      code?: string
    ): void {
      safeSend({
        type: 'navigation_error',
        timestamp: new Date().toISOString(),
        error,
        attemptedRoute,
        app,
        code,
      });
    },
  };
}
