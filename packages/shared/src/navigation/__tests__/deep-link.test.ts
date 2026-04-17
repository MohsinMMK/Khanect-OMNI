import { describe, it, expect } from 'vite-plus/test';
import { parseDeepLink, DEEP_LINK_SCHEME } from '../deep-link.js';

describe('Deep Link Parser', () => {
  describe('DEEP_LINK_SCHEME', () => {
    it('should be khanect://', () => {
      expect(DEEP_LINK_SCHEME).toBe('khanect://');
    });
  });

  describe('parseDeepLink', () => {
    describe('valid patient deep links', () => {
      it('should parse patient home link', () => {
        const result = parseDeepLink('khanect://patient/');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('patient');
          expect(result.data.route).toBe('index');
          expect(result.data.params).toEqual({});
        }
      });

      it('should parse patient appointments link', () => {
        const result = parseDeepLink('khanect://patient/appointments');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('patient');
          expect(result.data.route).toBe('appointments');
          expect(result.data.params).toEqual({});
        }
      });

      it('should parse patient appointment detail link with id param', () => {
        const result = parseDeepLink(
          'khanect://patient/appointments/abc-123-def'
        );
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('patient');
          expect(result.data.route).toBe('appointments/[id]');
          expect(result.data.params).toEqual({ id: 'abc-123-def' });
        }
      });

      it('should parse patient record detail link', () => {
        const result = parseDeepLink('khanect://patient/records/rec-456');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('patient');
          expect(result.data.route).toBe('records/[id]');
          expect(result.data.params).toEqual({ id: 'rec-456' });
        }
      });

      it('should parse patient care link', () => {
        const result = parseDeepLink('khanect://patient/care');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('patient');
          expect(result.data.route).toBe('care');
        }
      });

      it('should parse patient profile link', () => {
        const result = parseDeepLink('khanect://patient/profile');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('patient');
          expect(result.data.route).toBe('profile');
        }
      });
    });

    describe('valid staff deep links', () => {
      it('should parse staff home (rounds) link', () => {
        const result = parseDeepLink('khanect://staff/');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('staff');
          expect(result.data.route).toBe('index');
          expect(result.data.params).toEqual({});
        }
      });

      it('should parse staff tasks link', () => {
        const result = parseDeepLink('khanect://staff/tasks');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('staff');
          expect(result.data.route).toBe('tasks');
        }
      });

      it('should parse staff task detail link', () => {
        const result = parseDeepLink('khanect://staff/tasks/task-789');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('staff');
          expect(result.data.route).toBe('tasks/[id]');
          expect(result.data.params).toEqual({ id: 'task-789' });
        }
      });

      it('should parse staff patient detail link', () => {
        const result = parseDeepLink('khanect://staff/patients/pat-001');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('staff');
          expect(result.data.route).toBe('patients/[id]');
          expect(result.data.params).toEqual({ id: 'pat-001' });
        }
      });

      it('should parse staff schedule link', () => {
        const result = parseDeepLink('khanect://staff/schedule');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('staff');
          expect(result.data.route).toBe('schedule');
        }
      });

      it('should parse staff alerts link', () => {
        const result = parseDeepLink('khanect://staff/alerts');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.app).toBe('staff');
          expect(result.data.route).toBe('alerts');
        }
      });
    });

    describe('invalid deep links', () => {
      it('should reject non-khanect scheme', () => {
        const result = parseDeepLink('https://example.com/patient/home');
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error).toBeDefined();
        }
      });

      it('should reject unknown app identifier', () => {
        const result = parseDeepLink('khanect://admin/dashboard');
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error).toBeDefined();
        }
      });

      it('should reject empty URL', () => {
        const result = parseDeepLink('');
        expect(result.success).toBe(false);
      });

      it('should reject malformed URL', () => {
        const result = parseDeepLink('not-a-url');
        expect(result.success).toBe(false);
      });

      it('should reject khanect:// with no app segment', () => {
        const result = parseDeepLink('khanect://');
        expect(result.success).toBe(false);
      });
    });

    describe('edge cases', () => {
      it('should handle trailing slash', () => {
        const result = parseDeepLink('khanect://patient/appointments/');
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.route).toBe('appointments');
        }
      });

      it('should handle query parameters by ignoring them', () => {
        const result = parseDeepLink(
          'khanect://patient/appointments?source=push'
        );
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.route).toBe('appointments');
          expect(result.data.params).toEqual({});
        }
      });

      it('should handle URL-encoded params', () => {
        const result = parseDeepLink(
          'khanect://patient/appointments/abc%20123'
        );
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.params.id).toBe('abc 123');
        }
      });
    });
  });
});
