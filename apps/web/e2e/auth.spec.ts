import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('should display login page', async ({ page }) => {
    await page.goto('/login')
    
    // Check page title
    await expect(page).toHaveTitle(/Khanect Omni Health/)
    
    // Check login form elements
    await expect(page.getByPlaceholder(/email/i)).toBeVisible()
    await expect(page.getByPlaceholder(/password/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
  })

  test('should navigate to signup page', async ({ page }) => {
    await page.goto('/login')
    
    // Click signup link if exists
    const signupLink = page.getByRole('link', { name: /sign up|create account/i })
    if (await signupLink.isVisible().catch(() => false)) {
      await signupLink.click()
      await expect(page).toHaveURL(/.*signup.*/)
    }
  })
})

test.describe('Dashboard Access', () => {
  test('should redirect unauthenticated users from dashboard', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Should redirect to login
    await expect(page).toHaveURL(/.*login.*/)
  })
})
