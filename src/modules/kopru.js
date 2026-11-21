// AuraKöprü dinleyicisi: Minecraft sunucusundaki eklentiden olayları çeker.
// Oyun sohbeti ↔ Discord, giriş/çıkış/ölüm bildirimleri, sunucu açıldı/kapandı, oyun süresi ve /bagla kodları.
const { SlashCommandBuilder, PermissionFlagsBits: P } = require('discord.js');
const db = require('../core/db');
const config = require('../core/config');
const kopru = require('../core/kopru');
const cizim = require('../core/cizim');
const { E, R, yanit, sureYaz, sayi } = require('../core/util');

const durum = { son: 0, oturum: null, hata: 0, sonHata: null, sonBasari: 0, sunucuAcik: null, calisiyor: false, davetGonderildi: false, olaySayisi: 0, surum: null };
const girisler = new Map(); // oyuncu (küçük harf) → giriş zamanı (oyun süresi için)
const webhooklar = new Map();
const anaSunucu = (client) => client.guilds.cache.get(config.guildId) || client.guilds.cache.first();
const kanal = (g, a) => g?.channels.cache.get(db.ayar(g.id, `kanal.${a}`));
const ad = (g) => require('./minecraft').ayar(g.id).ad;
const OYUN_COIN_DK = 1, OYUN_COIN_MAX = 180; // bağlı hesaplara oynanan dakika başına coin (oturum başına üst sınır)

async function webhook(k) {
  if (webhooklar.has(k.id)) return webhooklar.get(k.id);
  const l = await k.fetchWebhooks().catch(() => null);
  let w = l?.find((x) => x.owner?.id === k.client.user.id && x.name === 'AuraKöprü');
  if (!w) w = await k.createWebhook({ name: 'AuraKöprü', reason: 'Oyun sohbeti köprüsü' }).catch(() => null);
  webhooklar.set(k.id, w);
  return w;
}
const kafa = (nick) => `https://mc-heads.net/avatar/${encodeURIComponent(nick)}/64`;
const temizle = (s) => String(s || '').replace(/@(everyone|here)/g, '@​$1').slice(0, 1900);

async function sohbetGonder(g, o) {
  const k = kanal(g, 'oyunSohbet');
  if (!k) return;
  const w = await webhook(k);
  if (w) return w.send({ username: o.oyuncu.slice(0, 80), avatarURL: kafa(o.oyuncu), content: temizle(o.mesaj), allowedMentions: { parse: [] } }).catch(() => webhooklar.delete(k.id));
  return k.send({ embeds: [E(null, temizle(o.mesaj), R.gri).setAuthor({ name: o.oyuncu, iconURL: kafa(o.oyuncu) })], allowedMentions: { parse: [] } }).catch(() => {});
}
const bilgi = (g, metin, renk, nick) => kanal(g, 'oyunSohbet')?.send({ embeds: [E(null, metin, renk).setAuthor(nick ? { name: nick, iconURL: kafa(nick) } : null)], allowedMentions: { parse: [] } }).catch(() => {});

// Oturum bitince oyun süresini bağlı Discord hesabına yaz, coin ver
function oturumBitir(g, nick, simdi = Date.now()) {
  const bas = girisler.get(nick.toLowerCase());
  girisler.delete(nick.toLowerCase());
  if (!bas) return null;
  const sn = Math.round((simdi - bas) / 1000), u = db.mcBul(g.id, nick);
  if (!u || !u.mc_dogrulandi || sn < 30) return { sn, coin: 0 };
  db.arttir(g.id, u.user, 'oyun', sn);
  const coin = Math.min(OYUN_COIN_MAX, Math.floor(sn / 60) * OYUN_COIN_DK);
  if (coin) db.arttir(g.id, u.user, 'para', coin);
  return { sn, coin, user: u.user };
}

async function olayIsle(client, o) {
  const g = anaSunucu(client);
  if (!g) return;
  durum.olaySayisi++;
  switch (o.tur) {
    case 'sohbet': return sohbetGonder(g, o);
    case 'giris':
      girisler.set(o.oyuncu.toLowerCase(), o.zaman || Date.now());
      if (o.ilk === '1') return bilgi(g, `🎉 **${o.oyuncu}** sunucuya **ilk kez** katıldı! Hoş geldin! (${o.sayi}/${o.max})`, R.altin, o.oyuncu);
      return bilgi(g, `🟢 **${o.oyuncu}** oyuna girdi (${o.sayi}/${o.max})`, R.ok, o.oyuncu);
    case 'cikis': {
      const s = oturumBitir(g, o.oyuncu, o.zaman);
      return bilgi(g, `🔴 **${o.oyuncu}** oyundan çıktı (${o.sayi}/${o.max})${s?.sn >= 60 ? ` • ${sureYaz(s.sn * 1000)} oynadı${s.coin ? ` • +${s.coin} 🪙` : ''}` : ''}`, R.hata, o.oyuncu);
    }
    case 'olum': return bilgi(g, `💀 ${temizle(o.mesaj)}`, 0x2b2d31, o.oyuncu);
    case 'sunucu': {
      const acik = o.durum === 'acildi';
      if (durum.sunucuAcik === acik) return;
      durum.sunucuAcik = acik;
      if (!acik) for (const nick of [...girisler.keys()]) oturumBitir(g, nick, o.zaman);
      require('./minecraft').onbellekSil(g.id);
      const metin = acik ? `🟢 **${ad(g)}** açıldı! \`${require('./minecraft').ayar(g.id).adres}\`` : `🔴 **${ad(g)}** kapandı. Açılınca buradan haber vereceğim.`;
      await kanal(g, 'durum')?.send({ embeds: [E(null, metin, acik ? R.ok : R.hata)] }).catch(() => {});
      return bilgi(g, metin, acik ? R.ok : R.hata);
    }
    case 'bagla': {
      const sonuc = await require('./hesap').kopruKodu(g, o.kod, o.oyuncu, o.uuid);
      return kopru.ozel(o.oyuncu, sonuc).catch(() => {});
    }
    default: return null;
  }
}

async function dongu(client) {
  if (!kopru.hazir() || durum.calisiyor) return;
  durum.calisiyor = true;
  try {
    let j = await kopru.olaylar(durum.oturum ? durum.son : 0);
    const ilkBaglanti = durum.oturum === null, yeniOturum = !ilkBaglanti && j.oturum !== durum.oturum;
    if (yeniOturum && durum.son) j = await kopru.olaylar(0); // sunucu yeniden başladı: numaralar sıfırlandı, baştan oku
    if (durum.hata >= 3 || ilkBaglanti) console.log(`🔌 AuraKöprü bağlantısı kuruldu${durum.hata >= 3 ? ' (yeniden)' : ''}`);
    durum.hata = 0; durum.sonHata = null; durum.sonBasari = Date.now();
    let olaylar = j.olaylar || [];
    if (ilkBaglanti) {
      // Bot yeni açıldı: eski olayları tekrar oynatma; yalnızca son 10 dakikadaki bağlama kodlarını işle
      olaylar = olaylar.filter((o) => o.tur === 'bagla' && Date.now() - o.zaman < 10 * 6e4);
      const d = await kopru.durum().catch(() => null);
      if (d) { durum.surum = d.eklenti; for (const p of d.oyuncular) girisler.set(p.ad.toLowerCase(), Date.now()); }
      if (durum.sunucuAcik === null) durum.sunucuAcik = true;
    }
    if (yeniOturum) { girisler.clear(); const d = await kopru.durum().catch(() => null); if (d) durum.surum = d.eklenti; }
    durum.oturum = j.oturum; durum.son = j.son;
    for (const o of olaylar) await olayIsle(client, o).catch((e) => console.error('Köprü olayı işlenemedi:', o.tur, e.message));
    if (!durum.davetGonderildi) { durum.davetGonderildi = true; await davetGonder(client).catch(() => { durum.davetGonderildi = false; }); }
  } catch (e) {
    durum.hata++; durum.sonHata = e.message;
    if (durum.hata === 3) {
      console.warn(`⚠️ ${e.message}`);
      // Sunucu "kapandı" olayını gönderemeden çöktüyse bağlantı kopukluğundan anla
      const g = anaSunucu(client);
      if (g && durum.sunucuAcik) await olayIsle(client, { tur: 'sunucu', durum: 'kapandi', zaman: Date.now() });
    }
  } finally { durum.calisiyor = false; }
}

// Oyundaki /discord komutu için kalıcı davet bağlantısı oluşturup eklentiye gönderir
async function davetGonder(client) {
  const g = anaSunucu(client);
  if (!g) return;
  let url = db.ayar(g.id, 'kopru.davet');
  if (!url) {
    const k = kanal(g, 'kurallar') || kanal(g, 'hosgeldin') || g.channels.cache.find((c) => c.isTextBased?.() && c.type === 0);
    const d = await k?.createInvite({ maxAge: 0, maxUses: 0, unique: false, reason: 'Oyundaki /discord komutu' }).catch(() => null);
    url = d?.url;
    if (url) db.ayarYaz(g.id, 'kopru.davet', url);
  }
  if (url) await kopru.davet(url);
}

module.exports = {
  ad: 'kopru',
  durum, olayIsle, dongu, oturumBitir, girisler,
  komutlar: [
    { data: new SlashCommandBuilder().setName('köprü').setDescription('[Yönetici] AuraKöprü eklentisi bağlantı durumu').setDefaultMemberPermissions(P.ManageGuild),
      calistir: async (i) => {
        if (!kopru.hazir()) return yanit(i, E('🔌 AuraKöprü bağlı değil', 'Sunucuya **AuraKopru.jar** eklentisini kur, sonra eklentinin konsola yazdığı iki satırı botun `.env` dosyasına ekle:\n```\nKOPRU_URL=http://SUNUCU-IP:8765\nKOPRU_ANAHTAR=...\n```\nAyrıntılar README → "Sunucuyla bağlantı".', R.altin), true);
        await i.deferReply({ flags: 64 });
        try {
          const d = await kopru.durum();
          return i.editReply({ embeds: [E('🔌 AuraKöprü bağlı', null, R.ok).addFields(
            { name: 'Sunucu', value: d.surum.slice(0, 100), inline: false }, { name: 'Oyuncu', value: `${d.oyuncular.length}/${d.max}`, inline: true },
            { name: 'TPS', value: d.tps >= 0 ? String(d.tps) : '—', inline: true }, { name: 'Eklenti', value: `v${d.eklenti}`, inline: true },
            { name: 'İşlenen olay', value: sayi(durum.olaySayisi), inline: true }, { name: 'Sohbet kanalı', value: kanal(i.guild, 'oyunSohbet') ? `${kanal(i.guild, 'oyunSohbet')}` : '— (`/kurulum`)', inline: true },
            { name: 'Oyundakiler', value: d.oyuncular.map((o) => `\`${o.ad}\``).join(' ').slice(0, 1000) || 'kimse yok' })] });
        } catch (e) { return i.editReply({ embeds: [E('🔌 AuraKöprü bağlantı hatası', e.message, R.hata)] }); }
      } },
  ],
  hazir: (ctx) => {
    if (!kopru.hazir()) return;
    console.log(`🔌 AuraKöprü: ${config.kopru.url} dinleniyor`);
    setInterval(() => dongu(ctx.client), 1500).unref?.();
    return dongu(ctx.client);
  },
  olaylar: {
    // Oyun sohbeti kanalına yazılanlar oyuna gider
    messageCreate: async (m) => {
      if (!m.guild || m.author.bot || m.webhookId || !kopru.hazir() || m.channelId !== db.ayar(m.guild.id, 'kanal.oyunSohbet')) return;
      const metin = [m.cleanContent, m.attachments.size ? '[resim]' : ''].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
      if (!metin) return;
      await kopru.mesaj(m.member?.displayName || m.author.username, metin).catch(() => m.react('⚠️').catch(() => {}));
    },
  },
};
