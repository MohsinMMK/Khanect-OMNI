/**
 * Internationalization (i18n) System
 * 
 * Multi-language support with runtime switching.
 * All user-facing strings should use this system.
 */

import { useCallback, useEffect, useState } from 'react'

// Supported languages
export type Language = 'en' | 'hi' | 'ta' | 'te' | 'mr' | 'gu' | 'bn'

export const SUPPORTED_LANGUAGES: { code: Language; name: string; nativeName: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
]

const DEFAULT_LANGUAGE: Language = 'en'
const STORAGE_KEY = 'khanect-language'

// Translation dictionary type
type TranslationDict = Record<string, string | Record<string, string>>

// Translation store
const translations: Record<Language, TranslationDict> = {
  en: {},
  hi: {},
  ta: {},
  te: {},
  mr: {},
  gu: {},
  bn: {},
}

/**
 * Register translations for a language
 */
export function registerTranslations(lang: Language, dict: TranslationDict): void {
  translations[lang] = { ...translations[lang], ...dict }
}

/**
 * Get current language
 */
export function getCurrentLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && SUPPORTED_LANGUAGES.some((l) => l.code === stored)) {
      return stored as Language
    }
  } catch {
    // Ignore localStorage errors
  }
  
  return DEFAULT_LANGUAGE
}

/**
 * Set current language
 */
export function setLanguage(lang: Language): void {
  if (!SUPPORTED_LANGUAGES.some((l) => l.code === lang)) {
    console.warn(`Unsupported language: ${lang}`)
    return
  }
  
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, lang)
    document.documentElement.lang = lang
    
    // Dispatch event for real-time updates
    window.dispatchEvent(new CustomEvent('language-change', { detail: { language: lang } }))
  }
}

/**
 * Get translation with interpolation
 * 
 * Supports nested keys: 'errors.auth.unauthorized'
 * Supports interpolation: 'Hello {name}' with { name: 'John' }
 */
export function t(key: string, params?: Record<string, string | number>): string {
  const lang = getCurrentLanguage()
  const dict = translations[lang]
  
  // Handle nested keys
  const keys = key.split('.')
  let value: unknown = dict
  
  for (const k of keys) {
    if (value && typeof value === 'object') {
      value = (value as Record<string, unknown>)[k]
    } else {
      value = undefined
      break
    }
  }
  
  // Fallback to English
  if (typeof value !== 'string' && lang !== DEFAULT_LANGUAGE) {
    const fallbackDict = translations[DEFAULT_LANGUAGE]
    let fallbackValue: unknown = fallbackDict
    
    for (const k of keys) {
      if (fallbackValue && typeof fallbackValue === 'object') {
        fallbackValue = (fallbackValue as Record<string, unknown>)[k]
      } else {
        fallbackValue = undefined
        break
      }
    }
    
    if (typeof fallbackValue === 'string') {
      value = fallbackValue
    }
  }
  
  // Return key if not found
  let result = typeof value === 'string' ? value : key
  
  // Interpolate params
  if (params) {
    Object.entries(params).forEach(([paramKey, paramValue]) => {
      result = result.replace(new RegExp(`{${paramKey}}`, 'g'), String(paramValue))
    })
  }
  
  return result
}

/**
 * React hook for translations with reactivity
 */
export function useTranslation() {
  const [language, setLangState] = useState<Language>(getCurrentLanguage)
  
  useEffect(() => {
    const handleChange = (e: CustomEvent<{ language: Language }>) => {
      setLangState(e.detail.language)
    }
    
    window.addEventListener('language-change', handleChange as EventListener)
    return () => window.removeEventListener('language-change', handleChange as EventListener)
  }, [])
  
  const translate = useCallback(
    (key: string, params?: Record<string, string | number>) => t(key, params),
    []
  )
  
  const changeLanguage = useCallback((lang: Language) => {
    setLanguage(lang)
    setLangState(lang)
  }, [])
  
  return {
    t: translate,
    language,
    setLanguage: changeLanguage,
    supportedLanguages: SUPPORTED_LANGUAGES,
  }
}

/**
 * Pluralization helper
 */
export function pluralize(
  count: number,
  singular: string,
  plural: string,
  zero?: string
): string {
  if (count === 0 && zero) return zero
  return count === 1 ? singular : plural
}

/**
 * Format number according to locale
 */
export function formatNumber(num: number, options?: Intl.NumberFormatOptions): string {
  const lang = getCurrentLanguage()
  return new Intl.NumberFormat(lang, options).format(num)
}

/**
 * Format currency according to locale
 */
export function formatCurrency(amount: number, currency = 'INR'): string {
  const lang = getCurrentLanguage()
  return new Intl.NumberFormat(lang, {
    style: 'currency',
    currency,
  }).format(amount)
}

/**
 * Format date according to locale
 */
export function formatDate(date: Date | string | number, options?: Intl.DateTimeFormatOptions): string {
  const lang = getCurrentLanguage()
  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date
  return new Intl.DateTimeFormat(lang, options).format(d)
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(
  date: Date | string | number,
  options?: Intl.RelativeTimeFormatOptions
): string {
  const lang = getCurrentLanguage()
  const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date
  const now = new Date()
  const diffMs = d.getTime() - now.getTime()
  const diffSec = Math.round(diffMs / 1000)
  const diffMin = Math.round(diffSec / 60)
  const diffHour = Math.round(diffMin / 60)
  const diffDay = Math.round(diffHour / 24)
  
  const rtf = new Intl.RelativeTimeFormat(lang, options)
  
  if (Math.abs(diffSec) < 60) return rtf.format(diffSec, 'second')
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, 'minute')
  if (Math.abs(diffHour) < 24) return rtf.format(diffHour, 'hour')
  return rtf.format(diffDay, 'day')
}

// =============================================================================
// ENGLISH TRANSLATIONS (Default)
// =============================================================================

registerTranslations('en', {
  // Common
  'common.loading': 'Loading...',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.delete': 'Delete',
  'common.edit': 'Edit',
  'common.create': 'Create',
  'common.search': 'Search',
  'common.filter': 'Filter',
  'common.sort': 'Sort',
  'common.refresh': 'Refresh',
  'common.close': 'Close',
  'common.back': 'Back',
  'common.next': 'Next',
  'common.previous': 'Previous',
  'common.submit': 'Submit',
  'common.success': 'Success',
  'common.error': 'Error',
  'common.warning': 'Warning',
  'common.info': 'Information',
  'common.yes': 'Yes',
  'common.no': 'No',
  'common.confirm': 'Confirm',
  'common.apply': 'Apply',
  'common.reset': 'Reset',
  'common.clear': 'Clear',
  'common.view': 'View',
  'common.details': 'Details',
  
  // Navigation
  'nav.dashboard': 'Dashboard',
  'nav.patients': 'Patients',
  'nav.schedule': 'Schedule',
  'nav.analytics': 'Analytics',
  'nav.settings': 'Settings',
  'nav.profile': 'Profile',
  'nav.logout': 'Log Out',
  'nav.help': 'Help',
  
  // Auth
  'auth.signIn': 'Sign In',
  'auth.signOut': 'Sign Out',
  'auth.signUp': 'Sign Up',
  'auth.forgotPassword': 'Forgot Password?',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.rememberMe': 'Remember Me',
  'auth.sessionExpired': 'Your session has expired. Please sign in again.',
  
  // Errors
  'errors.generic': 'Something went wrong. Please try again.',
  'errors.network': 'Network error. Please check your connection.',
  'errors.notFound': 'The requested resource was not found.',
  'errors.unauthorized': 'You are not authorized to access this resource.',
  'errors.validation': 'Please check your input and try again.',
  'errors.timeout': 'Request timed out. Please try again.',
  
  // Patients
  'patients.title': 'Patients',
  'patients.new': 'New Patient',
  'patients.search': 'Search patients...',
  'patients.noResults': 'No patients found',
  'patients.total': '{count} patients',
  
  // Schedule
  'schedule.title': 'Schedule',
  'schedule.today': 'Today',
  'schedule.week': 'Week',
  'schedule.month': 'Month',
  'schedule.newAppointment': 'New Appointment',
  
  // Settings
  'settings.title': 'Settings',
  'settings.appearance': 'Appearance',
  'settings.notifications': 'Notifications',
  'settings.security': 'Security',
  'settings.language': 'Language',
})
