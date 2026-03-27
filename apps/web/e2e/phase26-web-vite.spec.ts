import { expect, test } from '@playwright/test'

const PASSWORD = 'khanect@5'
const ADMIN_EMAIL = 'mohsinkhanking1999@gmail.com'
const PROVIDER_EMAIL = 'khanectteam@gmail.com'
const SUPER_ADMIN_EMAIL = 'mohsin@khanect.com'

async function login(page: import('@playwright/test').Page, email: string) {
  await page.goto('/login')
  await page.waitForTimeout(2000)
  await expect(page.locator('#password')).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: /show password|hide password/i }).click()
  await expect(page.locator('#password')).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: /show password|hide password/i }).click()
  await expect(page.locator('#password')).toHaveAttribute('type', 'password')
  await page.locator('#email').fill(email)
  await page.locator('#password').fill(PASSWORD)
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.waitForLoadState('networkidle')
}

async function expectNoCrash(page: import('@playwright/test').Page) {
  await expect(page.getByText(/Something went wrong|Unexpected Application Error/i)).toHaveCount(0)
  await expect(page.getByText(/Supabase configuration missing/i)).toHaveCount(0)
}

test.describe('Phase 26 web-vite verification', () => {
  test.describe.configure({ timeout: 120_000 })

  test('unauthenticated dashboard redirects to login', async ({ page }) => {
    await page.goto('/dashboard')
    await page.waitForURL(/\/login$/)
    await expect(page.getByRole('heading', { name: /sign in account/i })).toBeVisible()
  })

  test('admin routes render under AppShell', async ({ page }) => {
    const lazyRouteResponses = new Set<string>()
    page.on('response', (response) => {
      const url = response.url()
      if (url.includes('?tsr-split=component') || url.includes('.lazy.tsx')) {
        lazyRouteResponses.add(url)
      }
    })

    await login(page, ADMIN_EMAIL)
    await page.waitForURL(/\/dashboard$/)
    await expect(page.getByRole('heading', { name: /admin dashboard/i })).toBeVisible({
      timeout: 15000,
    })

    for (const route of ['/patients', '/schedule', '/billing', '/staff', '/statistics']) {
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await expect(page).toHaveURL(new RegExp(`${route.replace('/', '\\/')}$`))
      await expectNoCrash(page)
      await expect(page.locator('body')).toContainText(/Khanect|Dashboard|Patients|Schedule|Billing|Staff|Statistics/i)
    }

    expect(lazyRouteResponses.size).toBeGreaterThan(0)
  })

  test('provider routes are reachable for provider user', async ({ page }) => {
    await login(page, PROVIDER_EMAIL)
    await page.waitForURL(/\/dashboard$/)

    for (const route of ['/provider', '/provider/patients', '/provider/schedule', '/provider/settings']) {
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await expect(page).toHaveURL(new RegExp(`${route.replace('/', '\\/')}$`))
      await expectNoCrash(page)
    }
  })

  test('facilities and fulfillment routes are reachable for admin user', async ({ page }) => {
    await login(page, ADMIN_EMAIL)
    await page.waitForURL(/\/dashboard$/)

    for (const route of [
      '/facilities',
      '/facilities/history',
      '/facilities/map',
      '/facilities/settings',
      '/fulfillment',
      '/fulfillment/queue',
      '/fulfillment/inventory',
      '/fulfillment/settings',
    ]) {
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await expect(page).toHaveURL(new RegExp(`${route.replace('/', '\\/')}$`))
      await expectNoCrash(page)
    }
  })

  test('platform routes are reachable for super admin', async ({ page }) => {
    await login(page, SUPER_ADMIN_EMAIL)
    await page.waitForURL(/\/platform$/)

    for (const route of ['/platform', '/platform/hospitals', '/platform/users', '/platform/settings']) {
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await expect(page).toHaveURL(new RegExp(`${route.replace('/', '\\/')}$`))
      await expectNoCrash(page)
    }
  })
})
