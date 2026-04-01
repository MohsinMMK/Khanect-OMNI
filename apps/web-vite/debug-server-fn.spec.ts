import { test, expect } from '@playwright/test';

test('call server function directly to check response', async ({ page }) => {
  // Capture all responses
  const responses: { url: string; status: number; contentType: string | null; body: string }[] = [];
  
  page.on('response', async (response) => {
    const url = response.url();
    if (url.includes('__server')) {
      const contentType = response.headers()['content-type'] || null;
      let body = '';
      try {
        body = await response.text();
      } catch {}
      
      responses.push({ url, status: response.status(), contentType, body: body.substring(0, 500) });
      
      console.log(`\n[SERVER FN ${response.status()}] ${url}`);
      console.log(`Content-Type: ${contentType}`);
      console.log(`Body preview: ${body.substring(0, 200)}`);
    }
  });

  // Navigate to dashboard
  await page.goto('http://localhost:3001/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  console.log('\n=== ALL SERVER FUNCTION RESPONSES ===');
  responses.forEach(r => {
    console.log(`\n${r.status} ${r.url}`);
    console.log(`Content-Type: ${r.contentType}`);
    console.log(`Body: ${r.body.substring(0, 200)}`);
  });

  await page.screenshot({ path: 'debug-server-fn.png', fullPage: true });
});
