/* PS Salon Yönetim — ana uygulama */
'use strict';

/* ------------------------------------------------------------------ *
 *  Yardımcılar
 * ------------------------------------------------------------------ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;

function money(n) {
  const cur = db?.settings?.currency || '₺';
  return `${(n || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${cur}`;
}
function pad(n) { return String(n).padStart(2, '0'); }
function fmtDur(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
function fmtDurShort(ms) {
  const m = Math.round(ms / 60000);
  const h = Math.floor(m / 60);
  return h ? `${h} sa ${m % 60} dk` : `${m} dk`;
}
const fmtTime = ts => new Date(ts).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
const fmtDate = ts => new Date(ts).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtDateTime = ts => `${fmtDate(ts)} ${fmtTime(ts)}`;
function dayStart(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); }
const DAY = 86400000;
const toInputDate = ts => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fromInputDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };

/* ------------------------------------------------------------------ *
 *  Veri
 * ------------------------------------------------------------------ */
const ROOM_TYPES = ['PS5', 'PS4', 'VIP Oda', 'Xbox', 'Direksiyon / Simülatör', 'Masa Oyunu', 'Diğer'];
const PAYMENTS = {
  nakit: { label: 'Nakit', icon: '💵' },
  kart: { label: 'Kredi Kartı', icon: '💳' },
  havale: { label: 'Havale / EFT', icon: '🏦' },
  karma: { label: 'Nakit + Kart', icon: '🔀' },
};

function defaultData() {
  const P = (name, category, price, art, stock = 24) => ({ id: uid(), name, category, price, art, stock, image: null, active: true });
  return {
    version: 1,
    settings: {
      salonName: 'PlayStation Salonu',
      currency: '₺',
      roundMinutes: 1,
      minMinutes: 0,
      priceRound: 1,
      warnMinutes: 5,
      alarmSound: true,
      autoPrint: false,
      lowStock: 5,
      receiptFooter: 'Bizi tercih ettiğiniz için teşekkürler! Yine bekleriz.',
      address: '',
      phone: '',
      uiScale: 1.1,
      autoStart: true,
      outageMode: 'ask',
    },
    categories: ['İçecekler', 'Sıcak İçecekler', 'Atıştırmalık', 'Çikolata & Tatlı', 'Yiyecek'],
    rooms: [
      { id: uid(), name: 'Masa 1', type: 'PS5', rate2: 120, rate4: 160, session: null },
      { id: uid(), name: 'Masa 2', type: 'PS5', rate2: 120, rate4: 160, session: null },
      { id: uid(), name: 'Masa 3', type: 'PS4', rate2: 90, rate4: 120, session: null },
      { id: uid(), name: 'Masa 4', type: 'PS4', rate2: 90, rate4: 120, session: null },
      { id: uid(), name: 'VIP Oda 1', type: 'VIP Oda', rate2: 200, rate4: 260, session: null },
      { id: uid(), name: 'VIP Oda 2', type: 'VIP Oda', rate2: 200, rate4: 260, session: null },
    ],
    products: [
      P('Kola', 'İçecekler', 40, 'kola'),
      P('Kola Zero', 'İçecekler', 40, 'kola_zero'),
      P('Gazoz', 'İçecekler', 35, 'gazoz'),
      P('Portakallı Gazoz', 'İçecekler', 35, 'portakal'),
      P('Enerji İçeceği', 'İçecekler', 70, 'enerji'),
      P('Soğuk Çay', 'İçecekler', 40, 'ice_tea'),
      P('Su', 'İçecekler', 10, 'su', 48),
      P('Maden Suyu', 'İçecekler', 20, 'soda'),
      P('Meyve Suyu', 'İçecekler', 35, 'meyve_suyu'),
      P('Ayran', 'İçecekler', 25, 'ayran'),
      P('Çay', 'Sıcak İçecekler', 15, 'cay', null),
      P('Türk Kahvesi', 'Sıcak İçecekler', 50, 'kahve', null),
      P('Cips (Klasik)', 'Atıştırmalık', 45, 'cips_klasik'),
      P('Cips (Baharatlı)', 'Atıştırmalık', 45, 'cips_baharat'),
      P('Mısır Cipsi', 'Atıştırmalık', 45, 'cips_misir'),
      P('Kraker', 'Atıştırmalık', 25, 'kraker'),
      P('Patates Kızartması', 'Atıştırmalık', 80, 'patates', null),
      P('Çikolata', 'Çikolata & Tatlı', 40, 'cikolata'),
      P('Gofret', 'Çikolata & Tatlı', 20, 'gofret'),
      P('Fındıklı Bar', 'Çikolata & Tatlı', 35, 'bar'),
      P('Bisküvi', 'Çikolata & Tatlı', 25, 'biskuvi'),
      P('Dondurma', 'Çikolata & Tatlı', 45, 'dondurma', 12),
      P('Kaşarlı Tost', 'Yiyecek', 90, 'tost', null),
      P('Sandviç', 'Yiyecek', 110, 'sandvic', null),
      P('Hamburger', 'Yiyecek', 180, 'hamburger', null),
      P('Pizza Dilimi', 'Yiyecek', 120, 'pizza', null),
    ],
    games: defaultGames(),
    queue: [],
    history: [],
    nextNo: 1,
  };
}

function defaultGames() {
  const G = (name, genre) => ({ id: uid(), name, genre, image: null, active: true });
  return [
    G('PES 2021', 'futbol'), G('eFootball', 'futbol'), G('FIFA 23', 'futbol'), G('EA FC 25', 'futbol'),
    G('NBA 2K25', 'basketbol'), G('Mortal Kombat 11', 'dovus'), G('Tekken 8', 'dovus'), G('UFC 5', 'ring'),
    G('GTA V', 'sehir'), G('Red Dead Redemption 2', 'macera'), G('Spider-Man 2', 'macera'), G('God of War', 'macera'),
    G('Call of Duty', 'savas'), G('Fortnite', 'savas'), G('Gran Turismo 7', 'yaris'), G('F1 24', 'yaris'),
    G('Need for Speed', 'yaris'), G('Rocket League', 'yaris'), G('It Takes Two', 'aile'), G('Minecraft', 'yapi'),
  ];
}

let db = null;
let saveTimer = null;

function migrate(d) {
  const def = defaultData();
  d.settings = Object.assign({}, def.settings, d.settings || {});
  d.categories = d.categories || def.categories;
  d.rooms = d.rooms || [];
  d.products = d.products || [];
  d.games = d.games || defaultGames();
  d.queue = d.queue || [];
  d.history = d.history || [];
  d.nextNo = d.nextNo || (d.history.length + 1);
  return d;
}

function save(immediate = false) {
  clearTimeout(saveTimer);
  const doSave = () => window.api.save(db).catch(e => toast('Kaydetme hatası: ' + e.message, 'err'));
  if (immediate) return doSave();
  saveTimer = setTimeout(doSave, 300);
}

const room = id => db.rooms.find(r => r.id === id);
const product = id => db.products.find(p => p.id === id);
const game = id => db.games.find(g => g.id === id);

/* ------------------------------------------------------------------ *
 *  Ücret hesaplama
 * ------------------------------------------------------------------ */
function rateFor(r, players) {
  return players === 4 && r.rate4 ? num(r.rate4) : num(r.rate2);
}
function elapsedMs(s, now = Date.now()) {
  const end = s.pausedAt || now;
  return Math.max(0, end - s.start - (s.pausedTotal || 0));
}
// Ücret, oyuncu sayısı / masa değişse bile doğru hesaplansın diye segment segment tutulur
function rawTimeFee(s, now) {
  const el = elapsedMs(s, now);
  return (s.feeBefore || 0) + s.rate * Math.max(0, el - (s.segStart || 0)) / 3600000;
}
function roundPrice(v) {
  const step = num(db.settings.priceRound);
  if (!step) return r2(v);
  return Math.round(v / step) * step;
}
function timeFee(s, now = Date.now()) {
  const el = elapsedMs(s, now);
  const mins = el / 60000;
  if (mins <= 0) return 0;
  const st = db.settings;
  let eff = mins;
  const rm = num(st.roundMinutes);
  if (rm > 1) eff = Math.ceil(mins / rm) * rm;
  if (num(st.minMinutes) > 0) eff = Math.max(eff, num(st.minMinutes));
  return roundPrice(rawTimeFee(s, now) * eff / mins);
}
function itemsTotal(items) { return r2((items || []).reduce((a, i) => a + i.price * i.qty, 0)); }
function sessionTotal(s, now) { return r2(timeFee(s, now) + itemsTotal(s.items)); }
function changeRate(s, newRate, now = Date.now()) {
  s.feeBefore = rawTimeFee(s, now);
  s.segStart = elapsedMs(s, now);
  s.rate = newRate;
}
function remainingMs(s, now = Date.now()) {
  if (!s.limitMin) return null;
  return s.limitMin * 60000 - elapsedMs(s, now);
}
function roomStatus(r, now = Date.now()) {
  const s = r.session;
  if (!s) return 'empty';
  const rem = remainingMs(s, now);
  if (rem !== null && rem <= 0) return 'alarm';
  if (s.pausedAt) return 'paused';
  return 'active';
}
const STATUS_LABEL = { empty: 'BOŞ', active: 'DOLU', paused: 'DURDU', alarm: 'SÜRE DOLDU' };

/* ------------------------------------------------------------------ *
 *  UI durumu
 * ------------------------------------------------------------------ */
const ui = {
  view: 'rooms',
  roomId: null,
  drawerCat: 'Tümü',
  roomFilter: 'all',
  prodCat: 'Tümü',
  prodSearch: '',
  reportRange: 'today',
  reportFrom: dayStart(),
  reportTo: dayStart(),
  histRange: 'today',
  histFrom: dayStart(),
  histTo: dayStart(),
  histSearch: '',
  openForm: { gameId: null, players: 2, limit: null },
};

/* ------------------------------------------------------------------ *
 *  Bildirim, ses, modal
 * ------------------------------------------------------------------ */
function toast(msg, type = 'info', ms = 3000) {
  const box = $('#toasts');
  while (box.children.length >= 4) box.firstElementChild.remove();
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = msg;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 300); }, ms);
}

let audioCtx = null;
function beep(times = 3) {
  if (!db.settings.alarmSound) return;
  try {
    audioCtx = audioCtx || new AudioContext();
    for (let i = 0; i < times; i++) {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'square';
      o.frequency.value = 880;
      const t = audioCtx.currentTime + i * 0.4;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(audioCtx.destination);
      o.start(t);
      o.stop(t + 0.32);
    }
  } catch (_) { /* ses yoksa sessiz geç */ }
}

let modalOnClose = null;
function openModal({ title, body, foot = '', wide = false, onMount, onClose }) {
  const m = $('#modal');
  m.className = 'modal' + (wide ? ' wide' : '');
  m.innerHTML = `
    <div class="modal-head"><span>${title}</span><button class="btn btn-ghost icon-btn" data-act="modal-close" title="Kapat">✕</button></div>
    <div class="modal-body">${body}</div>
    ${foot ? `<div class="modal-foot">${foot}</div>` : ''}`;
  $('#modalBackdrop').classList.add('open');
  modalOnClose = onClose || null;
  if (onMount) onMount(m);
  const first = m.querySelector('[autofocus]');
  if (first) setTimeout(() => first.focus(), 30);
}
function closeModal() {
  $('#modalBackdrop').classList.remove('open');
  $('#modal').innerHTML = '';
  const cb = modalOnClose;
  modalOnClose = null;
  if (cb) cb();
}
const modalOpen = () => $('#modalBackdrop').classList.contains('open');

function confirmDialog(message, { title = 'Onay', okText = 'Evet', danger = false } = {}) {
  return new Promise(resolve => {
    let done = false;
    openModal({
      title,
      body: `<div style="font-size:15px;line-height:1.5">${message}</div>`,
      foot: `<button class="btn" id="cfNo">Vazgeç</button><button class="btn ${danger ? 'btn-red' : 'btn-accent'}" id="cfYes" autofocus>${okText}</button>`,
      onMount: m => {
        $('#cfNo', m).onclick = () => { done = true; closeModal(); resolve(false); };
        $('#cfYes', m).onclick = () => { done = true; closeModal(); resolve(true); };
      },
      onClose: () => { if (!done) resolve(false); },
    });
  });
}

function promptDialog(message, { title = 'Giriş', value = '', type = 'text', okText = 'Tamam', hint = '' } = {}) {
  return new Promise(resolve => {
    let done = false;
    openModal({
      title,
      body: `<div class="field"><label>${message}</label><input class="input" id="pdIn" type="${type}" value="${esc(value)}" autofocus>${hint ? `<div class="hint">${hint}</div>` : ''}</div>`,
      foot: `<button class="btn" id="pdNo">Vazgeç</button><button class="btn btn-accent" id="pdOk">${okText}</button>`,
      onMount: m => {
        const ok = () => { done = true; const v = $('#pdIn', m).value; closeModal(); resolve(v); };
        $('#pdNo', m).onclick = () => { done = true; closeModal(); resolve(null); };
        $('#pdOk', m).onclick = ok;
        $('#pdIn', m).onkeydown = e => { if (e.key === 'Enter') ok(); };
      },
      onClose: () => { if (!done) resolve(null); },
    });
  });
}

/* ------------------------------------------------------------------ *
 *  Ürün görseli
 * ------------------------------------------------------------------ */
function prodImg(p) {
  if (!p) return window.productArtSvg('nargile');
  return p.image ? `<img src="${p.image}" alt="">` : window.productArtSvg(p.art);
}
function gameImg(g, fallbackName = '') {
  if (!g) return window.gameCoverSvg(fallbackName || 'Oyun', 'diger');
  return g.image ? `<img src="${g.image}" alt="">` : window.gameCoverSvg(g.name, g.genre);
}
function sessionGameImg(s) { return s.gameId || s.gameName ? gameImg(game(s.gameId), s.gameName) : ''; }

function itemImg(it) {
  const p = product(it.pid);
  return p ? prodImg(p) : window.productArtSvg(it.art);
}

/* ------------------------------------------------------------------ *
 *  Navigasyon
 * ------------------------------------------------------------------ */
const VIEW_TITLES = { rooms: 'Masalar / Odalar', queue: 'Sıra — Bekleyen Müşteriler', games: 'Oyunlar', products: 'Ürünler & Stok', reports: 'Raporlar', history: 'Hesap Geçmişi', settings: 'Ayarlar' };

function setView(v) {
  ui.view = v;
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  $('#viewTitle').textContent = VIEW_TITLES[v];
  if (v !== 'rooms') closeDrawer();
  render();
}

function render() {
  const fn = { rooms: renderRooms, queue: renderQueue, games: renderGames, products: renderProducts, reports: renderReports, history: renderHistory, settings: renderSettings }[ui.view];
  const view = $('#view');
  const st = view.scrollTop;
  view.innerHTML = fn();
  view.scrollTop = st;
  updateSidebar();
}

function updateSidebar() {
  $('#brandName').textContent = db.settings.salonName;
  document.title = db.settings.salonName + ' — PS Salon Yönetim';
  const t0 = dayStart();
  const today = db.history.filter(h => h.end >= t0);
  $('#todayRevenue').textContent = money(today.reduce((a, h) => a + h.total, 0));
  $('#todayCount').textContent = today.length;
  const open = db.rooms.filter(r => r.session);
  $('#openCount').textContent = `${open.length} / ${db.rooms.length}`;
  $('#openAmount').textContent = money(open.reduce((a, r) => a + sessionTotal(r.session), 0));
  const qc = $('#queueCount'); if (qc) { qc.textContent = db.queue.length; qc.hidden = !db.queue.length; }
}

/* ------------------------------------------------------------------ *
 *  MASALAR
 * ------------------------------------------------------------------ */
function renderRooms() {
  const now = Date.now();
  const counts = { all: db.rooms.length, busy: db.rooms.filter(r => r.session).length };
  counts.free = counts.all - counts.busy;
  let rooms = db.rooms;
  if (ui.roomFilter === 'busy') rooms = rooms.filter(r => r.session);
  if (ui.roomFilter === 'free') rooms = rooms.filter(r => !r.session);

  return `
    ${queueStripHtml()}
    <div class="toolbar">
      <div class="chips">
        <button class="chip ${ui.roomFilter === 'all' ? 'active' : ''}" data-act="room-filter" data-f="all">Tümü<span class="count">${counts.all}</span></button>
        <button class="chip ${ui.roomFilter === 'busy' ? 'active' : ''}" data-act="room-filter" data-f="busy">Dolu<span class="count">${counts.busy}</span></button>
        <button class="chip ${ui.roomFilter === 'free' ? 'active' : ''}" data-act="room-filter" data-f="free">Boş<span class="count">${counts.free}</span></button>
      </div>
      <div class="spacer"></div>
      <button class="btn btn-accent" data-act="room-add">＋ Masa / Oda Ekle</button>
    </div>
    <div class="room-grid">
      ${rooms.map(r => roomCard(r, now)).join('')}
      ${ui.roomFilter !== 'busy' ? `<button class="room-card room-add" data-act="room-add">＋ Yeni Masa / Oda</button>` : ''}
    </div>
    ${!db.rooms.length ? '<div class="empty-state">Henüz masa yok. Sağ üstten masa/oda ekleyin.</div>' : ''}`;
}

function roomCard(r, now) {
  const s = r.session;
  const st = roomStatus(r, now);
  const sel = ui.roomId === r.id ? ' selected' : '';
  if (!s) {
    return `
      <div class="room-card st-empty${sel}" data-act="room-open" data-id="${r.id}" data-card="${r.id}">
        <div class="room-head">
          <div><div class="room-name">${esc(r.name)}</div><div class="room-type">${esc(r.type)} · ${money(num(r.rate2))} / saat</div></div>
          <span class="badge empty">BOŞ</span>
        </div>
        ${queueForRoom(r.id).length ? `<div class="q-badge">👥 Sırada: <b>${esc(queueForRoom(r.id)[0].name)}</b>${queueForRoom(r.id).length > 1 ? ` +${queueForRoom(r.id).length - 1}` : ''}</div>` : '<div class="room-empty-big">🎮</div>'}
        <button class="btn btn-green btn-lg btn-block" data-act="room-open" data-id="${r.id}">▶ MASAYI AÇ</button>
      </div>`;
  }
  const rem = remainingMs(s, now);
  const gName = s.gameName || '';
  return `
    <div class="room-card st-${st}${sel}" data-act="room-open" data-id="${r.id}" data-card="${r.id}">
      <div class="room-head">
        <div><div class="room-name">${esc(r.name)}</div><div class="room-type">${esc(r.type)} · ${s.players === 4 ? '3-4' : '1-2'} kişi</div></div>
        <span class="badge ${st}">${STATUS_LABEL[st]}</span>
      </div>
      <div class="room-game">
        <div class="game-cover sm">${sessionGameImg(s) || '<div class="no-game">?</div>'}</div>
        <div class="room-game-info">
          <div class="room-game-name">${gName ? esc(gName) : '<span class="muted">Oyun seçilmedi</span>'}</div>
          <div class="room-timer" data-live="timer">${fmtDur(elapsedMs(s, now))}</div>
          ${rem !== null ? `<div class="remaining ${rem <= 0 ? 'over' : ''}" data-live="remaining">${remText(rem)}</div>` : ''}
        </div>
      </div>
      ${queueForRoom(r.id).length ? `<div class="q-badge">👥 Sırada ${queueForRoom(r.id).length} kişi: <b>${esc(queueForRoom(r.id)[0].name)}</b></div>` : ''}
      <div class="room-total"><span class="muted">Tutar</span><b data-live="total">${money(sessionTotal(s, now))}</b></div>
    </div>`;
}

function remText(rem) {
  return rem > 0 ? `⏳ ${fmtDur(rem)} kaldı` : `⚠ ${fmtDur(-rem)} aşıldı`;
}

/* ---------- Masa ekle / düzenle ---------- */
function roomForm(r) {
  const isNew = !r;
  r = r || { name: `Masa ${db.rooms.length + 1}`, type: 'PS5', rate2: 120, rate4: 160 };
  openModal({
    title: isNew ? 'Yeni Masa / Oda' : `Düzenle: ${esc(r.name)}`,
    body: `
      <div class="form">
        <div class="field"><label>Masa / Oda adı</label><input class="input" id="rfName" value="${esc(r.name)}" autofocus></div>
        <div class="field"><label>Tür / Konsol</label>
          <select class="input" id="rfType">${ROOM_TYPES.map(t => `<option ${t === r.type ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="form-row">
          <div class="field"><label>Saatlik ücret (1-2 kol)</label><input class="input" id="rfRate2" type="number" min="0" step="1" value="${num(r.rate2)}"></div>
          <div class="field"><label>Saatlik ücret (3-4 kol)</label><input class="input" id="rfRate4" type="number" min="0" step="1" value="${r.rate4 ? num(r.rate4) : ''}"><div class="hint">Boş bırakılırsa normal ücret uygulanır</div></div>
        </div>
        ${!isNew && r.session ? '<div class="hint">⚠ Masa açık: ücret değişikliği şu andan itibaren geçerli olur, geçen süre eski ücretle hesaplanır.</div>' : ''}
      </div>`,
    foot: `
      ${!isNew ? `<button class="btn btn-red" id="rfDel" style="margin-right:auto">🗑 Sil</button>` : ''}
      <button class="btn" data-act="modal-close">Vazgeç</button>
      <button class="btn btn-accent" id="rfSave">${isNew ? 'Ekle' : 'Kaydet'}</button>`,
    onMount: m => {
      $('#rfSave', m).onclick = () => {
        const name = $('#rfName', m).value.trim();
        if (!name) return toast('Ad boş olamaz', 'err');
        if (db.rooms.some(x => x.name.toLowerCase() === name.toLowerCase() && x.id !== r.id)) return toast('Bu isimde bir masa zaten var', 'err');
        const data = { name, type: $('#rfType', m).value, rate2: num($('#rfRate2', m).value), rate4: $('#rfRate4', m).value === '' ? null : num($('#rfRate4', m).value) };
        if (isNew) {
          db.rooms.push({ id: uid(), session: null, ...data });
          toast(`<b>${esc(name)}</b> eklendi`, 'ok');
        } else {
          const target = room(r.id);
          Object.assign(target, data);
          if (target.session) {
            const nr = rateFor(target, target.session.players);
            if (nr !== target.session.rate) changeRate(target.session, nr);
          }
          toast('Kaydedildi', 'ok');
        }
        save(); closeModal(); render(); renderDrawer();
      };
      if (!isNew) $('#rfDel', m).onclick = () => deleteRoom(r.id);
    },
  });
}

async function deleteRoom(id) {
  const r = room(id);
  if (r.session) { closeModal(); return toast('Açık masa silinemez. Önce hesabı kapatın.', 'err'); }
  if (!(await confirmDialog(`<b>${esc(r.name)}</b> silinsin mi? Geçmiş kayıtlar korunur.`, { danger: true, okText: 'Sil' }))) return;
  db.rooms = db.rooms.filter(x => x.id !== id);
  db.queue.forEach(q => { if (q.roomId === id) q.roomId = null; });
  if (ui.roomId === id) closeDrawer();
  save(); render();
  toast('Masa silindi', 'ok');
}

/* ---------- Oturum işlemleri ---------- */
function startSession(id, { players = 2, limitMin = null, note = '', gameId = null, queueId = null } = {}) {
  const r = room(id);
  if (r.session) return;
  const g = game(gameId);
  r.session = {
    gameId: g ? g.id : null, gameName: g ? g.name : '', games: g ? [g.name] : [],
    start: Date.now(), players, rate: rateFor(r, players), feeBefore: 0, segStart: 0,
    pausedAt: null, pausedTotal: 0, limitMin: limitMin || null, warned: false, alarmed: false,
    items: [], note,
  };
  if (queueId) {
    const q = db.queue.find(x => x.id === queueId);
    if (q) { r.session.note = r.session.note || q.name; db.queue = db.queue.filter(x => x.id !== queueId); }
  }
  save(true);
  toast(`<b>${esc(r.name)}</b> açıldı${g ? ' · ' + esc(g.name) : ''}${limitMin ? ` (${limitMin} dk)` : ''}`, 'ok');
  render(); renderDrawer();
}

function togglePause(id) {
  const s = room(id).session;
  if (!s) return;
  if (s.pausedAt) { s.pausedTotal += Date.now() - s.pausedAt; s.pausedAt = null; toast('Süre devam ediyor', 'ok'); }
  else { s.pausedAt = Date.now(); toast('Süre duraklatıldı', 'warn'); }
  save(); render(); renderDrawer();
}

function setPlayers(id, players) {
  const r = room(id);
  const s = r.session;
  if (!s || s.players === players) return;
  changeRate(s, rateFor(r, players));
  s.players = players;
  save(); render(); renderDrawer();
  toast(`${players} kol ücretine geçildi: ${money(s.rate)}/sa`, 'ok');
}

async function addTime(id) {
  const s = room(id).session;
  const v = await promptDialog('Kaç dakika eklensin?', { title: 'Süre Ekle', type: 'number', value: 30, hint: 'Süresiz masa için girilen süre, bitişte alarm verir.' });
  if (v === null) return;
  const m = Math.round(num(v));
  if (m <= 0) return;
  const elMin = elapsedMs(s) / 60000;
  // Süresi zaten dolmuşsa yeni süreyi şu andan itibaren say
  s.limitMin = s.limitMin ? Math.max(s.limitMin, Math.ceil(elMin)) + m : Math.ceil(elMin) + m;
  s.alarmed = false; s.warned = false;
  save(); render(); renderDrawer();
  toast(`${m} dk eklendi`, 'ok');
}

async function removeLimit(id) {
  const s = room(id).session;
  s.limitMin = null; s.alarmed = false; s.warned = false;
  save(); render(); renderDrawer();
  toast('Masa süresiz moda alındı', 'ok');
}

async function fixStart(id) {
  const s = room(id).session;
  const curMin = Math.round(elapsedMs(s) / 60000);
  const v = await promptDialog('Masa kaç dakikadır açık olmalı?', { title: 'Başlangıcı Düzelt', type: 'number', value: curMin, hint: 'Masayı geç açtıysanız veya yanlış açtıysanız buradan düzeltebilirsiniz.' });
  if (v === null) return;
  const target = Math.max(0, num(v)) * 60000;
  const minAllowed = s.segStart || 0;
  if (target < minAllowed) return toast('Bu süre ücret değişikliği öncesine düşüyor, daha büyük bir değer girin', 'err');
  const now = s.pausedAt || Date.now();
  s.start = now - (s.pausedTotal || 0) - target;
  save(); render(); renderDrawer();
  toast('Başlangıç düzeltildi', 'ok');
}

function transferRoom(id) {
  const from = room(id);
  const empties = db.rooms.filter(r => !r.session);
  if (!empties.length) return toast('Taşınacak boş masa yok', 'err');
  openModal({
    title: `${esc(from.name)} → Masa Taşı`,
    body: `<div class="muted" style="margin-bottom:10px">Süre ve adisyon yeni masaya taşınır. Geçen süre eski masanın ücretiyle, bundan sonrası yeni masanın ücretiyle hesaplanır.</div>
      <div class="room-grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">
      ${empties.map(r => `<button class="btn btn-lg" data-to="${r.id}" style="flex-direction:column"><b>${esc(r.name)}</b><span class="muted" style="font-size:12px">${esc(r.type)} · ${money(num(r.rate2))}/sa</span></button>`).join('')}
      </div>`,
    onMount: m => $$('[data-to]', m).forEach(b => b.onclick = () => {
      const to = room(b.dataset.to);
      const s = from.session;
      changeRate(s, rateFor(to, s.players));
      s.transferredFrom = (s.transferredFrom ? s.transferredFrom + ', ' : '') + from.name;
      to.session = s; from.session = null;
      ui.roomId = to.id;
      save(true); closeModal(); render(); renderDrawer();
      offerSeat(from.id);
      toast(`<b>${esc(from.name)}</b> → <b>${esc(to.name)}</b> taşındı`, 'ok');
    }),
  });
}

async function cancelSession(id) {
  const r = room(id);
  if (!(await confirmDialog(`<b>${esc(r.name)}</b> ücret alınmadan kapatılsın mı?<br><span class="muted">Adisyondaki ürünler stoğa geri eklenir. Bu işlem kayda geçmez.</span>`, { title: 'Masayı İptal Et', danger: true, okText: 'İptal Et' }))) return;
  r.session.items.forEach(it => { const p = product(it.pid); if (p && p.stock !== null) p.stock += it.qty; });
  r.session = null;
  save(true); render(); renderDrawer();
  toast('Masa iptal edildi', 'warn');
  offerSeat(r.id);
}

function gamePickerHtml(selectedId) {
  const list = db.games.filter(g => g.active);
  return `<div class="game-grid">
    ${list.map(g => `
      <button class="game-tile ${g.id === selectedId ? 'on' : ''}" data-act="pick-game" data-gid="${g.id}">
        <div class="game-cover">${gameImg(g)}</div>
        <div class="game-tile-name">${esc(g.name)}</div>
      </button>`).join('')}
  </div>`;
}

function changeGame(id) {
  const s = room(id).session;
  openModal({
    title: '🕹 Hangi oyunu oynuyorlar?',
    wide: true,
    body: gamePickerHtml(s.gameId),
    onMount: m => $$('[data-gid]', m).forEach(b => b.onclick = e => {
      e.stopPropagation();
      const g = game(b.dataset.gid);
      s.gameId = g.id; s.gameName = g.name;
      s.games = s.games || [];
      if (!s.games.includes(g.name)) s.games.push(g.name);
      save(); closeModal(); refreshCard(id); renderDrawer();
      toast(`Oyun: <b>${esc(g.name)}</b>`, 'ok');
    }),
  });
}

/* ---------- Adisyon ---------- */
function addItem(id, pid, qty = 1) {
  const r = room(id);
  const p = product(pid);
  if (!r.session || !p) return;
  if (p.stock !== null && p.stock < qty) return toast(`<b>${esc(p.name)}</b> stokta yok!`, 'err');
  const it = r.session.items.find(i => i.pid === pid && i.price === p.price);
  if (it) it.qty += qty;
  else r.session.items.push({ pid, name: p.name, price: p.price, art: p.art, qty });
  if (p.stock !== null) {
    p.stock -= qty;
    if (p.stock <= num(db.settings.lowStock)) toast(`Stok azaldı: <b>${esc(p.name)}</b> (${p.stock})`, 'warn');
  }
  save(); renderDrawer(); refreshCard(id);
}

function changeItem(id, idx, delta) {
  const s = room(id).session;
  const it = s.items[idx];
  if (!it) return;
  const p = product(it.pid);
  if (delta > 0 && p && p.stock !== null && p.stock < delta) return toast('Stok yetersiz', 'err');
  it.qty += delta;
  if (p && p.stock !== null) p.stock -= delta;
  if (it.qty <= 0) s.items.splice(idx, 1);
  save(); renderDrawer(); refreshCard(id);
}

function removeItem(id, idx) {
  const s = room(id).session;
  const it = s.items[idx];
  const p = product(it.pid);
  if (p && p.stock !== null) p.stock += it.qty;
  s.items.splice(idx, 1);
  save(); renderDrawer(); refreshCard(id);
}

function refreshCard(id) {
  if (ui.view !== 'rooms') return;
  const el = $(`[data-card="${id}"]`);
  const r = room(id);
  if (el && r) { const tmp = document.createElement('div'); tmp.innerHTML = roomCard(r, Date.now()); el.replaceWith(tmp.firstElementChild); }
  updateSidebar();
}

/* ------------------------------------------------------------------ *
 *  Masa detay paneli (sağ çekmece)
 * ------------------------------------------------------------------ */
function openDrawer(id) {
  const changed = ui.roomId !== id;
  if (changed) { ui.drawerCat = 'Tümü'; ui.openForm = { gameId: null, players: 2, limit: null, queueId: null }; }
  ui.roomId = id;
  $('#drawer').classList.add('open');
  renderDrawer();
  if (changed) { const b = $('#drawer .drawer-body'); if (b) b.scrollTop = 0; }
  $$('[data-card]').forEach(c => c.classList.toggle('selected', c.dataset.card === id));
}
function closeDrawer() {
  ui.roomId = null;
  $('#drawer').classList.remove('open');
  $$('[data-card]').forEach(c => c.classList.remove('selected'));
}

function productPickerHtml(selectedCat, items = []) {
  const qtyMap = {};
  items.forEach(i => { qtyMap[i.pid] = (qtyMap[i.pid] || 0) + i.qty; });
  const cats = ['Tümü', ...db.categories];
  const prods = db.products.filter(p => p.active && (selectedCat === 'Tümü' || p.category === selectedCat));
  const low = num(db.settings.lowStock);
  return `
    <div class="chips" style="margin-bottom:10px">${cats.map(c => `<button class="chip ${c === selectedCat ? 'active' : ''}" data-act="pick-cat" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="prod-grid">
      ${prods.map(p => `
        <div class="prod-tile ${p.stock !== null && p.stock <= 0 ? 'out' : ''}" data-act="pick-prod" data-pid="${p.id}" title="${esc(p.name)}">
          ${qtyMap[p.id] ? `<span class="prod-qty">${qtyMap[p.id]}</span>` : ''}
          ${p.stock !== null ? `<span class="prod-stock ${p.stock <= low ? 'low' : ''}">${p.stock}</span>` : ''}
          <div class="prod-img">${prodImg(p)}</div>
          <div class="prod-name">${esc(p.name)}</div>
          <div class="prod-price">${money(p.price)}</div>
        </div>`).join('') || '<div class="empty-state">Bu kategoride ürün yok</div>'}
    </div>`;
}

function renderDrawer() {
  const d = $('#drawer');
  if (!ui.roomId) return;
  const r = room(ui.roomId);
  if (!r) return closeDrawer();
  const body = d.querySelector('.drawer-body');
  const scroll = body ? body.scrollTop : 0;
  const advOpen = !!d.querySelector('details.adv[open]');
  const s = r.session;
  const st = roomStatus(r);
  const now = Date.now();
  let html;

  if (!s) {
    const f = ui.openForm;
    const durations = [[null, 'Süresiz'], [30, '30 dk'], [60, '1 saat'], [90, '1,5 saat'], [120, '2 saat'], [180, '3 saat']];
    const est = f.limit ? `Ödenecek yaklaşık: <b>${money(roundPrice(rateFor(r, f.players) * f.limit / 60))}</b>` : `Saatlik ücret: <b>${money(rateFor(r, f.players))}</b>`;
    const fq = f.queueId ? db.queue.find(x => x.id === f.queueId) : null;
    html = `
      ${fq ? `<div class="seat-banner"><span>👥 Masayı sıradaki <b>${esc(fq.name)}</b> için açıyorsunuz</span><button class="btn btn-sm" data-act="of-unqueue">Vazgeç</button></div>` : ''}
      <div class="step">
        <div class="step-title"><span class="step-no">1</span> Hangi oyun?</div>
        ${gamePickerHtml(f.gameId)}
      </div>
      <div class="step">
        <div class="step-title"><span class="step-no">2</span> Kaç kişi oynayacak?</div>
        <div class="big-choice">
          <button class="${f.players === 2 ? 'on' : ''}" data-act="of-players" data-v="2"><span>👤👤</span>1-2 Kişi<small>${money(rateFor(r, 2))} / saat</small></button>
          <button class="${f.players === 4 ? 'on' : ''}" data-act="of-players" data-v="4"><span>👥👥</span>3-4 Kişi<small>${money(rateFor(r, 4))} / saat</small></button>
        </div>
      </div>
      <div class="step">
        <div class="step-title"><span class="step-no">3</span> Ne kadar süre?</div>
        <div class="big-choice three">
          ${durations.map(([v, l]) => `<button class="${f.limit === v ? 'on' : ''}" data-act="of-limit" data-v="${v ?? ''}">${l}</button>`).join('')}
        </div>
        <div class="hint" style="margin-top:8px;font-size:15px">${est}${f.limit ? ' · Süre bitince alarm çalar' : ''}</div>
      </div>
      ${roomQueueHtml(r)}`;
  } else {
    const rem = remainingMs(s, now);
    const nItems = s.items.reduce((a, i) => a + i.qty, 0);
    html = `
      <div class="card now-playing">
        <div class="game-cover">${sessionGameImg(s) || '<div class="no-game">?</div>'}</div>
        <div class="grow">
          <div class="muted">Oynanan oyun</div>
          <div class="np-name">${s.gameName ? esc(s.gameName) : 'Seçilmedi'}</div>
          <button class="btn" data-act="change-game">🕹 Oyunu Değiştir</button>
        </div>
      </div>

      <div class="card big-timer">
        <div class="t" data-dl="timer">${fmtDur(elapsedMs(s, now))}</div>
        <div class="sub">Açılış saati ${fmtTime(s.start)} · ${s.players === 4 ? '3-4' : '1-2'} kişi · ${money(s.rate)} / saat</div>
        ${s.pausedAt ? '<div class="paused-banner">⏸ SÜRE DURDURULDU</div>' : ''}
        ${outageTotal(s) ? `<div class="sub" style="margin-top:6px">⚡ Elektrik kesintisi: <b>${fmtDurShort(outageTotal(s))}</b> ücretten düşüldü</div>` : ''}
        ${rem !== null ? `<div class="rem-banner ${rem <= 0 ? 'over' : ''}" data-dl="remaining">${remText(rem)}</div>` : ''}
        <div class="fee-grid">
          <div class="fee-box"><div class="l">Oyun</div><div class="v" data-dl="fee">${money(timeFee(s, now))}</div></div>
          <div class="fee-box"><div class="l">Yiyecek/İçecek</div><div class="v">${money(itemsTotal(s.items))}</div></div>
          <div class="fee-box total"><div class="l">TOPLAM</div><div class="v" data-dl="total">${money(sessionTotal(s, now))}</div></div>
        </div>
      </div>

      <div class="action-row">
        <button class="btn btn-lg ${s.pausedAt ? 'btn-green' : 'btn-amber'}" data-act="pause">${s.pausedAt ? '▶ Devam Et' : '⏸ Durdur'}</button>
        <button class="btn btn-lg" data-act="add-time">⏱ Süre Ekle</button>
      </div>

      <details class="adv" ${advOpen ? 'open' : ''}>
        <summary>⚙ Diğer işlemler</summary>
        <div class="adv-body">
          <div class="field"><label>Kişi sayısı (ücret değişir)</label>
            <div class="big-choice">
              <button class="${s.players === 2 ? 'on' : ''}" data-act="players" data-v="2">1-2 Kişi</button>
              <button class="${s.players === 4 ? 'on' : ''}" data-act="players" data-v="4">3-4 Kişi</button>
            </div></div>
          <div class="action-row">
            <button class="btn" data-act="transfer">⇄ Başka Masaya Taşı</button>
            ${s.limitMin ? '<button class="btn" data-act="remove-limit">♾ Süresiz Yap</button>' : ''}
          </div>
          <div class="action-row">
            <button class="btn" data-act="fix-start">✎ Açılış Saatini Düzelt</button>
            <button class="btn" data-act="edit-note">📝 Not Yaz</button>
          </div>
          <button class="btn btn-red btn-block" data-act="cancel-session">✕ Ücret Almadan Masayı Kapat (İptal)</button>
        </div>
      </details>
      ${s.note ? `<div class="muted">📝 ${esc(s.note)}</div>` : ''}

      ${roomQueueHtml(r)}

      <div class="card">
        <div class="card-title"><span>Hesaptaki ürünler</span><span>${nItems} adet · ${money(itemsTotal(s.items))}</span></div>
        <div class="order-list">
          ${s.items.map((it, i) => `
            <div class="order-item">
              <div class="thumb">${itemImg(it)}</div>
              <div><div class="nm">${esc(it.name)}</div><div class="pr">${money(it.price)}</div></div>
              <div class="qty">
                <button class="btn icon-btn" data-act="item-dec" data-i="${i}" title="Bir azalt">−</button>
                <b>${it.qty}</b>
                <button class="btn icon-btn" data-act="item-inc" data-i="${i}" title="Bir artır">＋</button>
              </div>
              <div class="sum">${money(it.price * it.qty)}</div>
            </div>`).join('') || '<div class="empty-state">Henüz ürün yok. Aşağıdaki resimlere dokunarak ekleyin.</div>'}
        </div>
      </div>

      <div class="card">
        <div class="card-title">🥤 Yiyecek / İçecek Ekle — resme dokunun</div>
        ${productPickerHtml(ui.drawerCat, s.items)}
      </div>`;
  }

  d.innerHTML = `
    <div class="drawer-inner">
      <div class="drawer-head">
        <div>
          <div class="drawer-title">${esc(r.name)}</div>
          <div class="row" style="gap:6px;margin-top:4px"><span class="badge type">${esc(r.type)}</span><span class="badge ${st}">${STATUS_LABEL[st]}</span></div>
        </div>
        <div class="row">
          <button class="btn btn-sm" data-act="room-edit" data-id="${r.id}">✎ Masa Ayarı</button>
          <button class="btn btn-lg" data-act="drawer-close" title="Kapat (Esc)">✕ Kapat</button>
        </div>
      </div>
      <div class="drawer-body">${html}</div>
      <div class="drawer-foot">
        ${s
          ? `<button class="btn btn-accent btn-xl grow" data-act="checkout">💰 HESABI KAPAT · <span data-dl="total2">${money(sessionTotal(s, now))}</span></button>`
          : `<button class="btn btn-green btn-xl grow" data-act="of-start">▶ MASAYI AÇ</button>`}
      </div>
    </div>`;
  const nb = d.querySelector('.drawer-body');
  if (nb) nb.scrollTop = scroll;
}

/* ------------------------------------------------------------------ *
 *  Hesap kapatma (ödeme)
 * ------------------------------------------------------------------ */
function checkout(ctx) {
  // ctx: { title, roomName, roomType, timeFee, durationMs, items, onDone(record) }
  const state = { discType: 'tl', disc: 0, method: 'nakit', received: '', cashPart: '', print: db.settings.autoPrint, note: '' };
  const prodTotal = itemsTotal(ctx.items);
  const sub = r2(ctx.timeFee + prodTotal);
  const calc = () => {
    let discount = state.discType === '%' ? sub * Math.min(100, num(state.disc)) / 100 : num(state.disc);
    discount = r2(Math.min(sub, Math.max(0, discount)));
    return { discount, total: r2(sub - discount) };
  };

  const linesHtml = () => {
    const { discount, total } = calc();
    return `
      ${ctx.game ? `<div class="co-line"><span>Oyun</span><b>${esc((ctx.games && ctx.games.length > 1 ? ctx.games : [ctx.game]).join(', '))}</b></div>` : ''}
      ${ctx.outageMs ? `<div class="co-line"><span>⚡ Elektrik kesintisi (ücretsiz)</span><b>${fmtDurShort(ctx.outageMs)}</b></div>` : ''}
      ${ctx.durationMs != null ? `<div class="co-line"><span>Oyun süresi (${fmtDurShort(ctx.durationMs)})</span><b>${money(ctx.timeFee)}</b></div>` : ''}
      ${ctx.items.map(i => `<div class="co-line"><span>${i.qty} × ${esc(i.name)}</span><b>${money(i.price * i.qty)}</b></div>`).join('')}
      <div class="co-line" style="border-top:1px solid var(--line);padding-top:6px"><span>Ara toplam</span><b>${money(sub)}</b></div>
      ${discount ? `<div class="co-line"><span>İndirim</span><b class="red">− ${money(discount)}</b></div>` : ''}
      <div class="co-line total"><span>ÖDENECEK</span><b>${money(total)}</b></div>`;
  };

  const payExtraHtml = () => {
    const { total } = calc();
    if (state.method === 'nakit') {
      const rec = num(state.received);
      const change = r2(rec - total);
      const quick = [...new Set([total, Math.ceil(total / 50) * 50, Math.ceil(total / 100) * 100, Math.ceil(total / 200) * 200, 500, 1000].filter(v => v >= total))].slice(0, 5);
      return `
        <div class="field"><label>Alınan nakit</label><input class="input" id="coRec" type="number" min="0" value="${esc(state.received)}" placeholder="${total}"></div>
        <div class="quick-cash">${quick.map(v => `<button class="chip" data-cash="${v}">${money(v)}</button>`).join('')}</div>
        ${state.received !== '' ? `<div class="change-box ${change < 0 ? 'neg' : ''}"><span>${change < 0 ? 'Eksik' : 'Para üstü'}</span><span>${money(Math.abs(change))}</span></div>` : ''}`;
    }
    if (state.method === 'karma') {
      const cash = Math.min(total, num(state.cashPart));
      return `
        <div class="form-row">
          <div class="field"><label>Nakit kısım</label><input class="input" id="coCash" type="number" min="0" value="${esc(state.cashPart)}"></div>
          <div class="field"><label>Karttan çekilecek</label><input class="input" value="${money(r2(total - cash))}" disabled></div>
        </div>`;
    }
    return '';
  };

  openModal({
    title: `💰 Hesap Kapat — ${esc(ctx.title)}`,
    wide: true,
    body: `
      <div class="report-cols">
        <div class="card"><div class="card-title">Hesap Özeti</div><div class="checkout-lines" id="coLines">${linesHtml()}</div></div>
        <div class="form">
          <div class="field"><label style="font-size:15px">Nasıl ödendi?</label>
            <div class="pay-methods" style="grid-template-columns:repeat(4,1fr)">
              ${Object.entries(PAYMENTS).map(([k, v]) => `<button class="pay-btn ${k === state.method ? 'on' : ''}" data-pm="${k}"><span>${v.icon}</span>${v.label}</button>`).join('')}
            </div></div>
          <div id="coPayExtra" class="form">${payExtraHtml()}</div>
          <details class="adv"><summary>🏷 İndirim / İkram / Not</summary><div class="adv-body">
          <div class="field"><label>İndirim</label>
            <div class="row">
              <div class="seg"><button data-dt="tl" class="on">${esc(db.settings.currency)}</button><button data-dt="%">%</button></div>
              <input class="input" id="coDisc" type="number" min="0" value="" placeholder="0">
              <button class="chip" data-ikram="1" title="Tamamı ikram">İkram</button>
            </div></div>
          <div class="field"><label>Not (isteğe bağlı)</label><input class="input" id="coNote" value="${esc(ctx.note || '')}"></div>
          </div></details>
          <label class="check"><input type="checkbox" id="coPrint" ${state.print ? 'checked' : ''}> Fiş yazdır</label>
        </div>
      </div>`,
    foot: `<button class="btn" data-act="modal-close">Vazgeç</button><button class="btn btn-green btn-lg" id="coOk">✔ Ödemeyi Al ve Kapat</button>`,
    onMount: m => {
      const refresh = () => {
        $('#coLines', m).innerHTML = linesHtml();
        const pe = $('#coPayExtra', m);
        const focused = document.activeElement?.id;
        pe.innerHTML = payExtraHtml();
        bindPay();
        if (focused && $('#' + focused, m)) { const el = $('#' + focused, m); el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (_) { /* number input */ } }
      };
      const bindPay = () => {
        const rec = $('#coRec', m);
        if (rec) rec.oninput = () => { state.received = rec.value; refresh(); };
        $$('[data-cash]', m).forEach(b => b.onclick = () => { state.received = b.dataset.cash; refresh(); });
        const cash = $('#coCash', m);
        if (cash) cash.oninput = () => { state.cashPart = cash.value; refresh(); };
      };
      bindPay();
      $('#coDisc', m).oninput = e => { state.disc = e.target.value; refresh(); };
      $$('[data-dt]', m).forEach(b => b.onclick = () => {
        state.discType = b.dataset.dt;
        $$('[data-dt]', m).forEach(x => x.classList.toggle('on', x === b));
        refresh();
      });
      $('[data-ikram]', m).onclick = () => {
        state.discType = '%'; state.disc = 100;
        $('#coDisc', m).value = 100;
        $$('[data-dt]', m).forEach(x => x.classList.toggle('on', x.dataset.dt === '%'));
        refresh();
      };
      $$('[data-pm]', m).forEach(b => b.onclick = () => {
        state.method = b.dataset.pm;
        $$('[data-pm]', m).forEach(x => x.classList.toggle('on', x === b));
        refresh();
      });
      $('#coOk', m).onclick = () => {
        const { discount, total } = calc();
        if (state.method === 'nakit' && state.received !== '' && num(state.received) < total) return toast('Alınan nakit tutardan az!', 'err');
        let cashAmt = 0, cardAmt = 0, transferAmt = 0;
        if (state.method === 'nakit') cashAmt = total;
        if (state.method === 'kart') cardAmt = total;
        if (state.method === 'havale') transferAmt = total;
        if (state.method === 'karma') { cashAmt = r2(Math.min(total, num(state.cashPart))); cardAmt = r2(total - cashAmt); }
        const rec = {
          id: uid(), no: db.nextNo++, kind: ctx.kind || 'masa',
          roomId: ctx.roomId || null, roomName: ctx.roomName, roomType: ctx.roomType || '',
          game: ctx.game || '', games: ctx.games || [], outageMs: ctx.outageMs || 0,
          start: ctx.start || Date.now(), end: Date.now(), durationMs: ctx.durationMs || 0, players: ctx.players || null,
          timeFee: ctx.timeFee, items: ctx.items.map(i => ({ pid: i.pid, name: i.name, price: i.price, qty: i.qty, category: product(i.pid)?.category || '' })),
          productTotal: prodTotal, subtotal: sub, discount, total,
          payment: state.method, cash: cashAmt, card: cardAmt, transfer: transferAmt,
          received: state.method === 'nakit' && state.received !== '' ? num(state.received) : null,
          note: $('#coNote', m).value.trim(),
        };
        db.history.push(rec);
        ctx.onDone(rec);
        save(true);
        const doPrint = $('#coPrint', m).checked;
        closeModal();
        toast(`Hesap kapatıldı: <b>${money(total)}</b> (${PAYMENTS[state.method].label})`, 'ok');
        if (rec.received != null && rec.received > total) toast(`Para üstü: <b>${money(r2(rec.received - total))}</b>`, 'info', 8000);
        if (doPrint) printReceipt(rec);
        render(); renderDrawer();
      };
    },
  });
}

function checkoutRoom(id) {
  const r = room(id);
  const s = r.session;
  if (!s) return;
  // Hesap kapatma sırasında süre işlememesi için o anki değerleri dondur
  const now = Date.now();
  checkout({
    title: r.name, kind: 'masa', roomId: r.id, roomName: r.name, roomType: r.type,
    start: s.start, durationMs: elapsedMs(s, now), players: s.players,
    timeFee: timeFee(s, now), items: s.items, note: s.note, game: s.gameName || '', games: s.games || [], outageMs: outageTotal(s),
    onDone: () => { r.session = null; setTimeout(() => offerSeat(r.id), 200); },
  });
}

/* ---------- Tezgah satışı (masasız) ---------- */
function counterSale() {
  const cart = [];
  let cat = 'Tümü';
  const draw = m => {
    $('#csPicker', m).innerHTML = productPickerHtml(cat, cart);
    $('#csCart', m).innerHTML = cart.map((it, i) => `
      <div class="order-item">
        <div class="thumb">${itemImg(it)}</div>
        <div><div class="nm">${esc(it.name)}</div><div class="pr">${money(it.price)}</div></div>
        <div class="qty"><button class="btn btn-sm icon-btn" data-cd="${i}">−</button><b>${it.qty}</b><button class="btn btn-sm icon-btn" data-ci="${i}">＋</button></div>
        <div class="sum">${money(it.price * it.qty)}</div>
      </div>`).join('') || '<div class="empty-state">Sepet boş</div>';
    $('#csTotal', m).textContent = money(itemsTotal(cart));
    $('#csPay', m).disabled = !cart.length;
  };
  const add = (pid, delta, m) => {
    const p = product(pid);
    const it = cart.find(i => i.pid === pid);
    const inCart = it ? it.qty : 0;
    if (delta > 0 && p.stock !== null && p.stock < inCart + delta) return toast('Stok yetersiz', 'err');
    if (it) { it.qty += delta; if (it.qty <= 0) cart.splice(cart.indexOf(it), 1); }
    else if (delta > 0) cart.push({ pid, name: p.name, price: p.price, art: p.art, qty: delta });
    draw(m);
  };
  openModal({
    title: '🛒 Tezgah Satışı (masasız)',
    wide: true,
    body: `
      <div style="display:grid;grid-template-columns:1fr 340px;gap:16px">
        <div id="csPicker"></div>
        <div class="card" style="display:flex;flex-direction:column;gap:10px">
          <div class="card-title">Sepet</div>
          <div class="order-list" id="csCart"></div>
          <div class="co-line total"><span>Toplam</span><b id="csTotal"></b></div>
        </div>
      </div>`,
    foot: `<button class="btn" data-act="modal-close">Vazgeç</button><button class="btn btn-accent btn-lg" id="csPay">Ödemeye Geç →</button>`,
    onMount: m => {
      m.addEventListener('click', e => {
        const c = e.target.closest('[data-act="pick-cat"]');
        if (c) { e.stopPropagation(); cat = c.dataset.cat; return draw(m); }
        const p = e.target.closest('[data-act="pick-prod"]');
        if (p) { e.stopPropagation(); return add(p.dataset.pid, 1, m); }
        const inc = e.target.closest('[data-ci]');
        if (inc) return add(cart[+inc.dataset.ci].pid, 1, m);
        const dec = e.target.closest('[data-cd]');
        if (dec) return add(cart[+dec.dataset.cd].pid, -1, m);
      }, true);
      $('#csPay', m).onclick = () => {
        const items = cart.map(i => ({ ...i }));
        checkout({
          title: 'Tezgah', kind: 'tezgah', roomName: 'Tezgah', roomType: 'Tezgah Satışı', timeFee: 0, durationMs: null, items,
          onDone: () => items.forEach(it => { const p = product(it.pid); if (p && p.stock !== null) p.stock -= it.qty; }),
        });
      };
      draw(m);
    },
  });
}

/* ------------------------------------------------------------------ *
 *  Fiş
 * ------------------------------------------------------------------ */
function receiptHtml(h) {
  const st = db.settings;
  const cur = st.currency;
  const m = v => `${(v || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${cur}`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    @page { margin: 4mm; }
    body { font-family: 'Courier New', monospace; font-size: 12px; width: 72mm; margin: 0 auto; color: #000; }
    h2 { text-align: center; margin: 4px 0; font-size: 16px; }
    .c { text-align: center; } .r { display: flex; justify-content: space-between; gap: 6px; }
    hr { border: 0; border-top: 1px dashed #000; margin: 6px 0; }
    .big { font-size: 16px; font-weight: bold; }
  </style></head><body>
    <h2>${esc(st.salonName)}</h2>
    ${st.address ? `<div class="c">${esc(st.address)}</div>` : ''}
    ${st.phone ? `<div class="c">Tel: ${esc(st.phone)}</div>` : ''}
    <hr>
    <div class="r"><span>Fiş No:</span><span>${h.no}</span></div>
    <div class="r"><span>Tarih:</span><span>${fmtDateTime(h.end)}</span></div>
    <div class="r"><span>Masa:</span><span>${esc(h.roomName)}${h.roomType ? ' (' + esc(h.roomType) + ')' : ''}</span></div>
    ${h.kind === 'masa' ? `
      <div class="r"><span>Giriş - Çıkış:</span><span>${fmtTime(h.start)} - ${fmtTime(h.end)}</span></div>
      <div class="r"><span>Süre:</span><span>${fmtDurShort(h.durationMs)}${h.players ? ' / ' + (h.players === 4 ? '3-4' : '1-2') + ' kişi' : ''}</span></div>
      ${h.outageMs ? `<div class="r"><span>Kesinti (düşüldü):</span><span>${fmtDurShort(h.outageMs)}</span></div>` : ''}
      ${h.game ? `<div class="r"><span>Oyun:</span><span>${esc((h.games && h.games.length ? h.games : [h.game]).join(', '))}</span></div>` : ''}` : ''}
    <hr>
    ${h.kind === 'masa' ? `<div class="r"><span>Oyun ücreti</span><span>${m(h.timeFee)}</span></div>` : ''}
    ${h.items.map(i => `<div class="r"><span>${i.qty} x ${esc(i.name)}</span><span>${m(i.price * i.qty)}</span></div>`).join('')}
    <hr>
    <div class="r"><span>Ara Toplam</span><span>${m(h.subtotal)}</span></div>
    ${h.discount ? `<div class="r"><span>İndirim</span><span>-${m(h.discount)}</span></div>` : ''}
    <div class="r big"><span>TOPLAM</span><span>${m(h.total)}</span></div>
    <div class="r"><span>Ödeme</span><span>${PAYMENTS[h.payment]?.label || h.payment}</span></div>
    ${h.payment === 'karma' ? `<div class="r"><span> Nakit / Kart</span><span>${m(h.cash)} / ${m(h.card)}</span></div>` : ''}
    ${h.received != null ? `<div class="r"><span>Alınan</span><span>${m(h.received)}</span></div><div class="r"><span>Para Üstü</span><span>${m(h.received - h.total)}</span></div>` : ''}
    <hr>
    <div class="c">${esc(st.receiptFooter)}</div>
    <div class="c" style="font-size:10px;margin-top:6px">Mali değeri yoktur</div>
  </body></html>`;
}

async function printReceipt(h) {
  const res = await window.api.printHtml(receiptHtml(h));
  if (res && !res.ok && res.reason && res.reason !== 'cancelled') toast('Yazdırılamadı: ' + esc(res.reason), 'err');
}

/* ------------------------------------------------------------------ *
 *  SIRA (bekleyen müşteriler)
 * ------------------------------------------------------------------ */
const queueForRoom = id => db.queue.filter(q => q.roomId === id);
const generalQueue = () => db.queue.filter(q => !q.roomId);
function waitText(ts) {
  const m = Math.floor((Date.now() - ts) / 60000);
  return m < 1 ? 'az önce' : m < 60 ? `${m} dk` : `${Math.floor(m / 60)} sa ${m % 60} dk`;
}
// Bu masanın ne zaman boşalacağı (süreli masalarda)
function freeInText(r) {
  const s = r?.session;
  if (!s) return 'Masa boş';
  const rem = remainingMs(s);
  if (rem === null) return 'Süresiz oynuyorlar';
  return rem > 0 ? `~${Math.ceil(rem / 60000)} dk sonra boşalır` : 'Süresi doldu';
}
function queueTargetText(q) {
  const r = room(q.roomId);
  return r ? r.name : 'Farketmez (ilk boşalan)';
}

function queueRowHtml(q, i, { showRoom = true } = {}) {
  const g = game(q.gameId);
  const r = room(q.roomId);
  return `
    <div class="q-row">
      <div class="q-no">${i + 1}</div>
      ${g ? `<div class="game-cover xs">${gameImg(g)}</div>` : ''}
      <div class="grow" style="min-width:0">
        <div class="q-name">${esc(q.name)} <span class="muted" style="font-weight:600">· ${q.players === 4 ? '3-4' : '1-2'} kişi</span></div>
        <div class="muted q-sub">
          ${showRoom ? `🎯 ${esc(queueTargetText(q))} · ` : ''}⏱ <span data-wait="${q.createdAt}">${waitText(q.createdAt)}</span> bekliyor
          ${g ? ` · 🕹 ${esc(g.name)}` : ''}${q.phone ? ` · 📞 ${esc(q.phone)}` : ''}${q.note ? ` · 📝 ${esc(q.note)}` : ''}
          ${r && r.session && i === 0 ? ` · <b>${freeInText(r)}</b>` : ''}
        </div>
      </div>
      <div class="row" style="gap:6px;flex-shrink:0">
        <button class="btn icon-btn" data-act="q-up" data-id="${q.id}" title="Öne al">↑</button>
        <button class="btn" data-act="q-seat" data-id="${q.id}" title="Masaya oturt">▶ Masaya Al</button>
        <button class="btn icon-btn" data-act="q-edit" data-id="${q.id}" title="Düzenle">✎</button>
        <button class="btn icon-btn btn-ghost" data-act="q-del" data-id="${q.id}" title="Sıradan çıkar">✕</button>
      </div>
    </div>`;
}

// Masalar ekranının üstündeki sıra şeridi
function queueStripHtml() {
  const n = db.queue.length;
  return `
    <div class="q-strip">
      <div class="q-strip-title">👥 Sırada bekleyen: <b>${n}</b></div>
      <div class="q-chips">
        ${db.queue.slice(0, 8).map((q, i) => `
          <button class="q-chip" data-act="goto-queue" title="${esc(queueTargetText(q))}">
            <b>${i + 1}. ${esc(q.name)}</b> <span>${q.players === 4 ? '3-4' : '1-2'} kişi · ${esc(room(q.roomId)?.name || 'Genel')} · <span data-wait="${q.createdAt}">${waitText(q.createdAt)}</span></span>
          </button>`).join('') || '<span class="muted">Şu an bekleyen yok</span>'}
        ${n > 8 ? `<button class="q-chip" data-act="goto-queue">+${n - 8} kişi daha</button>` : ''}
      </div>
      <button class="btn btn-amber btn-lg" data-act="q-add">＋ Sıraya Ekle</button>
    </div>`;
}

function renderQueue() {
  const gen = generalQueue();
  return `
    <div class="toolbar">
      <div class="muted" style="font-size:16px">Masa bekleyen müşteriler. Belirli bir masayı bekleyenler masanın altında, "farketmez" diyenler genel sırada.</div>
      <div class="spacer"></div>
      <button class="btn btn-amber btn-lg" data-act="q-add">＋ Sıraya Ekle</button>
    </div>
    <div class="q-section">
      <h3 class="section-title">🌐 Genel Sıra — ilk boşalan masaya <span class="muted">(${gen.length})</span></h3>
      <div class="q-list">${gen.map((q, i) => queueRowHtml(q, i, { showRoom: false })).join('') || '<div class="empty-state">Genel sırada kimse yok</div>'}</div>
    </div>
    ${db.rooms.map(r => {
      const list = queueForRoom(r.id);
      if (!list.length) return '';
      return `<div class="q-section">
        <h3 class="section-title">🎮 ${esc(r.name)} sırası <span class="muted">(${list.length}) · ${r.session ? freeInText(r) : '<span class="green">Masa şu an BOŞ</span>'}</span></h3>
        <div class="q-list">${list.map((q, i) => queueRowHtml(q, i, { showRoom: false })).join('')}</div>
      </div>`;
    }).join('')}
    ${!db.queue.length ? '<div class="empty-state" style="font-size:18px;padding:40px">Şu an sırada bekleyen müşteri yok 👍</div>' : ''}`;
}

function queueForm(q, { roomId = null } = {}) {
  const isNew = !q;
  const data = q ? { ...q } : { name: '', phone: '', players: 2, roomId, gameId: null, note: '' };
  const draw = m => {
    $$('[data-qp]', m).forEach(b => b.classList.toggle('on', +b.dataset.qp === data.players));
    $$('[data-qr]', m).forEach(b => b.classList.toggle('on', (b.dataset.qr || null) === (data.roomId || null)));
    $$('[data-qg]', m).forEach(b => b.classList.toggle('on', b.dataset.qg === data.gameId));
  };
  openModal({
    title: isNew ? '👥 Sıraya Ekle' : '👥 Sıradaki Müşteriyi Düzenle',
    wide: true,
    body: `
      <div class="form">
        <div class="form-row">
          <div class="field"><label>Müşterinin adı</label><input class="input" id="qfName" value="${esc(data.name)}" placeholder="Örn: Ahmet" autofocus></div>
          <div class="field"><label>Telefon (isteğe bağlı)</label><input class="input" id="qfPhone" value="${esc(data.phone)}" placeholder="05xx..."></div>
        </div>
        <div class="field"><label>Kaç kişi?</label>
          <div class="big-choice"><button data-qp="2">👤👤 1-2 Kişi</button><button data-qp="4">👥👥 3-4 Kişi</button></div></div>
        <div class="field"><label>Hangi masayı bekliyor?</label>
          <div class="big-choice three">
            <button data-qr="">🌐 Farketmez<small>ilk boşalan</small></button>
            ${db.rooms.map(r => `<button data-qr="${r.id}">${esc(r.name)}<small>${r.session ? freeInText(r) : 'Şu an boş'}${queueForRoom(r.id).filter(x => x.id !== data.id).length ? ` · sırada ${queueForRoom(r.id).filter(x => x.id !== data.id).length}` : ''}</small></button>`).join('')}
          </div></div>
        <details class="adv"><summary>🕹 Oyun ve not (isteğe bağlı)</summary><div class="adv-body">
          <div class="game-grid">${db.games.filter(g => g.active).map(g => `<button class="game-tile" data-qg="${g.id}"><div class="game-cover">${gameImg(g)}</div><div class="game-tile-name">${esc(g.name)}</div></button>`).join('')}</div>
          <div class="field"><label>Not</label><input class="input" id="qfNote" value="${esc(data.note)}"></div>
        </div></details>
      </div>`,
    foot: `<button class="btn" data-act="modal-close">Vazgeç</button><button class="btn btn-amber btn-lg" id="qfSave">${isNew ? '＋ Sıraya Ekle' : 'Kaydet'}</button>`,
    onMount: m => {
      draw(m);
      m.addEventListener('click', e => {
        const p = e.target.closest('[data-qp]'); if (p) { data.players = +p.dataset.qp; draw(m); }
        const r = e.target.closest('[data-qr]'); if (r) { data.roomId = r.dataset.qr || null; draw(m); }
        const g = e.target.closest('[data-qg]'); if (g) { data.gameId = data.gameId === g.dataset.qg ? null : g.dataset.qg; draw(m); }
      });
      $('#qfSave', m).onclick = () => {
        const name = $('#qfName', m).value.trim() || `Müşteri ${db.queue.length + 1}`;
        const out = { name, phone: $('#qfPhone', m).value.trim(), players: data.players, roomId: data.roomId, gameId: data.gameId, note: $('#qfNote', m).value.trim() };
        if (isNew) {
          db.queue.push({ id: uid(), createdAt: Date.now(), ...out });
          const pos = data.roomId ? queueForRoom(data.roomId).length : generalQueue().length;
          toast(`<b>${esc(name)}</b> sıraya eklendi · ${esc(room(data.roomId)?.name || 'Genel sıra')} · ${pos}. sırada`, 'ok');
        } else Object.assign(db.queue.find(x => x.id === q.id), out);
        save(); closeModal(); render(); renderDrawer();
        // Beklediği masa şu an boşsa hemen sor
        const target = room(data.roomId);
        if (isNew && target && !target.session) offerSeat(target.id);
      };
    },
  });
}

async function removeQueue(id, ask = true) {
  const q = db.queue.find(x => x.id === id);
  if (!q) return;
  if (ask && !(await confirmDialog(`<b>${esc(q.name)}</b> sıradan çıkarılsın mı?`, { okText: 'Sıradan Çıkar', danger: true }))) return;
  db.queue = db.queue.filter(x => x.id !== id);
  save(); render(); renderDrawer();
}

function moveQueueUp(id) {
  const q = db.queue.find(x => x.id === id);
  // Aynı sıradaki (aynı masa / genel) bir önceki kişiyle yer değiştir
  const same = db.queue.filter(x => (x.roomId || null) === (q.roomId || null));
  const i = same.indexOf(q);
  if (i <= 0) return;
  const a = db.queue.indexOf(same[i - 1]), b = db.queue.indexOf(q);
  [db.queue[a], db.queue[b]] = [db.queue[b], db.queue[a]];
  save(); render(); renderDrawer();
}

// Sıradaki kişiyi bir masaya oturt: masa açma formu onun bilgileriyle dolu açılır
function seatQueue(qid, roomId) {
  const q = db.queue.find(x => x.id === qid);
  if (!q) return;
  const target = roomId ? room(roomId) : room(q.roomId);
  if (target && !target.session) {
    if (ui.view !== 'rooms') setView('rooms');
    openDrawer(target.id);
    ui.openForm = { gameId: q.gameId, players: q.players, limit: null, queueId: q.id };
    renderDrawer();
    return;
  }
  // Uygun boş masa seç
  const empties = db.rooms.filter(r => !r.session);
  if (!empties.length) return toast('Şu an boş masa yok. Masa boşalınca uyarı verilecek.', 'warn', 5000);
  openModal({
    title: `▶ ${esc(q.name)} hangi masaya otursun?`,
    body: `${target ? `<div class="muted" style="margin-bottom:10px">${esc(target.name)} dolu (${freeInText(target)}). Başka bir boş masa seçebilirsiniz:</div>` : ''}
      <div class="big-choice three">${empties.map(r => `<button data-to="${r.id}">${esc(r.name)}<small>${esc(r.type)} · ${money(rateFor(r, q.players))}/sa</small></button>`).join('')}</div>`,
    onMount: m => $$('[data-to]', m).forEach(b => b.onclick = () => { closeModal(); seatQueue(qid, b.dataset.to); }),
  });
}

// Masa boşalınca sırada bekleyen varsa haber ver
function offerSeat(roomId) {
  const r = room(roomId);
  if (!r || r.session) return;
  const q = queueForRoom(roomId)[0] || generalQueue()[0];
  if (!q) return;
  beep(2);
  setTimeout(() => {
    if (modalOpen()) return toast(`🔔 <b>${esc(r.name)}</b> boşaldı · Sırada: <b>${esc(q.name)}</b>`, 'warn', 10000);
    openModal({
      title: `🔔 ${esc(r.name)} boşaldı`,
      body: `<div style="font-size:18px;line-height:1.6">Sırada bekleyen: <b>${esc(q.name)}</b> (${q.players === 4 ? '3-4' : '1-2'} kişi${game(q.gameId) ? ' · ' + esc(game(q.gameId).name) : ''})<br>
        <span class="muted">${q.roomId ? 'Bu masayı bekliyordu' : 'Genel sırada'} · ${waitText(q.createdAt)} bekliyor${q.phone ? ' · 📞 ' + esc(q.phone) : ''}</span></div>`,
      foot: `<button class="btn btn-lg" data-act="modal-close">Sonra</button><button class="btn btn-green btn-lg" id="osGo">▶ Masayı ${esc(q.name)} için aç</button>`,
      onMount: m => { $('#osGo', m).onclick = () => { closeModal(); seatQueue(q.id, r.id); }; },
    });
  }, 350);
}

// Drawer içinde masanın sırası
function roomQueueHtml(r) {
  const list = queueForRoom(r.id);
  const gen = generalQueue();
  return `
    <div class="card">
      <div class="card-title"><span>👥 Bu masanın sırası (${list.length})</span><button class="btn btn-amber btn-sm" data-act="q-add-room" data-id="${r.id}">＋ Sıraya Ekle</button></div>
      <div class="q-list">${list.map((q, i) => queueRowHtml(q, i, { showRoom: false })).join('') || '<div class="empty-state">Bu masayı bekleyen yok</div>'}</div>
      ${!r.session && gen.length ? `<div class="hint mt" style="font-size:14px">Genel sırada ${gen.length} kişi var: ${gen.slice(0, 3).map(q => `<button class="chip" data-act="q-seat-here" data-id="${q.id}">▶ ${esc(q.name)}</button>`).join(' ')}</div>` : ''}
    </div>`;
}

/* ------------------------------------------------------------------ *
 *  OYUNLAR
 * ------------------------------------------------------------------ */
function renderGames() {
  const playing = {};
  db.rooms.forEach(r => { if (r.session?.gameId) (playing[r.session.gameId] = playing[r.session.gameId] || []).push(r.name); });
  return `
    <div class="toolbar">
      <div class="muted" style="font-size:16px">Masalarda seçilebilecek oyunlar. Kapağa tıklayarak düzenleyebilir, kendi kapak resminizi yükleyebilirsiniz.</div>
      <div class="spacer"></div>
      <button class="btn btn-lg" data-act="covers-all">🌐 Kapakları İnternetten İndir</button>
      <button class="btn btn-accent btn-lg" data-act="game-add">＋ Oyun Ekle</button>
    </div>
    <div class="game-grid big">
      ${db.games.map(g => `
        <button class="game-tile ${g.active ? '' : 'inactive'}" data-act="game-edit" data-id="${g.id}">
          <div class="game-cover">${gameImg(g)}</div>
          <div class="game-tile-name">${esc(g.name)}</div>
          <div class="muted" style="font-size:13px">${esc(window.GAME_GENRES[g.genre]?.name || '')}${g.active ? '' : ' · Gizli'}</div>
          ${playing[g.id] ? `<div class="playing-pill">▶ ${playing[g.id].map(esc).join(', ')}</div>` : ''}
        </button>`).join('')}
    </div>`;
}

function gameForm(g) {
  const isNew = !g;
  const data = g ? { ...g } : { name: '', genre: 'futbol', image: null, active: true };
  const preview = () => (data.image ? `<img src="${data.image}" alt="">` : window.gameCoverSvg(data.name || 'Yeni Oyun', data.genre));
  openModal({
    title: isNew ? '🕹 Yeni Oyun' : `🕹 ${esc(g.name)}`,
    wide: true,
    body: `
      <div style="display:grid;grid-template-columns:190px 1fr;gap:18px">
        <div class="form">
          <div class="game-cover" id="gfPrev">${preview()}</div>
          <button class="btn btn-accent" id="gfWeb">🌐 İnternetten Bul</button>
          <label class="btn">📷 Kapak Resmi Yükle<input type="file" id="gfFile" accept="image/*" hidden></label>
          <button class="btn btn-sm" id="gfClr" ${data.image ? '' : 'disabled'}>Resmi kaldır</button>
        </div>
        <div class="form">
          <div class="field"><label>Oyunun adı</label><input class="input" id="gfName" value="${esc(data.name)}" placeholder="Örn: PES 2021" autofocus></div>
          <div class="field"><label>Türü (kapak resmi buna göre çizilir)</label>
            <select class="input" id="gfGenre">${Object.entries(window.GAME_GENRES).map(([k, v]) => `<option value="${k}" ${k === data.genre ? 'selected' : ''}>${v.name}</option>`).join('')}</select></div>
          <label class="check"><input type="checkbox" id="gfActive" ${data.active ? 'checked' : ''}> Masa açarken listede göster</label>
        </div>
      </div>
      <div id="gfSearch" class="mt" hidden>
        <div class="row"><input class="input" id="gfQ" placeholder="Oyun adı yazın"><button class="btn btn-accent" id="gfGo">🔍 Ara</button></div>
        <div class="hint mt">Doğru kapağa dokunun; kapak indirilip kaydedilir.</div>
        <div id="gfResults" class="game-grid mt"></div>
      </div>`,
    foot: `
      ${!isNew ? '<button class="btn btn-red" id="gfDel" style="margin-right:auto">🗑 Sil</button>' : ''}
      <button class="btn" data-act="modal-close">Vazgeç</button>
      <button class="btn btn-accent btn-lg" id="gfSave">${isNew ? 'Ekle' : 'Kaydet'}</button>`,
    onMount: m => {
      const upd = () => { $('#gfPrev', m).innerHTML = preview(); $('#gfClr', m).disabled = !data.image; };
      $('#gfName', m).oninput = e => { data.name = e.target.value; if (!data.image) upd(); };
      $('#gfGenre', m).onchange = e => { data.genre = e.target.value; upd(); };
      $('#gfFile', m).onchange = async e => {
        const f = e.target.files[0];
        if (!f) return;
        try { data.image = await resizeImage(f, 400); upd(); } catch (_) { toast('Resim okunamadı', 'err'); }
      };
      $('#gfClr', m).onclick = () => { data.image = null; upd(); };
      const doSearch = async () => {
        const q = $('#gfQ', m).value.trim();
        if (!q) return;
        const box = $('#gfResults', m);
        box.innerHTML = '<div class="empty-state">Aranıyor...</div>';
        const r = await window.api.coverSearch(q);
        if (!r.ok) { box.innerHTML = `<div class="empty-state red">${esc(r.error)}</div>`; return; }
        if (!r.items.length) { box.innerHTML = '<div class="empty-state">Sonuç bulunamadı. Farklı yazmayı deneyin (ör. "Tekken" yerine "Tekken 8") veya resmi kendiniz yükleyin.</div>'; return; }
        box.innerHTML = r.items.map(it => `
          <button class="game-tile" data-sid="${it.id}" title="${esc(it.name)}">
            <div class="game-cover"><img data-steam="${it.id}" alt=""></div>
            <div class="game-tile-name" style="font-size:12px">${esc(it.name)}</div>
          </button>`).join('');
        bindPreviewFallback(box);
        $$('[data-sid]', box).forEach(b => b.onclick = async () => {
          b.style.opacity = '.5';
          const nm = $('#gfName', m);
          const img = await downloadCover(+b.dataset.sid);
          b.style.opacity = '';
          if (!img) return toast('Bu kapak indirilemedi, başka birini seçin', 'err');
          data.image = img; data.steamId = +b.dataset.sid;
          if (!nm.value.trim()) { nm.value = b.title; data.name = b.title; }
          $$('[data-sid]', box).forEach(x => x.classList.toggle('on', x === b));
          upd();
          toast('Kapak seçildi. Kaydet\'e basmayı unutmayın.', 'ok');
        });
      };
      $('#gfWeb', m).onclick = () => {
        $('#gfSearch', m).hidden = false;
        $('#gfQ', m).value = $('#gfName', m).value.trim();
        if ($('#gfQ', m).value) doSearch(); else $('#gfQ', m).focus();
      };
      $('#gfGo', m).onclick = doSearch;
      $('#gfQ', m).onkeydown = e => { if (e.key === 'Enter') doSearch(); };
      $('#gfSave', m).onclick = () => {
        const name = $('#gfName', m).value.trim();
        if (!name) return toast('Oyunun adını yazın', 'err');
        const out = { name, genre: data.genre, image: data.image, steamId: data.steamId || null, active: $('#gfActive', m).checked };
        if (isNew) db.games.push({ id: uid(), ...out });
        else {
          Object.assign(game(g.id), out);
          db.rooms.forEach(r => { if (r.session?.gameId === g.id) r.session.gameName = name; });
        }
        save(); closeModal(); render();
        toast(isNew ? `<b>${esc(name)}</b> eklendi` : 'Kaydedildi', 'ok');
      };
      if (!isNew) $('#gfDel', m).onclick = async () => {
        if (!(await confirmDialog(`<b>${esc(g.name)}</b> oyun listesinden silinsin mi?`, { danger: true, okText: 'Sil' }))) return;
        db.games = db.games.filter(x => x.id !== g.id);
        save(); render(); toast('Oyun silindi', 'ok');
      };
    },
  });
}

/* ---------- İnternetten kapak (Steam) ---------- */
// Varsayılan oyunların Steam mağaza numaraları. Listede olmayan oyunlar adla aranır.
const STEAM_IDS = {
  'PES 2021': 1259970, 'eFootball': 1665460, 'FIFA 23': 1811260, 'EA FC 25': 2669320, 'NBA 2K25': 2878980,
  'Mortal Kombat 11': 976310, 'Tekken 8': 1778820, 'GTA V': 271590, 'Red Dead Redemption 2': 1174180,
  'Spider-Man 2': 2651280, 'God of War': 1593500, 'Call of Duty': 1938090, 'F1 24': 2488620,
  'Need for Speed': 1846380, 'Rocket League': 252950, 'It Takes Two': 1426210,
};
const steamPreviewUrls = id => [
  `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900.jpg`,
  `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/library_600x900.jpg`,
  `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`,
];
const normName = s => String(s).toLowerCase().replace(/[^a-z0-9ğüşıöç]+/g, ' ').trim();

// Kapağı küçültüp veri dosyasına sığacak boyuta getir
function resizeDataUrl(dataUrl, width = 400) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = reject;
    img.onload = () => {
      const s = Math.min(1, width / img.width);
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * s));
      c.height = Math.max(1, Math.round(img.height * s));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.86));
    };
    img.src = dataUrl;
  });
}

async function downloadCover(steamId) {
  const r = await window.api.coverFetch(steamId);
  if (!r || !r.ok) return null;
  return resizeDataUrl(r.dataUrl);
}

// Önizleme resmi yüklenemezse sıradaki adresi dene
function bindPreviewFallback(root) {
  $$('img[data-steam]', root).forEach(img => {
    const urls = steamPreviewUrls(img.dataset.steam);
    let i = 0;
    img.addEventListener('error', () => {
      i++;
      if (i < urls.length) img.src = urls[i];
      else img.replaceWith(Object.assign(document.createElement('div'), { className: 'no-game', textContent: '?' }));
    });
    img.src = urls[0];
  });
}

async function findSteamId(g) {
  if (g.steamId) return g.steamId;
  if (STEAM_IDS[g.name]) return STEAM_IDS[g.name];
  const r = await window.api.coverSearch(g.name);
  if (!r.ok || !r.items.length) return null;
  const q = normName(g.name).split(' ');
  const hit = r.items.find(it => { const n = normName(it.name); return q.every(w => n.includes(w)); });
  return hit ? hit.id : null;
}

let coverJobRunning = false;
async function downloadAllCovers({ silent = false, onlyMissing = true } = {}) {
  if (coverJobRunning) return;
  coverJobRunning = true;
  const list = db.games.filter(g => !onlyMissing || !g.image);
  const ok = [], fail = [];
  let offline = false;
  if (!silent) {
    openModal({
      title: '🌐 Oyun kapakları indiriliyor',
      body: `<div style="font-size:17px" id="dlStatus">Hazırlanıyor...</div><div class="bar-track mt" style="height:18px"><div class="bar-fill" id="dlBar" style="width:0"></div></div>`,
    });
  }
  for (let i = 0; i < list.length; i++) {
    const g = list[i];
    const st = $('#dlStatus');
    if (st) st.innerHTML = `${i + 1} / ${list.length} · <b>${esc(g.name)}</b>`;
    const bar = $('#dlBar');
    if (bar) bar.style.width = `${(i / list.length) * 100}%`;
    try {
      const id = await findSteamId(g);
      if (!id) { fail.push(g.name); continue; }
      const img = await downloadCover(id);
      if (!img) { fail.push(g.name); continue; }
      const target = game(g.id);
      if (target) { target.image = img; target.steamId = id; ok.push(g.name); save(); }
    } catch (e) {
      fail.push(g.name);
    }
    // İlk iki deneme de başarısızsa büyük ihtimalle internet yok
    if (i === 1 && !ok.length) {
      const probe = await window.api.coverSearch('Tekken');
      if (!probe.ok) { offline = true; fail.push(...list.slice(i + 1).map(x => x.name)); break; }
    }
  }
  coverJobRunning = false;
  if (ok.length) db.settings.coversDownloaded = true;
  save();
  if (['games', 'rooms'].includes(ui.view)) render();
  renderDrawer();
  if (silent) {
    if (ok.length) toast(`🎮 ${ok.length} oyunun kapak resmi indirildi`, 'ok', 5000);
    return;
  }
  openModal({
    title: offline ? '⚠ İnternete bağlanılamadı' : '✔ Kapak indirme bitti',
    body: offline
      ? `<div style="font-size:16px">İnternet bağlantısı yok gibi görünüyor. Bağlantıyı kontrol edip tekrar deneyin.</div>`
      : `<div style="font-size:16px;line-height:1.6">
          <b class="green">${ok.length}</b> oyunun kapağı indirildi.
          ${fail.length ? `<div class="mt"><b>Kapağı bulunamayanlar (${fail.length}):</b><br>${fail.map(esc).join(', ')}</div>
          <div class="hint mt">Bu oyunlar Steam mağazasında olmadığı için otomatik bulunamadı (ör. Fortnite, Gran Turismo 7, UFC 5, Minecraft). Oyuna tıklayıp "📷 Kapak Resmi Yükle" ile bilgisayarınızdaki resmi seçebilirsiniz.</div>` : ''}
        </div>`,
    foot: '<button class="btn btn-accent btn-lg" data-act="modal-close">Tamam</button>',
  });
}

function applyScale() {
  window.api.setZoom(num(db.settings.uiScale) || 1);
}

/* ------------------------------------------------------------------ *
 *  ÜRÜNLER
 * ------------------------------------------------------------------ */
function renderProducts() {
  const cats = ['Tümü', ...db.categories];
  const q = ui.prodSearch.toLowerCase();
  const low = num(db.settings.lowStock);
  const list = db.products.filter(p => (ui.prodCat === 'Tümü' || p.category === ui.prodCat) && (!q || p.name.toLowerCase().includes(q)));
  const lowCount = db.products.filter(p => p.active && p.stock !== null && p.stock <= low).length;
  const stockValue = db.products.reduce((a, p) => a + (p.stock ? p.stock * p.price : 0), 0);
  return `
    <div class="stat-grid">
      <div class="stat"><div class="l">Ürün sayısı</div><div class="v">${db.products.length}</div><div class="s">${db.products.filter(p => p.active).length} satışta</div></div>
      <div class="stat"><div class="l">Kritik stok</div><div class="v ${lowCount ? 'red' : ''}">${lowCount}</div><div class="s">${low} adet ve altı</div></div>
      <div class="stat"><div class="l">Stok değeri (satış)</div><div class="v">${money(stockValue)}</div></div>
    </div>
    <div class="toolbar">
      <div class="chips">${cats.map(c => `<button class="chip ${c === ui.prodCat ? 'active' : ''}" data-act="pm-cat" data-cat="${esc(c)}">${esc(c)}<span class="count">${c === 'Tümü' ? db.products.length : db.products.filter(p => p.category === c).length}</span></button>`).join('')}</div>
      <div class="spacer"></div>
      <input class="search" id="prodSearch" placeholder="🔍 Ürün ara..." value="${esc(ui.prodSearch)}">
      <button class="btn" data-act="cat-manage">🏷 Kategoriler</button>
      <button class="btn btn-accent" data-act="prod-add">＋ Ürün Ekle</button>
    </div>
    <div class="pm-grid">
      ${list.map(p => `
        <div class="pm-card ${p.active ? '' : 'inactive'}">
          <div class="prod-img">${prodImg(p)}</div>
          <div><div class="pm-name">${esc(p.name)}</div><div class="pm-cat">${esc(p.category)}${p.active ? '' : ' · <b>Satışta değil</b>'}</div></div>
          <div class="pm-row">
            <span class="pm-price">${money(p.price)}</span>
            ${p.stock === null ? '<span class="stock-pill inf">∞ Sınırsız</span>' : `<span class="stock-pill ${p.stock <= low ? 'low' : ''}">Stok: ${p.stock}</span>`}
          </div>
          <div class="row">
            <button class="btn btn-sm grow" data-act="prod-edit" data-id="${p.id}">✎ Düzenle</button>
            ${p.stock !== null ? `<button class="btn btn-sm" data-act="prod-stock" data-id="${p.id}" title="Stok girişi">📦 Stok</button>` : ''}
          </div>
        </div>`).join('') || '<div class="empty-state">Ürün bulunamadı</div>'}
    </div>`;
}

function resizeImage(file, size = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const c = document.createElement('canvas');
        const s = Math.min(1, size / Math.max(img.width, img.height));
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function productForm(p) {
  const isNew = !p;
  const data = p ? { ...p } : { name: '', category: ui.prodCat !== 'Tümü' ? ui.prodCat : db.categories[0], price: '', stock: 24, art: 'cips_klasik', image: null, active: true };
  const preview = () => (data.image ? `<img src="${data.image}" style="width:100%;height:100%;object-fit:cover">` : window.productArtSvg(data.art));
  openModal({
    title: isNew ? 'Yeni Ürün' : `Ürün Düzenle: ${esc(p.name)}`,
    wide: true,
    body: `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
        <div class="form">
          <div class="field"><label>Ürün adı</label><input class="input" id="pfName" value="${esc(data.name)}" autofocus placeholder="Örn: Kola 330ml"></div>
          <div class="form-row">
            <div class="field"><label>Kategori</label><select class="input" id="pfCat">${db.categories.map(c => `<option ${c === data.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
            <div class="field"><label>Satış fiyatı (${esc(db.settings.currency)})</label><input class="input" id="pfPrice" type="number" min="0" step="0.5" value="${data.price}"></div>
          </div>
          <div class="form-row">
            <div class="field"><label>Stok adedi</label><input class="input" id="pfStock" type="number" min="0" value="${data.stock ?? ''}" ${data.stock === null ? 'disabled' : ''}></div>
            <div class="field"><label>&nbsp;</label><label class="check"><input type="checkbox" id="pfInf" ${data.stock === null ? 'checked' : ''}> Stok takibi yok (çay, tost vb.)</label></div>
          </div>
          <label class="check"><input type="checkbox" id="pfActive" ${data.active ? 'checked' : ''}> Satışta (masalarda görünür)</label>
        </div>
        <div class="form">
          <div class="row" style="align-items:flex-start">
            <div class="prod-img img-preview" id="pfPreview">${preview()}</div>
            <div class="form grow">
              <label class="btn">📷 Fotoğraf Yükle<input type="file" id="pfFile" accept="image/*" hidden></label>
              <button class="btn" id="pfClearImg" ${data.image ? '' : 'disabled'}>Fotoğrafı kaldır</button>
              <div class="hint">Kendi ürün fotoğrafınızı yükleyebilir veya aşağıdan hazır görsel seçebilirsiniz.</div>
            </div>
          </div>
          <div class="field"><label>Hazır görseller</label>
            <div class="art-picker">${Object.entries(window.PRODUCT_ART).map(([k, a]) => `<div class="art-opt ${!data.image && k === data.art ? 'on' : ''}" data-art="${k}" title="${esc(a.name)}">${window.productArtSvg(k)}</div>`).join('')}</div>
          </div>
        </div>
      </div>`,
    foot: `
      ${!isNew ? '<button class="btn btn-red" id="pfDel" style="margin-right:auto">🗑 Sil</button>' : ''}
      <button class="btn" data-act="modal-close">Vazgeç</button>
      <button class="btn btn-accent" id="pfSave">${isNew ? 'Ekle' : 'Kaydet'}</button>`,
    onMount: m => {
      const upd = () => {
        $('#pfPreview', m).innerHTML = preview();
        $('#pfClearImg', m).disabled = !data.image;
        $$('[data-art]', m).forEach(x => x.classList.toggle('on', !data.image && x.dataset.art === data.art));
      };
      $$('[data-art]', m).forEach(x => x.onclick = () => {
        data.art = x.dataset.art; data.image = null;
        const nm = $('#pfName', m);
        if (!nm.value.trim()) nm.value = window.PRODUCT_ART[data.art].name;
        upd();
      });
      $('#pfFile', m).onchange = async e => {
        const f = e.target.files[0];
        if (!f) return;
        try { data.image = await resizeImage(f); upd(); } catch (_) { toast('Görsel okunamadı', 'err'); }
      };
      $('#pfClearImg', m).onclick = () => { data.image = null; upd(); };
      $('#pfInf', m).onchange = e => { $('#pfStock', m).disabled = e.target.checked; };
      $('#pfSave', m).onclick = () => {
        const name = $('#pfName', m).value.trim();
        if (!name) return toast('Ürün adı gerekli', 'err');
        const price = num($('#pfPrice', m).value);
        if (price <= 0) return toast('Geçerli bir fiyat girin', 'err');
        const out = {
          name, price, category: $('#pfCat', m).value, art: data.art, image: data.image,
          stock: $('#pfInf', m).checked ? null : Math.max(0, Math.round(num($('#pfStock', m).value))),
          active: $('#pfActive', m).checked,
        };
        if (isNew) db.products.push({ id: uid(), ...out });
        else Object.assign(product(p.id), out);
        save(); closeModal(); render(); renderDrawer();
        toast(isNew ? `<b>${esc(name)}</b> eklendi` : 'Ürün güncellendi', 'ok');
      };
      if (!isNew) $('#pfDel', m).onclick = async () => {
        if (!(await confirmDialog(`<b>${esc(p.name)}</b> silinsin mi?<br><span class="muted">Açık adisyonlardaki ve geçmişteki kayıtlar etkilenmez.</span>`, { danger: true, okText: 'Sil' }))) return;
        db.products = db.products.filter(x => x.id !== p.id);
        save(); render(); renderDrawer();
        toast('Ürün silindi', 'ok');
      };
    },
  });
}

async function stockEntry(id) {
  const p = product(id);
  const v = await promptDialog(`<b>${esc(p.name)}</b> — mevcut stok: <b>${p.stock}</b><br>Eklenecek adet (azaltmak için eksi değer girin):`, { title: '📦 Stok Girişi', type: 'number', value: 24 });
  if (v === null) return;
  const n = Math.round(num(v));
  if (!n) return;
  p.stock = Math.max(0, p.stock + n);
  save(); render();
  toast(`${esc(p.name)} stoğu: <b>${p.stock}</b>`, 'ok');
}

function categoryManager() {
  const draw = m => {
    $('#cmList', m).innerHTML = db.categories.map((c, i) => `
      <div class="order-item" style="grid-template-columns:1fr auto auto">
        <div class="nm">${esc(c)} <span class="muted" style="font-weight:400">(${db.products.filter(p => p.category === c).length} ürün)</span></div>
        <div class="row" style="gap:4px">
          <button class="btn btn-sm icon-btn" data-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button class="btn btn-sm icon-btn" data-down="${i}" ${i === db.categories.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="btn btn-sm" data-ren="${i}">Yeniden adlandır</button>
        </div>
        <button class="btn btn-sm btn-red" data-del="${i}">Sil</button>
      </div>`).join('');
  };
  openModal({
    title: '🏷 Kategoriler',
    body: `<div class="row" style="margin-bottom:12px"><input class="input" id="cmNew" placeholder="Yeni kategori adı"><button class="btn btn-accent" id="cmAdd">Ekle</button></div><div class="order-list" id="cmList"></div>`,
    foot: '<button class="btn btn-accent" data-act="modal-close">Tamam</button>',
    onMount: m => {
      draw(m);
      const add = () => {
        const v = $('#cmNew', m).value.trim();
        if (!v || db.categories.includes(v)) return;
        db.categories.push(v); $('#cmNew', m).value = ''; save(); draw(m);
      };
      $('#cmAdd', m).onclick = add;
      $('#cmNew', m).onkeydown = e => { if (e.key === 'Enter') add(); };
      $('#cmList', m).onclick = e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.up) { const i = +b.dataset.up; [db.categories[i - 1], db.categories[i]] = [db.categories[i], db.categories[i - 1]]; }
        if (b.dataset.down) { const i = +b.dataset.down; [db.categories[i + 1], db.categories[i]] = [db.categories[i], db.categories[i + 1]]; }
        if (b.dataset.ren) {
          const i = +b.dataset.ren, old = db.categories[i];
          const row = b.closest('.order-item');
          row.querySelector('.nm').innerHTML = `<input class="input" value="${esc(old)}">`;
          const inp = row.querySelector('input');
          inp.focus();
          const commit = () => {
            const v = inp.value.trim();
            if (v && v !== old && !db.categories.includes(v)) {
              db.categories[i] = v;
              db.products.forEach(p => { if (p.category === old) p.category = v; });
              if (ui.prodCat === old) ui.prodCat = v;
            }
            save(); draw(m);
          };
          inp.onkeydown = ev => { if (ev.key === 'Enter') commit(); if (ev.key === 'Escape') { ev.stopPropagation(); draw(m); } };
          inp.onblur = commit;
          return;
        }
        if (b.dataset.del) {
          const i = +b.dataset.del;
          if (db.products.some(p => p.category === db.categories[i])) return toast('Bu kategoride ürün var. Önce ürünleri başka kategoriye taşıyın.', 'err');
          db.categories.splice(i, 1);
        }
        save(); draw(m);
      };
    },
    onClose: () => render(),
  });
}

/* ------------------------------------------------------------------ *
 *  RAPORLAR
 * ------------------------------------------------------------------ */
function rangeBounds(kind, from, to) {
  const t = dayStart();
  const d = new Date();
  switch (kind) {
    case 'today': return [t, t + DAY];
    case 'yesterday': return [t - DAY, t];
    case 'week': { const dow = (d.getDay() + 6) % 7; return [t - dow * DAY, t + DAY]; }
    case 'month': return [new Date(d.getFullYear(), d.getMonth(), 1).getTime(), t + DAY];
    case 'lastmonth': return [new Date(d.getFullYear(), d.getMonth() - 1, 1).getTime(), new Date(d.getFullYear(), d.getMonth(), 1).getTime()];
    case 'all': return [0, Infinity];
    default: return [from, to + DAY];
  }
}
const RANGES = { today: 'Bugün', yesterday: 'Dün', week: 'Bu Hafta', month: 'Bu Ay', lastmonth: 'Geçen Ay', all: 'Tümü', custom: 'Özel' };

function rangeToolbar(prefix, kind, from, to) {
  return `
    <div class="chips">${Object.entries(RANGES).map(([k, v]) => `<button class="chip ${k === kind ? 'active' : ''}" data-act="${prefix}-range" data-r="${k}">${v}</button>`).join('')}</div>
    ${kind === 'custom' ? `<input type="date" class="input" style="width:auto" id="${prefix}From" value="${toInputDate(from)}"> – <input type="date" class="input" style="width:auto" id="${prefix}To" value="${toInputDate(to)}">` : ''}`;
}

function computeStats(list) {
  const s = { total: 0, time: 0, prod: 0, disc: 0, count: list.length, play: 0, cash: 0, card: 0, transfer: 0, sessions: 0 };
  const prods = {}, rooms = {}, hours = Array(24).fill(0), days = {}, cats = {}, games = {};
  list.forEach(h => {
    s.total += h.total; s.time += h.timeFee; s.prod += h.productTotal; s.disc += h.discount;
    s.cash += h.cash || 0; s.card += h.card || 0; s.transfer += h.transfer || 0;
    if (h.kind === 'masa') {
      s.play += h.durationMs; s.sessions++;
      const gl = h.games && h.games.length ? h.games : (h.game ? [h.game] : []);
      gl.forEach(gn => { games[gn] = games[gn] || { name: gn, n: 0, play: 0 }; games[gn].n++; games[gn].play += h.durationMs / gl.length; });
    }
    h.items.forEach(i => {
      const k = i.name;
      prods[k] = prods[k] || { name: i.name, qty: 0, sum: 0, pid: i.pid };
      prods[k].qty += i.qty; prods[k].sum += i.qty * i.price;
      const c = i.category || 'Diğer';
      cats[c] = (cats[c] || 0) + i.qty * i.price;
    });
    rooms[h.roomName] = rooms[h.roomName] || { name: h.roomName, sum: 0, n: 0, play: 0 };
    rooms[h.roomName].sum += h.total; rooms[h.roomName].n++; rooms[h.roomName].play += h.durationMs || 0;
    hours[new Date(h.end).getHours()] += h.total;
    const dk = toInputDate(h.end);
    days[dk] = days[dk] || { date: dayStart(new Date(h.end)), sum: 0, n: 0, time: 0, prod: 0 };
    days[dk].sum += h.total; days[dk].n++; days[dk].time += h.timeFee; days[dk].prod += h.productTotal;
  });
  return { s, prods: Object.values(prods).sort((a, b) => b.qty - a.qty), rooms: Object.values(rooms).sort((a, b) => b.sum - a.sum), hours, days: Object.values(days).sort((a, b) => b.date - a.date), cats: Object.entries(cats).sort((a, b) => b[1] - a[1]), games: Object.values(games).sort((a, b) => b.n - a.n || b.play - a.play) };
}

function barsHtml(rows) {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return rows.map(([l, v, extra]) => `<div class="bar-row"><span title="${esc(l)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l)}</span><div class="bar-track"><div class="bar-fill" style="width:${(v / max) * 100}%"></div></div><span class="text-right">${extra || money(v)}</span></div>`).join('') || '<div class="empty-state">Veri yok</div>';
}

function renderReports() {
  const [a, b] = rangeBounds(ui.reportRange, ui.reportFrom, ui.reportTo);
  const list = db.history.filter(h => h.end >= a && h.end < b);
  const { s, prods, rooms, hours, days, cats, games } = computeStats(list);
  const maxH = Math.max(1, ...hours);
  const open = db.rooms.filter(r => r.session);
  return `
    <div class="toolbar">
      ${rangeToolbar('rep', ui.reportRange, ui.reportFrom, ui.reportTo)}
      <div class="spacer"></div>
      <button class="btn" data-act="rep-csv">⬇ Excel (CSV)</button>
      <button class="btn btn-accent" data-act="rep-print">🖨 Gün Sonu / Rapor Yazdır</button>
    </div>
    <div class="stat-grid">
      <div class="stat hl"><div class="l">Toplam Ciro</div><div class="v">${money(s.total)}</div><div class="s">${s.count} hesap · ort. ${money(s.count ? s.total / s.count : 0)}</div></div>
      <div class="stat"><div class="l">Oyun (Süre) Geliri</div><div class="v">${money(s.time)}</div><div class="s">${s.sessions} oturum · ${fmtDurShort(s.play)}</div></div>
      <div class="stat"><div class="l">Ürün Satışı</div><div class="v">${money(s.prod)}</div><div class="s">${prods.reduce((x, p) => x + p.qty, 0)} adet ürün</div></div>
      <div class="stat"><div class="l">İndirim / İkram</div><div class="v red">${money(s.disc)}</div></div>
      <div class="stat"><div class="l">💵 Nakit</div><div class="v">${money(s.cash)}</div></div>
      <div class="stat"><div class="l">💳 Kart</div><div class="v">${money(s.card)}</div></div>
      <div class="stat"><div class="l">🏦 Havale / EFT</div><div class="v">${money(s.transfer)}</div></div>
      <div class="stat"><div class="l">Şu an açık masalar</div><div class="v">${open.length}</div><div class="s">Bekleyen tutar: ${money(open.reduce((x, r) => x + sessionTotal(r.session), 0))}</div></div>
    </div>
    <div class="report-cols">
      <div>
        <h3 class="section-title">Masa / Oda Bazında Gelir</h3>
        <div class="tbl-wrap"><div class="bars">${barsHtml(rooms.map(r => [r.name, r.sum, `${money(r.sum)}`]))}</div></div>
        <h3 class="section-title mt">Saatlere Göre Ciro</h3>
        <div class="tbl-wrap"><div class="hour-chart">${hours.map((v, h) => `<div class="hour-col" title="${pad(h)}:00 — ${money(v)}"><div class="b" style="height:${(v / maxH) * 100}%"></div><div class="h">${pad(h)}</div></div>`).join('')}</div></div>
        <h3 class="section-title mt">Kategori Bazında Ürün Satışı</h3>
        <div class="tbl-wrap"><div class="bars">${barsHtml(cats.map(([c, v]) => [c, v]))}</div></div>
      </div>
      <div>
        <h3 class="section-title">🕹 En Çok Oynanan Oyunlar</h3>
        <div class="tbl-wrap" style="max-height:360px;margin-bottom:12px">
          <table class="tbl"><thead><tr><th></th><th>Oyun</th><th class="num">Masa açılışı</th><th class="num">Oynanan süre</th></tr></thead><tbody>
          ${games.map(g => { const gg = db.games.find(x => x.name === g.name); return `<tr><td style="width:52px"><div class="game-cover xs">${gameImg(gg, g.name)}</div></td><td><b>${esc(g.name)}</b></td><td class="num">${g.n}</td><td class="num">${fmtDurShort(g.play)}</td></tr>`; }).join('') || '<tr><td colspan="4" class="empty-state">Henüz oyun kaydı yok</td></tr>'}
          </tbody></table>
        </div>
        <h3 class="section-title">En Çok Satan Ürünler</h3>
        <div class="tbl-wrap" style="max-height:420px">
          <table class="tbl"><thead><tr><th></th><th>Ürün</th><th class="num">Adet</th><th class="num">Tutar</th></tr></thead><tbody>
          ${prods.map(p => `<tr><td style="width:44px"><div class="order-item" style="display:block;padding:0;background:none"><div class="thumb">${itemImg(p)}</div></div></td><td>${esc(p.name)}</td><td class="num">${p.qty}</td><td class="num">${money(p.sum)}</td></tr>`).join('') || '<tr><td colspan="4" class="empty-state">Satış yok</td></tr>'}
          </tbody></table>
        </div>
        ${days.length > 1 ? `
        <h3 class="section-title mt">Günlük Döküm</h3>
        <div class="tbl-wrap" style="max-height:360px">
          <table class="tbl"><thead><tr><th>Tarih</th><th class="num">Hesap</th><th class="num">Süre</th><th class="num">Ürün</th><th class="num">Toplam</th></tr></thead><tbody>
          ${days.map(d => `<tr><td>${fmtDate(d.date)}</td><td class="num">${d.n}</td><td class="num">${money(d.time)}</td><td class="num">${money(d.prod)}</td><td class="num"><b>${money(d.sum)}</b></td></tr>`).join('')}
          </tbody></table>
        </div>` : ''}
      </div>
    </div>`;
}

function reportPrintHtml() {
  const [a, b] = rangeBounds(ui.reportRange, ui.reportFrom, ui.reportTo);
  const list = db.history.filter(h => h.end >= a && h.end < b);
  const { s, prods, rooms } = computeStats(list);
  const cur = db.settings.currency;
  const m = v => `${(v || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${cur}`;
  const label = ui.reportRange === 'custom' ? `${fmtDate(a)} - ${fmtDate(b - DAY)}` : RANGES[ui.reportRange];
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body { font-family: 'Courier New', monospace; font-size: 12px; width: 72mm; margin: 0 auto; }
    h2,h3 { text-align: center; margin: 4px 0; } .r { display: flex; justify-content: space-between; } hr { border: 0; border-top: 1px dashed #000; }
  </style></head><body>
    <h2>${esc(db.settings.salonName)}</h2><h3>RAPOR — ${esc(label)}</h3>
    <div class="r"><span>Yazdırma:</span><span>${fmtDateTime(Date.now())}</span></div><hr>
    <div class="r"><b>TOPLAM CİRO</b><b>${m(s.total)}</b></div>
    <div class="r"><span>Hesap sayısı</span><span>${s.count}</span></div>
    <div class="r"><span>Oyun geliri</span><span>${m(s.time)}</span></div>
    <div class="r"><span>Ürün geliri</span><span>${m(s.prod)}</span></div>
    <div class="r"><span>İndirim</span><span>${m(s.disc)}</span></div>
    <div class="r"><span>Toplam oyun süresi</span><span>${fmtDurShort(s.play)}</span></div><hr>
    <div class="r"><span>Nakit</span><span>${m(s.cash)}</span></div>
    <div class="r"><span>Kart</span><span>${m(s.card)}</span></div>
    <div class="r"><span>Havale/EFT</span><span>${m(s.transfer)}</span></div><hr>
    <b>Masalar</b>${rooms.map(r => `<div class="r"><span>${esc(r.name)} (${r.n})</span><span>${m(r.sum)}</span></div>`).join('')}<hr>
    <b>Ürünler</b>${prods.map(p => `<div class="r"><span>${p.qty} x ${esc(p.name)}</span><span>${m(p.sum)}</span></div>`).join('')}
  </body></html>`;
}

function historyCsv(list) {
  const cols = ['Fiş No', 'Tarih', 'Masa', 'Tür', 'Başlangıç', 'Bitiş', 'Süre (dk)', 'Kişi', 'Oyun', 'Süre Ücreti', 'Ürünler', 'Ürün Toplamı', 'İndirim', 'Toplam', 'Ödeme', 'Nakit', 'Kart', 'Havale', 'Not'];
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const n = v => (v || 0).toFixed(2).replace('.', ',');
  const rows = list.map(h => [
    h.no, fmtDate(h.end), h.roomName, h.roomType, h.kind === 'masa' ? fmtTime(h.start) : '', fmtTime(h.end),
    h.kind === 'masa' ? Math.round(h.durationMs / 60000) : '', h.players || '', (h.games && h.games.length ? h.games : [h.game || '']).join(', '), n(h.timeFee),
    h.items.map(i => `${i.qty}x ${i.name}`).join(', '), n(h.productTotal), n(h.discount), n(h.total),
    PAYMENTS[h.payment]?.label || h.payment, n(h.cash), n(h.card), n(h.transfer), h.note || '',
  ].map(q).join(';'));
  return [cols.map(q).join(';'), ...rows].join('\r\n');
}

/* ------------------------------------------------------------------ *
 *  GEÇMİŞ
 * ------------------------------------------------------------------ */
function historyList() {
  const [a, b] = rangeBounds(ui.histRange, ui.histFrom, ui.histTo);
  const q = ui.histSearch.toLowerCase();
  return db.history.filter(h => h.end >= a && h.end < b && (!q ||
    h.roomName.toLowerCase().includes(q) || (h.game || '').toLowerCase().includes(q) || String(h.no) === q || (h.note || '').toLowerCase().includes(q) ||
    h.items.some(i => i.name.toLowerCase().includes(q)))).sort((x, y) => y.end - x.end);
}

function renderHistory() {
  const list = historyList();
  return `
    <div class="toolbar">
      ${rangeToolbar('hist', ui.histRange, ui.histFrom, ui.histTo)}
      <div class="spacer"></div>
      <input class="search" id="histSearch" placeholder="🔍 Masa, fiş no, ürün, not..." value="${esc(ui.histSearch)}">
      <button class="btn" data-act="hist-csv">⬇ CSV</button>
    </div>
    <div class="muted" style="margin-bottom:10px">${list.length} kayıt · Toplam <b style="color:var(--text)">${money(list.reduce((x, h) => x + h.total, 0))}</b></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>No</th><th>Tarih</th><th>Masa</th><th>Süre</th><th class="num">Süre Ücr.</th><th class="num">Ürün</th><th class="num">İndirim</th><th class="num">Toplam</th><th>Ödeme</th><th></th></tr></thead>
        <tbody>
        ${list.map(h => `<tr>
          <td>#${h.no}</td>
          <td>${fmtDate(h.end)} <span class="muted">${h.kind === 'masa' ? fmtTime(h.start) + '–' : ''}${fmtTime(h.end)}</span></td>
          <td><b>${esc(h.roomName)}</b> <span class="muted">${esc(h.roomType)}</span>${h.game ? `<div class="muted" style="font-size:13px">🕹 ${esc((h.games && h.games.length ? h.games : [h.game]).join(', '))}</div>` : ''}</td>
          <td>${h.kind === 'masa' ? fmtDurShort(h.durationMs) : '—'}</td>
          <td class="num">${money(h.timeFee)}</td>
          <td class="num">${money(h.productTotal)}</td>
          <td class="num ${h.discount ? 'red' : ''}">${h.discount ? '−' + money(h.discount) : '—'}</td>
          <td class="num"><b>${money(h.total)}</b></td>
          <td>${PAYMENTS[h.payment]?.icon || ''} ${PAYMENTS[h.payment]?.label || h.payment}</td>
          <td class="text-right" style="white-space:nowrap">
            <button class="btn btn-sm" data-act="hist-view" data-id="${h.id}">Detay</button>
            <button class="btn btn-sm" data-act="hist-print" data-id="${h.id}" title="Fiş yazdır">🖨</button>
            <button class="btn btn-sm btn-ghost" data-act="hist-del" data-id="${h.id}" title="Sil">🗑</button>
          </td></tr>`).join('') || '<tr><td colspan="10" class="empty-state">Bu aralıkta kayıt yok</td></tr>'}
        </tbody>
      </table>
    </div>`;
}

function historyDetail(id) {
  const h = db.history.find(x => x.id === id);
  openModal({
    title: `🧾 Fiş #${h.no} — ${esc(h.roomName)}`,
    body: `<div class="checkout-lines">
      <div class="co-line"><span>Tarih</span><b>${fmtDateTime(h.end)}</b></div>
      ${h.kind === 'masa' ? `<div class="co-line"><span>Giriş – Çıkış</span><b>${fmtTime(h.start)} – ${fmtTime(h.end)}</b></div>
      <div class="co-line"><span>Süre / Kişi</span><b>${fmtDurShort(h.durationMs)} / ${h.players === 4 ? '3-4' : '1-2'} kişi</b></div>
      ${h.game ? `<div class="co-line"><span>Oyun</span><b>${esc((h.games && h.games.length ? h.games : [h.game]).join(', '))}</b></div>` : ''}
      ${h.outageMs ? `<div class="co-line"><span>⚡ Elektrik kesintisi (ücretsiz)</span><b>${fmtDurShort(h.outageMs)}</b></div>` : ''}
      <div class="co-line"><span>Oyun ücreti</span><b>${money(h.timeFee)}</b></div>` : ''}
      ${h.items.map(i => `<div class="co-line"><span>${i.qty} × ${esc(i.name)}</span><b>${money(i.price * i.qty)}</b></div>`).join('')}
      <div class="co-line" style="border-top:1px solid var(--line);padding-top:6px"><span>Ara toplam</span><b>${money(h.subtotal)}</b></div>
      ${h.discount ? `<div class="co-line"><span>İndirim</span><b class="red">− ${money(h.discount)}</b></div>` : ''}
      <div class="co-line total"><span>TOPLAM</span><b>${money(h.total)}</b></div>
      <div class="co-line"><span>Ödeme</span><b>${PAYMENTS[h.payment]?.label}${h.payment === 'karma' ? ` (Nakit ${money(h.cash)} + Kart ${money(h.card)})` : ''}</b></div>
      ${h.received != null ? `<div class="co-line"><span>Alınan / Para üstü</span><b>${money(h.received)} / ${money(h.received - h.total)}</b></div>` : ''}
      ${h.note ? `<div class="co-line"><span>Not</span><b>${esc(h.note)}</b></div>` : ''}
    </div>`,
    foot: `<button class="btn" data-act="modal-close">Kapat</button><button class="btn btn-accent" id="hdPrint">🖨 Fiş Yazdır</button>`,
    onMount: m => { $('#hdPrint', m).onclick = () => printReceipt(h); },
  });
}

/* ------------------------------------------------------------------ *
 *  AYARLAR
 * ------------------------------------------------------------------ */
function renderSettings() {
  const st = db.settings;
  const opt = (vals, cur, fmt) => vals.map(v => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${fmt(v)}</option>`).join('');
  return `
    <div class="settings-grid">
      <div class="card">
        <div class="card-title">Yazı ve Düğme Boyutu</div>
        <div class="big-choice three">
          ${[[1, 'Normal'], [1.1, 'Büyük'], [1.25, 'Çok Büyük']].map(([v, l]) => `<button class="${num(st.uiScale) === v ? 'on' : ''}" data-act="ui-scale" data-v="${v}" style="font-size:${14 * v}px">${l}</button>`).join('')}
        </div>
        <div class="hint" style="margin-top:8px">Ekranda yazılar küçük geliyorsa "Büyük" veya "Çok Büyük" seçin. Klavyeden Ctrl + / Ctrl − de kullanılabilir.</div>
      </div>
      <div class="card">
        <div class="card-title">İşletme Bilgileri</div>
        <div class="form">
          <div class="field"><label>Salon adı</label><input class="input" data-set="salonName" value="${esc(st.salonName)}"></div>
          <div class="field"><label>Adres (fişte görünür)</label><input class="input" data-set="address" value="${esc(st.address)}"></div>
          <div class="field"><label>Telefon (fişte görünür)</label><input class="input" data-set="phone" value="${esc(st.phone)}"></div>
          <div class="field"><label>Fiş alt yazısı</label><input class="input" data-set="receiptFooter" value="${esc(st.receiptFooter)}"></div>
          <div class="field"><label>Para birimi simgesi</label><input class="input" data-set="currency" value="${esc(st.currency)}" style="width:100px"></div>
        </div>
      </div>
      <div class="card">
        <div class="card-title">Ücretlendirme Kuralları</div>
        <div class="form">
          <div class="field"><label>Süre yuvarlama</label>
            <select class="input" data-set="roundMinutes" data-num="1">${opt([1, 5, 10, 15, 30, 60], st.roundMinutes, v => v === 1 ? 'Dakika dakika (yuvarlama yok)' : `Başlanan her ${v} dakika tam sayılır`)}</select></div>
          <div class="field"><label>Minimum ücretlendirilecek süre (dk)</label><input class="input" type="number" min="0" data-set="minMinutes" data-num="1" value="${st.minMinutes}"><div class="hint">Örn. 30 yazarsanız 10 dk oynayan da 30 dk ücreti öder. 0 = kapalı.</div></div>
          <div class="field"><label>Tutar yuvarlama</label>
            <select class="input" data-set="priceRound" data-num="1">${opt([0, 0.5, 1, 5, 10], st.priceRound, v => v === 0 ? 'Kuruşlu (yuvarlama yok)' : `En yakın ${v} ${st.currency}`)}</select></div>
          <div class="hint">Örnek: 120 ${esc(st.currency)}/sa masada 47 dk → <b>${money(exampleFee(120, 47))}</b></div>
        </div>
      </div>
      <div class="card">
        <div class="card-title">Alarm, Stok ve Fiş</div>
        <div class="form">
          <div class="field"><label>Süreli masalarda kaç dk kala uyarı verilsin?</label><input class="input" type="number" min="0" data-set="warnMinutes" data-num="1" value="${st.warnMinutes}"></div>
          <div class="field"><label>Kritik stok seviyesi</label><input class="input" type="number" min="0" data-set="lowStock" data-num="1" value="${st.lowStock}"></div>
          <label class="check"><input type="checkbox" data-set="alarmSound" ${st.alarmSound ? 'checked' : ''}> Süre dolunca sesli alarm</label>
          <label class="check"><input type="checkbox" data-set="autoPrint" ${st.autoPrint ? 'checked' : ''}> Hesap kapatınca fiş yazdır (varsayılan)</label>
          <button class="btn" data-act="test-alarm">🔔 Alarmı Test Et</button>
        </div>
      </div>
      <div class="card">
        <div class="card-title">⚡ Elektrik Kesintisi</div>
        <div class="form">
          <div class="hint" style="font-size:14px">Açık masalar her değişiklikte diske kaydedilir; elektrik gidip gelince program açıldığında masalar kaldığı yerden devam eder. Ayrıca her 10 dakikada bir anlık yedek alınır.</div>
          <div class="field"><label>Elektrik gelince program açıldığında kapalı kalınan süre için</label>
            <select class="input" data-set="outageMode">
              <option value="ask" ${st.outageMode === 'ask' || !st.outageMode ? 'selected' : ''}>Bana sor (önerilen)</option>
              <option value="deduct" ${st.outageMode === 'deduct' ? 'selected' : ''}>Sormadan ücretten düş</option>
              <option value="keep" ${st.outageMode === 'keep' ? 'selected' : ''}>Düşme, süre işlemeye devam etsin</option>
            </select></div>
          <label class="check"><input type="checkbox" data-set="autoStart" ${st.autoStart !== false ? 'checked' : ''}> Bilgisayar açılınca program otomatik başlasın</label>
          <div class="hint">BIOS'ta "elektrik gelince bilgisayarı aç" (AC Power Recovery / Restore on AC Power Loss) ayarı açılırsa, elektrik gelince bilgisayar ve program kendiliğinden açılır.</div>
        </div>
      </div>
      <div class="card">
        <div class="card-title">Yedekleme & Veri</div>
        <div class="form">
          <div class="hint">Veriler bilgisayarınızda saklanır ve her gün otomatik yedeklenir (son 30 gün).<br>Konum: <code id="dataPath">...</code></div>
          <button class="btn" data-act="backup-export">💾 Yedeği Dışa Aktar</button>
          <button class="btn" data-act="backup-import">📂 Yedekten Geri Yükle</button>
          <button class="btn" data-act="clear-history">🧹 Hesap Geçmişini Temizle</button>
          <button class="btn btn-red" data-act="reset-all">⚠ Tüm Verileri Sıfırla</button>
        </div>
      </div>
    </div>`;
}

function exampleFee(rate, mins) {
  const fake = { start: Date.now() - mins * 60000, pausedAt: null, pausedTotal: 0, feeBefore: 0, segStart: 0, rate };
  return timeFee(fake);
}

/* ------------------------------------------------------------------ *
 *  Tıklama eylemleri
 * ------------------------------------------------------------------ */
const ACT = {
  'modal-close': () => closeModal(),
  'drawer-close': () => closeDrawer(),
  'room-filter': el => { ui.roomFilter = el.dataset.f; render(); },
  'room-add': () => roomForm(null),
  'room-edit': (el, e) => { e.stopPropagation(); roomForm(room(el.dataset.id)); },
  'room-open': el => openDrawer(el.dataset.id),
  'of-players': el => { ui.openForm.players = +el.dataset.v; renderDrawer(); },
  'of-limit': el => { ui.openForm.limit = el.dataset.v ? +el.dataset.v : null; renderDrawer(); },
  'pick-game': el => { ui.openForm.gameId = ui.openForm.gameId === el.dataset.gid ? null : el.dataset.gid; renderDrawer(); },
  'change-game': () => changeGame(ui.roomId),
  'of-start': () => {
    const f = ui.openForm;
    startSession(ui.roomId, { players: f.players, limitMin: f.limit, gameId: f.gameId, queueId: f.queueId || null });
  },
  'game-add': () => gameForm(null),
  'q-add': () => queueForm(null),
  'q-add-room': el => queueForm(null, { roomId: el.dataset.id }),
  'q-edit': el => queueForm(db.queue.find(q => q.id === el.dataset.id)),
  'q-del': el => removeQueue(el.dataset.id),
  'q-up': el => moveQueueUp(el.dataset.id),
  'q-seat': el => seatQueue(el.dataset.id),
  'q-seat-here': el => seatQueue(el.dataset.id, ui.roomId),
  'goto-queue': () => setView('queue'),
  'of-unqueue': () => { ui.openForm.queueId = null; renderDrawer(); },
  'covers-all': () => downloadAllCovers(),
  'game-edit': el => gameForm(game(el.dataset.id)),
  'ui-scale': el => { db.settings.uiScale = +el.dataset.v; applyScale(); save(); render(); },
  pause: () => togglePause(ui.roomId),
  players: el => setPlayers(ui.roomId, +el.dataset.v),
  'add-time': () => addTime(ui.roomId),
  'remove-limit': () => removeLimit(ui.roomId),
  'fix-start': () => fixStart(ui.roomId),
  transfer: () => transferRoom(ui.roomId),
  'edit-note': async () => {
    const s = room(ui.roomId).session;
    const v = await promptDialog('Not / müşteri adı', { title: 'Not', value: s.note || '' });
    if (v === null) return;
    s.note = v.trim(); save(); renderDrawer(); refreshCard(ui.roomId);
  },
  'cancel-session': () => cancelSession(ui.roomId),
  checkout: () => checkoutRoom(ui.roomId),
  'pick-cat': el => { ui.drawerCat = el.dataset.cat; renderDrawer(); },
  'pick-prod': el => addItem(ui.roomId, el.dataset.pid),
  'item-inc': el => changeItem(ui.roomId, +el.dataset.i, 1),
  'item-dec': el => changeItem(ui.roomId, +el.dataset.i, -1),
  'item-del': el => removeItem(ui.roomId, +el.dataset.i),

  'pm-cat': el => { ui.prodCat = el.dataset.cat; render(); },
  'prod-add': () => productForm(null),
  'prod-edit': el => productForm(product(el.dataset.id)),
  'prod-stock': el => stockEntry(el.dataset.id),
  'cat-manage': () => categoryManager(),

  'rep-range': el => { ui.reportRange = el.dataset.r; render(); },
  'rep-print': () => window.api.printHtml(reportPrintHtml()),
  'rep-csv': async () => {
    const [a, b] = rangeBounds(ui.reportRange, ui.reportFrom, ui.reportTo);
    const list = db.history.filter(h => h.end >= a && h.end < b).sort((x, y) => x.end - y.end);
    if (await window.api.saveText(`rapor-${toInputDate(Date.now())}.csv`, historyCsv(list))) toast('Dışa aktarıldı', 'ok');
  },
  'hist-range': el => { ui.histRange = el.dataset.r; render(); },
  'hist-csv': async () => { if (await window.api.saveText(`hesap-gecmisi-${toInputDate(Date.now())}.csv`, historyCsv(historyList()))) toast('Dışa aktarıldı', 'ok'); },
  'hist-view': el => historyDetail(el.dataset.id),
  'hist-print': el => printReceipt(db.history.find(h => h.id === el.dataset.id)),
  'hist-del': async el => {
    const h = db.history.find(x => x.id === el.dataset.id);
    if (!(await confirmDialog(`Fiş <b>#${h.no}</b> (${money(h.total)}) kalıcı olarak silinsin mi? Raporlardan da düşer.`, { danger: true, okText: 'Sil' }))) return;
    db.history = db.history.filter(x => x.id !== h.id);
    save(); render(); toast('Kayıt silindi', 'ok');
  },

  'test-alarm': () => { const was = db.settings.alarmSound; db.settings.alarmSound = true; beep(3); db.settings.alarmSound = was; },
  'backup-export': async () => { if (await window.api.exportBackup(db)) toast('Yedek kaydedildi', 'ok'); },
  'backup-import': async () => {
    let data;
    try { data = await window.api.importBackup(); } catch (e) { return toast('Dosya okunamadı: ' + esc(e.message), 'err'); }
    if (!data) return;
    if (!data.rooms || !data.products) return toast('Geçersiz yedek dosyası', 'err');
    if (!(await confirmDialog('Mevcut tüm veriler bu yedekle <b>değiştirilecek</b>. Devam edilsin mi?', { danger: true, okText: 'Geri Yükle' }))) return;
    db = migrate(data); save(true); closeDrawer(); applyScale(); render(); toast('Yedek geri yüklendi', 'ok');
  },
  'clear-history': async () => {
    if (!(await confirmDialog(`Tüm hesap geçmişi (<b>${db.history.length}</b> kayıt) silinsin mi? Raporlar sıfırlanır. Masalar ve ürünler korunur.`, { danger: true, okText: 'Temizle' }))) return;
    db.history = []; db.nextNo = 1; save(true); render(); toast('Geçmiş temizlendi', 'ok');
  },
  'reset-all': async () => {
    if (!(await confirmDialog('<b>TÜM VERİLER</b> (masalar, ürünler, geçmiş, ayarlar) silinip fabrika ayarlarına dönülecek. Emin misiniz?', { danger: true, okText: 'Her Şeyi Sıfırla' }))) return;
    db = defaultData(); save(true); closeDrawer(); applyScale(); render(); toast('Veriler sıfırlandı', 'ok');
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACT[el.dataset.act];
  if (fn) fn(el, e);
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'prodSearch') {
    ui.prodSearch = t.value;
    const pos = t.selectionStart;
    render();
    const n = $('#prodSearch'); n.focus(); n.setSelectionRange(pos, pos);
  }
  if (t.id === 'histSearch') {
    ui.histSearch = t.value;
    const pos = t.selectionStart;
    render();
    const n = $('#histSearch'); n.focus(); n.setSelectionRange(pos, pos);
  }
});

document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.set) {
    const k = t.dataset.set;
    db.settings[k] = t.type === 'checkbox' ? t.checked : t.dataset.num ? num(t.value) : t.value;
    save(); updateSidebar();
    if (['currency', 'roundMinutes', 'minMinutes', 'priceRound'].includes(k)) render();
    if (k === 'autoStart') window.api.setAutoStart(db.settings.autoStart);
    toast('Ayar kaydedildi', 'ok', 1500);
  }
  if (t.id === 'repFrom' || t.id === 'repTo') { ui.reportFrom = fromInputDate($('#repFrom').value); ui.reportTo = fromInputDate($('#repTo').value); render(); }
  if (t.id === 'histFrom' || t.id === 'histTo') { ui.histFrom = fromInputDate($('#histFrom').value); ui.histTo = fromInputDate($('#histTo').value); render(); }
});

$$('.nav-btn').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
$('#counterSaleBtn').addEventListener('click', counterSale);
$('#modalBackdrop').addEventListener('mousedown', e => { if (e.target.id === 'modalBackdrop') closeModal(); });

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (modalOpen()) closeModal();
    else if (ui.roomId) closeDrawer();
  }
  if (e.key === 'F2' && !modalOpen()) counterSale();
  if (e.ctrlKey && (e.key === '+' || e.key === '=' || e.key === '-')) {
    e.preventDefault();
    const v = Math.min(1.6, Math.max(0.8, Math.round(((num(db.settings.uiScale) || 1) + (e.key === '-' ? -0.05 : 0.05)) * 100) / 100));
    db.settings.uiScale = v; applyScale(); save();
    if (ui.view === 'settings') render();
  }
});

/* ------------------------------------------------------------------ *
 *  Saat & canlı güncelleme (her saniye)
 * ------------------------------------------------------------------ */
function tick() {
  const now = Date.now();
  $('#clock').textContent = new Date(now).toLocaleTimeString('tr-TR') + '  ·  ' + new Date(now).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });

  let changed = false;
  db.rooms.forEach(r => {
    const s = r.session;
    if (!s) return;
    const st = roomStatus(r, now);
    const rem = remainingMs(s, now);
    // Süreli masa uyarıları
    if (rem !== null && !startupChecking) {
      const warn = num(db.settings.warnMinutes) * 60000;
      if (warn && rem > 0 && rem <= warn && !s.warned) {
        s.warned = true; changed = true;
        toast(`⏳ <b>${esc(r.name)}</b> masasının süresinin bitmesine ${Math.ceil(rem / 60000)} dk kaldı`, 'warn', 8000);
        beep(1);
      }
      if (rem <= 0 && !s.alarmed) {
        s.alarmed = true; changed = true;
        toast(`⏰ <b>${esc(r.name)}</b> masasının süresi doldu!`, 'err', 12000);
        beep(4);
      }
    }
    if (ui.view === 'rooms') {
      const card = $(`[data-card="${r.id}"]`);
      if (card) {
        const want = `st-${st}`;
        if (!card.classList.contains(want)) { refreshCard(r.id); return; }
        const set = (k, v) => { const x = card.querySelector(`[data-live="${k}"]`); if (x) x.textContent = v; };
        set('timer', fmtDur(elapsedMs(s, now)));
        set('fee', money(timeFee(s, now)));
        set('total', money(sessionTotal(s, now)));
        if (rem !== null) { set('remaining', remText(rem)); }
      }
    }
    if (ui.roomId === r.id) {
      const d = $('#drawer');
      const set = (k, v) => { const x = d.querySelector(`[data-dl="${k}"]`); if (x) x.textContent = v; };
      set('timer', fmtDur(elapsedMs(s, now)));
      set('fee', money(timeFee(s, now)));
      set('total', money(sessionTotal(s, now)));
      set('total2', money(sessionTotal(s, now)));
      if (rem !== null) {
        const x = d.querySelector('[data-dl="remaining"]');
        if (x) { x.textContent = remText(rem); x.style.color = rem <= 0 ? 'var(--red)' : 'var(--amber)'; }
      }
    }
  });
  if (changed) save();
  if (now % 5000 < 1000) updateSidebar();
  if (now % 20000 < 1000) $$('[data-wait]').forEach(el => { el.textContent = waitText(+el.dataset.wait); });
}

/* ------------------------------------------------------------------ *
 *  Elektrik kesintisi / beklenmedik kapanma
 * ------------------------------------------------------------------ */
const OUTAGE_MIN_MS = 2 * 60000; // 2 dakikadan kısa kapanmalar önemsenmez

// Kesinti süresini masanın süresinden düş (ücret yazılmaz)
function deductOutage(s, from, to) {
  if (s.pausedAt) return 0; // durdurulmuş masada süre zaten işlemiyordu
  const gap = Math.max(0, to - Math.max(from, s.start));
  const el = elapsedMs(s, to);
  const d = Math.min(gap, Math.max(0, el - (s.segStart || 0)));
  if (d <= 0) return 0;
  s.pausedTotal = (s.pausedTotal || 0) + d;
  s.outages = s.outages || [];
  s.outages.push({ from, to, ms: d });
  const rem = remainingMs(s, to);
  if (rem !== null) { s.alarmed = rem <= 0; s.warned = rem <= num(db.settings.warnMinutes) * 60000; }
  return d;
}
const outageTotal = s => (s?.outages || []).reduce((a, o) => a + o.ms, 0);

function checkOutage(lastAlive) {
  return new Promise(resolve => {
    const now = Date.now();
    const from = lastAlive?.t;
    const open = db.rooms.filter(r => r.session && !r.session.pausedAt && r.session.start < now);
    if (!from || now - from < OUTAGE_MIN_MS || !open.length) return resolve();
    const gap = now - from;
    const mode = db.settings.outageMode || 'ask';
    const apply = ids => {
      let n = 0;
      db.rooms.forEach(r => { if (r.session && ids.includes(r.id) && deductOutage(r.session, from, now)) n++; });
      save(true); render(); renderDrawer();
      if (n) toast(`⚡ ${n} masadan ${fmtDurShort(gap)} kesinti süresi düşüldü`, 'ok', 8000);
    };
    if (mode === 'deduct') { apply(open.map(r => r.id)); return resolve(); }
    if (mode === 'keep') { toast(`⚡ Program ${fmtDurShort(gap)} kapalıydı. Ayarlar gereği süreler işlemeye devam etti.`, 'warn', 8000); return resolve(); }
    beep(2);
    openModal({
      title: lastAlive.clean ? '⏻ Program kapalıydı' : '⚡ Elektrik kesintisi / beklenmedik kapanma',
      wide: true,
      body: `
        <div style="font-size:18px;line-height:1.6">
          Program <b>${fmtTime(from)}</b> ile <b>${fmtTime(now)}</b> arasında <b>${fmtDurShort(gap)}</b> kapalı kaldı.
          <br>Açık masaların tamamı kurtarıldı. Bu süre müşterilerden <b>ücretlendirilmesin</b> mi?
        </div>
        <div class="q-list mt">
          ${open.map(r => {
            const s = r.session;
            const before = timeFee({ ...s, outages: undefined }, now);
            const after = timeFee({ ...s, pausedTotal: (s.pausedTotal || 0) + Math.min(now - Math.max(from, s.start), Math.max(0, elapsedMs(s, now) - (s.segStart || 0))) }, now);
            return `<label class="q-row" style="cursor:pointer">
              <input type="checkbox" data-oid="${r.id}" checked style="width:24px;height:24px">
              ${s.gameId ? `<div class="game-cover xs">${sessionGameImg(s)}</div>` : ''}
              <div class="grow"><div class="q-name">${esc(r.name)}${s.gameName ? ` <span class="muted" style="font-weight:600">· ${esc(s.gameName)}</span>` : ''}</div>
                <div class="muted q-sub">Açılış ${fmtTime(s.start)} · Süre ücreti: <s>${money(before)}</s> → <b class="green">${money(after)}</b></div></div>
            </label>`;
          }).join('')}
        </div>
        <div class="hint mt" style="font-size:14px">İşaretli masalarda kapalı kalınan süre, masa durdurulmuş gibi sayılır. Ayarlar'dan bu sorunun hiç sorulmamasını da seçebilirsiniz.</div>`,
      foot: `<button class="btn btn-lg" id="ocKeep">Hayır, süre işlemeye devam etsin</button>
             <button class="btn btn-green btn-lg" id="ocApply">✔ Evet, kesinti süresini düş</button>`,
      onMount: m => {
        $('#ocApply', m).onclick = () => { const ids = $$('[data-oid]', m).filter(c => c.checked).map(c => c.dataset.oid); closeModal(); apply(ids); };
        $('#ocKeep', m).onclick = () => closeModal();
      },
      onClose: resolve,
    });
  });
}

function recoveryNotice(res) {
  if (res.source === 'tmp' || res.source === 'bak') toast('💾 Son kayıt yarım kalmıştı, veriler güvenli kopyadan kurtarıldı.', 'warn', 10000);
  if (res.source === 'backup') {
    openModal({
      title: '💾 Veriler yedekten kurtarıldı',
      body: `<div style="font-size:17px;line-height:1.6">Ana veri dosyası bozulmuştu (muhtemelen elektrik kesintisi). Veriler en son yedekten (<b>${esc(res.file || '')}</b>) geri yüklendi.<br><span class="muted">Yedek alındıktan sonraki son birkaç dakikadaki işlemleri kontrol edin.</span></div>`,
      foot: '<button class="btn btn-accent btn-lg" data-act="modal-close">Tamam</button>',
    });
  }
  if (res.source === 'corrupt') {
    openModal({
      title: '⚠ Veri dosyası okunamadı',
      body: `<div style="font-size:17px;line-height:1.6">Veri dosyası bozuk ve yedek bulunamadı. Bozuk dosya silinmedi, "veri.json.bozuk-..." adıyla saklandı. Elinizde dışa aktarılmış bir yedek varsa <b>Ayarlar → Yedekten Geri Yükle</b> ile yükleyebilirsiniz.</div>`,
      foot: '<button class="btn btn-accent btn-lg" data-act="modal-close">Tamam</button>',
    });
  }
}

/* ------------------------------------------------------------------ *
 *  Başlat
 * ------------------------------------------------------------------ */
let startupChecking = true; // açılış kontrolleri bitene kadar alarm çalmasın
(async function init() {
  let res = { data: null, source: 'new' };
  try { res = await window.api.load(); } catch (e) { console.error(e); }
  const data = res.data;
  db = data ? migrate(data) : defaultData();
  if (!data) save(true);
  applyScale();
  window.api.setAutoStart(db.settings.autoStart !== false);
  render();
  tick();
  recoveryNotice(res);
  if (data) await checkOutage(res.lastAlive);
  startupChecking = false;
  if (!db.settings.coversDownloaded && db.games.some(g => !g.image)) setTimeout(() => downloadAllCovers({ silent: true }), 1500);
  setInterval(tick, 1000);
  window.api.dataPath().then(p => { const el = $('#dataPath'); if (el) el.textContent = p; });
  // Ayarlar sayfası açıldığında yolu göster
  new MutationObserver(() => { const el = $('#dataPath'); if (el && el.textContent === '...') window.api.dataPath().then(p => { el.textContent = p; }); })
    .observe($('#view'), { childList: true });
  // Kapanırken bekleyen kaydı yaz
  window.addEventListener('beforeunload', () => { clearTimeout(saveTimer); window.api.saveSync(db); });
})();
