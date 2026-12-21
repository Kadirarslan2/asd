// Oyun kapakları: türe göre çizilmiş kapak + oyunun adı. Kullanıcı isterse gerçek kapak fotoğrafını yükleyebilir.
(function () {
  const GENRES = {
    futbol: {
      name: 'Futbol', c1: '#0f7a3a', c2: '#06401e',
      icon: `<rect x="14" y="18" width="92" height="70" rx="3" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
        <line x1="60" y1="18" x2="60" y2="88" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
        <circle cx="60" cy="53" r="13" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
        <rect x="14" y="38" width="14" height="30" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
        <rect x="92" y="38" width="14" height="30" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
        <circle cx="60" cy="53" r="11" fill="#fff"/>
        <path d="M60 46 l6 4 -2 7 h-8 l-2 -7z" fill="#111"/>`,
    },
    basketbol: {
      name: 'Basketbol', c1: '#e8740c', c2: '#7a3300',
      icon: `<circle cx="60" cy="54" r="30" fill="#f08a24" stroke="#4a1f00" stroke-width="3"/>
        <path d="M30 54 h60 M60 24 v60 M39 33 q14 21 0 42 M81 33 q-14 21 0 42" stroke="#4a1f00" stroke-width="3" fill="none"/>`,
    },
    yaris: {
      name: 'Yarış', c1: '#c0392b', c2: '#2c0a06',
      icon: `<path d="M0 88 L48 30 h24 L120 88z" fill="#333"/>
        <path d="M58 34 h4 l2 10 h-8z M56 52 h8 l3 14 h-14z M53 74 h14 l3 14 h-20z" fill="#fff"/>
        <path d="M24 70 q4 -14 22 -16 h28 q18 2 22 16 v8 h-72z" fill="#f1c40f"/>
        <circle cx="38" cy="80" r="7" fill="#111"/><circle cx="82" cy="80" r="7" fill="#111"/>
        <rect x="48" y="58" width="24" height="8" rx="2" fill="#5dade2"/>`,
    },
    dovus: {
      name: 'Dövüş', c1: '#8e1b1b', c2: '#1a0505',
      icon: `<path d="M60 14 l8 24 24 -8 -14 20 20 14 -24 2 4 24 -18 -16 -18 16 4 -24 -24 -2 20 -14 -14 -20 24 8z" fill="#f39c12"/>
        <text x="60" y="64" font-family="Arial Black,Arial" font-size="22" font-weight="900" fill="#fff" text-anchor="middle">VS</text>`,
    },
    ring: {
      name: 'Boks / UFC', c1: '#34495e', c2: '#0b0f14',
      icon: `<path d="M60 18 l30 12 12 30 -12 30 -30 12 -30 -12 -12 -30 12 -30z" fill="none" stroke="#bdc3c7" stroke-width="3"/>
        <circle cx="48" cy="56" r="12" fill="#c0392b"/><rect x="40" y="62" width="16" height="12" rx="3" fill="#c0392b"/>
        <circle cx="72" cy="56" r="12" fill="#2980b9"/><rect x="64" y="62" width="16" height="12" rx="3" fill="#2980b9"/>`,
    },
    savas: {
      name: 'Savaş / Nişancı', c1: '#4b5320', c2: '#141708',
      icon: `<circle cx="60" cy="54" r="28" fill="none" stroke="#e74c3c" stroke-width="3"/>
        <circle cx="60" cy="54" r="14" fill="none" stroke="#e74c3c" stroke-width="2"/>
        <path d="M60 18 v20 M60 70 v20 M24 54 h20 M76 54 h20" stroke="#e74c3c" stroke-width="3"/>
        <circle cx="60" cy="54" r="3" fill="#e74c3c"/>`,
    },
    macera: {
      name: 'Macera / Aksiyon', c1: '#1f4e79', c2: '#081a2b',
      icon: `<path d="M8 90 L42 40 L58 62 L76 30 L112 90z" fill="#2c3e50"/>
        <path d="M76 30 L84 44 L70 44z M42 40 L48 50 L36 50z" fill="#ecf0f1"/>
        <circle cx="92" cy="26" r="9" fill="#f9e79f"/>
        <path d="M30 86 l26 -38 m-4 2 l8 2 m-10 0 l3 -7" stroke="#d5dbdb" stroke-width="4" stroke-linecap="round"/>`,
    },
    sehir: {
      name: 'Açık Dünya / Şehir', c1: '#6c3483', c2: '#1b0a24',
      icon: `<circle cx="84" cy="30" r="14" fill="#f5b041"/>
        <g fill="#111"><rect x="10" y="50" width="16" height="40"/><rect x="28" y="36" width="18" height="54"/><rect x="48" y="58" width="14" height="32"/><rect x="64" y="42" width="20" height="48"/><rect x="86" y="54" width="22" height="36"/></g>
        <g fill="#f7dc6f"><rect x="32" y="42" width="4" height="4"/><rect x="38" y="52" width="4" height="4"/><rect x="68" y="48" width="4" height="4"/><rect x="76" y="60" width="4" height="4"/><rect x="90" y="60" width="4" height="4"/></g>`,
    },
    aile: {
      name: 'Aile / Parti', c1: '#d35400', c2: '#5b1f00',
      icon: `<g fill="#f7dc6f"><path d="M60 16 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2z"/></g>
        <circle cx="34" cy="72" r="12" fill="#5dade2"/><circle cx="60" cy="76" r="12" fill="#58d68d"/><circle cx="86" cy="72" r="12" fill="#ec7063"/>
        <g fill="#111"><circle cx="30" cy="70" r="2"/><circle cx="38" cy="70" r="2"/><circle cx="56" cy="74" r="2"/><circle cx="64" cy="74" r="2"/><circle cx="82" cy="70" r="2"/><circle cx="90" cy="70" r="2"/></g>`,
    },
    yapi: {
      name: 'Yapı / Hayatta Kalma', c1: '#27ae60', c2: '#5d4037',
      icon: `<g stroke="#1b1b1b" stroke-width="1.5">
        <rect x="30" y="34" width="20" height="20" fill="#6ab04c"/><rect x="50" y="34" width="20" height="20" fill="#6ab04c"/><rect x="70" y="34" width="20" height="20" fill="#6ab04c"/>
        <rect x="30" y="54" width="20" height="20" fill="#8d6e63"/><rect x="50" y="54" width="20" height="20" fill="#795548"/><rect x="70" y="54" width="20" height="20" fill="#8d6e63"/>
        <rect x="30" y="74" width="20" height="14" fill="#9e9e9e"/><rect x="50" y="74" width="20" height="14" fill="#757575"/><rect x="70" y="74" width="20" height="14" fill="#9e9e9e"/></g>`,
    },
    diger: {
      name: 'Diğer', c1: '#2f7cf6', c2: '#1a1f6b',
      icon: `<rect x="22" y="38" width="76" height="40" rx="20" fill="#ecf0f1"/>
        <path d="M40 50 v16 M32 58 h16" stroke="#2c3e50" stroke-width="4" stroke-linecap="round"/>
        <circle cx="80" cy="52" r="4" fill="#e74c3c"/><circle cx="88" cy="60" r="4" fill="#3498db"/><circle cx="72" cy="60" r="4" fill="#2ecc71"/><circle cx="80" cy="68" r="4" fill="#f1c40f"/>`,
    },
  };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Oyun adını kapağa sığacak şekilde en fazla 2 satıra böl
  function titleLines(name) {
    const words = String(name).toUpperCase().split(/\s+/);
    const lines = [''];
    words.forEach(w => {
      const cur = lines[lines.length - 1];
      if (cur && (cur + ' ' + w).length > 11 && lines.length < 2) lines.push(w);
      else lines[lines.length - 1] = cur ? cur + ' ' + w : w;
    });
    return lines;
  }

  function coverSvg(name, genre) {
    const g = GENRES[genre] || GENRES.diger;
    const lines = titleLines(name);
    const longest = Math.max(...lines.map(l => l.length));
    const fs = Math.max(10, Math.min(20, Math.floor(108 / (longest * 0.62))));
    const id = 'g' + Math.random().toString(36).slice(2, 8);
    const y0 = lines.length === 1 ? 132 : 122;
    return `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g.c1}"/><stop offset="1" stop-color="${g.c2}"/></linearGradient></defs>
      <rect width="120" height="160" fill="url(#${id})"/>
      <g transform="translate(0 4)">${g.icon}</g>
      <rect x="0" y="104" width="120" height="56" fill="rgba(0,0,0,.45)"/>
      ${lines.map((l, i) => `<text x="60" y="${y0 + i * (fs + 4)}" font-family="Arial Black,Arial" font-weight="900" font-size="${fs}" fill="#fff" text-anchor="middle">${esc(l)}</text>`).join('')}
    </svg>`;
  }

  window.GAME_GENRES = GENRES;
  window.gameCoverSvg = coverSvg;
})();
