// Entry point for Hostinger Node.js hosting
// Starts the Next.js production server from apps/web
const { spawn } = require('child_process');
const path = require('path');

const port = process.env.PORT || 3000;
const nextBin = path.resolve(__dirname, 'node_modules', '.bin', 'next');
const webDir = path.resolve(__dirname, 'apps', 'web');

console.log(`Starting Next.js on port ${port}...`);

const child = spawn('node', [nextBin, 'start', '--port', String(port)], {
  stdio: 'inherit',
  cwd: webDir,
  env: { ...process.env, PORT: String(port) },
});

child.on('error', (err) => {
  console.error('Failed to start Next.js:', err);
  process.exit(1);
});

child.on('exit', (code) => {
  process.exit(code || 0);
});
