import { test, expect } from '@playwright/test';

test('check Supabase storage keys and make direct request', async ({ page }) => {
  // First go to login page and check what's in storage
  await page.goto('http://localhost:3001/login');
  
  await page.waitForTimeout(1000);

  // Check storage
  const storageState = await page.evaluate(() => {
    return {
      localStorageKeys: Object.keys(localStorage),
      localStorage: Object.keys(localStorage).reduce((acc, key) => {
        acc[key] = localStorage.getItem(key);
        return acc;
      }, {} as Record<string, string | null>),
      cookies: document.cookie,
    };
  });

  console.log('\n=== STORAGE STATE (empty session) ===');
  console.log('LocalStorage Keys:', storageState.localStorageKeys);
  console.log('Cookies:', storageState.cookies);

  // Now try to make a direct request to Supabase auth endpoint
  console.log('\n=== Making direct request to Supabase ===');
  
  const response = await page.evaluate(async () => {
    try {
      const res = await fetch('https://db.khanect.com/auth/v1/user', {
        headers: {
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIiwiaWF0IjoxNzc0MzU1MDg2LCJleHAiOjIwODk3MTUwODZ9.bzvppWMtSi0UgUGlWlIRDZOvO9mFFSHBZB0ZBhEdvA4',
          'Authorization': 'Bearer fake_token_to_test_error_response'
        }
      });
      
      const contentType = res.headers.get('content-type');
      const body = await res.text();
      
      return {
        status: res.status,
        contentType,
        bodyPreview: body.substring(0, 300),
      };
    } catch (error) {
      return { error: (error as Error).message };
    }
  });

  console.log('Response:', response);

  // Now try to trigger the actual error by simulating a session that would cause getUser to be called
  // Set up a more complete fake session structure
  await page.evaluate(() => {
    // Supabase SSR might use different keys - let's try multiple formats
    const sessionData = {
      access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
      refresh_token: 'fake_refresh',
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      token_type: 'bearer',
      user: {
        id: '00000000-0000-0000-0000-000000000000',
        aud: 'authenticated',
        role: 'authenticated',
        email: 'test@example.com'
      }
    };
    
    // Try different possible storage keys
    localStorage.setItem('sb-auth-token', JSON.stringify(sessionData));
    localStorage.setItem('supabase.auth.token', JSON.stringify(sessionData));
  });

  console.log('\n=== Set fake session, navigating to dashboard ===');
  
  const errors: string[] = [];
  page.on('pageerror', (error) => {
    errors.push(error.message);
    console.error('PAGE ERROR:', error.message);
  });

  page.on('console', (msg) => {
    console.log(`[${msg.type()}] ${msg.text()}`);
  });

  await page.goto('http://localhost:3001/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  console.log('\n=== ERRORS ===');
  errors.forEach(e => console.log(e));

  await page.screenshot({ path: 'debug-storage.png', fullPage: true });
  
  console.log('\nCurrent URL:', page.url());
});
