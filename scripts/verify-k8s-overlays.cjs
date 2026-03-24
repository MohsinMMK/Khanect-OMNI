#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const repoRoot = path.resolve(__dirname, '..');
const overlays = [
  {
    relPath: 'infra/k8s/overlays/staging/kustomization.yaml',
    buildPath: 'infra/k8s/overlays/staging',
    resources: [
      ['Deployment', 'backend', 'apps-staging'],
      ['Service', 'backend', 'apps-staging'],
      ['Ingress', 'backend-api', 'apps-staging'],
    ],
  },
  {
    relPath: 'infra/k8s/overlays/production/kustomization.yaml',
    buildPath: 'infra/k8s/overlays/production',
    resources: [
      ['Deployment', 'backend', 'apps-production'],
      ['Service', 'backend', 'apps-production'],
      ['Ingress', 'backend-api', 'apps-production'],
    ],
  },
  {
    relPath: 'infra/k8s/web/overlays/staging/kustomization.yaml',
    buildPath: 'infra/k8s/web/overlays/staging',
    resources: [
      ['Deployment', 'web', 'apps-staging'],
      ['Service', 'web', 'apps-staging'],
      ['Ingress', 'web', 'apps-staging'],
    ],
    requiredText: ['omni-staging.khanect.com'],
  },
  {
    relPath: 'infra/k8s/web/overlays/production/kustomization.yaml',
    buildPath: 'infra/k8s/web/overlays/production',
    resources: [
      ['Deployment', 'web', 'apps-production'],
      ['Service', 'web', 'apps-production'],
      ['Ingress', 'web', 'apps-production'],
    ],
    requiredText: ['omni.khanect.com'],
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

  for (const resource of overlay.resources) {
    const [kind, name, namespace] = resource;
    assert(
      hasRenderedResource(manifest, kind, name, namespace),
      `Rendered ${kind}/${name} is not in ${namespace} for ${overlay.buildPath}`,
    );
  }

  for (const requiredText of overlay.requiredText ?? []) {
    assert(
      manifest.includes(requiredText),
      `Rendered manifest for ${overlay.buildPath} is missing expected text: ${requiredText}`,
    );
  }
}

console.log('Kubernetes overlays passed namespace and render guards.');
