/**
 * App constants shared across all platforms
 */
/**
 * User roles
 */
export declare const USER_ROLES: {
    ADMIN: "admin";
    PROVIDER: "provider";
    STAFF: "staff";
    PATIENT: "patient";
};
/**
 * Appointment statuses
 */
export declare const APPOINTMENT_STATUSES: {
    SCHEDULED: "scheduled";
    CONFIRMED: "confirmed";
    COMPLETED: "completed";
    CANCELLED: "cancelled";
    NO_SHOW: "no_show";
};
/**
 * Task priorities
 */
export declare const TASK_PRIORITIES: {
    LOW: "low";
    MEDIUM: "medium";
    HIGH: "high";
    URGENT: "urgent";
};
/**
 * Task statuses
 */
export declare const TASK_STATUSES: {
    PENDING: "pending";
    IN_PROGRESS: "in_progress";
    COMPLETED: "completed";
    CANCELLED: "cancelled";
};
/**
 * Bed statuses
 */
export declare const BED_STATUSES: {
    AVAILABLE: "available";
    OCCUPIED: "occupied";
    MAINTENANCE: "maintenance";
    RESERVED: "reserved";
};
/**
 * Pagination defaults
 */
export declare const PAGINATION: {
    DEFAULT_PAGE: number;
    DEFAULT_LIMIT: number;
    MAX_LIMIT: number;
};
/**
 * Date/Time formats
 */
export declare const DATE_FORMATS: {
    DISPLAY: string;
    DISPLAY_WITH_TIME: string;
    ISO: string;
    DATE_ONLY: string;
};
/**
 * Storage keys
 */
export declare const STORAGE_KEYS: {
    AUTH_TOKEN: string;
    REFRESH_TOKEN: string;
    USER_DATA: string;
    TENANT_DATA: string;
    THEME: string;
    LANGUAGE: string;
};
/**
 * API endpoints
 */
export declare const API_ENDPOINTS: {
    AUTH: {
        LOGIN: string;
        LOGOUT: string;
        REFRESH: string;
        REGISTER: string;
        ME: string;
    };
    PATIENTS: {
        LIST: string;
        DETAIL: (id: string) => string;
        APPOINTMENTS: (id: string) => string;
    };
    APPOINTMENTS: {
        LIST: string;
        DETAIL: (id: string) => string;
    };
    TASKS: {
        LIST: string;
        DETAIL: (id: string) => string;
    };
};
/**
 * Error codes
 */
export declare const ERROR_CODES: {
    UNAUTHORIZED: string;
    FORBIDDEN: string;
    NOT_FOUND: string;
    VALIDATION_ERROR: string;
    INTERNAL_ERROR: string;
    TENANT_MISMATCH: string;
};
