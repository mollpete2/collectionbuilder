#!/usr/bin/env node
// Launcher: starts the Electron binary with the correct environment.
// Needed when VSCode sets ELECTRON_RUN_AS_NODE=1 which would break Electron.
const { execFileSync } = require('child_process');
const electronBinary = require('electron');

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const appDir = require('path').join(__dirname, '..');

try {
  execFileSync(electronBinary, [appDir], {
    stdio: 'inherit',
    env,
  });
} catch (err) {
  process.exit(err.status || 1);
}
