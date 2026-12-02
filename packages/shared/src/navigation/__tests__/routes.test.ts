import { describe, it, expect } from 'vite-plus/test';
import {
  PATIENT_ROUTES,
  STAFF_ROUTES,
  getPatientRoute,
  getStaffRoute,
  isValidPatientRoute,
  isValidStaffRoute,
} from '../routes.js';

describe('Route Constants', () => {
  describe('PATIENT_ROUTES', () => {
    it('should define all five patient tab routes', () => {
      expect(PATIENT_ROUTES.HOME).toBe('index');
      expect(PATIENT_ROUTES.APPOINTMENTS).toBe('appointments');
      expect(PATIENT_ROUTES.RECORDS).toBe('records');
      expect(PATIENT_ROUTES.CARE).toBe('care');
      expect(PATIENT_ROUTES.PROFILE).toBe('profile');
    });

    it('should define only detail routes that exist in the patient app', () => {
      expect(PATIENT_ROUTES.APPOINTMENT_DETAIL).toBe('appointments/[id]');
      expect(Object.values(PATIENT_ROUTES)).not.toContain('records/[id]');
    });

    it('should contain exactly the allowlisted routes', () => {
      expect(Object.values(PATIENT_ROUTES).sort()).toEqual(
        ['appointments', 'appointments/[id]', 'care', 'index', 'profile', 'records'].sort()
      );
    });
  });

  describe('STAFF_ROUTES', () => {
    it('should define all staff tab routes', () => {
      expect(STAFF_ROUTES.ROUNDS).toBe('index');
      expect(STAFF_ROUTES.PATIENTS).toBe('patients');
      expect(STAFF_ROUTES.TASKS).toBe('tasks');
      expect(STAFF_ROUTES.SCHEDULE).toBe('schedule');
      expect(STAFF_ROUTES.ALERTS).toBe('alerts');
      expect(STAFF_ROUTES.PROFILE).toBe('profile');
    });

    it('should point patient detail at the real `patient/[id]` screen', () => {
      expect(STAFF_ROUTES.PATIENT_DETAIL).toBe('patient/[id]');
      expect(Object.values(STAFF_ROUTES)).not.toContain('patients/[id]');
      expect(Object.values(STAFF_ROUTES)).not.toContain('tasks/[id]');
    });

    it('should contain exactly the allowlisted routes', () => {
      expect(Object.values(STAFF_ROUTES).sort()).toEqual(
        ['alerts', 'index', 'patient/[id]', 'patients', 'profile', 'schedule', 'tasks'].sort()
      );
    });
  });

  describe('getPatientRoute', () => {
    it('should return path without params', () => {
      expect(getPatientRoute('appointments')).toBe('/appointments');
    });

    it('should return root path for index route', () => {
      expect(getPatientRoute('index')).toBe('/');
    });

    it('should substitute route params', () => {
      expect(getPatientRoute('appointments/[id]', { id: 'abc-123' })).toBe(
        '/appointments/abc-123'
      );
    });

    it('should percent-encode param values so they cannot add path segments', () => {
      expect(getPatientRoute('appointments/[id]', { id: '../profile' })).toBe(
        '/appointments/..%2Fprofile'
      );
    });

    it('should throw when a required param is missing', () => {
      expect(() => getPatientRoute('appointments/[id]')).toThrow(/Missing route param "id"/);
      expect(() => getPatientRoute('appointments/[id]', { other: 'x' })).toThrow(
        /Missing route param "id"/
      );
    });
  });

  describe('getStaffRoute', () => {
    it('should return path without params', () => {
      expect(getStaffRoute('tasks')).toBe('/tasks');
    });

    it('should return root path for index route', () => {
      expect(getStaffRoute('index')).toBe('/');
    });

    it('should substitute route params', () => {
      expect(getStaffRoute('patient/[id]', { id: 'pat-789' })).toBe('/patient/pat-789');
    });

    it('should throw when a required param is missing', () => {
      expect(() => getStaffRoute('patient/[id]')).toThrow(/Missing route param "id"/);
    });
  });

  describe('isValidPatientRoute', () => {
    it('should return true for valid patient routes', () => {
      expect(isValidPatientRoute('index')).toBe(true);
      expect(isValidPatientRoute('appointments')).toBe(true);
      expect(isValidPatientRoute('appointments/[id]')).toBe(true);
      expect(isValidPatientRoute('records')).toBe(true);
      expect(isValidPatientRoute('care')).toBe(true);
      expect(isValidPatientRoute('profile')).toBe(true);
    });

    it('should return false for invalid routes', () => {
      expect(isValidPatientRoute('unknown')).toBe(false);
      expect(isValidPatientRoute('')).toBe(false);
      expect(isValidPatientRoute('rounds')).toBe(false);
      expect(isValidPatientRoute('records/[id]')).toBe(false);
    });
  });

  describe('isValidStaffRoute', () => {
    it('should return true for valid staff routes', () => {
      expect(isValidStaffRoute('index')).toBe(true);
      expect(isValidStaffRoute('patients')).toBe(true);
      expect(isValidStaffRoute('patient/[id]')).toBe(true);
      expect(isValidStaffRoute('tasks')).toBe(true);
      expect(isValidStaffRoute('schedule')).toBe(true);
      expect(isValidStaffRoute('alerts')).toBe(true);
      expect(isValidStaffRoute('profile')).toBe(true);
    });

    it('should return false for invalid routes', () => {
      expect(isValidStaffRoute('unknown')).toBe(false);
      expect(isValidStaffRoute('')).toBe(false);
      expect(isValidStaffRoute('care')).toBe(false);
      expect(isValidStaffRoute('patients/[id]')).toBe(false);
      expect(isValidStaffRoute('tasks/[id]')).toBe(false);
    });
  });
});
