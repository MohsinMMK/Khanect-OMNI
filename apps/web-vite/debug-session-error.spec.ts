import { test, expect } from '@playwright/test';

test('debug session loading error', async ({ page }) => {
  // Capture console logs
  const consoleLogs: { type: string; text: string }[] = [];
  page.on('console', (msg) => {
    const log = { type: msg.type(), text: msg.text() };
    consoleLogs.push(log);
    console.log(`[${msg.type()}] ${msg.text()}`);
  });

  // Capture page errors
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => {
    pageErrors.push(error);
    console.error('[PAGE ERROR]', error.message);
  });

  // Capture network requests
  const networkRequests: { url: string; status: number | null; error?: string }[] = [];
  page.on('request', (request) => {
    console.log(`[REQUEST] ${request.method()} ${request.url()}`);
  });
  
  page.on('response', (response) => {
    const url = response.url();
    const status = response.status();
    console.log(`[RESPONSE] ${status} ${url}`);
    networkRequests.push({ url, status });
  });
  
  page.on('requestfailed', (request) => {
    console.error(`[REQUEST FAILED] ${request.url()} - ${request.failure()?.errorText}`);
    networkRequests.push({ 
      url: request.url(), 
      status: null, 
      error: request.failure()?.errorText 
    });
  });

  // Navigate to the dashboard
  console.log('\n=== Navigating to dashboard ===\n');
  await page.goto('http://localhost:3001/dashboard', { waitUntil: 'networkidle' });

  // Wait a bit for any async errors
  await page.waitForTimeout(2000);

  // Take screenshot
  await page.screenshot({ path: 'debug-session-error.png', fullPage: true });

  // Dump captured data
  console.log('\n=== CONSOLE LOGS ===');
  consoleLogs.forEach((log) => console.log(`[${log.type}] ${log.text}`));

  console.log('\n=== PAGE ERRORS ===');
  pageErrors.forEach((err) => console.error(err.message));

  console.log('\n=== NETWORK REQUESTS ===');
  networkRequests.forEach((req) => {
    if (req.url.includes('supabase') || req.url.includes('khanect') || req.url.includes('localhost')) {
      console.log(`${req.status ?? 'FAILED'} ${req.url}${req.error ? ` - ${req.error}` : ''}`);
    }
  });

  // Check if error component is shown
  const errorText = await page.locator('text=Invariant failed').isVisible().catch(() => false);
  console.log('\n=== ERROR COMPONENT VISIBLE:', errorText, '===');

  // Keep browser open for inspection (uncomment for manual debugging)
  // await page.pause();
});
