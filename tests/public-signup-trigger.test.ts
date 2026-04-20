import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

function readFile(relativePath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf8');
}

describe('public signup trigger migrations', () => {
  const originalTriggerMigration = readFile('supabase/migrations/20260201044017_004_profile_auto_creation_trigger.sql');
  const followUpTriggerMigration = readFile('supabase/migrations/20260325193000_015_secure_public_signup_profile_trigger.sql');

  it('keeps the original trigger migration free of client-controlled roles', () => {
    expect(originalTriggerMigration).toContain("'staff'");
    expect(originalTriggerMigration).not.toContain("raw_user_meta_data->>'role'");
  });

  it('adds a follow-up trigger migration for public patient signups', () => {
    expect(followUpTriggerMigration).toContain('CREATE OR REPLACE FUNCTION public.handle_new_user()');
    expect(followUpTriggerMigration).toContain("NEW.raw_app_meta_data->>'role'");
    expect(followUpTriggerMigration).toContain("'patient'");
    expect(followUpTriggerMigration).not.toContain("NEW.raw_user_meta_data->>'role'");
    expect(followUpTriggerMigration).toContain('public.tenants');
  });
});
