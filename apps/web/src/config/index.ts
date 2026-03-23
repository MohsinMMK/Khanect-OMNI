/**
 * Centralized Configuration System
 * 
 * All frontend configuration lives here. No hardcoded values in components.
 * This enables:
 * - Runtime configuration changes
 * - Environment-specific settings
 * - Feature flags
 * - Theming
 * - A/B testing support
 */

import { env } from '@/lib/config/env'

// =============================================================================
// CORE CONFIGURATION
// =============================================================================

export const APP_CONFIG = {
  name: 'Khanect OMNI',
  version: '1.0.0',
  environment: env.isDev ? 'development' : env.isProduction ? 'production' : 'test',
  
  // Feature toggles (read from env with fallbacks)
  features: {
    analytics: false,
    notifications: false,
    realTime: true,
    aiAssistant: false,
    darkMode: true,
    multiLanguage: false, // Enable when i18n is ready
    timeline: {
      useRealData: process.env.NEXT_PUBLIC_FEATURE_TIMELINE_REAL_DATA === 'true',
    },
  },
  
  // API Configuration
  api: {
    baseUrl: env.apiUrl || '',
    timeout: 30000,
    retryAttempts: 3,
    retryDelay: 1000,
  },
  
  // Pagination defaults
  pagination: {
    defaultPageSize: 10,
    pageSizeOptions: [10, 25, 50, 100],
    maxPageSize: 100,
  },
  
  // Date/Time formats
  dateTime: {
    defaultTimezone: 'Asia/Kolkata', // DPDP compliance - India timezone
    dateFormat: 'MMM dd, yyyy',
    timeFormat: 'hh:mm a',
    dateTimeFormat: 'MMM dd, yyyy hh:mm a',
    isoFormat: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
  },
  
  // File uploads
  upload: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: {
      documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      images: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      spreadsheets: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    },
    chunkSize: 1024 * 1024, // 1MB chunks for large uploads
  },
  
  // Session/Auth
  auth: {
    sessionTimeout: 30 * 60 * 1000, // 30 minutes
    warningBeforeExpiry: 5 * 60 * 1000, // 5 minutes warning
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
  },
  
  // Compliance
  compliance: {
    dpdpEnabled: true,
    dataRetentionDays: 2555, // 7 years for medical records
    auditLogEnabled: true,
    consentRequired: true,
  },
} as const

// =============================================================================
// UI CONFIGURATION
// =============================================================================

export const UI_CONFIG = {
  // Layout
  layout: {
    sidebar: {
      expandedWidth: 200,
      collapsedWidth: 64,
      animationDuration: 350,
    },
    rightSidebar: {
      width: 384,
    },
    topNav: {
      height: 48,
    },
    content: {
      padding: 16, // p-4
      maxWidth: 1800,
    },
  },
  
  // Animations
  animation: {
    fast: 150,
    normal: 200,
    slow: 300,
    easing: {
      default: 'cubic-bezier(0.4, 0, 0.2, 1)',
      bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    },
  },
  
  // Breakpoints (match Tailwind)
  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
  },
  
  // Z-index scale
  zIndex: {
    base: 0,
    dropdown: 100,
    sticky: 200,
    fixed: 300,
    modalBackdrop: 400,
    modal: 500,
    popover: 600,
    tooltip: 700,
    toast: 800,
    commandPalette: 900,
  },
  
  // Table/Grid defaults
  dataDisplay: {
    table: {
      rowHeight: 48,
      headerHeight: 48,
      maxCellLength: 100, // Truncate after this
    },
    skeleton: {
      rows: 5,
      pulseSpeed: 1.5,
    },
  },
} as const

// =============================================================================
// THEME CONFIGURATION
// =============================================================================

export const THEME_CONFIG = {
  // Color themes available
  colorThemes: ['emerald', 'sky', 'teal'] as const,
  defaultColorTheme: 'emerald' as const,
  
  // Mode
  defaultMode: 'system' as const,
  modes: ['light', 'dark', 'system'] as const,
  
  // Font
  font: {
    sans: 'var(--font-sans)',
    mono: 'var(--font-mono)',
  },
  
  // Border radius scale
  radius: {
    none: '0',
    sm: '0.125rem',
    default: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
    '2xl': '1rem',
    '3xl': '1.5rem',
    full: '9999px',
  },
} as const

// =============================================================================
// NAVIGATION CONFIGURATION
// =============================================================================

export const NAV_CONFIG = {
  // Route groups by persona
  personas: {
    admin: {
      routes: [
        { path: '/dashboard', label: 'Dashboard', icon: 'Home' },
        { path: '/patients', label: 'Patients', icon: 'Users' },
        { path: '/schedule', label: 'Schedule', icon: 'Calendar' },
        { path: '/analytics', label: 'Analytics', icon: 'BarChart' },
        { path: '/settings', label: 'Settings', icon: 'Settings' },
      ],
      defaultRoute: '/dashboard',
    },
    provider: {
      routes: [
        { path: '/provider', label: 'Home', icon: 'Home' },
        { path: '/provider/patients', label: 'My Patients', icon: 'Users' },
        { path: '/provider/schedule', label: 'Schedule', icon: 'Calendar' },
      ],
      defaultRoute: '/provider',
    },
    // Add more personas as needed
  },
  
  // External links
  external: {
    help: 'https://docs.khanect.com',
    support: 'https://support.khanect.com',
    privacy: '/privacy',
    terms: '/terms',
  },
} as const

// =============================================================================
// ERROR MESSAGES (Centralized)
// =============================================================================

export const ERROR_MESSAGES = {
  // Auth errors
  auth: {
    unauthorized: 'You are not authorized to access this resource.',
    sessionExpired: 'Your session has expired. Please sign in again.',
    invalidCredentials: 'Invalid email or password.',
    accountLocked: 'Account temporarily locked. Please try again later.',
    mfaRequired: 'Multi-factor authentication required.',
  },
  
  // API errors
  api: {
    generic: 'Something went wrong. Please try again.',
    networkError: 'Network connection failed. Please check your internet.',
    timeout: 'Request timed out. Please try again.',
    notFound: 'The requested resource was not found.',
    conflict: 'This action conflicts with existing data.',
    validation: 'Please check your input and try again.',
    rateLimit: 'Too many requests. Please wait a moment.',
  },
  
  // File errors
  file: {
    tooLarge: 'File size exceeds the maximum allowed (10MB).',
    invalidType: 'This file type is not supported.',
    uploadFailed: 'File upload failed. Please try again.',
    virusDetected: 'Security threat detected in file.',
  },
  
  // Form errors
  form: {
    required: 'This field is required.',
    email: 'Please enter a valid email address.',
    phone: 'Please enter a valid phone number.',
    minLength: (min: number) => `Must be at least ${min} characters.`,
    maxLength: (max: number) => `Must be no more than ${max} characters.`,
    pattern: 'Invalid format.',
  },
} as const

// =============================================================================
// VALIDATION RULES
// =============================================================================

export const VALIDATION_RULES = {
  // Patient
  patient: {
    mrn: {
      pattern: /^[A-Z0-9]{6,12}$/,
      message: 'MRN must be 6-12 alphanumeric characters.',
    },
    phone: {
      pattern: /^[+]?[0-9\s-]{10,15}$/,
      message: 'Please enter a valid phone number.',
    },
    email: {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Please enter a valid email address.',
    },
  },
  
  // User
  user: {
    password: {
      minLength: 8,
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      message: 'Password must include uppercase, lowercase, number, and special character.',
    },
  },
} as const

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type AppConfig = typeof APP_CONFIG
export type UIConfig = typeof UI_CONFIG
export type ThemeConfig = typeof THEME_CONFIG
export type NavConfig = typeof NAV_CONFIG
export type ColorTheme = typeof THEME_CONFIG.colorThemes[number]
export type PersonaType = keyof typeof NAV_CONFIG.personas

// =============================================================================
// RUNTIME VALIDATION
// =============================================================================

if (typeof window !== 'undefined') {
  // Validate critical config in development
  if (APP_CONFIG.environment === 'development') {
    console.log('🔧 Khanect OMNI Config:', {
      version: APP_CONFIG.version,
      environment: APP_CONFIG.environment,
      features: APP_CONFIG.features,
    })
  }
}

export default APP_CONFIG
