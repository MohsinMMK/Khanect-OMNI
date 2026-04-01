import { test, expect } from '@playwright/test';

test('simulate corrupted session', async ({ page }) => {
  // Set up a fake/corrupted session in localStorage (like a previous failed login might leave)
  await page.goto('http://localhost:3001/login');
  
  // Inject corrupted Supabase session data (simulating what a previous error might leave)
  await page.evaluate(() => {
    // Set a corrupted access token that will trigger the getUser call
    localStorage.setItem('sb-https://db.khanect.com-auth-token', JSON.stringify({
      access_token: 'fake_invalid_token',
      refresh_token: 'fake_refresh_token',
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      expires_in: 3600,
      token_type: 'bearer',
      user: { id: 'fake-user-id', email: 'test@test.com' }
    }));
  });

  // Capture errors
  const errors: string[] = [];
  page.on('pageerror', (error) => {
    errors.push(error.message);
    console.error('PAGE ERROR:', error.message);
  });

  page.on('console', (msg) => {
    console.log(`[${msg.type()}] ${msg.text()}`);
  });

  // Intercept network requests
  page.on('response', async (response) => {
    const url = response.url();
    if (url.includes('db.khanect.com')) {
      const status = response.status();
      const contentType = response.headers()['content-type'] || 'no-content-type';
      console.log(`[SUPABASE ${status}] ${url}`);
      console.log(`  Content-Type: ${contentType}`);
      
      if (status !== 200) {
        try {
          const body = await response.text();
          console.log(`  Body preview: ${body.substring(0, 200)}`);
        } catch (e) {
          console.log('  Could not read body');
        }
      }
    }
  });

  // Now navigate to dashboard - this should trigger the error
  console.log('\n=== Navigating to dashboard with fake session ===\n');
  await page.goto('http://localhost:3001/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  // Take screenshot
  await page.screenshot({ path: 'debug-with-session.png', fullPage: true });

  console.log('\n=== ERRORS CAPTURED ===');
  errors.forEach(e => console.log(e));

  // Check current URL
  const currentUrl = page.url();
  console.log('\nCurrent URL:', currentUrl);
});
