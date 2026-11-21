// Discord'a bağlanmadan çalışan testler (sahte sunucu, sahte Minecraft ve RCON sunucularıyla):  npm test
process.env.DB_PATH = ':memory:';
process.env.KADRO_GECIKME_MS = '30';
const assert = require('node:assert/strict');
const dgram = require('node:dgram');
const net = require('node:net');
const { MessageFlags, Collection, PermissionFlagsBits: P, ChannelType } = require('discord.js');
const config = require('../src/core/config');
const { modulleriYukle, komutlariKaydet, etkilesimIsle } = require('../src/index');
const db = require('../src/core/db');
const oyuncu = require('../src/core/oyuncu');
const util = require('../src/core/util');
const sorgu = require('../src/core/sorgu');
const rcon = require('../src/core/rcon');
const cizim = require('../src/core/cizim');

let gecen = 0, sayac = 1000;
const test = async (ad, fn) => { try { await fn(); gecen++; console.log('  ✓', ad); } catch (e) { console.error('  ✗', ad, '\n', e); process.exitCode = 1; } };
const png = (ek) => { const b = ek.attachment ?? ek; assert.ok(Buffer.isBuffer(b) && b.length > 3000 && b.subarray(1, 4).toString() === 'PNG', 'geçerli PNG değil'); };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Sahte Discord ----------
function sahteKanal(guild, veri) {
  const k = { id: String(++sayac), createdTimestamp: Date.now() + sayac, setParent: async (p) => { k.parentId = p.id || p; }, name: veri.name, type: veri.type ?? ChannelType.GuildText, parentId: veri.parent || null, guild, userLimit: veri.userLimit || 0, gonderilen: [], silindi: false, members: new Collection(),
    children: { cache: { get size() { return guild.channels.cache.filter((c) => c.parentId === k.id).size; } } },
    permissionOverwrites: { cache: new Collection(),
      edit: async (hedef, izin) => { const id = hedef.id || hedef, o = k.permissionOverwrites.cache.get(id) || { izin: {} }; Object.assign(o.izin, izin); for (const [ad, v] of Object.entries(izin)) if (v === null) delete o.izin[ad]; o.deny = { has: (f) => Object.entries(o.izin).some(([ad, v]) => v === false && P[ad] === f) }; k.permissionOverwrites.cache.set(id, o); },
      delete: async (id) => { k.permissionOverwrites.cache.delete(id); } },
    isVoiceBased: () => k.type === ChannelType.GuildVoice, isTextBased: () => true,
    send: async (p) => { const m = { id: String(++sayac), zaman: Date.now() + sayac, ...p }; k.gonderilen.push(m); return m; },
    client: { user: { id: 'bot' } }, webhooklar: [],
    fetchWebhooks: async () => new Collection(k.webhooklar.map((w) => [w.id, w])),
    createWebhook: async (v) => { const w = { id: String(++sayac), name: v.name, owner: { id: 'bot' }, gonderilen: [], send: async (p) => { w.gonderilen.push(p); } }; k.webhooklar.push(w); return w; },
    createInvite: async () => ({ url: 'https://discord.gg/aura123' }),
    messages: { edit: async (id, p) => { k.gonderilen.push({ duzenle: id, ...p }); }, delete: async () => {},
      // Kanalın mesajları: botun gönderdikleri + testte eklenen üye mesajları
      fetch: async () => new Collection(k.gonderilen.filter((m) => !m.duzenle && !m.silindi).map((m) => [m.id, { ...m, author: m.author || { id: 'bot', bot: true }, components: m.components || [], attachments: new Collection((m.files || []).map((f, n) => [String(n), f])), createdTimestamp: m.zaman, delete: async () => { m.silindi = true; } }])) },
    setName: async (n) => { k.name = n; }, setUserLimit: async (n) => { k.userLimit = n; }, setRateLimitPerUser: async () => {},
    delete: async () => { k.silindi = true; guild.channels.cache.delete(k.id); }, toString: () => `<#${k.id}>` };
  for (const o of veri.permissionOverwrites || []) { assert.ok(o.type !== undefined || o.id === guild.id, 'izin türü belirtilmeli'); k.permissionOverwrites.cache.set(o.id, { izin: {}, deny: { has: (f) => (o.deny || []).includes(f) } }); }
  guild.channels.cache.set(k.id, k);
  return k;
}
function sahteSunucu(id = 'g1') {
  const g = { id, name: 'Test Sunucusu', memberCount: 42, afkChannelId: null, ownerId: 'sahip', iconURL: () => null, premiumTier: 0, createdTimestamp: Date.now(), voiceStates: { cache: new Collection() },
    roles: { cache: new Collection() }, channels: { cache: new Collection() }, members: { cache: new Collection() }, client: null };
  g.roles.create = async (v) => { const r = { id: String(++sayac), name: v.name, position: 1, managed: false, editable: true, permissions: { has: () => false }, delete: async () => { g.roles.cache.delete(r.id); }, toString: () => `<@&${r.id}>` }; g.roles.cache.set(r.id, r); return r; };
  g.roles.everyone = { id };
  g.yasakli = new Set();
  g.members.ban = async (uid) => { g.yasakli.add(uid.id || uid); };
  g.members.unban = async (uid) => { if (!g.yasakli.delete(uid)) throw new Error('Unknown Ban'); };
  g.channels.create = async (v) => sahteKanal(g, v);
  g.members.fetch = async (a) => (typeof a === 'string' ? g.members.cache.get(a) ?? null : new Collection([...g.members.cache].filter(([k]) => !a?.user || a.user.includes(k))));
  g.members.me = sahteUye(g, 'bot', { yetkili: true, bot: true });
  g.members.me.roles.highest = { position: 100 };
  return g;
}
function sahteUye(guild, id, { yetkili = false, bot = false } = {}) {
  const user = { id, bot, username: `kullanici_${id}`, tag: `kullanici_${id}`, createdTimestamp: Date.now() - 1e10, displayAvatarURL: () => null, toString: () => `<@${id}>`, send: async (p) => { m.dm.push(p); } };
  const m = { id, user, guild, displayName: `Üye ${id}`, moderatable: true, manageable: true, kickable: true, timeout: async (ms) => { m.susturma = ms; }, kick: async () => { m.atildi = true; }, displayHexColor: '#000000', joinedTimestamp: Date.now(), dm: [], displayAvatarURL: () => null, toString: () => `<@${id}>`, send: user.send,
    permissions: { has: () => yetkili }, roles: { cache: new Collection(), highest: { position: 1 }, add: async (r) => { for (const x of [].concat(r)) m.roles.cache.set(x.id || x, true); }, remove: async (r) => { for (const x of [].concat(r)) m.roles.cache.delete(x.id || x); } },
    voice: { channelId: null, get channel() { return guild.channels.cache.get(m.voice.channelId) || null; },
      setChannel: async (k) => { guild.channels.cache.get(m.voice.channelId)?.members.delete(id); m.voice.channelId = k.id; k.members.set(id, m); },
      disconnect: async () => { guild.channels.cache.get(m.voice.channelId)?.members.delete(id); m.voice.channelId = null; } } };
  guild.members.cache.set(id, m);
  return m;
}
function etkilesim(guild, member, { komut = null, alt = null, secenek = {}, kanal = null, degerler = null, alanlar = null, tur = 'komut' } = {}) {
  const yanitlar = [], al = (ad) => secenek[ad] ?? null;
  const i = { commandName: komut, id: String(++sayac), guild, member, user: member.user, channel: kanal, channelId: kanal?.id ?? 'yok', yanitlar, replied: false, deferred: false, modal: null, values: degerler, message: { embeds: [] },
    client: { ws: { ping: 42 }, uptime: 1000, user: { id: 'bot' }, users: { fetch: async (id) => guild.members.cache.get(id)?.user ?? null }, channels: guild.channels },
    memberPermissions: { has: () => member.permissions.has() }, members: degerler ? new Collection(degerler.map((d) => [d, guild.members.cache.get(d)])) : null,
    fields: { getTextInputValue: (ad) => alanlar?.[ad] ?? '' },
    isModalSubmit: () => tur === 'modal', isUserSelectMenu: () => tur === 'uyesec', isMessageComponent: () => tur !== 'komut' && tur !== 'modal',
    options: { getSubcommand: () => alt, getString: al, getInteger: al, getBoolean: al, getUser: (ad) => (secenek[ad] ? guild.members.cache.get(secenek[ad])?.user ?? sahteUye(guild, secenek[ad]).user : null), getMember: (ad) => guild.members.cache.get(secenek[ad]) ?? null, getRole: al, getChannel: al, getAttachment: al, getFocused: () => '' },
    reply: async (p) => { i.replied = true; yanitlar.push(p); }, editReply: async (p) => { yanitlar.push(p); return { id: 'm' + i.id }; }, followUp: async (p) => { yanitlar.push(p); },
    deferReply: async () => { i.deferred = true; }, fetchReply: async () => ({ id: 'm' + i.id }), update: async (p) => { yanitlar.push(p); }, deferUpdate: async () => { i.deferred = true; }, showModal: async (m) => { i.modal = m; } };
  return i;
}
const duzMetin = (i) => JSON.stringify(i.yanitlar.map((p) => (typeof p === 'string' ? p : [p.content, ...(p.embeds || []).map((e) => e.toJSON?.() ?? e)])));
const hataMi = (i) => i.yanitlar.some((p) => p.flags === MessageFlags.Ephemeral && JSON.stringify(p.embeds?.[0]?.toJSON?.() ?? '').includes('❌'));

(async () => {
  const y = modulleriYukle();
  const guild = sahteSunucu(), G = guild.id;
  const ctx = { ...y, db, config, client: { guilds: { cache: new Collection([[G, guild]]) }, channels: guild.channels, user: { setActivity: () => {} } } };
  const kos = async (komut, uye, ayar = {}) => { const i = etkilesim(guild, uye, { komut, ...ayar }); await y.komutlar.get(komut).calistir(i, ctx); return i; };
  const bas = async (onek, arg, uye, ayar = {}) => { const i = etkilesim(guild, uye, { tur: 'buton', ...ayar }); await y.bilesenler.get(onek)(i, arg, ctx); return i; };
  const olay = (ad, modul) => y.olaylar.get(ad).find((d) => d.modul === modul).fn;
  const yonetici = sahteUye(guild, 'admin', { yetkili: true }), ali = sahteUye(guild, 'ali'), veli = sahteUye(guild, 'veli');

  console.log('Yapı');
  await test('tüm komutlar Discord şemasına uygun, yardım menüsü eksiksiz', () => {
    const veri = [...y.komutlar.values()].map((k) => k.data.toJSON());
    assert.ok(veri.length >= 50 && veri.length <= 100);
    for (const k of veri.filter((x) => (x.type ?? 1) === 1)) assert.ok(k.description.length <= 100 && /^[-_'\p{L}\p{N}]{1,32}$/u.test(k.name), k.name);
    assert.ok(veri.some((x) => x.type === 3), 'mesaja sağ tık menüsü var');
    const liste = Object.values(require('../src/modules/genel').KATEGORILER).flat();
    for (const ad of liste) assert.ok(y.komutlar.has(ad), `yardımda olup olmayan komut: ${ad}`);
    for (const [ad, k] of y.komutlar) if (!k.menu) assert.ok(liste.includes(ad), `yardımda eksik: ${ad}`);
  });
  await test('logo ve tüm kartlar çizilir (emoji ve uzun adlar dahil)', async () => {
    png(cizim.logoDosya(256));
    png(await cizim.sunucuKart({ ad: '🔥 Çok Uzun Bir Sunucu Adı Şğüöçİ', adres: 'play.x.com', motd: 'motd', oyuncu: 5, max: 100, surum: 'Paper 1.21', ping: 30, rekor: 9, liste: ['a', 'b'] }));
    png(await cizim.sunucuKart({ ad: 'X', adres: 'play.x.com', acik: false, sebep: 'Sunucu yanıt vermedi.' }));
    png(await cizim.odaKart({ ad: 'oda', sahip: '😀', kisi: 2, limit: 5, kilitli: true, gizli: true }));
    png(await cizim.muzikKart({ baslik: 'Şarkı', kanal: 'Sanatçı', sure: 200, isteyen: 'x', sira: 2 }));
    png(await cizim.bannerKart({ ust: 'DUYURU', baslik: 'Başlık', alt: 'alt', logo: true })); png(cizim.yardimKart('Sunucu', 9, 61));
  });

  console.log('Başlangıç ve teşhis');
  await test('komutlar sunucuya kaydedilir, eski global komutlar silinir; GUILD_ID yanlışsa yine de kaydedilir', async () => {
    const kayit = [], g1 = { id: 'a', name: 'A', commands: { set: async (v) => kayit.push(['a', v.length]) } }, g2 = { id: 'b', name: 'B', commands: { set: async () => { throw Object.assign(new Error('Missing Access'), { code: 50001 }); } } };
    let globalSilindi = false;
    const client = { guilds: { cache: new Collection([['a', g1], ['b', g2]]) }, application: { commands: { fetch: async () => new Collection([['x', {}]]), set: async (v) => { globalSilindi = v.length === 0; } } } };
    const hatalar = [], ce = console.error, cl = console.log; console.error = (...a) => hatalar.push(a.join(' ')); console.log = () => {};
    try { config.guildId = 'yanlis'; await komutlariKaydet(client, [{}, {}]); } finally { config.guildId = ''; console.error = ce; console.log = cl; }
    assert.ok(globalSilindi, 'eski global komutlar silinmeli'); assert.deepEqual(kayit, [['a', 2]]);
    assert.ok(hatalar.some((h) => /GUILD_ID .*botun bulunduğu sunuculardan biri değil/.test(h))); assert.ok(hatalar.some((h) => /applications.commands/.test(h)), 'yetki hatasında ne yapılacağı yazılmalı');
  });
  await test('eski sürümden kalan komut ve butonlar sessiz kalmaz, açıklamalı yanıt verir', async () => {
    const i = etkilesim(guild, ali, { komut: 'kamp' });
    Object.assign(i, { isChatInputCommand: () => true, isAutocomplete: () => false, inGuild: () => true, isRepliable: () => true });
    await etkilesimIsle(i, ctx); assert.ok(hataMi(i)); assert.match(duzMetin(i), /eski bir sürümden/);
    const b = etkilesim(guild, ali, { tur: 'buton' }); Object.assign(b, { customId: 'faceit:x', isChatInputCommand: () => false, isAutocomplete: () => false, isRepliable: () => true });
    await etkilesimIsle(b, ctx); assert.ok(hataMi(b));
  });

  console.log('Kurulum');
  await test('/kurulum roller, kategoriler, kanallar ve panelleri kurar; ikinci kez çalışınca tekrar oluşturmaz', async () => {
    assert.deepEqual([config.sunucu.ad, config.sunucu.adres], ['AuraCraft', 'auracraft.net.tr'], 'varsayılan sunucu AuraCraft');
    const i = await kos('kurulum', yonetici, { secenek: { adres: '127.0.0.1:1' } }); // testte gerçek sunucuya bağlanma
    assert.equal(require('../src/modules/minecraft').ayar(G).ad, 'AuraCraft');
    assert.ok(!hataMi(i)); png(i.yanitlar[0].files[0]);
    assert.equal(Object.keys(db.ayar(G, 'yetki.roller')).length, 6); assert.equal(Object.keys(db.ayar(G, 'vip.roller')).length, 4); assert.ok(guild.roles.cache.has(db.ayar(G, 'rol.gorevde')));
    for (const a of ['kanal.oyunSohbet', 'kanal.kadro', 'kanal.vip', 'kanal.yetkiliBasvuruPanel', 'kanal.yetkiliBasvuru', 'kanal.sikayet', 'kanal.yetkiliDuyuru', 'kanal.yetkiliSohbet', 'ses.toplanti', 'kanal.hesap', 'kanal.kurallar', 'kanal.duyuru', 'kanal.durum', 'kanal.hosgeldin', 'kanal.log', 'kanal.basvuru', 'kanal.destek', 'kanal.seviye', 'ses.olustur', 'kategori.ticket']) assert.ok(guild.channels.cache.has(db.ayar(G, a)), a);
    for (const a of ['rol.bagli', 'rol.oyuncu', 'rol.uye', 'rol.destek', 'rol.jail']) assert.ok(guild.roles.cache.has(db.ayar(G, a)), a);
    assert.equal(Object.keys(db.ayar(G, 'seviyeRolleri')).length, 6);
    const panel = (a) => guild.channels.cache.get(db.ayar(G, a)).gonderilen;
    assert.equal(panel('kanal.hesap').length, 1); assert.equal(panel('kanal.hesap')[0].components[0].components.length, 3); assert.ok(db.ayar(G, 'market').some((u) => u.komut), 'hazır oyun içi market ürünleri');
    assert.equal(panel('kanal.kurallar').length, 1); assert.equal(panel('kanal.destek')[0].components[0].components[0].options.length, 5); assert.equal(panel('kanal.basvuruPanel').length, 1);
    const kanalSayisi = guild.channels.cache.size, rolSayisi = guild.roles.cache.size;
    await kos('kurulum', yonetici);
    assert.equal(guild.channels.cache.size, kanalSayisi); assert.equal(guild.roles.cache.size, rolSayisi); assert.equal(panel('kanal.kurallar').length, 1);
  });
  const panelSayisi = (a) => guild.channels.cache.get(db.ayar(G, a)).gonderilen.filter((m) => !m.duzenle && !m.silindi && (m.components?.length || m.files?.length)).length;
  await test('veritabanı silinse bile (yeni klasör) kurulum mevcut kanal ve rolleri adından tanır; kopya ya da tekrar panel yok', async () => {
    const anahtarlar = db.sql.prepare("SELECT anahtar, deger FROM ayar WHERE guild=? AND (anahtar LIKE 'kanal.%' OR anahtar LIKE 'kategori.%' OR anahtar LIKE 'ses.%' OR anahtar LIKE 'rol.%' OR anahtar IN ('yetki.roller','vip.roller','seviyeRolleri','kadro.mesaj'))").all(G);
    const once = Object.fromEntries(anahtarlar.map((x) => [x.anahtar, x.deger]));
    db.sql.prepare("DELETE FROM ayar WHERE guild=? AND (anahtar LIKE 'kanal.%' OR anahtar LIKE 'kategori.%' OR anahtar LIKE 'ses.%' OR anahtar LIKE 'rol.%' OR anahtar IN ('yetki.roller','vip.roller','seviyeRolleri','kadro.mesaj'))").run(G);
    for (const p of db.belge.liste(G, 'mcpanel')) db.belge.sil(p.id);
    const kanalSay = guild.channels.cache.size, rolSay = guild.roles.cache.size;
    const i = await kos('kurulum', yonetici);
    assert.equal(guild.channels.cache.size, kanalSay, 'kanal kopyası oluşmamalı'); assert.equal(guild.roles.cache.size, rolSay, 'rol kopyası oluşmamalı');
    for (const [a, d] of Object.entries(once)) assert.equal(db.sql.prepare('SELECT deger FROM ayar WHERE guild=? AND anahtar=?').get(G, a)?.deger, d, `${a} aynı öğeye bağlanmalı`);
    for (const a of ['kanal.kurallar', 'kanal.destek', 'kanal.hesap', 'kanal.basvuruPanel', 'kanal.vip', 'kanal.yetkiliBasvuruPanel', 'kanal.kadro']) assert.equal(panelSayisi(a), 1, `${a} paneli tekrarlanmamalı`);
    assert.match(duzMetin(i), /mevcut kanal\/rol tanındı/);
  });
  await test('önceki kurulumlardan kalan kopyalar temizlenir: boş kopya kanal ve rol silinir, rol üyeleri aktarılır, üye mesajı olan kanal korunur', async () => {
    const bilgi = db.ayar(G, 'kategori.bilgi'), topluluk = db.ayar(G, 'kategori.topluluk');
    const kopyaKurallar = await guild.channels.create({ name: '📜・kurallar', type: ChannelType.GuildText, parent: bilgi });
    await kopyaKurallar.send({ components: [{}], content: 'eski panel' });
    const kopyaSohbet = await guild.channels.create({ name: '💬・sohbet', type: ChannelType.GuildText, parent: topluluk });
    kopyaSohbet.gonderilen.push({ id: 'u1', zaman: Date.now(), content: 'selam', author: { id: 'veli', bot: false } });
    const kopyaKategori = await guild.channels.create({ name: '🔊 SES', type: ChannelType.GuildCategory });
    const kopyaRol = await guild.roles.create({ name: 'Üye' }); await veli.roles.add(kopyaRol.id);
    const i = await kos('kurulum', yonetici);
    assert.ok(!guild.channels.cache.has(kopyaKurallar.id), 'boş kopya kanal silinir'); assert.ok(!guild.channels.cache.has(kopyaKategori.id), 'boş kopya kategori silinir');
    assert.ok(guild.channels.cache.has(kopyaSohbet.id), 'üye mesajı olan kopya korunur'); assert.match(duzMetin(i), /elle kontrol et/);
    assert.ok(!guild.roles.cache.has(kopyaRol.id), 'kopya rol silinir'); assert.ok(veli.roles.cache.has(db.ayar(G, 'rol.uye')), 'kopya rolün üyesi asıl role aktarılır');
  });
  await test('sıfırla: onay ister; onaylanınca kanallar silinip baştan kurulur, roller korunur', async () => {
    const eskiKurallar = db.ayar(G, 'kanal.kurallar'), eskiRol = db.ayar(G, 'rol.uye');
    const s = await kos('kurulum', yonetici, { secenek: { sıfırla: true } });
    assert.equal(s.yanitlar[0].components[0].components.length, 2, 'onay butonları');
    assert.equal(db.ayar(G, 'kanal.kurallar'), eskiKurallar, 'onay olmadan hiçbir şey silinmez');
    assert.ok(hataMi(await bas('kurulum', ['sifirla'], ali)), 'yönetici olmayan sıfırlayamaz');
    const b = await bas('kurulum', ['sifirla'], yonetici);
    assert.notEqual(db.ayar(G, 'kanal.kurallar'), eskiKurallar); assert.ok(!guild.channels.cache.has(eskiKurallar));
    assert.equal(db.ayar(G, 'rol.uye'), eskiRol, 'roller korunur');
    assert.equal([...guild.channels.cache.values()].filter((c) => c.name === '💬・sohbet').length, 1, 'kopyalar dahil temizlenir');
    assert.equal(panelSayisi('kanal.kurallar'), 1); assert.match(duzMetin(b), /SIFIRLANDI|yeni oluşturuldu/);
  });
  await test('kuralları kabul et butonu Üye rolünü verir', async () => {
    await bas('kural', ['kabul'], ali);
    assert.ok(ali.roles.cache.has(db.ayar(G, 'rol.uye')));
  });

  console.log('Özel odalar');
  const olusturKanal = guild.channels.cache.get(db.ayar(G, 'ses.olustur'));
  const sesOlay = olay('voiceStateUpdate', 'sesoda');
  const gir = async (uye, kanal) => { const eskiId = uye.voice.channelId; guild.channels.cache.get(eskiId)?.members.delete(uye.id); uye.voice.channelId = kanal?.id ?? null; kanal?.members.set(uye.id, uye); await sesOlay({ id: uye.id, channelId: eskiId, channel: guild.channels.cache.get(eskiId), guild }, { id: uye.id, channelId: uye.voice.channelId, channel: kanal, member: uye, guild }); };
  let oda;
  await test('oluşturma kanalına giren üyeye oda açılır, taşınır ve resimli panel gönderilir', async () => {
    await gir(ali, olusturKanal);
    const kayit = db.belge.liste(G, 'oda'); assert.equal(kayit.length, 1);
    oda = guild.channels.cache.get(kayit[0].ref);
    assert.ok(oda && oda.type === ChannelType.GuildVoice); assert.equal(oda.parentId, olusturKanal.parentId); assert.equal(ali.voice.channelId, oda.id); assert.equal(kayit[0].sahip, 'ali');
    assert.equal(oda.gonderilen.length, 1); png(oda.gonderilen[0].files[0]); assert.equal(oda.gonderilen[0].components.length, 4); assert.ok(db.belge.al(kayit[0].id).panel);
    assert.equal(olusturKanal.members.size, 0, 'üye oluşturma kanalında kalmamalı');
  });
  await test('panel: kilitle, limit, isim, izin ver, at; sahibi olmayan yönetemez', async () => {
    await gir(veli, oda);
    assert.ok(hataMi(await bas('oda', ['kilit'], veli, { kanal: oda })), 'sahibi olmayan kilitleyemez');
    await bas('oda', ['kilit'], ali, { kanal: oda }); assert.ok(oda.permissionOverwrites.cache.get(G).deny.has(P.Connect));
    await bas('oda', ['kilit'], ali, { kanal: oda }); assert.ok(!oda.permissionOverwrites.cache.get(G).deny.has(P.Connect));
    const m = await bas('oda', ['limit'], ali, { kanal: oda }); assert.ok(m.modal, 'limit butonu form açar');
    await bas('oda', ['limit'], ali, { kanal: oda, tur: 'modal', alanlar: { deger: '4' } }); assert.equal(oda.userLimit, 4);
    await bas('oda', ['isim'], ali, { kanal: oda, tur: 'modal', alanlar: { deger: 'Elmas Madeni' } }); assert.equal(oda.name, '🔊 Elmas Madeni');
    const can = sahteUye(guild, 'can');
    await bas('oda', ['izin'], ali, { kanal: oda, tur: 'uyesec', degerler: ['can'] }); assert.equal(oda.permissionOverwrites.cache.get('can').izin.Connect, true);
    await bas('oda', ['at'], ali, { kanal: oda, tur: 'uyesec', degerler: ['veli'] }); assert.equal(veli.voice.channelId, null); assert.equal(oda.permissionOverwrites.cache.get('veli').izin.Connect, false);
  });
  await test('sahip çıkınca oda sıradaki kişiye geçer; oda boşalınca silinir', async () => {
    const can = guild.members.cache.get('can');
    await gir(can, oda); await gir(ali, null);
    assert.equal(db.belge.ref('oda', oda.id).sahip, 'can'); assert.ok(!oda.silindi);
    await gir(can, null);
    assert.ok(oda.silindi); assert.equal(db.belge.liste(G, 'oda').length, 0);
  });
  await test('bot yetkisi eksikse oda açılmaz, sebep kayıt kanalına yazılır', async () => {
    guild.members.me.permissions.has = (izin) => izin !== P.MoveMembers;
    sahteUye(guild, 'eda'); await bekle(1);
    await gir(guild.members.cache.get('eda'), olusturKanal);
    assert.equal(db.belge.liste(G, 'oda').length, 0);
    assert.match(JSON.stringify(guild.channels.cache.get(db.ayar(G, 'kanal.log')).gonderilen.at(-1).embeds[0].toJSON()), /Üyeleri Taşı/);
    guild.members.me.permissions.has = () => true;
  });

  console.log('Minecraft');
  const vi = (n) => { const d = []; do { let b = n & 0x7f; n >>>= 7; if (n) b |= 0x80; d.push(b); } while (n); return Buffer.from(d); };
  const javaSrv = net.createServer((c) => { c.on('error', () => {}); c.once('data', () => { const j = Buffer.from(JSON.stringify({ version: { name: 'Paper 1.21.4' }, players: { online: 37, max: 200, sample: [{ name: 'Steve' }, { name: '§cGeçersiz ad!' }] }, description: { text: '§aHoş ', extra: [{ text: 'geldin' }] } })); const g = Buffer.concat([vi(0), vi(j.length), j]); c.write(Buffer.concat([vi(g.length), g])); }); });
  await new Promise((r) => javaSrv.listen(0, '127.0.0.1', r));
  const javaAdres = `127.0.0.1:${javaSrv.address().port}`;
  await test('Java sunucu pingi', async () => {
    const v = await sorgu.java(javaAdres);
    assert.deepEqual([v.motd, v.surum, v.oyuncu, v.max, v.liste], ['Hoş geldin', 'Paper 1.21.4', 37, 200, ['Steve']]);
  });
  await test('Bedrock sunucu pingi', async () => {
    const s = dgram.createSocket('udp4');
    s.on('message', (b, r) => { const metin = Buffer.from('MCPE;§bBedrock Sunucu;712;1.21.50;12;60;123;Dünya;Survival;1;19132;19133;'); const bas = Buffer.alloc(35); bas[0] = 0x1c; bas.writeUInt16BE(metin.length, 33); s.send(Buffer.concat([bas, metin]), r.port, r.address); });
    await new Promise((r) => s.bind(0, '127.0.0.1', r));
    const v = await sorgu.bedrock(`127.0.0.1:${s.address().port}`); s.close();
    assert.deepEqual([v.surum, v.oyuncu, v.max], ['Bedrock 1.21.50', 12, 60]); assert.match(v.motd, /Bedrock Sunucu/);
  });
  await test('/mc ayarla + /sunucu durum kartı; kapalı sunucuda çevrimdışı kartı; rekor tutulur', async () => {
    await kos('mc', yonetici, { alt: 'ayarla', secenek: { adres: javaAdres, site: 'https://ornek.com', ad: 'Örnek Craft' } });
    const i = await kos('sunucu', ali); png(i.yanitlar[0].files[0]); assert.equal(i.yanitlar[0].components[0].components.length, 3);
    assert.equal(db.ayar(G, 'mc.rekor'), 37);
    const d = await require('../src/modules/minecraft').durumAl(guild); assert.ok(d.acik && d.oyuncu === 37 && d.ad === 'Örnek Craft');
    assert.ok(hataMi(await kos('mc', yonetici, { alt: 'ayarla', secenek: { site: 'javascript:alert(1)' } })), 'https olmayan link reddedilir');
  });
  await test('canlı panel kurulur ve dakikalık güncellemede düzenlenir; kapanınca bildirim gider', async () => {
    const kanal = guild.channels.cache.get(db.ayar(G, 'kanal.durum'));
    await kos('mc', yonetici, { alt: 'panel', kanal });
    const panel = db.belge.liste(G, 'mcpanel')[0]; assert.ok(panel);
    const mc = require('../src/modules/minecraft');
    await mc.tik(ctx); await mc.tik(ctx);
    assert.ok(kanal.gonderilen.some((m) => m.duzenle === panel.mesaj));
    await new Promise((r) => javaSrv.close(r)); mc.onbellekSil(G);
    await mc.tik(ctx); await mc.tik(ctx);
    assert.ok(kanal.gonderilen.some((m) => /şu an kapalı/.test(JSON.stringify(m.embeds?.[0]?.toJSON?.() ?? ''))), 'kapandı bildirimi');
  });

  // Sahte RCON sunucusu
  const rconKomutlar = [];
  const paket = (id, tip, govde) => { const g = Buffer.from(govde), b = Buffer.alloc(14 + g.length); b.writeInt32LE(10 + g.length, 0); b.writeInt32LE(id, 4); b.writeInt32LE(tip, 8); g.copy(b, 12); return b; };
  const rconSrv = net.createServer((c) => { c.on('error', () => {}); c.on('data', (d) => { const id = d.readInt32LE(4), tip = d.readInt32LE(8), govde = d.toString('utf8', 12, d.length - 2); if (tip === 3) return c.write(paket(govde === 'gizli' ? id : -1, 2, ''));
    if (govde === 'list') return c.write(paket(id, 0, `There are ${oyunda.length} of a max of 20 players online: ${oyunda.map((n) => `§7${n}`).join(', ')}`));
    rconKomutlar.push(govde); c.write(paket(id, 0, `§aTamam: ${govde}`)); }); });
  const oyunda = ['Veli_MC', 'Ali_MC', 'Can_MC'];
  await new Promise((r) => rconSrv.listen(0, '127.0.0.1', r));
  await test('RCON: komut çalışır, yanlış şifre ve ayarsız durum anlaşılır hata verir', async () => {
    const ayar = { host: '127.0.0.1', port: rconSrv.address().port, sifre: 'gizli' };
    assert.equal(await rcon.calistir('say selam', ayar), 'Tamam: say selam');
    assert.deepEqual(await rcon.oyuncular(ayar), ['Veli_MC', 'Ali_MC', 'Can_MC'], 'renk kodları temizlenir');
    await assert.rejects(rcon.calistir('list', { ...ayar, sifre: 'yanlis' }), /şifresi yanlış/);
    await assert.rejects(rcon.calistir('list', { host: '', sifre: '' }), /ayarlı değil/);
    for (const kotu of ['a b', 'x;op', 'ab', '../../x', 'ad\nop']) assert.ok(!rcon.nickGecerli(kotu), kotu);
    assert.ok(rcon.nickGecerli('Kadir_TR') && rcon.nickGecerli('.BedrockOyuncu'));
    Object.assign(config.rcon, ayar);
  });
  await test('başvuru: form → yetkili kanalı → onay: rol, hesap bağlama, whitelist komutu, özel mesaj', async () => {
    rconKomutlar.length = 0;
    const m = await bas('basvuru', ['ac'], veli); assert.ok(m.modal);
    assert.ok(hataMi(await bas('basvuru', ['gonder'], veli, { tur: 'modal', alanlar: { nick: 'kötü ad;', yas: '15', neden: 'x' } })), 'geçersiz ad reddedilir');
    await bas('basvuru', ['gonder'], veli, { tur: 'modal', alanlar: { nick: 'Veli_MC', yas: '16', neden: 'Arkadaşım önerdi' } });
    const kanal = guild.channels.cache.get(db.ayar(G, 'kanal.basvuru')), b = db.belge.liste(G, 'basvuru')[0];
    assert.equal(kanal.gonderilen.length, 1); assert.equal(b.durum, 'bekliyor');
    assert.ok(hataMi(await bas('basvuru', ['ac'], veli)), 'bekleyen başvuru varken ikinci açılmaz');
    assert.ok(hataMi(await bas('basvuru', ['onay', String(b.id)], ali)), 'yetkisiz üye onaylayamaz');
    const onay = await bas('basvuru', ['onay', String(b.id)], yonetici);
    assert.ok(veli.roles.cache.has(db.ayar(G, 'rol.oyuncu'))); assert.equal(db.uye(G, 'veli').mc_nick, 'Veli_MC');
    assert.deepEqual(rconKomutlar, ['whitelist add Veli_MC']); assert.equal(veli.dm.length, 1); assert.equal(db.belge.al(b.id).durum, 'onay');
    assert.match(duzMetin(onay), /Whitelist: Tamam/);
  });
  console.log('Hesap bağlama');
  const sonKod = (nick) => { const t = [...rconKomutlar].reverse().find((k) => k.startsWith(`tellraw ${nick} `)); return t && JSON.parse(t.slice(`tellraw ${nick} `.length)).map((p) => p.text).find((x) => /^\d{6}$/.test(x)); };
  const kodGir = (uye, kod) => bas('hesap', ['kodgir'], uye, { tur: 'modal', alanlar: { kod } });
  await test('RCON yokken hesap doğrulanmadan bağlanır, ödül verilmez', async () => {
    const host = config.rcon.host; config.rcon.host = '';
    const can = guild.members.cache.get('can'), once = db.uye(G, 'can').para;
    const i = await kos('hesap', can, { alt: 'bağla', secenek: { oyuncu: 'Can_MC' } });
    config.rcon.host = host;
    const u = db.uye(G, 'can'); assert.equal(u.mc_nick, 'Can_MC'); assert.equal(u.mc_dogrulandi, 0); assert.equal(u.para, once); assert.match(duzMetin(i), /doğrulanmadı/);
  });
  await test('oyunda olmayan oyuncuya kod gönderilmez', async () => {
    rconKomutlar.length = 0;
    const i = await kos('hesap', ali, { alt: 'bağla', secenek: { oyuncu: 'Kapali_MC' } });
    assert.match(duzMetin(i), /Önce oyuna gir/); assert.equal(rconKomutlar.length, 0);
    assert.ok(hataMi(await kos('hesap', ali, { alt: 'bağla', secenek: { oyuncu: 'a b' } })), 'geçersiz ad');
  });
  await test('kod oyuna gider; yanlış kod reddedilir; doğru kodla bağlanır: rol + coin + oyun içi ödül', async () => {
    rconKomutlar.length = 0;
    const once = db.uye(G, 'ali').para;
    const i = await kos('hesap', ali, { alt: 'bağla', secenek: { oyuncu: 'Ali_MC' } });
    const kod = sonKod('Ali_MC'); assert.ok(kod, 'tellraw ile 6 haneli kod gitmeli'); assert.match(duzMetin(i), /Kod oyuna gönderildi/);
    assert.ok((await bas('hesap', ['kodgir'], ali)).modal, 'Kodu gir butonu form açar');
    assert.ok(hataMi(await kodGir(ali, kod === '111111' ? '222222' : '111111')), 'yanlış kod');
    assert.equal(db.uye(G, 'ali').mc_dogrulandi, 0);
    const ok = await kodGir(ali, kod);
    const u = db.uye(G, 'ali'); assert.equal(u.mc_nick, 'Ali_MC'); assert.equal(u.mc_dogrulandi, 1);
    assert.ok(ali.roles.cache.has(db.ayar(G, 'rol.bagli'))); assert.equal(u.para, once + 1000 + 250, '1000 bağlama ödülü + 250 ilk başarım');
    for (const k of require('../src/modules/hesap').VARSAYILAN.komutlar) assert.ok(rconKomutlar.includes(k.replace('{oyuncu}', 'Ali_MC')), k);
    png(ok.yanitlar.at(-1).files[0]); assert.ok(hataMi(await kodGir(ali, kod)), 'kod tek kullanımlık');
  });
  await test('ayırıp tekrar bağlayınca ödül ikinci kez verilmez', async () => {
    await kos('hesap', ali, { alt: 'ayır' }); assert.equal(db.uye(G, 'ali').mc_nick, null); assert.ok(!ali.roles.cache.has(db.ayar(G, 'rol.bagli')));
    rconKomutlar.length = 0; const once = db.uye(G, 'ali').para;
    await kos('hesap', ali, { alt: 'bağla', secenek: { oyuncu: 'Ali_MC' } }); await kodGir(ali, sonKod('Ali_MC'));
    assert.equal(db.uye(G, 'ali').mc_dogrulandi, 1); assert.equal(db.uye(G, 'ali').para, once); assert.ok(!rconKomutlar.some((k) => k.startsWith('give')));
  });
  await test('doğrulanmış hesabı başkası alamaz; doğrulanmamış hesabı gerçek sahibi kodla geri alır', async () => {
    const deniz = sahteUye(guild, 'deniz');
    assert.ok(hataMi(await kos('hesap', deniz, { alt: 'bağla', secenek: { oyuncu: 'ali_mc' } })), 'doğrulanmış hesap korunur');
    await kos('hesap', deniz, { alt: 'bağla', secenek: { oyuncu: 'Can_MC' } }); await kodGir(deniz, sonKod('Can_MC'));
    assert.equal(db.uye(G, 'deniz').mc_nick, 'Can_MC'); assert.equal(db.uye(G, 'can').mc_nick, null, 'doğrulanmamış eski sahip düşer');
  });
  await test('/hesap-ayar: ödül komutu {oyuncu} ister, eklenir ve silinir', async () => {
    assert.ok(hataMi(await kos('hesap-ayar', yonetici, { alt: 'komut-ekle', secenek: { komut: 'give @a diamond 64' } })));
    await kos('hesap-ayar', yonetici, { alt: 'komut-ekle', secenek: { komut: '/eco give {oyuncu} 500' } });
    assert.equal(require('../src/modules/hesap').ayar(G).komutlar.at(-1), 'eco give {oyuncu} 500');
    await kos('hesap-ayar', yonetici, { alt: 'komut-sil', secenek: { sıra: 4 } }); assert.equal(require('../src/modules/hesap').ayar(G).komutlar.length, 3);
    assert.ok(!hataMi(await kos('hesap-ayar', yonetici, { alt: 'göster' })));
  });
  await test('oyun yönetimi: oyuncular listesi, ban (sebep temizlenir), duyuru oyuna gider', async () => {
    const l = await kos('oyuncular', ali); assert.match(duzMetin(l), /Ali_MC.*<@ali>/);
    rconKomutlar.length = 0;
    await kos('oyun', yonetici, { alt: 'ban', secenek: { oyuncu: 'Can_MC', sebep: 'hile\nop yetkisi' } });
    assert.deepEqual(rconKomutlar, ['ban Can_MC hile op yetkisi']);
    assert.ok(hataMi(await kos('oyun', yonetici, { alt: 'at', secenek: { oyuncu: 'x;op' } })), 'geçersiz ad');
    rconKomutlar.length = 0;
    await kos('duyuru', yonetici, { secenek: { başlık: 'Etkinlik', metin: 'Saat 20:00', 'oyuna-da': true } });
    assert.equal(rconKomutlar.length, 1); assert.match(rconKomutlar[0], /^tellraw @a .*Saat 20:00/);
  });
  await test('sunucuya ping atılamazsa MC_SORGU_ADRES, o da olmazsa RCON ile açık görünür; durum yazısında "bakımda" yok', async () => {
    const mc = require('../src/modules/minecraft');
    await kos('mc', yonetici, { alt: 'ayarla', secenek: { adres: '127.0.0.1:1' } }); mc.onbellekSil(G);
    let d = await mc.durumAl(guild, true);
    assert.ok(d.acik && d.kaynak === 'rcon' && d.oyuncu === 3 && d.max === 20, JSON.stringify(d));
    const yedek = net.createServer((c) => { c.on('error', () => {}); c.once('data', () => { const j = Buffer.from(JSON.stringify({ version: { name: 'Paper' }, players: { online: 7, max: 50 }, description: 'x' })); const g = Buffer.concat([vi(0), vi(j.length), j]); c.write(Buffer.concat([vi(g.length), g])); }); });
    await new Promise((r) => yedek.listen(0, '127.0.0.1', r));
    config.sunucu.sorgu = `127.0.0.1:${yedek.address().port}`;
    d = await mc.durumAl(guild, true); assert.ok(d.acik && d.oyuncu === 7 && d.adres === '127.0.0.1:1');
    config.sunucu.sorgu = ''; yedek.close();
    let durum = ''; const c2 = { ...ctx, client: { ...ctx.client, user: { setActivity: (t) => { durum = t; } } } };
    const host = config.rcon.host; config.rcon.host = ''; mc.onbellekSil(G); await mc.tik(c2); config.rcon.host = host;
    assert.ok(!/bakım/.test(durum), durum); assert.match(durum, /\/yardım/);
  });
  await test('/teşhis sorunları listeler', async () => {
    guild.commands = { fetch: async () => new Collection(y.komutlar) };
    guild.members.me.permissions.has = (f) => f !== P.Administrator && f !== P.MoveMembers;
    const i = await kos('teşhis', yonetici);
    guild.members.me.permissions.has = () => true;
    const m = duzMetin(i); assert.match(m, /Üyeleri Taşı/); assert.match(m, /RCON/); assert.match(m, /Komutlar/);
  });
  console.log('Yetkili ekibi, moderasyon sınırları, VIP, şikayet');
  const roller = () => require('../src/core/yetki').rolHaritasi(G);
  const yetki = require('../src/core/yetki');
  const kanalAl = (a) => guild.channels.cache.get(db.ayar(G, a));
  await test('/yetkili ver: roller verilir, oyunda senkronlanır, duyurulur, kadro panosu güncellenir', async () => {
    rconKomutlar.length = 0;
    const kadroOnce = kanalAl('kanal.kadro').gonderilen.length;
    const i = await kos('yetkili', yonetici, { alt: 'ver', secenek: { üye: 'ali', rütbe: 'moderator' } });
    assert.ok(!hataMi(i), duzMetin(i)); assert.ok(ali.roles.cache.has(roller().moderator) && ali.roles.cache.has(db.ayar(G, 'rol.destek')));
    assert.equal(yetki.seviye(ali), 4); assert.ok(rconKomutlar.includes('yetki ver Ali_MC moderator'), JSON.stringify(rconKomutlar));
    png(kanalAl('kanal.yetkiliDuyuru').gonderilen.at(-1).files[0]);
    await bekle(120); assert.ok(kanalAl('kanal.kadro').gonderilen.length > kadroOnce, 'kadro panosu güncellenmeli');
    png(kanalAl('kanal.kadro').gonderilen.at(-1).files[0]);
    assert.ok(hataMi(await kos('yetkili', yonetici, { alt: 'ver', secenek: { üye: 'veli', rütbe: 'kurucu' } })), 'kendi seviyesindeki rütbeyi veremez');
    assert.ok(hataMi(await kos('yetkili', ali, { alt: 'ver', secenek: { üye: 'veli', rütbe: 'deneme' } })), 'moderatör rütbe veremez');
    const sahip = sahteUye(guild, 'sahip'); assert.equal(yetki.seviye(sahip), 7);
  });
  await test('/mesai görevde rolü verir, süreyi sayar; /yetkili profil ve istatistik çalışır', async () => {
    await kos('mesai', ali); assert.ok(ali.roles.cache.has(db.ayar(G, 'rol.gorevde'))); assert.ok(db.uye(G, 'ali').veri.mesai.aktif);
    await bekle(20); await kos('mesai', ali); assert.ok(!ali.roles.cache.has(db.ayar(G, 'rol.gorevde'))); assert.ok(db.uye(G, 'ali').veri.mesai.toplam > 0);
    assert.ok(hataMi(await kos('mesai', guild.members.cache.get('eda'))), 'yetkili olmayan mesaiye giremez');
    for (const a of [{ alt: 'profil' }, { alt: 'istatistik' }, { alt: 'rütbeler' }, { alt: 'liste' }]) { const i = await kos('yetkili', ali, a); assert.ok(!hataMi(i), a.alt); }
  });
  await test('yetkili başvurusu: doğrulanmış hesap şartı, form, kabul edilince Deneme Rehber', async () => {
    assert.ok(hataMi(await bas('ybasvuru', ['ac'], guild.members.cache.get('eda'))), 'hesabı doğrulanmamış');
    const deniz = guild.members.cache.get('deniz');
    assert.ok((await bas('ybasvuru', ['ac'], deniz)).modal);
    await bas('ybasvuru', ['gonder'], deniz, { tur: 'modal', alanlar: { yas: '17', saat: '4', deneyim: 'yok', neden: 'aktifim', durum: 'uyarırım' } });
    const b = db.belge.liste(G, 'ybasvuru')[0]; assert.equal(kanalAl('kanal.yetkiliBasvuru').gonderilen.length, 1);
    assert.ok(hataMi(await bas('ybasvuru', ['onay', String(b.id)], ali)), 'moderatör başvuru onaylayamaz');
    await bas('ybasvuru', ['onay', String(b.id)], yonetici);
    assert.equal(yetki.rutbe(deniz).id, 'deneme'); assert.equal(yetki.seviye(deniz), 1);
  });
  await test('rütbe sınırları: Deneme Rehber 30 dk\'dan uzun susturamaz, ban atamaz; üst yetkiliye işlem yapamaz', async () => {
    const deniz = guild.members.cache.get('deniz'), eda = guild.members.cache.get('eda');
    assert.ok(hataMi(await kos('sustur', deniz, { secenek: { üye: 'eda', süre: '2s' } })));
    await kos('sustur', deniz, { secenek: { üye: 'eda', süre: '20dk', sebep: 'flood' } }); assert.equal(eda.susturma, 20 * 6e4);
    assert.ok(hataMi(await kos('ban', deniz, { secenek: { üye: 'eda' } })), 'Deneme Rehber ban atamaz');
    assert.ok(hataMi(await kos('uyar', deniz, { secenek: { üye: 'ali', sebep: 'x' } })), 'üst yetkili uyarılamaz');
    assert.ok(hataMi(await kos('sustur', eda, { secenek: { üye: 'veli', süre: '10dk' } })), 'yetkisiz üye susturamaz');
  });
  await test('Moderatör yalnızca süreli ban atar; süre bitince ban kendiliğinden kalkar; sicilde görünür', async () => {
    assert.ok(hataMi(await kos('ban', ali, { secenek: { üye: 'eda', sebep: 'hile' } })), 'moderatör kalıcı ban atamaz');
    assert.ok(hataMi(await kos('ban', ali, { secenek: { üye: 'eda', süre: '30g' } })), '7 günden uzun olamaz');
    await kos('ban', ali, { secenek: { üye: 'eda', süre: '3g', sebep: 'hile' } });
    assert.ok(guild.yasakli.has('eda')); const t = db.belge.refHepsi(G, 'tempban', 'eda')[0]; assert.ok(t);
    db.belge.yaz(t.id, { ...t, bitis: Date.now() - 1 });
    await y.moduller.find((m) => m.ad === 'moderasyon').tik(ctx);
    assert.ok(!guild.yasakli.has('eda'), 'süreli ban bitmeli');
    const s = await kos('sicil', ali, { secenek: { üye: 'eda' } }); const m = duzMetin(s);
    assert.match(m, /Ban/); assert.match(m, /Susturma/); assert.equal(yetki.cezaKaydet.length >= 0, true);
    assert.equal(require('../src/modules/yetkili').istatistik(G, 'ali').ban, 1);
    assert.ok(hataMi(await kos('sicil', guild.members.cache.get('eda'), { secenek: { üye: 'veli' } })), 'sicil yetkililere özel');
  });
  await test('VIP: verilir (rol + çarpan), yetkisiz veremez, süresi bitince düşer', async () => {
    assert.ok(hataMi(await kos('vip', ali, { alt: 'ver', secenek: { üye: 'veli', paket: 'vip' } })), 'moderatör VIP veremez');
    const i = await kos('vip', yonetici, { alt: 'ver', secenek: { üye: 'veli', paket: 'mvp', süre: '30g' } });
    png(i.yanitlar.at(-1).files[0]); assert.ok(veli.roles.cache.has(require('../src/core/yetki').vipHaritasi(G).mvp)); assert.equal(yetki.carpan(G, 'veli'), 1.75);
    db.veri(G, 'veli', (v) => { v.vip.bitis = Date.now() - 1; });
    await y.moduller.find((m) => m.ad === 'vip').tik(ctx);
    assert.ok(!veli.roles.cache.has(yetki.vipHaritasi(G).mvp)); assert.equal(yetki.carpan(G, 'veli'), 1);
    png((await kos('vip', veli, { alt: 'bilgi' })).yanitlar[0].files[0]);
  });
  await test('şikayet: yetkili kanalına düşer; yetkili çözünce şikayet edene haber gider; mesaj menüsü çalışır', async () => {
    const once = kanalAl('kanal.sikayet').gonderilen.length;
    await kos('şikayet', veli, { secenek: { sebep: 'küfür etti', üye: 'eda' } });
    assert.equal(kanalAl('kanal.sikayet').gonderilen.length, once + 1);
    const s = db.belge.liste(G, 'sikayet').at(-1);
    assert.ok(hataMi(await bas('sikayet', ['coz', String(s.id)], guild.members.cache.get('eda'))), 'üye çözemez');
    const b = etkilesim(guild, guild.members.cache.get('deniz'), { tur: 'buton' }); b.message.embeds = [{ toJSON: () => ({ title: 'x' }) }];
    await y.bilesenler.get('sikayet')(b, ['coz', String(s.id)], ctx);
    assert.equal(db.belge.al(s.id).durum, 'kapali'); assert.equal(veli.dm.length >= 1, true);
    const can = guild.members.cache.get('can');
    const m = etkilesim(guild, can, { komut: 'Mesajı şikayet et' }); m.targetMessage = { author: { id: 'eda', bot: false }, content: 'kötü söz', url: 'https://discord.com/x', attachments: new Collection() };
    await y.komutlar.get('Mesajı şikayet et').calistir(m, ctx);
    assert.equal(kanalAl('kanal.sikayet').gonderilen.length, once + 2);
  });
  await test('/yetkili al: rütbe ve yetkili ekibi rolü alınır, oyunda da alınır', async () => {
    rconKomutlar.length = 0;
    await kos('yetkili', yonetici, { alt: 'al', secenek: { üye: 'deniz' } });
    const deniz = guild.members.cache.get('deniz');
    assert.equal(yetki.seviye(deniz), 0); assert.ok(!deniz.roles.cache.has(db.ayar(G, 'rol.destek'))); assert.ok(rconKomutlar.includes('yetki al Can_MC'));
  });
  console.log('AuraKöprü eklentisi (sahte eklenti sunucusuyla)');
  const http = require('node:http');
  const eklenti = { anahtar: 'gizli-kopru-anahtari-1234', oturum: 'ot1', olaylar: [], son: 0, islemler: [], oyuncular: [{ ad: 'Ali_MC', uuid: 'u-ali' }] };
  const olayEkle = (tur, v) => { eklenti.olaylar.push({ id: ++eklenti.son, zaman: Date.now(), tur, ...v }); };
  const eklentiSrv = http.createServer((q, r) => {
    const yaz = (kod, j) => { r.writeHead(kod, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(j)); };
    if (q.headers['x-anahtar'] !== eklenti.anahtar) return yaz(401, { hata: 'anahtar' });
    const u = new URL(q.url, 'http://x');
    if (u.pathname === '/durum') return yaz(200, { eklenti: '1.0.0', oturum: eklenti.oturum, surum: 'Paper 1.21.4', max: 100, tps: 19.98, oyuncular: eklenti.oyuncular });
    if (u.pathname === '/olaylar') { const son = Number(u.searchParams.get('son')); return yaz(200, { oturum: eklenti.oturum, son: eklenti.son, olaylar: eklenti.olaylar.filter((o) => o.id > son) }); }
    let g = ''; q.on('data', (d) => { g += d; }); q.on('end', () => { eklenti.islemler.push(Object.fromEntries(new URLSearchParams(g))); yaz(200, { ok: true }); });
  });
  await new Promise((r) => eklentiSrv.listen(0, '127.0.0.1', r));
  const kopruCore = require('../src/core/kopru'), kopruMod = require('../src/modules/kopru'), hesapMod = require('../src/modules/hesap');
  const eskiRcon = { ...config.rcon };
  const dongu = async () => { await kopruMod.dongu(ctx.client); };
  await test('köprü: yanlış anahtar anlaşılır hata verir; doğru anahtarla durum okunur', async () => {
    const adres = `http://127.0.0.1:${eklentiSrv.address().port}`;
    await assert.rejects(kopruCore.durum({ url: adres, anahtar: 'yanlis' }), /anahtarı yanlış/);
    await assert.rejects(kopruCore.durum({ url: 'http://127.0.0.1:1', anahtar: 'x' }), /ulaşılamadı/);
    Object.assign(config.kopru, { url: adres, anahtar: eklenti.anahtar }); config.rcon.host = '';
    assert.ok(rcon.hazir() && !rcon.rconHazir(), 'RCON yokken köprü konsol olarak kullanılır');
    assert.deepEqual(await rcon.oyuncular(), ['Ali_MC']);
    await rcon.calistir('say merhaba'); assert.deepEqual(eklenti.islemler.at(-1), { tur: 'komut', komut: 'say merhaba' });
    await dongu(); assert.equal(kopruMod.durum.oturum, 'ot1');
    assert.ok(eklenti.islemler.some((x) => x.tur === 'davet' && x.davet === 'https://discord.gg/aura123'), 'oyundaki /discord için davet gönderilir');
  });
  await test('hesap eşleme: Discord kod verir, oyuncu oyunda /bagla KOD yazar → UUID ile bağlanır, ödül verilir', async () => {
    const can = guild.members.cache.get('can'); const once = db.uye(G, 'can').para;
    const i = await kos('hesap', can, { alt: 'bağla' });
    const kod = (duzMetin(i).match(/\/bagla ([A-Z0-9]{6})/) || [])[1]; assert.ok(kod, duzMetin(i));
    olayEkle('bagla', { oyuncu: 'Can_Yeni', uuid: 'uuid-can', kod: 'ZZZZZ9' });
    olayEkle('bagla', { oyuncu: 'Can_Yeni', uuid: 'uuid-can', kod });
    eklenti.islemler.length = 0; await dongu();
    const u = db.uye(G, 'can'); assert.equal(u.mc_nick, 'Can_Yeni'); assert.equal(u.mc_dogrulandi, 1); assert.equal(u.mc_uuid, 'uuid-can');
    assert.ok(u.para >= once + 1000, 'bağlama ödülü');
    const komutlar = eklenti.islemler.filter((x) => x.tur === 'komut').map((x) => x.komut);
    assert.ok(komutlar.some((k) => k.startsWith('give Can_Yeni')), JSON.stringify(eklenti.islemler));
    const ozel = eklenti.islemler.filter((x) => x.tur === 'ozel'); assert.equal(ozel.length, 2);
    assert.match(ozel[0].mesaj, /geçersiz/); assert.match(ozel[1].mesaj, /bağlandı/);
    assert.match(duzMetin(i), /Hesabın bağlandı/, 'Discord mesajı kendiliğinden güncellenir');
    assert.equal(hesapMod.kopruBekleyen.size, 0, 'kod tek kullanımlık');
  });
  await test('oyun sohbeti Discord\'a webhook ile oyuncu adı/kafasıyla düşer; Discord\'dan yazılan oyuna gider', async () => {
    const k = guild.channels.cache.get(db.ayar(G, 'kanal.oyunSohbet'));
    olayEkle('sohbet', { oyuncu: 'Ali_MC', mesaj: 'selam @everyone' }); await dongu();
    const w = k.webhooklar[0]; assert.ok(w, 'webhook oluşturulur'); const m = w.gonderilen.at(-1);
    assert.equal(m.username, 'Ali_MC'); assert.match(m.avatarURL, /mc-heads\.net\/avatar\/Ali_MC/); assert.ok(!/@everyone/.test(m.content), 'toplu etiket etkisizleşir');
    eklenti.islemler.length = 0;
    const olay = y.olaylar.get('messageCreate').find((d) => d.modul === 'kopru').fn;
    await olay({ guild, author: { bot: false, username: 'veli' }, member: veli, channelId: k.id, cleanContent: 'merhaba oyun', attachments: new Collection(), webhookId: null });
    assert.deepEqual(eklenti.islemler.at(-1), { tur: 'mesaj', yazar: veli.displayName, mesaj: 'merhaba oyun' });
  });
  await test('giriş/çıkış bildirimi; oyun süresi bağlı hesaba yazılır ve coin kazandırır; ölüm ve kapanma bildirilir', async () => {
    const k = guild.channels.cache.get(db.ayar(G, 'kanal.oyunSohbet')), say = k.gonderilen.length, once = db.uye(G, 'can');
    olayEkle('giris', { oyuncu: 'Can_Yeni', ilk: '1', sayi: '2', max: '100' }); await dongu();
    kopruMod.girisler.set('can_yeni', Date.now() - 30 * 6e4); // 30 dakika oynamış gibi
    olayEkle('olum', { oyuncu: 'Can_Yeni', mesaj: 'Can_Yeni bir creeper tarafından patlatıldı' });
    olayEkle('cikis', { oyuncu: 'Can_Yeni', sayi: '1', max: '100' }); await dongu();
    const metin = JSON.stringify(k.gonderilen.slice(say).map((m) => m.embeds[0].toJSON()));
    assert.match(metin, /ilk kez/); assert.match(metin, /creeper/); assert.match(metin, /oyundan çıktı.*30dk oynadı/);
    const u = db.uye(G, 'can'); assert.ok(u.oyun >= 29 * 60); assert.equal(u.para, once.para + 30);
    const s = await kos('sıralama', ali, { secenek: { tür: 'oyun' } }); png(s.yanitlar[0].files[0]);
    const durumKanal = guild.channels.cache.get(db.ayar(G, 'kanal.durum')), d = durumKanal.gonderilen.length;
    olayEkle('sunucu', { durum: 'kapandi' }); await dongu();
    assert.match(JSON.stringify(durumKanal.gonderilen.at(-1).embeds[0].toJSON()), /kapandı/); assert.equal(durumKanal.gonderilen.length, d + 1);
    olayEkle('sunucu', { durum: 'kapandi' }); await dongu(); assert.equal(durumKanal.gonderilen.length, d + 1, 'aynı durum iki kez bildirilmez');
  });
  await test('sunucu yeniden başlayınca (yeni oturum) olaylar baştan okunur; /köprü ve /teşhis köprüyü gösterir', async () => {
    eklenti.oturum = 'ot2'; eklenti.olaylar = []; eklenti.son = 0;
    olayEkle('sunucu', { durum: 'acildi' }); await dongu();
    assert.equal(kopruMod.durum.oturum, 'ot2'); assert.equal(kopruMod.durum.sunucuAcik, true);
    const i = await kos('köprü', yonetici); assert.match(duzMetin(i), /AuraKöprü bağlı/);
    const t = await kos('teşhis', yonetici); assert.match(duzMetin(t), /AuraKöprü/);
  });
  Object.assign(config.kopru, { url: '', anahtar: '' }); Object.assign(config.rcon, eskiRcon); eklentiSrv.close();
  await test('market: konsol komutlu ürün oyun içinde teslim edilir; hesap bağlı değilse ya da para yoksa satılmaz', async () => {
    assert.ok(hataMi(await kos('market', yonetici, { alt: 'ekle', secenek: { fiyat: 100, ad: 'x', komut: 'give @a diamond 64' } })), '{oyuncu} zorunlu');
    await kos('market', yonetici, { alt: 'ekle', secenek: { fiyat: 100, ad: '5 Elmas', komut: '/give {oyuncu} diamond 5' } });
    const urun = db.ayar(G, 'market').find((u) => u.ad === '5 Elmas');
    const eda = guild.members.cache.get('eda'); db.arttir(G, 'eda', 'para', 150);
    assert.ok(hataMi(await kos('market', eda, { alt: 'al', secenek: { ürün: urun.id } })), 'hesap bağlı değil'); assert.equal(db.uye(G, 'eda').para, 150, 'para kesilmedi');
    assert.equal(db.uye(G, 'veli').mc_dogrulandi, 0);
    assert.ok(hataMi(await kos('market', veli, { alt: 'al', secenek: { ürün: urun.id } })), 'doğrulanmamış hesaba teslim yok');
    await kos('hesap', veli, { alt: 'bağla', secenek: { oyuncu: 'Veli_MC' } }); await kodGir(veli, sonKod('Veli_MC'));
    db.arttir(G, 'veli', 'para', 150 - db.uye(G, 'veli').para); // veli'nin bakiyesi tam 150 olsun
    await bekle(200); rconKomutlar.length = 0; // bağlanma sonrası arka planda giden "hoş geldin" mesajı bitsin
    await kos('market', veli, { alt: 'al', secenek: { ürün: urun.id } });
    assert.deepEqual(rconKomutlar.filter((k) => !k.startsWith('tellraw')), ['give Veli_MC diamond 5']); assert.equal(db.uye(G, 'veli').para, 50);
    assert.ok(hataMi(await kos('market', veli, { alt: 'al', secenek: { ürün: urun.id } })), 'para yetmez'); assert.equal(rconKomutlar.filter((k) => k.startsWith('give')).length, 1);
    await new Promise((r) => rconSrv.close(r));
    db.arttir(G, 'veli', 'para', 100);
    const i = await kos('market', veli, { alt: 'al', secenek: { ürün: urun.id } });
    assert.match(duzMetin(i), /iade edildi/); assert.equal(db.uye(G, 'veli').para, 150, 'teslim edilemeyince para iade');
  });
  console.log('Destek');
  await test('talep: konu seçilince özel kanal açılır, ikinci talep engellenir', async () => {
    const i = await bas('ticket', ['ac'], ali, { degerler: ['sikayet'] });
    const t = db.belge.liste(G, 'ticket')[0], kanal = guild.channels.cache.get(t.kanal);
    assert.ok(kanal && kanal.parentId === db.ayar(G, 'kategori.ticket')); assert.equal(t.konu, 'sikayet'); assert.match(kanal.name, /talep-0001/);
    assert.ok(kanal.permissionOverwrites.cache.get(G).deny.has(P.ViewChannel)); assert.equal(kanal.gonderilen.length, 1); assert.ok(!hataMi(i));
    assert.ok(hataMi(await bas('ticket', ['ac'], ali, { degerler: ['destek'] })));
  });

  console.log('Seviye ve ekonomi');
  await test('süre çözümleme ve seviye hesabı', () => {
    assert.equal(util.sureCoz('10dk'), 600000); assert.equal(util.sureCoz('1h30m'), 5400000); assert.equal(util.sureCoz('abc'), null);
    assert.equal(oyuncu.seviyeHesapla(100).seviye, 1); assert.equal(oyuncu.seviyeHesapla(99).seviye, 0);
  });
  await test('seviye atlayınca rütbe rolü verilir ve resimli duyuru gider', async () => {
    const seviyeKanal = guild.channels.cache.get(db.ayar(G, 'kanal.seviye'));
    await oyuncu.xpEkle(guild, 'ali', 2000);
    const u = db.uye(G, 'ali'); assert.ok(u.seviye >= 5);
    assert.ok(ali.roles.cache.has(db.ayar(G, 'seviyeRolleri')[5]), 'Odun rütbesi'); png(seviyeKanal.gonderilen.find((m) => m.files?.length).files[0]);
  });
  await test('/profil ve /sıralama resim kartı + buton/menü üretir', async () => {
    const p = await kos('profil', ali); png(p.yanitlar[0].files[0]); assert.equal(p.yanitlar[0].components[0].components.length, 3);
    const s = await kos('sıralama', ali, { secenek: { tür: 'xp' } }); png(s.yanitlar[0].files[0]); assert.equal(s.yanitlar[0].components[0].components[0].options.length, 6);
  });
  await test('/günlük bir kez öder; /gönder bakiyeyi taşır; görevler belirlenimci', async () => {
    const once = db.uye(G, 'ali').para;
    await kos('günlük', ali); const sonra = db.uye(G, 'ali').para; assert.ok(sonra >= once + 200);
    assert.ok(hataMi(await kos('günlük', ali))); assert.equal(db.uye(G, 'ali').para, sonra);
    const veliOnce = db.uye(G, 'veli').para;
    await kos('gönder', ali, { secenek: { üye: 'veli', miktar: 50 } }); assert.equal(db.uye(G, 'veli').para, veliOnce + 50);
    assert.deepEqual(oyuncu.gununGorevleri('1', '2026-01-01'), oyuncu.gununGorevleri('1', '2026-01-01')); assert.equal(new Set(oyuncu.gununGorevleri('1', '2026-01-01')).size, 3);
  });
  await test('kumar muhasebesi tutarlı; blackjack eli kapanır', async () => {
    db.arttir(G, 'can', 'para', 100000);
    const can = guild.members.cache.get('can');
    for (let n = 0; n < 150; n++) { await kos('kumar', can, { alt: 'slot', secenek: { bahis: 100 } }); await kos('kumar', can, { alt: 'yazıtura', secenek: { bahis: 100, seçim: 'yazi' } }); }
    const p = db.uye(G, 'can').para; assert.ok(Number.isInteger(p) && p > 30000 && p < 250000, String(p));
    await kos('kumar', can, { alt: 'blackjack', secenek: { bahis: 100 } });
    await bas('bj', ['dur', 'can'], can);
    assert.ok(hataMi(await kos('kumar', can, { alt: 'blackjack', secenek: { bahis: 10 ** 9 } })), 'el kapandı; yeni el açılabilir ama para yetmez');
    assert.equal(require('../src/modules/ekonomi').elDeger([{ d: 'A' }, { d: 'A' }, { d: '9' }]), 21);
  });
  await test('bilgi/topluluk komutları hatasız yanıt verir', async () => {
    for (const [k, a] of [['bakiye'], ['seviye'], ['görevler'], ['başarımlar'], ['nabız'], ['yardım'], ['ping'], ['ip'], ['skin', { secenek: { oyuncu: 'Notch' } }], ['sunucu-bilgi'], ['kullanıcı'], ['klan', { alt: 'sıralama' }], ['ödül', { alt: 'liste' }], ['market', { alt: 'liste' }], ['otomod', { alt: 'durum' }], ['davetler'], ['ayar', { alt: 'göster' }], ['hesap', { alt: 'bak' }]]) {
      const i = await kos(k, ali, a); assert.ok(i.yanitlar.length === 1 && !hataMi(i), k);
    }
  });
  await test('otomod ihlalleri yakalar', () => {
    const { ihlalBul } = require('../src/modules/otomod');
    const m = (content, n = 0) => ({ content, guild: { id: 'om' }, author: { id: 'a' + Math.random() }, mentions: { users: { size: n } } });
    const a = { davet: true, link: false, etiket: true, kufur: true, buyukharf: true, spam: true };
    db.ayarYaz('om', 'otomod.kelimeler', ['salak']);
    assert.equal(ihlalBul(m('gel discord.gg/abc123'), a), 'Davet linki paylaşımı'); assert.equal(ihlalBul(m('sen bir s4l4k'), a), 'Yasaklı kelime');
    assert.equal(ihlalBul(m('BU MESAJ TAMAMEN BÜYÜK HARF'), a), 'Aşırı büyük harf'); assert.equal(ihlalBul(m('selam', 7), a), 'Toplu etiketleme'); assert.equal(ihlalBul(m('normal mesaj'), a), null);
  });
  await test('müzik: ses kanalında değilken reddeder, radyo menüsü geçerli', async () => {
    assert.ok(hataMi(await kos('müzik', ali, { alt: 'geç' })));
    const { RADYOLAR, radyoMenu } = require('../src/modules/muzik');
    assert.equal(radyoMenu(G).components[0].options.length, Object.keys(RADYOLAR).length);
  });

  console.log(`\n${gecen} test geçti${process.exitCode ? ', BAZI TESTLER BAŞARISIZ' : ''}`);
  setTimeout(() => process.exit(process.exitCode || 0), 100);
})();
