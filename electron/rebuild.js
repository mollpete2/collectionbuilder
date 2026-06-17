#!/usr/bin/env node
// Rebuilds native modules (better-sqlite3, sqlite3) for the target runtime.
// Usage: node electron/rebuild.js [electron|node]
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const target = process.argv[2] || 'node';
const root = path.join(__dirname, '..');
const nativeModules = ['better-sqlite3', 'sqlite3'];

function getElectronVersion() {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/electron/package.json'), 'utf8'));
  return pkg.version;
}

function rebuild(moduleName, runtime, electronVersion) {
  const moduleDir = path.join(root, 'node_modules', moduleName);
  if (!fs.existsSync(moduleDir)) return;

  const gypPath = path.join(moduleDir, 'binding.gyp');
  if (!fs.existsSync(gypPath)) return;

  let cmd;
  if (runtime === 'electron') {
    cmd = [
      'npx node-gyp rebuild',
      `--target=${electronVersion}`,
      '--arch=x64',
      '--dist-url=https://electronjs.org/headers',
      '--runtime=electron',
    ].join(' ');
  } else {
    cmd = 'npx node-gyp rebuild';
  }

  console.log(`[rebuild] ${moduleName} für ${runtime}${runtime === 'electron' ? ' ' + electronVersion : ''}...`);
  try {
    execSync(cmd, { cwd: moduleDir, stdio: 'inherit' });
    console.log(`[rebuild] ${moduleName} fertig.`);
  } catch (err) {
    console.error(`[rebuild] Fehler bei ${moduleName}: ${err.message}`);
    process.exit(1);
  }
}

const electronVersion = getElectronVersion();

for (const mod of nativeModules) {
  rebuild(mod, target, electronVersion);
}
