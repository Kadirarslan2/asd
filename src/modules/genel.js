// Genel: yardım menüsü, tek komutla tam kurulum, ayarlar, duyuru, bilgi komutları
const { SlashCommandBuilder, PermissionFlagsBits: P, ChannelType, OverwriteType, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../core/db');
const cizim = require('../core/cizim');
const { E, R, yanit, hata, tamam, zd, sayi, sureYaz } = require('../core/util');

const KATEGORILER = {
  '⛏️ Minecraft': ['sunucu', 'oyuncular', 'ip', 'oy', 'skin', 'hesap'],
  '📈 Seviye & Profil': ['profil', 'seviye', 'sıralama', 'görevler', 'başarımlar', 'rep'],
  '🪙 Ekonomi': ['bakiye', 'günlük', 'çalış', 'gönder', 'market', 'kumar', 'ödül'],
  '🎲 Eğlence': ['düello', 'tkm', 'aim', 'trivia'],
  '🎵 Müzik & Ses': ['müzik', 'oda'],
  '👥 Topluluk': ['şikayet', 'klan', 'anket', 'öneri', 'hatırlat', 'zaman-kapsülü', 'afk', 'doğumgünü', 'davetler'],
  '🛡️ Moderasyon': ['ban', 'kick', 'sustur', 'susturma-kaldır', 'uyar', 'uyarılar', 'uyarı-sil', 'sil', 'jail', 'unjail', 'yavaşmod', 'kilit', 'yasak-kaldır', 'sicil', 'not', 'otomod'],
  '👮 Yetkili Ekibi': ['yetkili', 'mesai', 'yetkili-ayar'],
  '💎 VIP': ['vip'],
  '🎮 Oyun Yönetimi': ['oyun', 'köprü', 'mc', 'hesap-ayar'],
  '⚙️ Yönetim': ['teşhis', 'kurulum', 'ayar', 'duyuru', 'çekiliş', 'ticket-panel', 'kurallar-panel', 'rol-panel', 'seviye-rol', 'karne', 'nabız'],
  'ℹ️ Bilgi': ['yardım', 'ping', 'avatar', 'sunucu-bilgi', 'kullanıcı'],
};
const KANAL_AYAR = {
  log: 'Moderasyon kayıtları', hosgeldin: 'Hoş geldin / güle güle', duyuru: 'Duyurular', durum: 'Sunucu açıldı/kapandı bildirimleri', basvuru: 'Başvurular (yetkili)', hesap: 'Hesap bağlama paneli', sikayet: 'Şikayetler (yetkili)', yetkiliDuyuru: 'Yetkili duyuruları / rütbe değişimleri', yetkiliBasvuru: 'Yetkili başvuruları (yetkili)', kadro: 'Yetkili kadrosu panosu', sohbet: 'Genel sohbet (takviye teşekkürleri)', oyunSohbet: 'Oyun sohbeti köprüsü (AuraKöprü)',
  seviye: 'Seviye ve başarım duyuruları', oneri: 'Öneriler', yildiz: 'Yıldız panosu (⭐)', sayma: 'Sayı sayma oyunu', kelime: 'Kelime zinciri oyunu', dogumgunu: 'Doğum günü kutlamaları',
};
const ROL_AYAR = { bagli: 'Hesap bağlı (Minecraft hesabını doğrulayan)', uye: 'Üye (kuralları kabul eden)', oyuncu: 'Oyuncu (başvurusu onaylanan)', destek: 'Yetkili ekibi (tüm yetkililer; yetkili kanalları ve talepler)', gorevde: 'Görevde (mesaideki yetkililer)', jail: 'Cezalı', oto: 'Yeni üyeye otomatik rol' };
// Kurulumda markete konan hazır oyun içi ürünler (RCON ile envantere teslim edilir)
const VARSAYILAN_MARKET = [
  { ad: '💎 5 Elmas', fiyat: 2500, komut: 'give {oyuncu} minecraft:diamond 5' },
  { ad: '🍎 3 Altın Elma', fiyat: 1200, komut: 'give {oyuncu} minecraft:golden_apple 3' },
  { ad: '🧪 32 Tecrübe Şişesi', fiyat: 900, komut: 'give {oyuncu} minecraft:experience_bottle 32' },
  { ad: '🥩 32 Pişmiş Biftek', fiyat: 400, komut: 'give {oyuncu} minecraft:cooked_beef 32' },
  { ad: '🔥 16 Demir Külçe', fiyat: 700, komut: 'give {oyuncu} minecraft:iron_ingot 16' },
  { ad: '🎆 16 Havai Fişek Roketi', fiyat: 600, komut: 'give {oyuncu} minecraft:firework_rocket 16' },
];
const RUTBELER = [[5, 'Odun', 0x9c6b3f], [10, 'Taş', 0x9aa0a6], [20, 'Demir', 0xd8d8d8], [30, 'Altın', 0xffd166], [40, 'Elmas', 0x5eead4], [50, 'Netherite', 0x6b5b73]];

// Kurulumun tanımı: kategoriler ve kanalları. izin: 'salt' (yalnızca okunur), 'gizli' (yetkililere özel), 'cezali'
const YAPI = [
  ['kategori.bilgi', '📢 BİLGİ', 'salt', [
    ['kanal.kurallar', '📜・kurallar'], ['kanal.duyuru', '📢・duyurular'], ['kanal.durum', '🟢・sunucu-durumu'], ['kanal.hosgeldin', '👋・hoş-geldin'],
    ['kanal.basvuruPanel', '📝・başvuru'], ['kanal.hesap', '🔗・hesap-bağla'], ['kanal.kadro', '👮・yetkili-kadrosu'], ['kanal.vip', '💎・vip-avantajları'], ['kanal.yetkiliBasvuruPanel', '📝・yetkili-başvurusu']]],
  ['kategori.topluluk', '💬 TOPLULUK', null, [
    ['kanal.sohbet', '💬・sohbet', null], ['kanal.oyunSohbet', '🎮・oyun-sohbeti', null], ['kanal.medya', '📸・ekran-görüntüleri', null], ['kanal.komut', '🤖・bot-komut', null],
    ['kanal.seviye', '📈・seviye', 'salt'], ['kanal.oneri', '💡・öneriler', 'salt'], ['kanal.yildiz', '⭐・yıldızlar', 'salt'], ['kanal.sayma', '🔢・sayı-sayma', null], ['kanal.kelime', '🔤・kelime-oyunu', null]]],
  ['kategori.ses', '🔊 SES', null, [['ses.olustur', '➕ Oda Oluştur', null, 'ses'], ['ses.genel', '🔊 Genel Sohbet', null, 'ses'], ['ses.muzik', '🎵 Müzik', null, 'ses']]],
  ['kategori.destek', '🎫 DESTEK', 'salt', [['kanal.destek', '🎫・destek-talebi']]],
  ['kategori.ticket', '📂 AÇIK TALEPLER', 'gizli', []],
  ['kategori.yetkili', '🛡️ YETKİLİ', 'gizli', [
    ['kanal.log', '🛡️・mod-log'], ['kanal.basvuru', '📥・başvurular'], ['kanal.yetkiliSohbet', '💬・yetkili-sohbet'], ['kanal.yetkiliDuyuru', '📣・yetkili-duyuru'],
    ['kanal.sikayet', '🚨・şikayetler'], ['kanal.yetkiliBasvuru', '🗂️・yetkili-başvuruları'], ['ses.toplanti', '🎙️ Yetkili Toplantı', 'gizli', 'ses'], ['kanal.cezali', '⛓️・cezalı', 'cezali']]],
];
const YAPI_ADLARI = new Set(YAPI.flatMap(([, ad, , l]) => [ad, ...l.map((k) => k[1])]));
const kuruluyor = new Set();

// Tek komutla: roller, kategoriler, kanallar, paneller. Tekrar çalıştırılabilir: var olanı (kayıtlı ya da aynı adlı) kullanır,
// eksikleri ekler, önceki kurulumlardan kalan kopyaları temizler, panelleri tekrarlamaz.
async function kurulum(i, { sifirla = false } = {}) {
  const g = i.guild;
  if (kuruluyor.has(g.id)) return hata(i, 'Kurulum zaten çalışıyor, bitmesini bekle.');
  kuruluyor.add(g.id);
  try { return await kurulumYap(i, sifirla); } finally { kuruluyor.delete(g.id); }
}
async function kurulumYap(i, sifirla) {
  if (!i.deferred && !i.replied) await i.deferReply();
  const g = i.guild, ben = i.client.user.id, uyarilar = [];
  const { rolSagla, kanalSagla, kopyalariTemizle, panelBul, yeniRapor } = require('../core/kur');
  const rapor = yeniRapor(ben), mcMod = require('./minecraft');
  const sec = (ad) => i.options?.getString?.(ad)?.trim();
  if (sec('adres') || sec('ad') || sec('tür')) { const a = mcMod.ayar(g.id); if (sec('adres')) a.adres = sec('adres'); if (sec('ad')) a.ad = sec('ad'); if (sec('tür')) a.tur = sec('tür'); db.ayarYaz(g.id, 'mc', a); mcMod.onbellekSil(g.id); }
  await g.members.fetch().catch(() => {}); // kopya rollerin üyelerini aktarabilmek için

  // Sıfırla: kurulumun bütün kanallarını (tüm kopyalarıyla) sil; roller korunur (üyeler rütbelerini kaybetmesin)
  if (sifirla) {
    const silinecek = [...g.channels.cache.values()].filter((c) => YAPI_ADLARI.has(c.name)).sort((a, b) => (a.type === ChannelType.GuildCategory) - (b.type === ChannelType.GuildCategory));
    for (const c of silinecek) await c.delete('Kurulum sıfırlandı').then(() => rapor.silinen.push(`#${c.name}`), () => rapor.kalan.push(`#${c.name}`));
    for (const [kat, , , l] of YAPI) { db.ayarYaz(g.id, kat, null); for (const [an] of l) db.ayarYaz(g.id, an, null); }
    db.ayarYaz(g.id, 'kadro.mesaj', null);
    for (const p of db.belge.liste(g.id, 'mcpanel')) db.belge.sil(p.id);
  }

  // --- Roller
  const rol = async (anahtar, veri) => { const r = await rolSagla(g, db.ayar(g.id, anahtar), veri, rapor); db.ayarYaz(g.id, anahtar, r.id); return r; };
  const destek = await rol('rol.destek', { name: '🛡️ Yetkili Ekibi', color: 0x5ad1ff });
  const oyuncu = await rol('rol.oyuncu', { name: 'Oyuncu', color: 0x2ee66b, hoist: true });
  await rol('rol.uye', { name: 'Üye', color: 0x8fd9a8 });
  await rol('rol.bagli', { name: '🔗 Hesap Bağlı', color: 0x5eead4 });
  const cezali = await rol('rol.jail', { name: 'Cezalı', color: 0x555555 });
  await require('./yetkili').rolleriKur(g, rapor);
  const seviyeRol = db.ayar(g.id, 'seviyeRolleri', {});
  for (const [lvl, isim, renk] of RUTBELER) seviyeRol[lvl] = (await rolSagla(g, seviyeRol[lvl], { name: `⛏️ ${isim}`, color: renk }, rapor)).id;
  db.ayarYaz(g.id, 'seviyeRolleri', seviyeRol);

  // --- Kategoriler ve kanallar
  const herkes = { id: g.id, type: OverwriteType.Role }, bot = { id: ben, type: OverwriteType.Member, allow: [P.ViewChannel, P.SendMessages, P.EmbedLinks, P.AttachFiles, P.ManageChannels, P.ManageMessages, P.ManageWebhooks, P.Connect] };
  const IZIN = {
    salt: [{ ...herkes, deny: [P.SendMessages, P.AddReactions] }, bot],
    gizli: [{ ...herkes, deny: [P.ViewChannel] }, bot, { id: destek.id, type: OverwriteType.Role, allow: [P.ViewChannel, P.SendMessages, P.Connect, P.Speak] }],
    cezali: [{ ...herkes, deny: [P.ViewChannel] }, bot, { id: cezali.id, type: OverwriteType.Role, allow: [P.ViewChannel, P.SendMessages] }],
  };
  const hucreYeni = !g.channels.cache.get(db.ayar(g.id, 'kanal.cezali'));
  for (const [katAnahtar, katAd, katIzin, kanallar] of YAPI) {
    const kat = await kanalSagla(g, db.ayar(g.id, katAnahtar), { name: katAd, type: ChannelType.GuildCategory, ...(katIzin ? { permissionOverwrites: IZIN[katIzin] } : {}) }, rapor);
    db.ayarYaz(g.id, katAnahtar, kat.id);
    for (const [anahtar, ad, izin = katIzin, tur = 'metin'] of kanallar) {
      const k = await kanalSagla(g, db.ayar(g.id, anahtar), { name: ad, type: tur === 'ses' ? ChannelType.GuildVoice : ChannelType.GuildText, parent: kat.id, ...(izin ? { permissionOverwrites: IZIN[izin] } : {}) }, rapor);
      db.ayarYaz(g.id, anahtar, k.id);
    }
  }
  if (hucreYeni) for (const k of g.channels.cache.values()) if ((k.type === ChannelType.GuildCategory || !k.parentId) && k.id !== db.ayar(g.id, 'kanal.cezali')) await k.permissionOverwrites?.edit(cezali, { ViewChannel: false }).catch(() => {});
  await kopyalariTemizle(g, rapor);

  // --- Paneller: kanalda zaten varsa tekrar gönderilmez (eski kopyaları silinir)
  const kanal = (a) => g.channels.cache.get(db.ayar(g.id, `kanal.${a}`));
  const dene = async (ad_, fn) => { try { await fn(); } catch (e) { uyarilar.push(`${ad_}: ${e.message}`); } };
  const panel = async (a, ad_, gonder) => { const k = kanal(a); if (k && !(await panelBul(k, ben))) await dene(ad_, () => gonder(k)); };
  await panel('kurallar', 'Kurallar paneli', (k) => require('./karsilama').kurallarPanelGonder(k));
  await panel('destek', 'Destek paneli', (k) => require('./ticket').panelGonder(k));
  await panel('basvuruPanel', 'Başvuru paneli', (k) => mcMod.basvuruPanelGonder(k));
  await panel('hesap', 'Hesap bağlama paneli', (k) => require('./hesap').panelGonder(k));
  await panel('yetkiliBasvuruPanel', 'Yetkili başvuru paneli', (k) => require('./yetkili').basvuruPanelGonder(k));
  await panel('vip', 'VIP paneli', async (k) => { const yt = require('../core/yetki'); await k.send({ files: [cizim.vipKart({ sunucu: mcMod.ayar(g.id).ad, paketler: yt.VIPLER.slice().reverse() })], embeds: [E(null, `${yt.VIPLER.slice().reverse().map((v) => `${v.emoji} **${v.ad}** — **${v.carpan}x** XP ve günlük ödül, özel rol ve renk`).join('\n')}\n🚀 **Sunucu takviyecileri** 1.25x XP ve takviye başına 2.500 coin alır.\n\nKendi durumun için \`/vip durum\`.`, R.altin).setImage('attachment://vip.png')] }); });
  if (kanal('kadro')) await dene('Kadro panosu', async () => { const p = await panelBul(kanal('kadro'), ben); if (p) db.ayarYaz(g.id, 'kadro.mesaj', p.id); await require('./yetkili').kadroYenile(g, true); });
  if (db.ayar(g.id, 'market') === null) db.ayarYaz(g.id, 'market', VARSAYILAN_MARKET.map((u, n) => ({ id: `v${n}`, ...u })));
  const mcAdres = mcMod.ayar(g.id).adres, kDurum = kanal('durum');
  if (kDurum && !db.belge.liste(g.id, 'mcpanel').some((p) => g.channels.cache.has(p.kanal))) {
    await dene('Durum paneli', async () => { const p = await panelBul(kDurum, ben); if (p) db.belge.ekle(g.id, 'mcpanel', { kanal: kDurum.id, mesaj: p.id }); else await mcMod.canliPanelKur(g, kDurum); });
  }
  if (g.members.me.roles.highest.position <= oyuncu.position) uyarilar.push('Bot rolü yeni rollerin altında kaldı: Sunucu Ayarları → Roller\'den bot rolünü en üste taşı, yoksa rol veremem.');
  if (rapor.kalan.length) uyarilar.push(`Şu kopyalar silinmedi (içinde üye mesajı var ya da yetkim yetmedi), elle kontrol et: ${rapor.kalan.slice(0, 15).join(', ')}`);

  const ozet = [rapor.olusan.length && `🆕 **${rapor.olusan.length}** yeni oluşturuldu`, rapor.bulunan && `♻️ **${rapor.bulunan}** mevcut kanal/rol tanındı ve kullanıldı`, rapor.silinen.length && `🧹 **${rapor.silinen.length}** kopya ${sifirla ? 'ya da eski kanal ' : ''}silindi`].filter(Boolean);
  const kart = await cizim.bannerKart({ ust: sifirla ? 'KURULUM SIFIRLANDI' : 'KURULUM TAMAMLANDI', baslik: mcMod.ayar(g.id).ad || g.name, alt: rapor.olusan.length ? `${rapor.olusan.length} yeni kanal/rol` : 'Her şey yerli yerinde', logo: true, dosya: 'kurulum' });
  const rcon = require('../core/rcon'), kopru = require('../core/kopru');
  const yanitIcerik = { files: [kart], components: [], embeds: [E(null, `${ozet.join('\n') || '✅ Her şey zaten kuruluydu, değişiklik yapılmadı.'}${rapor.olusan.length ? `\n\n**Oluşturulanlar**\n${rapor.olusan.join(' ').slice(0, 1500)}` : ''}\n\n**Sıradaki adımlar**\n${kopru.hazir() ? '✅ AuraKöprü bağlı: hesap eşleme, oyun sohbeti ve ödüller açık' : rcon.hazir() ? '✅ RCON bağlı: hesap doğrulama ve ödüller açık (oyun sohbeti için AuraKöprü eklentisini kur)' : '➡️ Hesap bağlama için sunucuya **AuraKöprü** eklentisini kur ya da RCON\'u aç (README)'}\n➡️ \`${mcAdres}\` için canlı durum paneli: ${kanal('durum') || '—'}\n➡️ Yetkililerine \`/yetkili ver\` ile rütbe ver\n➡️ Bir şey yolunda gitmezse \`/teşhis\`` +
    (uyarilar.length ? `\n\n**⚠️ Dikkat**\n${uyarilar.map((u) => `• ${u}`).join('\n')}` : ''), uyarilar.length ? R.altin : R.ok).setImage('attachment://kurulum.png')] };
  // Komutun yazıldığı kanal sıfırlamada silinmiş olabilir: yanıt gidemezse özelden gönder
  await i.editReply(yanitIcerik).catch(() => i.user.send(yanitIcerik).catch(() => {}));
}

const sunucuAdi = (g) => require('./minecraft').ayar(g.id).ad;
function yardimEmbed(ctx, kategori) {
  if (!kategori) return E(null, 'Aşağıdaki menüden bir **kategori seç**; o kategorideki tüm komutlar açıklamalarıyla listelenir.\n\n' + Object.entries(KATEGORILER).map(([k, v]) => `**${k}** · ${v.length} komut`).join('\n')).setImage('attachment://yardim.png');
  const satirlar = [];
  for (const ad of KATEGORILER[kategori] || []) {
    const k = ctx.komutlar.get(ad);
    if (k?.menu) continue;
    if (!k) continue;
    const j = k.data.toJSON(), altlar = (j.options || []).filter((o) => o.type === 1 || o.type === 2);
    if (altlar.length) for (const a of altlar) satirlar.push(`\`/${ad} ${a.name}\` — ${a.description}`);
    else satirlar.push(`\`/${ad}\` — ${j.description}`);
  }
  return E(kategori, satirlar.join('\n') || 'Komut yok.').setImage('attachment://yardim.png');
}
const yardimMenu = () => new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('yardim').setPlaceholder('📚 Kategori seç…')
  .addOptions(Object.entries(KATEGORILER).map(([k, v]) => ({ label: k.replace(/^\S+\s/, ''), value: k, emoji: k.split(' ')[0], description: v.map((c) => `/${c}`).join(' ').slice(0, 100) }))));

module.exports = {
  ad: 'genel',
  KATEGORILER,
  komutlar: [
    { data: new SlashCommandBuilder().setName('yardım').setDescription('Tüm komutları kategorilere göre gösterir'),
      calistir: (i, ctx) => i.reply({ embeds: [yardimEmbed(ctx)], components: [yardimMenu()], files: [cizim.yardimKart(sunucuAdi(i.guild), Object.keys(KATEGORILER).length, ctx.komutlar.size)] }) },
    { data: new SlashCommandBuilder().setName('ping').setDescription('Botun gecikmesini gösterir'),
      calistir: (i) => yanit(i, E(null, `🏓 Gecikme: **${Math.max(0, Math.round(i.client.ws.ping))}ms** • Çalışma süresi: **${sureYaz(i.client.uptime)}**`, R.bilgi)) },
    { data: new SlashCommandBuilder().setName('avatar').setDescription('Bir üyenin avatarını gösterir').addUserOption((o) => o.setName('üye').setDescription('Üye')),
      calistir: (i) => { const u = i.options.getUser('üye') || i.user; return yanit(i, E(`${u.username} avatarı`).setImage(u.displayAvatarURL({ size: 1024 }))); } },
    { data: new SlashCommandBuilder().setName('sunucu-bilgi').setDescription('Discord sunucusunun bilgilerini gösterir'),
      calistir: (i) => {
        const g = i.guild, ses = g.voiceStates.cache.filter((v) => v.channelId).size;
        return yanit(i, E(g.name).setThumbnail(g.iconURL({ size: 256 })).addFields(
          { name: 'Üye', value: sayi(g.memberCount), inline: true }, { name: 'Seste', value: String(ses), inline: true }, { name: 'Takviye', value: `${g.premiumSubscriptionCount || 0} (Seviye ${g.premiumTier})`, inline: true },
          { name: 'Kanal', value: String(g.channels.cache.size), inline: true }, { name: 'Rol', value: String(g.roles.cache.size), inline: true }, { name: 'Kuruluş', value: zd(g.createdTimestamp, 'D'), inline: true }));
      } },
    { data: new SlashCommandBuilder().setName('kullanıcı').setDescription('Bir üyenin hesap bilgilerini gösterir').addUserOption((o) => o.setName('üye').setDescription('Üye')),
      calistir: async (i) => {
        const u = i.options.getUser('üye') || i.user, m = await i.guild.members.fetch(u.id).catch(() => null);
        const e = E(u.tag).setThumbnail(u.displayAvatarURL({ size: 256 })).addFields({ name: 'ID', value: u.id, inline: true }, { name: 'Hesap açılış', value: zd(u.createdTimestamp, 'D'), inline: true });
        if (m) e.addFields({ name: 'Sunucuya katılış', value: zd(m.joinedTimestamp, 'D'), inline: true }, { name: 'Minecraft', value: db.uye(i.guild.id, u.id).mc_nick || 'Bağlı değil', inline: true },
          { name: `Roller (${m.roles.cache.size - 1})`, value: m.roles.cache.filter((r) => r.id !== i.guild.id).sort((a, b) => b.position - a.position).first(15).join(' ') || 'Yok' });
        return yanit(i, e);
      } },
    { data: new SlashCommandBuilder().setName('kurulum').setDescription('Tüm kanalları, rolleri ve panelleri tek komutla kurar').setDefaultMemberPermissions(P.Administrator)
        .addStringOption((o) => o.setName('adres').setDescription('Minecraft sunucu adresi (örn: play.sunucun.com)'))
        .addStringOption((o) => o.setName('ad').setDescription('Sunucunun görünen adı').setMaxLength(40))
        .addStringOption((o) => o.setName('tür').setDescription('Sunucu türü').addChoices({ name: 'Java', value: 'java' }, { name: 'Bedrock', value: 'bedrock' }))
        .addBooleanOption((o) => o.setName('sıfırla').setDescription('Kurulumun tüm kanallarını silip baştan kurar (roller ve üye verileri korunur)')),
      calistir: (i) => {
        if (!i.options.getBoolean('sıfırla')) return kurulum(i);
        return i.reply({ flags: 64, embeds: [E('⚠️ Kurulum sıfırlansın mı?', 'Kurulumun oluşturduğu **bütün kanallar ve kategoriler** (kopyaları dahil) silinip baştan kurulacak. Bu kanallardaki **mesaj geçmişi kaybolur**.\n\nRoller, rütbeler, seviye/para verileri ve hesap bağlantıları **korunur**.', R.altin)],
          components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('kurulum:sifirla').setLabel('Evet, sil ve baştan kur').setEmoji('🧨').setStyle(ButtonStyle.Danger), new ButtonBuilder().setCustomId('kurulum:vazgec').setLabel('Vazgeç').setStyle(ButtonStyle.Secondary))] });
      } },
    { data: new SlashCommandBuilder().setName('duyuru').setDescription('Duyuru kanalına resimli duyuru gönderir').setDefaultMemberPermissions(P.ManageGuild)
        .addStringOption((o) => o.setName('başlık').setDescription('Başlık').setRequired(true).setMaxLength(60))
        .addStringOption((o) => o.setName('metin').setDescription('Duyuru metni (satır başı için \\n yaz)').setRequired(true).setMaxLength(1800))
        .addStringOption((o) => o.setName('etiket').setDescription('Kimler etiketlensin').addChoices({ name: 'Kimse', value: 'yok' }, { name: '@everyone', value: 'everyone' }, { name: '@here', value: 'here' }))
        .addBooleanOption((o) => o.setName('oyuna-da').setDescription('Duyuru oyundaki herkese de gönderilsin (RCON gerekir)')),
      calistir: async (i) => {
        const kanal = i.guild.channels.cache.get(db.ayar(i.guild.id, 'kanal.duyuru')) || i.channel, etiket = i.options.getString('etiket') || 'yok';
        await i.deferReply({ flags: 64 });
        const kart = await cizim.bannerKart({ ust: 'DUYURU', baslik: i.options.getString('başlık'), alt: sunucuAdi(i.guild), logo: true, dosya: 'duyuru' });
        await kanal.send({ content: etiket === 'yok' ? undefined : `@${etiket}`, allowedMentions: { parse: etiket === 'yok' ? [] : ['everyone'] }, files: [kart],
          embeds: [E(null, i.options.getString('metin').replaceAll('\\n', '\n'), R.ana).setImage('attachment://duyuru.png').setFooter({ text: `Duyuran: ${i.member.displayName}` }).setTimestamp()] });
        let oyun = '';
        if (i.options.getBoolean('oyuna-da')) {
          const rcon = require('../core/rcon');
          oyun = !rcon.hazir() ? ' ⚠️ RCON ayarlı değil, oyuna gönderilemedi.' : await rcon.tellraw('@a', ['', { text: '\n[DUYURU] ', color: 'green', bold: true }, { text: `${i.options.getString('başlık')}: `, color: 'gold', bold: true }, { text: i.options.getString('metin').replaceAll('\\n', ' ').slice(0, 250), color: 'white' }, { text: '\n' }]).then(() => ' Oyuna da gönderildi.', (e) => ` ⚠️ Oyuna gönderilemedi: ${e.message}`);
        }
        return i.editReply(`Duyuru ${kanal} kanalına gönderildi.${oyun}`);
      } },
    { data: new SlashCommandBuilder().setName('ayar').setDescription('Bot ayarları').setDefaultMemberPermissions(P.ManageGuild)
        .addSubcommand((s) => s.setName('kanal').setDescription('Bir özelliğin kanalını ayarlar (kanal boşsa kapatır)')
          .addStringOption((o) => o.setName('tür').setDescription('Hangi özellik').setRequired(true).addChoices(...Object.entries(KANAL_AYAR).map(([value, name]) => ({ name, value }))))
          .addChannelOption((o) => o.setName('kanal').setDescription('Kanal').addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)))
        .addSubcommand((s) => s.setName('rol').setDescription('Bir özelliğin rolünü ayarlar (rol boşsa kapatır)')
          .addStringOption((o) => o.setName('tür').setDescription('Hangi rol').setRequired(true).addChoices(...Object.entries(ROL_AYAR).map(([value, name]) => ({ name, value }))))
          .addRoleOption((o) => o.setName('rol').setDescription('Rol')))
        .addSubcommand((s) => s.setName('oda-kanalı').setDescription('Girince özel oda açılan ses kanalını ayarlar').addChannelOption((o) => o.setName('kanal').setDescription('Ses kanalı').addChannelTypes(ChannelType.GuildVoice)))
        .addSubcommand((s) => s.setName('mesaj').setDescription('Hoş geldin mesajını ayarlar ({üye} {sunucu} {sayı} kullanılabilir)').addStringOption((o) => o.setName('metin').setDescription('Mesaj metni').setRequired(true).setMaxLength(500)))
        .addSubcommand((s) => s.setName('göster').setDescription('Mevcut ayarları listeler')),
      calistir: (i) => {
        const alt = i.options.getSubcommand(), g = i.guild.id;
        if (alt === 'göster') {
          const k = Object.entries(KANAL_AYAR).map(([a, ad]) => `${ad}: ${db.ayar(g, `kanal.${a}`) ? `<#${db.ayar(g, `kanal.${a}`)}>` : '—'}`);
          const r = Object.entries(ROL_AYAR).map(([a, ad]) => `${ad}: ${db.ayar(g, `rol.${a}`) ? `<@&${db.ayar(g, `rol.${a}`)}>` : '—'}`);
          const mc = require('./minecraft').ayar(g);
          return yanit(i, E('⚙️ Ayarlar', [`**Minecraft:** ${mc.adres ? `\`${mc.adres}\` (${mc.tur || 'java'})` : '— (`/mc ayarla`)'}`, `**Oda oluşturma kanalı:** ${db.ayar(g, 'ses.olustur') ? `<#${db.ayar(g, 'ses.olustur')}>` : '—'}`, '', ...k, '', ...r].join('\n'), R.bilgi), true);
        }
        if (alt === 'mesaj') { db.ayarYaz(g, 'hosgeldin.mesaj', i.options.getString('metin')); return tamam(i, 'Hoş geldin mesajı güncellendi.', true); }
        if (alt === 'oda-kanalı') { const k = i.options.getChannel('kanal'); db.ayarYaz(g, 'ses.olustur', k?.id ?? null); return tamam(i, k ? `${k} kanalına giren herkese özel oda açılacak.` : 'Özel oda sistemi kapatıldı.', true); }
        const hedef = alt === 'rol' ? i.options.getRole('rol') : i.options.getChannel('kanal');
        db.ayarYaz(g, `${alt}.${i.options.getString('tür')}`, hedef?.id ?? null);
        return tamam(i, hedef ? `Ayarlandı → ${hedef}` : 'Ayar kapatıldı.', true);
      } },
    { data: new SlashCommandBuilder().setName('teşhis').setDescription('Botun neden çalışmadığını kontrol eder: komutlar, yetkiler, Minecraft, RCON').setDefaultMemberPermissions(P.ManageGuild),
      calistir: async (i, ctx) => {
        await i.deferReply({ flags: 64 });
        const config = require('../core/config'), rcon = require('../core/rcon'), mc = require('./minecraft');
        const satir = [], ok = (v) => (v ? '✅' : '❌');
        // Komutlar
        const kayitli = await i.guild.commands.fetch().catch(() => null);
        satir.push(`${ok(kayitli?.size === ctx.komutlar.size)} **Komutlar:** ${kayitli ? `${kayitli.size}/${ctx.komutlar.size} kayıtlı` : 'okunamadı'}${config.guildId && config.guildId !== i.guild.id ? `\n   ⚠️ .env içindeki GUILD_ID (${config.guildId}) bu sunucunun ID'si değil (${i.guild.id}). Düzeltip botu yeniden başlat.` : ''}`);
        // Yetkiler
        const ben = i.guild.members.me;
        const GEREK = [[P.Administrator, 'Yönetici'], [P.ManageChannels, 'Kanalları Yönet'], [P.ManageRoles, 'Rolleri Yönet'], [P.MoveMembers, 'Üyeleri Taşı'], [P.ModerateMembers, 'Üyelere Zaman Aşımı'], [P.BanMembers, 'Üyeleri Yasakla'], [P.ManageMessages, 'Mesajları Yönet'], [P.EmbedLinks, 'Bağlantı Yerleştir'], [P.AttachFiles, 'Dosya Ekle']];
        const eksik = ben.permissions.has(P.Administrator) ? [] : GEREK.slice(1).filter(([f]) => !ben.permissions.has(f)).map(([, ad]) => ad);
        satir.push(`${ok(!eksik.length)} **Bot yetkileri:** ${eksik.length ? `eksik → ${eksik.join(', ')}` : 'tamam'}`);
        const ustRoller = i.guild.roles.cache.filter((r) => r.position > ben.roles.highest.position && !r.managed).size;
        satir.push(`${ok(ustRoller === 0)} **Bot rolünün sırası:** ${ustRoller ? `${ustRoller} rol botun üstünde. Sunucu Ayarları → Roller'den bot rolünü en üste sürükle.` : 'en üstte'}`);
        // Kanal yetkisi
        const buKanal = i.channel?.permissionsFor?.(ben);
        if (buKanal) satir.push(`${ok(buKanal.has(P.SendMessages) && buKanal.has(P.EmbedLinks) && buKanal.has(P.AttachFiles))} **Bu kanal:** ${buKanal.has(P.SendMessages) && buKanal.has(P.EmbedLinks) && buKanal.has(P.AttachFiles) ? 'mesaj, bağlantı ve dosya gönderebiliyorum' : 'bu kanalda mesaj/dosya gönderme iznim eksik'}`);
        // Minecraft
        const a = mc.ayar(i.guild.id);
        mc.onbellekSil(i.guild.id);
        const d = await mc.durumAl(i.guild, true);
        satir.push(`${ok(d.acik)} **Minecraft (${a.adres}):** ${d.acik ? `açık, ${d.oyuncu}/${d.max} oyuncu${d.kaynak === 'rcon' ? ' (RCON üzerinden; ping atılamadı)' : ''}` : `ulaşılamadı → ${d.sebep}\n   Bot ile Minecraft aynı bilgisayardaysa .env'e \`MC_SORGU_ADRES=127.0.0.1:25565\` yaz. Değilse adresin ve portun doğru, sunucunun açık olduğundan emin ol.`}`);
        // AuraKöprü
        const kopru = require('../core/kopru');
        if (!kopru.hazir()) satir.push('⚠️ **AuraKöprü eklentisi:** bağlı değil → oyun sohbeti köprüsü, giriş/çıkış bildirimleri ve `/bagla` kodu kapalı. README → "Sunucuyla bağlantı"');
        else { const r = await kopru.durum().then((d) => `bağlı • ${d.oyuncular.length}/${d.max} oyuncu • eklenti v${d.eklenti}`, (e) => `❌ ${e.message}`); satir.push(`${r.startsWith('❌') ? '❌' : '✅'} **AuraKöprü (${config.kopru.url}):** ${r.replace(/^❌ /, '')}`); }
        // RCON
        if (!rcon.rconHazir()) satir.push(kopru.hazir() ? 'ℹ️ **RCON:** ayarlı değil; konsol komutları AuraKöprü üzerinden gidiyor (komut çıktısı görünmez, gerisi tamam)' : '⚠️ **RCON:** ayarlı değil → hesap doğrulama, oyun içi ödül ve oyun yönetimi kapalı. `.env` → `MC_RCON_HOST`, `MC_RCON_PASSWORD`');
        else {
          const r = await rcon.calistir('list').then(() => null, (e) => e.message);
          satir.push(`${ok(!r)} **RCON (${config.rcon.host}:${config.rcon.port}):** ${r || 'bağlantı çalışıyor'}`);
        }
        satir.push(`${ok(i.guild.channels.cache.has(db.ayar(i.guild.id, 'kanal.log')))} **Kurulum:** ${i.guild.channels.cache.has(db.ayar(i.guild.id, 'kanal.log')) ? 'yapılmış' : 'yapılmamış → `/kurulum` yaz'}`);
        const sorunlu = satir.filter((x) => x.startsWith('❌')).length;
        return i.editReply({ embeds: [E(`🩺 Teşhis — ${sorunlu ? `${sorunlu} sorun bulundu` : 'her şey yolunda'}`, satir.join('\n\n'), sorunlu ? R.altin : R.ok).setFooter({ text: `Discord gecikmesi ${Math.round(i.client.ws.ping)}ms • Node ${process.versions.node}` })] });
      } },
    { data: new SlashCommandBuilder().setName('nabız').setDescription('Sunucunun son 24 saatlik aktivite grafiğini gösterir'),
      calistir: (i) => {
        const v = db.aktiviteSon(i.guild.id, 24);
        const ciz = (alan) => { const mx = Math.max(1, ...v.map((x) => x[alan])); return v.map((x) => ' ▁▂▃▄▅▆▇█'[Math.ceil((x[alan] / mx) * 8)]).join(''); };
        const top = (alan) => v.reduce((a, x) => a + x[alan], 0);
        const zirve = v.reduce((a, x) => (x.mesaj + x.ses > a.mesaj + a.ses ? x : a), v[0]);
        return yanit(i, E('💓 Sunucu Nabzı — son 24 saat', `💬 Mesaj (${sayi(top('mesaj'))})\n\`${ciz('mesaj')}\`\n🎙️ Ses dakikası (${sayi(top('ses'))})\n\`${ciz('ses')}\`\n\nEn hareketli saat: ${zd(zirve.saat * 3600000, 't')}`, R.bilgi));
      } },
  ],
  bilesenler: {
    yardim: (i, _a, ctx) => i.update({ embeds: [yardimEmbed(ctx, i.values[0])], components: [yardimMenu()] }),
    kurulum: async (i, [islem]) => {
      if (!i.memberPermissions.has(P.Administrator)) return hata(i, 'Bunun için **Yönetici** izni gerekir.');
      if (islem === 'vazgec') return i.update({ embeds: [E(null, 'Sıfırlama iptal edildi.', R.gri)], components: [] });
      await i.update({ embeds: [E(null, '🧨 Sıfırlanıyor… Bu birkaç dakika sürebilir. Bitince sonuç burada (kanal silinirse özel mesajla) görünecek.', R.altin)], components: [] });
      i.deferred = true;
      return kurulum(i, { sifirla: true });
    },
  },
  olaylar: { messageCreate: (m) => { if (m.guild && !m.author?.bot) db.aktivite(m.guild.id, 'mesaj'); } },
  RUTBELER,
};
