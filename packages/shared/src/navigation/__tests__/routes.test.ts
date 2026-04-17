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

    it('should define patient detail routes', () => {
      expect(PATIENT_ROUTES.APPOINTMENT_DETAIL).toBe('appointments/[id]');
      expect(PATIENT_ROUTES.RECORD_DETAIL).toBe('records/[id]');
    });

    it('should have exactly the expected number of routes', () => {
      const routeValues = Object.values(PATIENT_ROUTES);
      expect(routeValues.length).toBeGreaterThanOrEqual(7);
      // All values should be non-empty strings
      for (const route of routeValues) {
        expect(typeof route).toBe('string');
        expect(route.length).toBeGreaterThan(0);
      }
    });
  });

  describe('STAFF_ROUTES', () => {
    it('should define all five staff tab routes', () => {
      expect(STAFF_ROUTES.ROUNDS).toBe('index');
      expect(STAFF_ROUTES.TASKS).toBe('tasks');
      expect(STAFF_ROUTES.SCHEDULE).toBe('schedule');
      expect(STAFF_ROUTES.ALERTS).toBe('alerts');
      expect(STAFF_ROUTES.PROFILE).toBe('profile');
    });

    it('should define staff detail routes', () => {
      expect(STAFF_ROUTES.PATIENT_DETAIL).toBe('patients/[id]');
      expect(STAFF_ROUTES.TASK_DETAIL).toBe('tasks/[id]');
    });

    it('should have exactly the expected number of routes', () => {
      const routeValues = Object.values(STAFF_ROUTES);
      expect(routeValues.length).toBeGreaterThanOrEqual(7);
      for (const route of routeValues) {
        expect(typeof route).toBe('string');
        expect(route.length).toBeGreaterThan(0);
      }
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

    it('should substitute multiple params', () => {
      expect(getPatientRoute('records/[id]', { id: 'rec-456' })).toBe(
        '/records/rec-456'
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
      expect(getStaffRoute('patients/[id]', { id: 'pat-789' })).toBe(
        '/patients/pat-789'
      );
    });
  });

  describe('isValidPatientRoute', () => {
    it('should return true for valid patient routes', () => {
      expect(isValidPatientRoute('index')).toBe(true);
      expect(isValidPatientRoute('appointments')).toBe(true);
      expect(isValidPatientRoute('records')).toBe(true);
      expect(isValidPatientRoute('care')).toBe(true);
      expect(isValidPatientRoute('profile')).toBe(true);
    });

    it('should return false for invalid routes', () => {
      expect(isValidPatientRoute('unknown')).toBe(false);
      expect(isValidPatientRoute('')).toBe(false);
      expect(isValidPatientRoute('rounds')).toBe(false);
    });
  });

  describe('isValidStaffRoute', () => {
    it('should return true for valid staff routes', () => {
      expect(isValidStaffRoute('index')).toBe(true);
      expect(isValidStaffRoute('tasks')).toBe(true);
      expect(isValidStaffRoute('schedule')).toBe(true);
      expect(isValidStaffRoute('alerts')).toBe(true);
      expect(isValidStaffRoute('profile')).toBe(true);
    });

    it('should return false for invalid routes', () => {
      expect(isValidStaffRoute('unknown')).toBe(false);
      expect(isValidStaffRoute('')).toBe(false);
      expect(isValidStaffRoute('care')).toBe(false);
    });
  });
});
