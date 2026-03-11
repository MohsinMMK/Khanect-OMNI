import { test, expect } from '@playwright/test'

test.describe('Navigation & Layout', () => {
  test('should load homepage', async ({ page }) => {
    await page.goto('/')
    
    // Page should load without errors
    await expect(page).toHaveTitle(/Khanect Omni Health/)
    
    // Check main content is visible
    await expect(page.locator('body')).toBeVisible()
  })

  test('should navigate to key pages', async ({ page }) => {
    const publicPages = [
      { path: '/login', selector: 'body' },
      { path: '/signup', selector: 'body' },
    ]
    
    for (const { path } of publicPages) {
      await page.goto(path)
      await expect(page.locator('body')).toBeVisible()
      
      // Check no 500 errors
      await expect(page.locator('text=Internal Server Error')).not.toBeVisible()
      await expect(page.locator('text=Application error')).not.toBeVisible()
    }
  })
})

test.describe('Responsive Layout', () => {
  test('should adapt to mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/login')
    
    // Content should still be visible
    await expect(page.locator('body')).toBeVisible()
  })

  test('should adapt to tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto('/login')
    
    await expect(page.locator('body')).toBeVisible()
  })
})
