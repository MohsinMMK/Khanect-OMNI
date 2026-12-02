import { describe, it, expect } from 'vite-plus/test';
import {
  parseDeepLink,
  resolveDeepLinkPath,
  DEEP_LINK_SCHEME,
  DEEP_LINK_FALLBACK_PATH,
} from '../deep-link.js';

const APPOINTMENT_ID = '0b6f3c1e-1d2a-4c55-9e7a-2f1b8c9d0e11';
const PATIENT_ID = '7d1f2a3b-4c5d-4e6f-8a9b-0c1d2e3f4a5b';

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
        expect(result).toEqual({
          success: true,
          data: { app: 'patient', route: 'index', params: {} },
        });
      });

      it('should parse patient appointments link', () => {
        const result = parseDeepLink('khanect://patient/appointments');
        expect(result).toEqual({
          success: true,
          data: { app: 'patient', route: 'appointments', params: {} },
        });
      });

      it('should parse patient appointment detail link with a UUID id', () => {
        const result = parseDeepLink(`khanect://patient/appointments/${APPOINTMENT_ID}`);
        expect(result).toEqual({
          success: true,
          data: { app: 'patient', route: 'appointments/[id]', params: { id: APPOINTMENT_ID } },
        });
      });

      it.each(['records', 'care', 'profile'])('should parse patient %s tab link', (route) => {
        const result = parseDeepLink(`khanect://patient/${route}`);
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.route).toBe(route);
        }
      });
    });

    describe('valid staff deep links', () => {
      it('should parse staff home (rounds) link', () => {
        const result = parseDeepLink('khanect://staff/');
        expect(result).toEqual({
          success: true,
          data: { app: 'staff', route: 'index', params: {} },
        });
      });

      it.each(['patients', 'tasks', 'schedule', 'alerts', 'profile'])(
        'should parse staff %s tab link',
        (route) => {
          const result = parseDeepLink(`khanect://staff/${route}`);
          expect(result.success).toBe(true);
          if (result.success) {
            expect(result.data.route).toBe(route);
          }
        }
      );

      it('should parse staff patient detail link to the real patient/[id] route', () => {
        const result = parseDeepLink(`khanect://staff/patient/${PATIENT_ID}`);
        expect(result).toEqual({
          success: true,
          data: { app: 'staff', route: 'patient/[id]', params: { id: PATIENT_ID } },
        });
      });
    });

    describe('invalid deep links', () => {
      it('should reject non-khanect scheme', () => {
        const result = parseDeepLink('https://example.com/patient/home');
        expect(result).toMatchObject({ success: false, code: 'invalid_url' });
      });

      it('should reject unknown app identifier', () => {
        const result = parseDeepLink('khanect://admin/dashboard');
        expect(result).toMatchObject({ success: false, code: 'unknown_app' });
        if (!result.success) expect(result.app).toBeUndefined();
      });

      it('should treat auth callback links as non-app links', () => {
        const result = parseDeepLink('khanect://reset-password#access_token=a&type=recovery');
        expect(result).toMatchObject({ success: false, code: 'unknown_app' });
      });

      it('should reject empty URL', () => {
        expect(parseDeepLink('')).toMatchObject({ success: false, code: 'invalid_url' });
      });

      it('should reject malformed URL', () => {
        expect(parseDeepLink('not-a-url')).toMatchObject({ success: false, code: 'invalid_url' });
      });

      it('should reject khanect:// with no app segment', () => {
        expect(parseDeepLink('khanect://')).toMatchObject({ success: false, code: 'invalid_url' });
      });

      it('should reject unknown route segments instead of passing them through', () => {
        expect(parseDeepLink('khanect://patient/admin')).toMatchObject({
          success: false,
          code: 'unknown_route',
          app: 'patient',
        });
        expect(parseDeepLink('khanect://staff/settings')).toMatchObject({
          success: false,
          code: 'unknown_route',
          app: 'staff',
        });
      });

      it.each([
        ['patient', `records/${PATIENT_ID}`],
        ['staff', `tasks/${PATIENT_ID}`],
        ['staff', `patients/${PATIENT_ID}`],
      ])('should reject non-existent detail route khanect://%s/%s', (app, path) => {
        expect(parseDeepLink(`khanect://${app}/${path}`)).toMatchObject({
          success: false,
          code: 'unknown_route',
          app,
        });
      });

      it('should reject a detail route without an id', () => {
        expect(parseDeepLink('khanect://staff/patient')).toMatchObject({
          success: false,
          code: 'unknown_route',
        });
      });

      it('should reject literal placeholder segments', () => {
        expect(parseDeepLink('khanect://patient/appointments%2F[id]')).toMatchObject({
          success: false,
          code: 'unknown_route',
        });
      });

      it('should reject links with too many segments', () => {
        expect(
          parseDeepLink(`khanect://patient/appointments/${APPOINTMENT_ID}/edit`)
        ).toMatchObject({ success: false, code: 'unknown_route', app: 'patient' });
      });

      it.each(['abc-123-def', '..', '..%2F..%2Fprofile', `${APPOINTMENT_ID}x`, 'abc%20123'])(
        'should reject non-UUID id "%s"',
        (id) => {
          expect(parseDeepLink(`khanect://patient/appointments/${id}`)).toMatchObject({
            success: false,
            code: 'invalid_param',
            app: 'patient',
          });
        }
      );

      it('should not throw on malformed percent-encoding', () => {
        expect(() => parseDeepLink('khanect://staff/patient/%E0%A4%A')).not.toThrow();
        expect(parseDeepLink('khanect://staff/patient/%E0%A4%A')).toMatchObject({
          success: false,
          code: 'invalid_param',
          app: 'staff',
        });
        expect(parseDeepLink('khanect://patient/appointments/%')).toMatchObject({
          success: false,
          code: 'invalid_param',
        });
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

      it('should ignore query parameters', () => {
        const result = parseDeepLink('khanect://patient/appointments?source=push');
        expect(result).toEqual({
          success: true,
          data: { app: 'patient', route: 'appointments', params: {} },
        });
      });

      it('should ignore fragments', () => {
        const result = parseDeepLink(`khanect://patient/appointments/${APPOINTMENT_ID}#top`);
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.params).toEqual({ id: APPOINTMENT_ID });
        }
      });

      it('should decode percent-encoded UUIDs', () => {
        const encoded = APPOINTMENT_ID.replace(/-/g, '%2D');
        const result = parseDeepLink(`khanect://patient/appointments/${encoded}`);
        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.params.id).toBe(APPOINTMENT_ID);
        }
      });

      it('should accept uppercase UUIDs', () => {
        const result = parseDeepLink(`khanect://staff/patient/${PATIENT_ID.toUpperCase()}`);
        expect(result.success).toBe(true);
      });
    });
  });

  describe('resolveDeepLinkPath', () => {
    it('should resolve allowlisted routes to navigable paths', () => {
      expect(resolveDeepLinkPath('khanect://patient/', 'patient')).toBe('/');
      expect(resolveDeepLinkPath('khanect://patient/records', 'patient')).toBe('/records');
      expect(
        resolveDeepLinkPath(`khanect://patient/appointments/${APPOINTMENT_ID}`, 'patient')
      ).toBe(`/appointments/${APPOINTMENT_ID}`);
      expect(resolveDeepLinkPath(`khanect://staff/patient/${PATIENT_ID}`, 'staff')).toBe(
        `/patient/${PATIENT_ID}`
      );
      expect(resolveDeepLinkPath('khanect://staff/tasks', 'staff')).toBe('/tasks');
    });

    it('should fall back to home for unknown or malformed links addressed to the app', () => {
      expect(resolveDeepLinkPath('khanect://patient/admin', 'patient')).toBe(DEEP_LINK_FALLBACK_PATH);
      expect(resolveDeepLinkPath('khanect://staff/patient/not-a-uuid', 'staff')).toBe('/');
      expect(resolveDeepLinkPath('khanect://staff/patient/%E0%A4%A', 'staff')).toBe('/');
      expect(resolveDeepLinkPath(`khanect://staff/patients/${PATIENT_ID}`, 'staff')).toBe('/');
    });

    it('should ignore links for the other app', () => {
      expect(resolveDeepLinkPath('khanect://staff/tasks', 'patient')).toBeNull();
      expect(resolveDeepLinkPath('khanect://staff/bogus', 'patient')).toBeNull();
      expect(resolveDeepLinkPath('khanect://patient/records', 'staff')).toBeNull();
    });

    it('should ignore non-app URLs such as auth callbacks and dev-client URLs', () => {
      expect(resolveDeepLinkPath('khanect://reset-password#type=recovery', 'patient')).toBeNull();
      expect(resolveDeepLinkPath('exp://192.168.1.10:8081', 'patient')).toBeNull();
      expect(resolveDeepLinkPath('', 'staff')).toBeNull();
    });
  });
});
