#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const overlays = [
  'infra/k8s/overlays/staging/kustomization.yaml',
  'infra/k8s/overlays/production/kustomization.yaml',
];

let hasError = false;

for (const relPath of overlays) {
  const fullPath = path.join(repoRoot, relPath);
  const content = fs.readFileSync(fullPath, 'utf8');

  if (/^\s*namespace\s*:/m.test(content)) {
    console.error(`Overlay must not set a top-level namespace: ${relPath}`);
    hasError = true;
  }

  if (!/resources:\s*\r?\n\s*-\s+\.\.\/\.\.\/base/m.test(content)) {
    console.error(`Overlay is not based on ../../base as expected: ${relPath}`);
    hasError = true;
  }
}

if (hasError) {
  process.exit(1);
}

console.log('Kubernetes overlays passed namespace guard.');
