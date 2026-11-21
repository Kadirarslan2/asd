// Kurulum yardımcıları: tekrar tekrar çalıştırılabilir (idempotent) kurulum için.
// Her öğe önce kayıtlı kimliğiyle, sonra aynı adıyla aranır; yoksa oluşturulur. Aynı adlı kopyalar temizlenir.
const { ChannelType } = require('discord.js');

const rolUyeleri = (g, r) => g.members.cache.filter((m) => m.roles.cache.has(r.id));
const yeniRapor = (botId) => ({ botId, olusan: [], bulunan: 0, silinen: [], kalan: [], kopyaKanallar: [], yeni: new Set() });

// Rol: kayıtlı → aynı adlı (en çok üyesi olan) → yeni. Kopya rollerin üyeleri tutulan role aktarılır, kopyalar silinir.
async function rolSagla(g, kayitliId, veri, rapor) {
  const ayni = [...g.roles.cache.values()].filter((r) => r.name === veri.name && !r.managed && r.id !== g.id);
  let tut = g.roles.cache.get(kayitliId);
  if (!tut && ayni.length) { tut = ayni.sort((a, b) => rolUyeleri(g, b).size - rolUyeleri(g, a).size || b.position - a.position)[0]; rapor.bulunan++; }
  if (!tut) { tut = await g.roles.create({ permissions: [], ...veri, reason: 'Kurulum' }); rapor.olusan.push(`${tut}`); }
  for (const r of ayni) {
    if (r.id === tut.id) continue;
    if (r.editable === false) { rapor.kalan.push(`@${r.name}`); continue; }
    for (const m of rolUyeleri(g, r).values()) await m.roles.add(tut).catch(() => {});
    await r.delete('Kurulum: kopya rol').then(() => rapor.silinen.push(`@${r.name}`), () => rapor.kalan.push(`@${r.name}`));
  }
  return tut;
}

// Kanal: kayıtlı → aynı ad ve türde (önce doğru kategoride olan, sonra en eski) → yeni. Kopyalar sonra temizlenir.
async function kanalSagla(g, kayitliId, veri, rapor) {
  const ayni = [...g.channels.cache.values()].filter((c) => c.name === veri.name && c.type === veri.type);
  let tut = g.channels.cache.get(kayitliId);
  if (!tut && ayni.length) {
    tut = ayni.find((c) => (c.parentId || null) === (veri.parent || null)) || ayni.sort((a, b) => (a.createdTimestamp || 0) - (b.createdTimestamp || 0))[0];
    rapor.bulunan++;
  }
  if (!tut) {
    tut = await g.channels.create({ ...veri, reason: 'Kurulum' });
    rapor.yeni.add(tut.id);
    if (veri.type !== ChannelType.GuildCategory) rapor.olusan.push(`${tut}`);
  } else if (veri.parent && tut.parentId !== veri.parent) {
    await tut.setParent(veri.parent, { lockPermissions: false }).catch(() => {});
  }
  for (const c of ayni) if (c.id !== tut.id) rapor.kopyaKanallar.push(c);
  return tut;
}

// Kopya kanal yalnızca güvenliyse silinir: metin kanalında üye mesajı yok, ses kanalında kimse yok, kategori boş
async function guvenliMi(g, c, botId) {
  if (c.type === ChannelType.GuildCategory) return g.channels.cache.filter((x) => x.parentId === c.id).size === 0;
  if (c.isVoiceBased?.()) return c.members.size === 0;
  const l = await c.messages?.fetch({ limit: 50 }).catch(() => null);
  if (!l) return false;
  return [...l.values()].every((m) => m.author?.id === botId || m.author?.bot);
}
async function kopyalariTemizle(g, rapor) {
  // Önce kanallar, en son kategoriler (içleri boşalmış olsun)
  const sirali = [...new Set(rapor.kopyaKanallar)].sort((a, b) => (a.type === ChannelType.GuildCategory) - (b.type === ChannelType.GuildCategory));
  for (const c of sirali) {
    if (!g.channels.cache.has(c.id)) continue;
    if (!(await guvenliMi(g, c, rapor.botId))) { rapor.kalan.push(`#${c.name}`); continue; }
    await c.delete('Kurulum: kopya kanal').then(() => rapor.silinen.push(`#${c.name}`), () => rapor.kalan.push(`#${c.name}`));
  }
}

// Kanaldaki botun panel mesajı (butonlu ya da resimli). En yenisini döndürür, eski kopyaları siler.
async function panelBul(kanal, botId) {
  const l = await kanal.messages?.fetch({ limit: 30 }).catch(() => null);
  const paneller = [...(l?.values() || [])].filter((m) => m.author?.id === botId && (m.components?.length || m.attachments?.size)).sort((a, b) => (b.createdTimestamp || 0) - (a.createdTimestamp || 0));
  for (const eski of paneller.slice(1)) await eski.delete().catch(() => {});
  return paneller[0] || null;
}

module.exports = { rolSagla, kanalSagla, kopyalariTemizle, panelBul, yeniRapor, rolUyeleri };
