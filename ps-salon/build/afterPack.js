// Windows exe'sine simge ve sürüm bilgisini wine olmadan (saf JavaScript ile) ekler.
// Linux/macOS'ta Windows sürümü derlerken gerekir; Windows'ta da sorunsuz çalışır.
const fs = require('fs');
const path = require('path');

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;
  const ResEdit = require('resedit');
  const info = context.packager.appInfo;
  const exePath = path.join(context.appOutDir, `${info.productFilename}.exe`);
  const exe = ResEdit.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
  const res = ResEdit.NtExecutableResource.from(exe);

  // Simge
  const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(__dirname, 'icon.ico')));
  const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const groupId = groups.length ? groups[0].id : 1;
  const lang = groups.length ? groups[0].lang : 1033;
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, groupId, lang, iconFile.icons.map(i => i.data));

  // Sürüm bilgisi
  const [vi] = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  const v = info.version.split('.').map(Number).concat([0, 0, 0, 0]).slice(0, 4);
  const strings = {
    ProductName: info.productName,
    FileDescription: info.productName,
    CompanyName: 'PS Salon',
    LegalCopyright: `Copyright © ${new Date().getFullYear()} PS Salon`,
    OriginalFilename: `${info.productFilename}.exe`,
    InternalName: info.productName,
    FileVersion: info.version,
    ProductVersion: info.version,
  };
  vi.getAllLanguagesForStringValues().forEach(l => vi.setStringValues(l, strings));
  vi.setFileVersion(v[0], v[1], v[2], v[3], 1033);
  vi.setProductVersion(v[0], v[1], v[2], v[3], 1033);
  vi.outputToResourceEntries(res.entries);

  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  console.log('  • exe simgesi ve sürüm bilgisi eklendi');
};
