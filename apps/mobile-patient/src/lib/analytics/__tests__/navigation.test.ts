import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { navigationAnalytics } from '../navigation';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('NavigationAnalytics (Patient)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockResolvedValue({ ok: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('trackScreenView', () => {
    it('should send screen_view event with route', () => {
      navigationAnalytics.trackScreenView('/appointments');

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/analytics/navigation',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: expect.stringContaining('"type":"screen_view"'),
        })
      );
    });

    it('should include app identifier as patient', () => {
      navigationAnalytics.trackScreenView('/care');

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/analytics/navigation',
        expect.objectContaining({
          body: expect.stringContaining('"app":"patient"'),
        })
      );
    });

    it('should include the route in the event', () => {
      navigationAnalytics.trackScreenView('/profile');

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/analytics/navigation',
        expect.objectContaining({
          body: expect.stringContaining('"route":"/profile"'),
        })
      );
    });

    it('should include previous route when provided', () => {
      navigationAnalytics.trackScreenView('/appointments', '/');

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/analytics/navigation',
        expect.objectContaining({
          body: expect.stringContaining('"previousRoute":"/"'),
        })
      );
    });
  });

  describe('trackTiming', () => {
    it('should send navigation_timing event', () => {
      navigationAnalytics.trackTiming('/', '/appointments', 250);

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/analytics/navigation',
        expect.objectContaining({
          body: expect.stringContaining('"type":"navigation_timing"'),
        })
      );
    });

    it('should include duration in the event', () => {
      navigationAnalytics.trackTiming('/', '/care', 150);

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/analytics/navigation',
        expect.objectContaining({
          body: expect.stringContaining('"durationMs":150'),
        })
      );
    });
  });

  describe('trackGesture', () => {
    it('should send gesture event for swipe_back', () => {
      navigationAnalytics.trackGesture('swipe_back', '/appointments');

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/analytics/navigation',
        expect.objectContaining({
          body: expect.stringContaining('"gesture":"swipe_back"'),
        })
      );
    });

    it('should send gesture event for tab_switch', () => {
      navigationAnalytics.trackGesture('tab_switch', '/care', {
        toTab: 'profile',
      });

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/analytics/navigation',
        expect.objectContaining({
          body: expect.stringContaining('"gesture":"tab_switch"'),
        })
      );
    });
  });

  describe('trackError', () => {
    it('should send navigation_error event', () => {
      navigationAnalytics.trackError(
        'Route not found',
        '/unknown-route',
        'NOT_FOUND'
      );

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/analytics/navigation',
        expect.objectContaining({
          body: expect.stringContaining('"type":"navigation_error"'),
        })
      );
    });

    it('should include error details', () => {
      navigationAnalytics.trackError('Deep link failed', '/bad-link');

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/analytics/navigation',
        expect.objectContaining({
          body: expect.stringContaining('"error":"Deep link failed"'),
        })
      );
    });
  });

  describe('error handling', () => {
    it('should fail silently on fetch error', () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      expect(() => {
        navigationAnalytics.trackScreenView('/appointments');
      }).not.toThrow();
    });

    it('should fail silently on synchronous throw', () => {
      mockFetch.mockImplementation(() => {
        throw new Error('Sync error');
      });

      expect(() => {
        navigationAnalytics.trackScreenView('/profile');
      }).not.toThrow();
    });

    it('should not block navigation when analytics fails', () => {
      mockFetch.mockRejectedValue(new Error('Server down'));

      // All methods should complete without throwing
      expect(() => {
        navigationAnalytics.trackScreenView('/care');
        navigationAnalytics.trackTiming('/', '/care', 100);
        navigationAnalytics.trackGesture('tab_switch', '/care');
        navigationAnalytics.trackError('test error', '/test');
      }).not.toThrow();
    });
  });
});
