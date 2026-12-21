const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

const DATA_DIR = process.env.PS_SALON_DATA || app.getPath('userData');
const DB_FILE = path.join(DATA_DIR, 'veri.json');
const BACKUP_DIR = path.join(DATA_DIR, 'yedekler');

let win;

function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    backgroundColor: '#0d1117',
    title: 'PS Salon Yönetim',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.once('ready-to-show', () => win.maximize());
  if (process.argv.includes('--dev')) win.webContents.openDevTools();
}

// Günde bir kez otomatik yedek (son 30 gün tutulur)
function dailyBackup() {
  try {
    if (!fs.existsSync(DB_FILE)) return;
    const day = new Date().toISOString().slice(0, 10);
    const target = path.join(BACKUP_DIR, `veri-${day}.json`);
    if (!fs.existsSync(target)) fs.copyFileSync(DB_FILE, target);
    const files = fs.readdirSync(BACKUP_DIR).filter(f => f.startsWith('veri-')).sort();
    while (files.length > 30) fs.unlinkSync(path.join(BACKUP_DIR, files.shift()));
  } catch (e) {
    console.error('Yedekleme hatası', e);
  }
}

ipcMain.handle('db:load', () => {
  try {
    if (!fs.existsSync(DB_FILE)) return null;
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    // Bozuk dosya varsa yedekten dön
    const bad = DB_FILE + '.bozuk-' + Date.now();
    try { fs.renameSync(DB_FILE, bad); } catch (_) {}
    if (fs.existsSync(DB_FILE + '.tmp')) {
      try { return JSON.parse(fs.readFileSync(DB_FILE + '.tmp', 'utf8')); } catch (_) {}
    }
    return null;
  }
});

ipcMain.handle('db:save', (_e, data) => {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, DB_FILE);
  return true;
});

ipcMain.handle('db:export', async (_e, data) => {
  const day = new Date().toISOString().slice(0, 10);
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Yedeği Kaydet',
    defaultPath: `ps-salon-yedek-${day}.json`,
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });
  if (canceled || !filePath) return false;
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  return true;
});

ipcMain.handle('db:import', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(win, {
    title: 'Yedek Dosyası Seç',
    filters: [{ name: 'JSON', extensions: ['json'] }],
    properties: ['openFile'],
  });
  if (canceled || !filePaths[0]) return null;
  return JSON.parse(fs.readFileSync(filePaths[0], 'utf8'));
});

ipcMain.handle('file:saveText', async (_e, { name, content }) => {
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Dışa Aktar',
    defaultPath: name,
    filters: [{ name: 'CSV', extensions: ['csv'] }],
  });
  if (canceled || !filePath) return false;
  fs.writeFileSync(filePath, '\ufeff' + content); // Excel'de Türkçe karakterler için BOM
  return true;
});

ipcMain.handle('print:html', async (_e, html) => {
  const pw = new BrowserWindow({ show: false, width: 400, height: 800, webPreferences: { sandbox: true } });
  await pw.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  return new Promise(resolve => {
    pw.webContents.print({ silent: false, printBackground: true }, (ok, reason) => {
      pw.close();
      resolve({ ok, reason });
    });
  });
});

ipcMain.handle('app:dataPath', () => DATA_DIR);

app.whenReady().then(() => {
  ensureDirs();
  dailyBackup();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
