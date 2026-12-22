// Kurulum sihirbazını (Kurulum.exe) NSIS ile oluşturur. Wine gerekmez; Windows, Linux ve macOS'ta çalışır.
// Önce: electron-builder --win dir --x64   (dist/win-unpacked oluşur)
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const appDir = path.join(root, 'dist', 'win-unpacked');
const outFile = path.join(root, 'dist', `PS-Salon-Yonetim-Kurulum-${pkg.version}.exe`);
if (!fs.existsSync(path.join(appDir, 'PS Salon Yönetim.exe'))) {
  console.error('dist/win-unpacked bulunamadı. Önce: npx electron-builder --win dir --x64');
  process.exit(1);
}

// makensis'i bul: MAKENSIS ortam değişkeni, electron-builder önbelleği veya PATH
function findNsis() {
  if (process.env.MAKENSIS) return { bin: process.env.MAKENSIS, dir: process.env.NSISDIR };
  const caches = [
    process.env.ELECTRON_BUILDER_CACHE,
    path.join(os.homedir(), '.cache', 'electron-builder'),
    path.join(os.homedir(), 'Library', 'Caches', 'electron-builder'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'electron-builder', 'Cache'),
  ].filter(Boolean);
  for (const c of caches) {
    const base = path.join(c, 'nsis');
    if (!fs.existsSync(base)) continue;
    for (const v of fs.readdirSync(base).filter(d => d.startsWith('nsis-3')).sort().reverse()) {
      const dir = path.join(base, v);
      const bin = process.platform === 'win32' ? path.join(dir, 'Bin', 'makensis.exe')
        : path.join(dir, process.platform === 'darwin' ? 'mac' : 'linux', 'makensis');
      if (fs.existsSync(bin)) return { bin, dir };
    }
  }
  return { bin: 'makensis', dir: undefined };
}

const { bin, dir } = findNsis();
const winPath = p => p.split(path.sep).join('/'); // makensis '/' ayırıcıyı her sistemde kabul eder
const args = [
  '-V2', '-INPUTCHARSET', 'UTF8',
  `-DVERSION=${pkg.version}`,
  `-DAPPDIR=${winPath(appDir)}`,
  `-DOUTFILE=${winPath(outFile)}`,
  `-DBUILDDIR=${winPath(__dirname)}`,
  path.join(__dirname, 'installer.nsi'),
];
console.log('makensis:', bin);
execFileSync(bin, args, { stdio: 'inherit', env: { ...process.env, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8', ...(dir ? { NSISDIR: dir } : {}) } });
console.log('Kurulum oluşturuldu:', outFile, `(${(fs.statSync(outFile).size / 1048576).toFixed(1)} MB)`);
