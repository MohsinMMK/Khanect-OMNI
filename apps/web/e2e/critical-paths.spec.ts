import { test, expect } from '@playwright/test'

/**
 * Critical User Paths for Hospital Management System
 * These tests verify core functionality works end-to-end
 */

test.describe('Critical Paths', () => {
  test('health check endpoint should respond', async ({ request }) => {
    const response = await request.get('/api/health')
    expect(response.ok()).toBeTruthy()
  })

  test('tRPC endpoint should be accessible', async ({ request }) => {
    // Simple POST to check tRPC is running
    const response = await request.post('/api/trpc/health.check', {
      data: {}
    })
    // We expect this to fail auth but not 500
    expect(response.status()).toBeLessThan(500)
  })

  test('should not expose sensitive errors', async ({ page }) => {
    // Navigate to a non-existent route
    await page.goto('/this-page-definitely-does-not-exist-12345')
    
    // Should show custom 404, not stack trace
    const pageContent = await page.content()
    expect(pageContent).not.toContain('at Object.')
    expect(pageContent).not.toContain('node_modules')
    expect(pageContent).not.toContain('stack trace')
  })
})
