import { expect, test } from '@playwright/test'

test.describe('ABDM patient consent approval', () => {
  test('loads one consent request and allows the patient to approve it', async ({ page }) => {
    await page.goto('/consent/demo-consent-request?e2e=abdm')

    await expect(page.getByRole('heading', { name: 'Review ABDM consent' })).toBeVisible()
    await expect(page.getByText('Purpose of access')).toBeVisible()
    await expect(page.getByText('Validity window')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Approve consent request' })).toBeVisible()
  })
})
