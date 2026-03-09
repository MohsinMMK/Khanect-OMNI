"use client"

/**
 * Feature Flags System
 * 
 * Runtime feature toggling with localStorage override support.
 * Allows enabling/disabling features without deployments.
 */

import React, { useCallback, useEffect, useState } from 'react'
import { APP_CONFIG } from '@/config'

export type FeatureFlag = 
  | 'analytics'
  | 'notifications'
  | 'realTime'
  | 'aiAssistant'
  | 'darkMode'
  | 'multiLanguage'
  | 'betaFeatures'
  | 'maintenanceMode'

interface FeatureFlagState {
  enabled: boolean
  override?: boolean // User override via localStorage
  description: string
}

// Default feature states from config
const DEFAULT_FLAGS: Record<FeatureFlag, FeatureFlagState> = {
  analytics: {
    enabled: APP_CONFIG.features.analytics,
    description: 'Analytics and tracking',
  },
  notifications: {
    enabled: APP_CONFIG.features.notifications,
    description: 'Push and in-app notifications',
  },
  realTime: {
    enabled: APP_CONFIG.features.realTime,
    description: 'Real-time updates via WebSocket',
  },
  aiAssistant: {
    enabled: APP_CONFIG.features.aiAssistant,
    description: 'AI-powered assistant features',
  },
  darkMode: {
    enabled: APP_CONFIG.features.darkMode,
    description: 'Dark mode theme support',
  },
  multiLanguage: {
    enabled: APP_CONFIG.features.multiLanguage,
    description: 'Multi-language support',
  },
  betaFeatures: {
    enabled: false,
    description: 'Experimental beta features',
  },
  maintenanceMode: {
    enabled: false,
    description: 'Maintenance mode (read-only)',
  },
}

const STORAGE_KEY = 'khanect-feature-flags'

/**
 * Get all feature flags (with overrides applied)
 */
export function getFeatureFlags(): Record<FeatureFlag, boolean> {
  if (typeof window === 'undefined') {
    return Object.fromEntries(
      Object.entries(DEFAULT_FLAGS).map(([key, value]) => [key, value.enabled])
    ) as Record<FeatureFlag, boolean>
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const overrides: Partial<Record<FeatureFlag, boolean>> = stored ? JSON.parse(stored) : {}
    
    return Object.fromEntries(
      Object.entries(DEFAULT_FLAGS).map(([key, state]) => [
        key,
        overrides[key as FeatureFlag] ?? state.enabled,
      ])
    ) as Record<FeatureFlag, boolean>
  } catch {
    return Object.fromEntries(
      Object.entries(DEFAULT_FLAGS).map(([key, value]) => [key, value.enabled])
    ) as Record<FeatureFlag, boolean>
  }
}

/**
 * Check if a specific feature is enabled
 */
export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return getFeatureFlags()[flag]
}

/**
 * Set feature flag override in localStorage
 */
export function setFeatureOverride(flag: FeatureFlag, enabled: boolean): void {
  if (typeof window === 'undefined') return
  
  try {
    const current = getFeatureFlags()
    const updated = { ...current, [flag]: enabled }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    
    // Dispatch event for real-time updates
    window.dispatchEvent(new CustomEvent('feature-flag-change', { 
      detail: { flag, enabled } 
    }))
  } catch (error) {
    console.error('Failed to set feature flag:', error)
  }
}

/**
 * Clear all feature overrides
 */
export function clearFeatureOverrides(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
  window.dispatchEvent(new CustomEvent('feature-flag-change', { 
    detail: { reset: true } 
  }))
}

/**
 * React hook for feature flags with real-time updates
 */
export function useFeatureFlag(flag: FeatureFlag): boolean {
  const [enabled, setEnabled] = useState(() => isFeatureEnabled(flag))
  
  useEffect(() => {
    const handleChange = (e: CustomEvent<{ flag?: FeatureFlag; enabled?: boolean; reset?: boolean }>) => {
      if (e.detail.reset || e.detail.flag === flag) {
        setEnabled(isFeatureEnabled(flag))
      }
    }
    
    window.addEventListener('feature-flag-change', handleChange as EventListener)
    return () => window.removeEventListener('feature-flag-change', handleChange as EventListener)
  }, [flag])
  
  return enabled
}

/**
 * Hook to toggle feature flags (for dev/debug UI)
 */
export function useFeatureFlagToggle(flag: FeatureFlag): [boolean, () => void] {
  const enabled = useFeatureFlag(flag)
  
  const toggle = useCallback(() => {
    setFeatureOverride(flag, !enabled)
  }, [flag, enabled])
  
  return [enabled, toggle]
}

/**
 * Hook for all feature flags
 */
export function useFeatureFlags(): {
  flags: Record<FeatureFlag, boolean>
  descriptions: Record<FeatureFlag, string>
  setOverride: (flag: FeatureFlag, enabled: boolean) => void
  clearOverrides: () => void
} {
  const [flags, setFlags] = useState<Record<FeatureFlag, boolean>>(getFeatureFlags)
  
  useEffect(() => {
    const handleChange = () => {
      setFlags(getFeatureFlags())
    }
    
    window.addEventListener('feature-flag-change', handleChange)
    return () => window.removeEventListener('feature-flag-change', handleChange)
  }, [])
  
  return {
    flags,
    descriptions: Object.fromEntries(
      Object.entries(DEFAULT_FLAGS).map(([key, state]) => [key, state.description])
    ) as Record<FeatureFlag, string>,
    setOverride: setFeatureOverride,
    clearOverrides: clearFeatureOverrides,
  }
}

/**
 * Feature gate component
 */
interface FeatureGateProps {
  flag: FeatureFlag
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function FeatureGate({ flag, children, fallback = null }: FeatureGateProps): React.ReactElement | null {
  const enabled = useFeatureFlag(flag)
  return enabled ? <>{children}</> : <>{fallback}</>
}
