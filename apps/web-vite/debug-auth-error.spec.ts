import { test, expect } from '@playwright/test';

test('capture auth error details', async ({ page }) => {
  // Capture ALL console messages
  const consoleMessages: string[] = [];
  page.on('console', (msg) => {
    const text = `[${msg.type()}] ${msg.text()}`;
    consoleMessages.push(text);
    console.log(text);
  });

  // Capture ALL errors
  const errors: string[] = [];
  page.on('pageerror', (error) => {
    const text = `PAGE ERROR: ${error.message}`;
    errors.push(text);
    console.error(text);
  });

  // Intercept and log ALL network requests/responses
  page.on('request', (request) => {
    const url = request.url();
    if (url.includes('supabase') || url.includes('khanect') || url.includes('auth')) {
      console.log(`[REQUEST] ${request.method()} ${url}`);
    }
  });

  page.on('response', async (response) => {
    const url = response.url();
    if (url.includes('supabase') || url.includes('khanect') || url.includes('auth')) {
      const status = response.status();
      try {
        const body = await response.text();
        console.log(`[RESPONSE ${status}] ${url}`);
        if (body && body.length < 500) {
          console.log(`  Body: ${body.substring(0, 200)}`);
        }
      } catch {
        console.log(`[RESPONSE ${status}] ${url} (could not read body)`);
      }
    }
  });

  page.on('requestfailed', (request) => {
    const url = request.url();
    if (url.includes('supabase') || url.includes('khanect') || url.includes('auth')) {
      console.error(`[REQUEST FAILED] ${url} - ${request.failure()?.errorText}`);
    }
  });

  // Navigate to dashboard first
  console.log('\n=== Step 1: Navigate to dashboard ===\n');
  await page.goto('http://localhost:3001/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Check what page we're on
  const currentUrl = page.url();
  console.log(`Current URL: ${currentUrl}`);

  // If redirected to login, try to trigger the error by directly calling auth
  if (currentUrl.includes('/login')) {
    console.log('\n=== Step 2: On login page, checking console for errors ===\n');
  } else {
    console.log('\n=== Step 2: On dashboard, checking for session errors ===\n');
  }

  // Wait and check for any errors
  await page.waitForTimeout(2000);

  // Execute script to check Supabase client state
  const supabaseState = await page.evaluate(() => {
    return {
      url: window.location.href,
      cookies: document.cookie,
      localStorage: Object.keys(localStorage).reduce((acc, key) => {
        acc[key] = localStorage.getItem(key);
        return acc;
      }, {} as Record<string, string | null>),
      sessionStorage: Object.keys(sessionStorage).reduce((acc, key) => {
        acc[key] = sessionStorage.getItem(key);
        return acc;
      }, {} as Record<string, string | null>),
    };
  });

  console.log('\n=== BROWSER STATE ===');
  console.log('URL:', supabaseState.url);
  console.log('Cookies:', supabaseState.cookies);
  console.log('LocalStorage:', JSON.stringify(supabaseState.localStorage, null, 2));
  console.log('SessionStorage:', JSON.stringify(supabaseState.sessionStorage, null, 2));

  console.log('\n=== CONSOLE MESSAGES ===');
  consoleMessages.forEach(m => console.log(m));

  console.log('\n=== ERRORS ===');
  errors.forEach(e => console.log(e));

  // Take screenshot
  await page.screenshot({ path: 'debug-auth-error.png', fullPage: true });
});
