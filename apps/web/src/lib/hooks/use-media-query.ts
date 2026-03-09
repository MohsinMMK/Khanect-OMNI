"use client"

import { useEffect, useState } from "react"
import { UI_CONFIG } from "@/config"

/**
 * Hook for responsive design using media queries.
 * Uses the breakpoints defined in UI_CONFIG.
 * 
 * @example
 * const isMobile = useMediaQuery("(max-width: 768px)")
 * const isTablet = useMediaQuery(UI_CONFIG.breakpoints.md)
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const media = window.matchMedia(query)
    
    const updateMatch = () => setMatches(media.matches)
    updateMatch()
    
    media.addEventListener("change", updateMatch)
    return () => media.removeEventListener("change", updateMatch)
  }, [query])

  return matches
}

/**
 * Predefined breakpoint hooks
 */
export function useIsMobile(): boolean {
  return useMediaQuery(`(max-width: ${UI_CONFIG.breakpoints.md - 1}px)`)
}

export function useIsTablet(): boolean {
  return useMediaQuery(
    `(min-width: ${UI_CONFIG.breakpoints.md}px) and (max-width: ${UI_CONFIG.breakpoints.lg - 1}px)`
  )
}

export function useIsDesktop(): boolean {
  return useMediaQuery(`(min-width: ${UI_CONFIG.breakpoints.lg}px)`)
}
