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

// ---------------------------------------------------------------
// Güvenli kayıt (elektrik kesintisine dayanıklı)
//  - Önce geçici dosyaya yazılır ve diske zorla işlenir (fsync)
//  - Eski dosya .bak olarak saklanır, sonra yeni dosya yerine konur
//  - Açılışta en yeni SAĞLAM kopya seçilir (veri, tmp, bak, anlık yedekler, günlük yedekler)
//  - Program her 15 sn "canlıyım" kaydı tutar; kesinti süresi buradan bulunur
// ---------------------------------------------------------------
const TMP_FILE = DB_FILE + '.tmp';
const BAK_FILE = DB_FILE + '.bak';
const ALIVE_FILE = path.join(DATA_DIR, 'canli.json');
const SNAP_EVERY = 10 * 60 * 1000; // 10 dakikada bir anlık yedek
const SNAP_KEEP = 12;               // son 12 anlık yedek (2 saat)
let lastSnap = 0;
let previousAlive = null;           // önceki çalışmanın son "canlı" kaydı

function writeDurable(file, text) {
  const fd = fs.openSync(file, 'w');
  try {
    fs.writeSync(fd, text);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function readJson(file) {
  try {
    const txt = fs.readFileSync(file, 'utf8');
    if (!txt.trim()) return null;
    const j = JSON.parse(txt);
    return j && typeof j === 'object' && Array.isArray(j.rooms) ? j : null;
  } catch (_) { return null; }
}

function snapshotIfDue() {
  const now = Date.now();
  if (now - lastSnap < SNAP_EVERY) return;
  lastSnap = now;
  try {
    const slot = Math.floor(now / SNAP_EVERY) % SNAP_KEEP;
    fs.copyFileSync(DB_FILE, path.join(BACKUP_DIR, `anlik-${String(slot).padStart(2, '0')}.json`));
  } catch (_) {}
  dailyBackup(); // gün değiştiyse (gece açık kalırsa) günlük yedeği de al
}

function saveDb(data) {
  data.savedAt = Date.now();
  const text = JSON.stringify(data);
  writeDurable(TMP_FILE, text);
  if (fs.existsSync(DB_FILE)) {
    try { fs.copyFileSync(DB_FILE, BAK_FILE); } catch (_) {}
  }
  fs.renameSync(TMP_FILE, DB_FILE);
  snapshotIfDue();
  return true;
}

function loadDb() {
  // 1) Ana dosya, yarım kalmış yeni kayıt (tmp) ve bir önceki kayıt (bak): en yeni sağlam olan
  const main = [DB_FILE, TMP_FILE, BAK_FILE]
    .map(f => ({ f, d: readJson(f) }))
    .filter(x => x.d)
    .sort((a, b) => (b.d.savedAt || 0) - (a.d.savedAt || 0));
  if (main.length) {
    const best = main[0];
    if (best.f !== DB_FILE) {
      // Ana dosya bozuksa sakla, kurtarılan kopyayı ana dosya yap
      if (fs.existsSync(DB_FILE) && !readJson(DB_FILE)) { try { fs.renameSync(DB_FILE, DB_FILE + '.bozuk-' + Date.now()); } catch (_) {} }
      try { saveDb(best.d); } catch (_) {}
    }
    return { data: best.d, source: best.f === DB_FILE ? 'main' : best.f === TMP_FILE ? 'tmp' : 'bak' };
  }
  // 2) Anlık ve günlük yedekler (en yeniden eskiye)
  let files = [];
  try {
    files = fs.readdirSync(BACKUP_DIR).filter(f => /^(anlik|veri)-.*\.json$/.test(f))
      .map(f => path.join(BACKUP_DIR, f))
      .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  } catch (_) {}
  for (const f of files) {
    const d = readJson(f);
    if (d) {
      if (fs.existsSync(DB_FILE)) { try { fs.renameSync(DB_FILE, DB_FILE + '.bozuk-' + Date.now()); } catch (_) {} }
      try { saveDb(d); } catch (_) {}
      return { data: d, source: 'backup', file: path.basename(f) };
    }
  }
  if (fs.existsSync(DB_FILE)) {
    try { fs.renameSync(DB_FILE, DB_FILE + '.bozuk-' + Date.now()); } catch (_) {}
    return { data: null, source: 'corrupt' };
  }
  return { data: null, source: 'new' };
}

function writeAlive(clean = false) {
  try { writeDurable(ALIVE_FILE, JSON.stringify({ t: Date.now(), clean })); } catch (_) {}
}

ipcMain.handle('db:load', () => ({ ...loadDb(), lastAlive: previousAlive }));
ipcMain.handle('db:save', (_e, data) => saveDb(data));
// Pencere kapanırken: kaydın bitmesini bekle
ipcMain.on('db:saveSync', (e, data) => {
  try { saveDb(data); e.returnValue = true; } catch (_) { e.returnValue = false; }
});
ipcMain.handle('app:autoStart', (_e, on) => {
  try {
    if (process.platform === 'win32' || process.platform === 'darwin') {
      // Taşınabilir exe geçici klasörden çalışır; gerçek exe yolunu kaydet
      const exe = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
      app.setLoginItemSettings({ openAtLogin: !!on, path: exe, name: 'PS Salon Yonetim' });
    }
    return true;
  } catch (_) { return false; }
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


// Program iki kez açılmasın (iki pencere aynı dosyaya yazıp birbirini bozmasın)
if (process.platform === 'win32') app.setAppUserModelId('com.pssalon.app');
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
}

app.whenReady().then(() => {
  if (!gotLock) return;
  ensureDirs();
  try { previousAlive = JSON.parse(fs.readFileSync(ALIVE_FILE, 'utf8')); } catch (_) { previousAlive = null; }
  writeAlive();
  setInterval(writeAlive, 15000);
  dailyBackup();
  createWindow();
  // Ekran çökerse kendini yeniden yüklesin (veriler diskte, kayıp olmaz)
  win.webContents.on('render-process-gone', () => { setTimeout(() => { try { win.reload(); } catch (_) {} }, 1000); });
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('before-quit', () => writeAlive(true));
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
