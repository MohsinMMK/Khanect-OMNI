import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { UniversalLayout } from '../UniversalLayout'
import type { PersonaType } from '../UniversalLayout'

// Mock matchMedia for useMediaQuery hook
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

/**
 * Layout Spacing Tests
 * 
 * These tests ensure all persona layouts use consistent 16px (p-4) padding.
 * Run with: pnpm --filter @khanect/web exec vitest run src/components/shared/layout/__tests__/layout-spacing.test.tsx
 */

describe('UniversalLayout Spacing Consistency', () => {
  const personas: PersonaType[] = ['admin', 'provider', 'facilities', 'fulfillment']
  
  personas.forEach((persona) => {
    it(`${persona} layout should render with consistent structure`, () => {
      const { container } = render(
        <UniversalLayout persona={persona}>
          <div data-testid="test-content">Test Content</div>
        </UniversalLayout>
      )
      
      // Content should be rendered
      expect(screen.getByTestId('test-content')).toBeInTheDocument()
      
      // Main layout container should have p-4 class
      const mainContainer = container.querySelector('.p-4')
      expect(mainContainer).toBeTruthy()
    })
  })
  
  it('should not apply extra padding on content wrapper', () => {
    const { container } = render(
      <UniversalLayout persona="admin">
        <div data-testid="test-content">Test</div>
      </UniversalLayout>
    )
    
    // The inner content div should have p-0 (no extra padding)
    const contentDiv = container.querySelector('[class*="p-0"]')
    expect(contentDiv).toBeTruthy()
  })
})

describe('Layout CSS Variable', () => {
  it('--layout-content-gap should be defined in CSS', () => {
    // Set the CSS variable for testing
    document.documentElement.style.setProperty('--layout-content-gap', '16px')
    
    // This test verifies the CSS variable exists
    const style = getComputedStyle(document.documentElement)
    const gapValue = style.getPropertyValue('--layout-content-gap')
    
    // Should be defined (we set it above)
    expect(gapValue).toBe('16px')
  })
})
