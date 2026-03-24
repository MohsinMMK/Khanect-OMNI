#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const repoRoot = path.resolve(__dirname, '..');
const overlays = [
  {
    relPath: 'infra/k8s/overlays/staging/kustomization.yaml',
    buildPath: 'infra/k8s/overlays/staging',
    expectedNamespace: 'apps-staging',
  },
  {
    relPath: 'infra/k8s/overlays/production/kustomization.yaml',
    buildPath: 'infra/k8s/overlays/production',
    expectedNamespace: 'apps-production',
  },
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function hasRenderedResource(manifest, kind, name, namespace) {
  const pattern = new RegExp(
    `kind:\\s*${kind}[\\s\\S]*?name:\\s*${name}[\\s\\S]*?namespace:\\s*${namespace}`,
    'm',
  );

  return pattern.test(manifest);
}

for (const overlay of overlays) {
  const fullPath = path.join(repoRoot, overlay.relPath);
  const content = fs.readFileSync(fullPath, 'utf8');

  assert(
    !/^\s*namespace\s*:/m.test(content),
    `Overlay must not set a top-level namespace: ${overlay.relPath}`,
  );

  assert(
    /resources:\s*\r?\n\s*-\s+\.\.\/\.\.\/base/m.test(content),
    `Overlay is not based on ../../base as expected: ${overlay.relPath}`,
  );

  const manifest = execFileSync('kubectl', ['kustomize', overlay.buildPath], {
    cwd: repoRoot,
    encoding: 'utf8',
  });

  for (const resource of [
    ['Deployment', 'backend'],
    ['Service', 'backend'],
    ['Ingress', 'backend-api'],
  ]) {
    const [kind, name] = resource;
    assert(
      hasRenderedResource(manifest, kind, name, overlay.expectedNamespace),
      `Rendered ${kind}/${name} is not in ${overlay.expectedNamespace} for ${overlay.buildPath}`,
    );
  }
}

console.log('Kubernetes overlays passed namespace and render guards.');
