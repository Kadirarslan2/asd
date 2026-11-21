// AuraKöprü eklentisi istemcisi: bot → Minecraft sunucusu (HTTP + gizli anahtar)
const config = require('./config');

const hazir = () => Boolean(config.kopru.url && config.kopru.anahtar);
async function istek(yol, govde, ayar = config.kopru) {
  if (!ayar.url || !ayar.anahtar) throw new Error('Köprü ayarlı değil (.env içinde KOPRU_URL ve KOPRU_ANAHTAR).');
  let r;
  try {
    r = await fetch(ayar.url.replace(/\/$/, '') + yol, {
      method: govde ? 'POST' : 'GET',
      headers: { 'X-Anahtar': ayar.anahtar, ...(govde ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
      body: govde ? new URLSearchParams(govde).toString() : undefined,
      signal: AbortSignal.timeout(8000),
    });
  } catch (e) {
    throw new Error(`AuraKöprü'ye ulaşılamadı (${e.cause?.code || e.name}). Sunucu açık mı, port doğru ve açık mı?`);
  }
  if (r.status === 401) throw new Error('AuraKöprü anahtarı yanlış. Sunucudaki plugins/AuraKopru/config.yml içindeki "anahtar" ile .env içindeki KOPRU_ANAHTAR aynı olmalı.');
  if (r.status === 403) throw new Error('AuraKöprü bu IP\'ye izin vermiyor (config.yml → izinli-ipler).');
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`AuraKöprü hatası: ${j.hata || r.status}`);
  return j;
}

module.exports = {
  hazir,
  durum: (ayar) => istek('/durum', null, ayar),
  olaylar: (son, ayar) => istek(`/olaylar?son=${Number(son) || 0}`, null, ayar),
  komut: async (komut, ayar) => { const j = await istek('/islem', { tur: 'komut', komut }, ayar); if (!j.ok) throw new Error(`Komut çalışmadı: ${komut}`); return 'Komut çalıştırıldı'; },
  mesaj: (yazar, mesaj, ayar) => istek('/islem', { tur: 'mesaj', yazar, mesaj }, ayar),
  ozel: (oyuncu, mesaj, ayar) => istek('/islem', { tur: 'ozel', oyuncu, mesaj }, ayar),
  davet: (davet, ayar) => istek('/islem', { tur: 'davet', davet }, ayar),
};
