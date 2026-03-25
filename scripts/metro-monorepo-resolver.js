/**
 * Shared Metro resolver for monorepo workspace packages.
 *
 * Handles two problems:
 * 1. Workspace packages use NodeNext module resolution (`.js` extensions in
 *    imports) but Metro resolves to TypeScript source where only `.ts` exists.
 * 2. Certain native-only modules need to be stubbed on web.
 */
const path = require('path');

// Trailing separator ensures we don't false-match e.g. "node_modules/some-packages/".
const PACKAGES_SEGMENT = 'packages' + path.sep;

/**
 * Patch `config.resolver.resolveRequest` to support monorepo + web builds.
 *
 * @param {object} config - Metro config from `getDefaultConfig()`
 * @param {{ webEmptyModules?: string[] }} [options]
 */
function applyMonorepoResolver(config, options = {}) {
  const webEmptyModules = options.webEmptyModules ?? [];
  const original = config.resolver.resolveRequest;

  const resolve = (ctx, name, plat) =>
    original ? original(ctx, name, plat) : ctx.resolveRequest(ctx, name, plat);

  config.resolver.resolveRequest = (context, moduleName, platform) => {
    // Stub native-only modules on web.
    if (platform === 'web' && webEmptyModules.includes(moduleName)) {
      return { type: 'empty' };
    }

    // Strip .js extension for relative imports inside workspace packages
    // so Metro can resolve the .ts source files.
    if (
      moduleName.startsWith('.') &&
      moduleName.endsWith('.js') &&
      context.originModulePath.includes(PACKAGES_SEGMENT)
    ) {
      const stripped = moduleName.slice(0, -3);
      try {
        return resolve(context, stripped, platform);
      } catch (err) {
        // Only swallow resolution failures; re-throw unexpected errors.
        if (err?.code !== 'MODULE_NOT_FOUND' && err?.type !== 'ModuleNotFoundError') {
          throw err;
        }
      }
    }

    return resolve(context, moduleName, platform);
  };
}

module.exports = { applyMonorepoResolver };
