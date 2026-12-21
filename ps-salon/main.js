const { app, BrowserWindow, ipcMain, dialog, Menu, net } = require('electron');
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

// ---------------------------------------------------------------
// Oyun kapakları: Steam mağazasından arama ve kapak indirme
// (kullanıcının bilgisayarında internet varken çalışır; indirilen
//  kapak veri dosyasına kaydedilir, sonra internetsiz de görünür)
// ---------------------------------------------------------------
const MOCK_COVERS = process.env.PS_SALON_MOCK_COVERS === '1'; // yalnızca otomatik test için
const TEST_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAADCAIAAAA2iEnWAAAAFklEQVR4nGNkYPjPwMDAxMDAwMDAAAAPIAEG2r9cygAAAABJRU5ErkJggg==';

function coverUrls(id) {
  return [
    `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900_2x.jpg`,
    `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900.jpg`,
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_600x900_2x.jpg`,
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_600x900.jpg`,
    `https://cdn.akamai.steamstatic.com/steam/apps/${id}/library_600x900.jpg`,
    `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`,
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/header.jpg`,
  ];
}

async function fetchWithTimeout(url, ms = 12000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try { return await net.fetch(url, { signal: ctrl.signal }); } finally { clearTimeout(t); }
}

ipcMain.handle('cover:search', async (_e, term) => {
  if (MOCK_COVERS) return { ok: true, items: [1, 2, 3].map(i => ({ id: 1000 + i, name: `${term} (test ${i})` })) };
  try {
    const url = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(term)}&l=turkish&cc=TR`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return { ok: false, error: `Sunucu yanıtı: ${res.status}` };
    const j = await res.json();
    return { ok: true, items: (j.items || []).slice(0, 12).map(it => ({ id: it.id, name: it.name })) };
  } catch (e) {
    return { ok: false, error: 'İnternete bağlanılamadı. Bağlantınızı kontrol edip tekrar deneyin.' };
  }
});

ipcMain.handle('cover:fetch', async (_e, id) => {
  if (MOCK_COVERS) return { ok: true, dataUrl: 'data:image/png;base64,' + TEST_PNG, portrait: true };
  for (const url of coverUrls(id)) {
    try {
      const res = await fetchWithTimeout(url);
      if (!res.ok) continue;
      const type = res.headers.get('content-type') || 'image/jpeg';
      if (!type.startsWith('image/')) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1000) continue;
      return { ok: true, dataUrl: `data:${type};base64,${buf.toString('base64')}`, portrait: url.includes('library_600x900') };
    } catch (_) { /* sıradaki adresi dene */ }
  }
  return { ok: false, error: 'Bu oyun için kapak bulunamadı' };
});


app.whenReady().then(() => {
  ensureDirs();
  dailyBackup();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
