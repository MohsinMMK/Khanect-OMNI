import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
describe('createChildEnv', () => {
    it('filters invalid env entries that break child process spawning on Windows', async () => {
        const modulePath = path.resolve(process.cwd(), 'scripts', 'run-web-command.mjs');
        const moduleUrl = pathToFileURL(modulePath).href;
        const { createChildEnv } = await import(moduleUrl);
        const result = createChildEnv({
            VALID_KEY: 'valid',
            '=C:': 'C:\\',
            'BAD_EQUALS=oops': 'x',
            NULL_VALUE: 'bad\u0000value',
            EMPTY_VALUE: '',
        });
        expect(result).toEqual({
            VALID_KEY: 'valid',
            EMPTY_VALUE: '',
        });
        expect(result).not.toHaveProperty('=C:');
        expect(result).not.toHaveProperty('BAD_EQUALS=oops');
        expect(result).not.toHaveProperty('NULL_VALUE');
    });
});
