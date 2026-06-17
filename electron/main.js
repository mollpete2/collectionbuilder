const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');

// Disable sandbox only in headless/CI environments
if (!process.env.DISPLAY && process.platform === 'linux') {
  app.commandLine.appendSwitch('no-sandbox');
  app.commandLine.appendSwitch('disable-dev-shm-usage');
  app.commandLine.appendSwitch('disable-gpu');
}

const APP_PATH = app.getAppPath();

function setupUserData() {
  const userData = app.getPath('userData');

  // Load .env with explicit path before changing cwd
  require('dotenv').config({ path: path.join(APP_PATH, '.env') });

  // Create writable directories in userData
  const dbDir = path.join(userData, 'db');
  const pdfsDir = path.join(userData, 'public', 'pdfs');
  fs.mkdirSync(dbDir, { recursive: true });
  fs.mkdirSync(pdfsDir, { recursive: true });

  // Copy db files to userData on first run
  const srcDbDir = path.join(APP_PATH, 'db');
  for (const dbFile of ['collections.db', 'data.db']) {
    const dest = path.join(dbDir, dbFile);
    if (!fs.existsSync(dest)) {
      fs.copyFileSync(path.join(srcDbDir, dbFile), dest);
    }
  }

  // Tell wordgenerator where to write output files
  process.env.PDFS_OUTPUT_DIR = pdfsDir;

  // Change cwd so './db/...' paths in services resolve to userData
  process.chdir(userData);
}

function waitForServer(url, retries = 60) {
  return new Promise((resolve, reject) => {
    const attempt = (remaining) => {
      http.get(url, () => resolve()).on('error', () => {
        if (remaining <= 0) {
          reject(new Error('Server konnte nicht gestartet werden'));
        } else {
          setTimeout(() => attempt(remaining - 1), 500);
        }
      });
    };
    attempt(retries);
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    title: 'CollectionsBuilder',
    show: false,
  });

  // Fenster erst zeigen wenn die Seite vollständig geladen ist
  win.webContents.on('did-finish-load', () => {
    win.show();
  });

  win.webContents.on('did-fail-load', (event, errorCode, errorDescription, url, isMainFrame) => {
    if (!isMainFrame) return;
    console.error(`Seitenladefehler ${errorCode}: ${errorDescription} (${url})`);
    // Bei Netzwerkfehler einmal neu versuchen
    if (errorCode === -2 || errorCode === -102) {
      console.log('Versuche erneut zu laden...');
      setTimeout(() => win.loadURL('http://localhost:8080/listcollections'), 1500);
    } else {
      dialog.showErrorBox(
        'Ladefehler',
        `Die Seite konnte nicht geladen werden.\n\nFehler ${errorCode}: ${errorDescription}`
      );
    }
  });

  waitForServer('http://localhost:8080/')
    .then(() => {
      // Kurz warten damit der Server vollständig initialisiert ist
      return new Promise(resolve => setTimeout(resolve, 500));
    })
    .then(() => win.loadURL('http://localhost:8080/listcollections'))
    .catch((err) => {
      console.error('loadURL Fehler:', err);
      dialog.showErrorBox('Fehler', 'Der Server konnte nicht gestartet werden.\n\n' + err.message);
      app.quit();
    });

  win.on('closed', () => app.quit());
}

app.whenReady().then(() => {
  setupUserData();
  require('../server.js');
  createWindow();
});

app.on('window-all-closed', () => app.quit());
