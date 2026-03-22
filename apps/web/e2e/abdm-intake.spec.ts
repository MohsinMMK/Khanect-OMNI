import { expect, test } from '@playwright/test'

test.describe('ABDM intake flow', () => {
  test('shows a dedicated ABHA intake step with OTP, retry, and fallback guidance', async ({ page }) => {
    await page.goto('/patients/new?e2e=abdm')

    await expect(page.getByRole('heading', { name: 'ABHA linking' })).toBeVisible()
    await expect(page.getByText('Discover available ABDM auth modes before requesting an OTP.')).toBeVisible()
    await expect(page.getByLabel('ABHA number')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Discover auth modes' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Request mobile OTP' })).toBeVisible()
    await expect(page.getByLabel('OTP code')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Verify OTP and link ABHA' })).toBeVisible()
    await expect(page.getByText('Retry guidance')).toBeVisible()
    await expect(page.getByText('Fallback for ABDM desk follow-up')).toBeVisible()
  })
})
