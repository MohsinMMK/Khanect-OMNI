import path from 'node:path';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { afterEach, describe, expect, it } from 'vitest';
const tempRoots = [];
function createTempWorkspace() {
    const rootDir = mkdtempSync(path.join(tmpdir(), 'khanect-web-env-'));
    tempRoots.push(rootDir);
    return rootDir;
}
afterEach(() => {
    for (const rootDir of tempRoots.splice(0)) {
        rmSync(rootDir, { recursive: true, force: true });
    }
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
});
describe('loadWebEnv', () => {
    it('prefers process env, then app env, then root env', async () => {
        const rootDir = createTempWorkspace();
        const appDir = path.join(rootDir, 'apps', 'web');
        mkdirSync(appDir, { recursive: true });
        writeFileSync(path.join(rootDir, '.env.local'), [
            'NEXT_PUBLIC_SUPABASE_URL=https://root.supabase.co',
            'NEXT_PUBLIC_SUPABASE_ANON_KEY=root-anon',
        ].join('\n'));
        writeFileSync(path.join(appDir, '.env.local'), [
            'NEXT_PUBLIC_SUPABASE_URL=https://app.supabase.co',
            'NEXT_PUBLIC_SUPABASE_ANON_KEY=app-anon',
        ].join('\n'), { encoding: 'utf8', flag: 'w' });
        delete process.env.NEXT_PUBLIC_SUPABASE_URL;
        delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'process-anon';
        const modulePath = path.resolve(process.cwd(), 'scripts', 'lib', 'load-web-env.mjs');
        const { loadWebEnv } = await import(modulePath);
        loadWebEnv({ rootDir });
        expect(process.env.NEXT_PUBLIC_SUPABASE_URL).toBe('https://app.supabase.co');
        expect(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBe('process-anon');
    });
});
