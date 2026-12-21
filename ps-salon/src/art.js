// Dahili ürün görselleri (SVG). Kullanıcı isterse kendi fotoğrafını da yükleyebilir.
(function () {
  const shadow = '<ellipse cx="60" cy="110" rx="30" ry="5" fill="rgba(0,0,0,.25)"/>';

  function can(body, top, label, accent) {
    return `${shadow}
      <rect x="34" y="22" width="52" height="86" rx="9" fill="${body}"/>
      <rect x="36" y="16" width="48" height="10" rx="4" fill="#c9ced6"/>
      <rect x="40" y="14" width="40" height="4" rx="2" fill="#e8ebef"/>
      <rect x="34" y="44" width="52" height="34" fill="${top}"/>
      <text x="60" y="66" font-family="Arial Black,Arial" font-size="12" font-weight="900" fill="${accent}" text-anchor="middle">${label}</text>
      <rect x="40" y="26" width="6" height="76" rx="3" fill="rgba(255,255,255,.25)"/>`;
  }

  function bottle(liquid, cap, label, labelColor, textColor) {
    return `${shadow}
      <path d="M50 10h20v10c0 6 12 10 12 22v58a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8V42c0-12 12-16 12-22z" fill="${liquid}" opacity=".95"/>
      <rect x="49" y="6" width="22" height="10" rx="3" fill="${cap}"/>
      <rect x="38" y="56" width="44" height="26" fill="${labelColor}"/>
      <text x="60" y="73" font-family="Arial Black,Arial" font-size="10" font-weight="900" fill="${textColor}" text-anchor="middle">${label}</text>
      <rect x="43" y="30" width="5" height="70" rx="2.5" fill="rgba(255,255,255,.35)"/>`;
  }

  function bag(c1, c2, label, inner) {
    return `${shadow}
      <path d="M28 18 L92 18 L88 30 L94 100 L26 100 L32 30 Z" fill="${c1}"/>
      <path d="M28 18 L92 18 L90 24 L30 24 Z" fill="${c2}"/>
      <path d="M26 100 L94 100 L92 106 L28 106 Z" fill="${c2}"/>
      ${inner}
      <rect x="34" y="40" width="52" height="16" rx="8" fill="${c2}"/>
      <text x="60" y="52" font-family="Arial Black,Arial" font-size="11" font-weight="900" fill="#fff" text-anchor="middle">${label}</text>`;
  }

  const chips = (c, d) =>
    `<ellipse cx="50" cy="78" rx="14" ry="9" fill="${c}" stroke="${d}" stroke-width="2"/>
     <ellipse cx="70" cy="84" rx="13" ry="8" fill="${c}" stroke="${d}" stroke-width="2" transform="rotate(-15 70 84)"/>
     <ellipse cx="60" cy="70" rx="12" ry="7" fill="${c}" stroke="${d}" stroke-width="2" transform="rotate(20 60 70)"/>`;

  const ART = {
    cips_klasik: { name: 'Cips (Klasik)', svg: bag('#f2b705', '#c0392b', 'CİPS', chips('#ffd54f', '#e0a800')) },
    cips_baharat: { name: 'Cips (Baharatlı)', svg: bag('#e74c3c', '#7b1d14', 'ACI', chips('#ff9f43', '#d35400')) },
    cips_misir: { name: 'Mısır Cipsi', svg: bag('#27ae60', '#14532d', 'MISIR',
      `<path d="M44 66l12 22 12-22z" fill="#f6c343" stroke="#c99400" stroke-width="2"/>
       <path d="M60 72l12 22 12-22z" fill="#f6c343" stroke="#c99400" stroke-width="2" transform="translate(-6 -2)"/>`) },
    kraker: { name: 'Kraker', svg: bag('#2e86de', '#0b3d91', 'KRAKER',
      `<circle cx="48" cy="78" r="9" fill="#e9b872" stroke="#b07d3a" stroke-width="2"/><circle cx="68" cy="82" r="9" fill="#e9b872" stroke="#b07d3a" stroke-width="2"/><circle cx="58" cy="70" r="8" fill="#e9b872" stroke="#b07d3a" stroke-width="2"/>`) },

    kola: { name: 'Kola', svg: can('#c0392b', '#1b1b1b', 'KOLA', '#ff4d4d') },
    kola_zero: { name: 'Kola Zero', svg: can('#1b1b1b', '#c0392b', 'ZERO', '#fff') },
    gazoz: { name: 'Gazoz', svg: can('#2ecc71', '#ecf0f1', 'GAZOZ', '#1e8449') },
    portakal: { name: 'Portakallı', svg: can('#f39c12', '#fff3e0', 'ORANJ', '#e67e22') },
    enerji: { name: 'Enerji İçeceği', svg: can('#1f3a93', '#c0c6d0', '⚡ ENRJ', '#1f3a93') },
    ice_tea: { name: 'Soğuk Çay', svg: can('#d68910', '#fdebd0', 'ICE TEA', '#935116') },

    su: { name: 'Su', svg: bottle('#aee3ff', '#2e86de', 'SU', '#2e86de', '#fff') },
    soda: { name: 'Maden Suyu', svg: bottle('#c8f7c5', '#27ae60', 'SODA', '#27ae60', '#fff') },
    meyve_suyu: { name: 'Meyve Suyu', svg: `${shadow}
      <rect x="36" y="24" width="48" height="84" rx="4" fill="#ff7f50"/>
      <path d="M36 24 L60 8 L84 24 Z" fill="#ff9f7a"/>
      <rect x="66" y="2" width="5" height="20" rx="2" fill="#fff" transform="rotate(12 68 12)"/>
      <circle cx="60" cy="66" r="16" fill="#ffd54f"/><circle cx="60" cy="66" r="10" fill="#ffb300"/>
      <path d="M60 50 q8 -8 14 -4 q-6 6 -14 4z" fill="#4caf50"/>
      <text x="60" y="100" font-family="Arial Black,Arial" font-size="9" fill="#fff" text-anchor="middle">MEYVE</text>` },
    ayran: { name: 'Ayran', svg: `${shadow}
      <path d="M38 30 h44 l-4 76 a4 4 0 0 1 -4 4 h-28 a4 4 0 0 1 -4 -4z" fill="#ffffff"/>
      <rect x="35" y="22" width="50" height="10" rx="3" fill="#3498db"/>
      <rect x="40" y="56" width="40" height="22" fill="#3498db"/>
      <text x="60" y="71" font-family="Arial Black,Arial" font-size="10" fill="#fff" text-anchor="middle">AYRAN</text>` },

    cay: { name: 'Çay', svg: `${shadow}
      <ellipse cx="60" cy="104" rx="28" ry="5" fill="#ecf0f1"/>
      <path d="M44 30 q-6 20 4 40 q-8 14 2 32 h20 q10 -18 2 -32 q10 -20 4 -40z" fill="rgba(255,255,255,.55)" stroke="#dfe6e9" stroke-width="2"/>
      <path d="M47 46 q-3 12 3 24 q-6 12 1 28 h18 q7 -16 1 -28 q6 -12 3 -24z" fill="#b5401b"/>
      <path d="M52 20 q4 -8 0 -14 M62 20 q4 -8 0 -14 M72 20 q4 -8 0 -14" stroke="#bdc3c7" stroke-width="2.5" fill="none" stroke-linecap="round"/>` },
    kahve: { name: 'Kahve', svg: `${shadow}
      <ellipse cx="60" cy="102" rx="34" ry="6" fill="#ecf0f1"/>
      <path d="M36 46 h48 l-6 50 a6 6 0 0 1 -6 5 h-24 a6 6 0 0 1 -6 -5z" fill="#fff" stroke="#dfe6e9" stroke-width="2"/>
      <path d="M84 56 q14 2 10 16 q-3 9 -14 9" stroke="#fff" stroke-width="6" fill="none"/>
      <ellipse cx="60" cy="48" rx="24" ry="5" fill="#5d3a1a"/>
      <path d="M50 36 q4 -8 0 -14 M60 36 q4 -8 0 -14 M70 36 q4 -8 0 -14" stroke="#bdc3c7" stroke-width="2.5" fill="none" stroke-linecap="round"/>` },

    cikolata: { name: 'Çikolata', svg: `${shadow}
      <g transform="rotate(-12 60 60)">
      <rect x="26" y="26" width="68" height="76" rx="4" fill="#5d3a1a"/>
      <g fill="#7b4a22" stroke="#4a2c12" stroke-width="2">
        <rect x="30" y="30" width="18" height="14"/><rect x="51" y="30" width="18" height="14"/><rect x="72" y="30" width="18" height="14"/>
        <rect x="30" y="47" width="18" height="14"/><rect x="51" y="47" width="18" height="14"/><rect x="72" y="47" width="18" height="14"/>
      </g>
      <path d="M26 64 h68 v34 a4 4 0 0 1 -4 4 h-60 a4 4 0 0 1 -4 -4z" fill="#8e44ad"/>
      <path d="M26 64 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l2 4z" fill="#8e44ad"/>
      <text x="60" y="88" font-family="Arial Black,Arial" font-size="11" fill="#f5d76e" text-anchor="middle">ÇİKOLATA</text>
      </g>` },
    gofret: { name: 'Gofret', svg: `${shadow}
      <rect x="14" y="44" width="92" height="36" rx="6" fill="#e67e22" transform="rotate(-10 60 62)"/>
      <g transform="rotate(-10 60 62)">
        <path d="M14 50 l-4 -3 v30 l4 -3z M106 50 l4 -3 v30 l-4 -3z" fill="#d35400"/>
        <text x="60" y="68" font-family="Arial Black,Arial" font-size="13" fill="#fff" text-anchor="middle">GOFRET</text>
        <rect x="20" y="72" width="80" height="4" fill="#f5cba7"/>
      </g>` },
    bar: { name: 'Fındıklı Bar', svg: `${shadow}
      <g transform="rotate(8 60 62)">
      <rect x="12" y="46" width="96" height="30" rx="6" fill="#c0392b"/>
      <path d="M12 52 l-5 -3 v24 l5 -3z M108 52 l5 -3 v24 l-5 -3z" fill="#922b21"/>
      <circle cx="30" cy="61" r="6" fill="#a0522d"/><circle cx="30" cy="61" r="3" fill="#d2a679"/>
      <text x="66" y="66" font-family="Arial Black,Arial" font-size="12" fill="#fff" text-anchor="middle">FINDIK</text></g>` },
    biskuvi: { name: 'Bisküvi', svg: `${shadow}
      <circle cx="46" cy="66" r="24" fill="#d4a056" stroke="#a6702c" stroke-width="3"/>
      <circle cx="72" cy="78" r="24" fill="#e0b06a" stroke="#a6702c" stroke-width="3"/>
      <g fill="#5d3a1a"><circle cx="40" cy="58" r="3"/><circle cx="52" cy="70" r="3"/><circle cx="44" cy="76" r="2.5"/>
      <circle cx="66" cy="72" r="3"/><circle cx="78" cy="84" r="3"/><circle cx="72" cy="90" r="2.5"/><circle cx="82" cy="70" r="2.5"/></g>` },
    dondurma: { name: 'Dondurma', svg: `${shadow}
      <path d="M42 56 L60 108 L78 56z" fill="#e0a458"/>
      <path d="M46 62 l26 0 M50 72 l20 0 M54 82 l12 0" stroke="#b5793a" stroke-width="2"/>
      <circle cx="50" cy="48" r="14" fill="#ff8fab"/><circle cx="70" cy="48" r="14" fill="#fff3d6"/><circle cx="60" cy="34" r="14" fill="#7b4a22"/>` },

    tost: { name: 'Tost', svg: `${shadow}
      <path d="M22 90 L60 30 L98 90 Z" fill="#d4943a" stroke="#9c5f1c" stroke-width="3" stroke-linejoin="round"/>
      <path d="M32 86 L60 42 L88 86 Z" fill="#f0c27b"/>
      <path d="M36 80 h48 l-4 6 h-40z" fill="#ffd54f"/>
      <path d="M40 74 h40" stroke="#e74c3c" stroke-width="5"/>
      <path d="M44 68 h32" stroke="#ffd54f" stroke-width="4"/>
      <path d="M40 60 l40 0" stroke="#9c5f1c" stroke-width="2" stroke-dasharray="4 6"/>` },
    sandvic: { name: 'Sandviç', svg: `${shadow}
      <path d="M16 62 q44 -40 88 0 z" fill="#d4943a"/>
      <path d="M16 62 h88 q-4 6 -10 6 q-6 -4 -12 0 q-6 -4 -12 0 q-6 -4 -12 0 q-6 -4 -12 0 q-6 -4 -12 0 q-6 4 -18 -6z" fill="#6ab04c"/>
      <rect x="18" y="68" width="84" height="8" fill="#e74c3c"/>
      <rect x="18" y="76" width="84" height="7" fill="#f6e58d"/>
      <path d="M16 84 h88 q0 14 -14 14 h-60 q-14 0 -14 -14z" fill="#d4943a"/>
      <g fill="#fff"><ellipse cx="44" cy="40" rx="2" ry="1"/><ellipse cx="60" cy="36" rx="2" ry="1"/><ellipse cx="74" cy="42" rx="2" ry="1"/></g>` },
    hamburger: { name: 'Hamburger', svg: `${shadow}
      <path d="M20 58 q40 -50 80 0z" fill="#e1a040"/>
      <g fill="#fff8e1"><ellipse cx="42" cy="42" rx="2.5" ry="1.4"/><ellipse cx="60" cy="36" rx="2.5" ry="1.4"/><ellipse cx="76" cy="44" rx="2.5" ry="1.4"/></g>
      <path d="M18 60 h84 l-6 8 l-8 -4 l-8 4 l-8 -4 l-8 4 l-8 -4 l-8 4 l-8 -4 l-8 4 l-8 -4z" fill="#6ab04c"/>
      <rect x="18" y="66" width="84" height="6" fill="#ffd54f"/>
      <rect x="16" y="72" width="88" height="12" rx="6" fill="#6d3b1f"/>
      <path d="M20 86 h80 q0 14 -14 14 h-52 q-14 0 -14 -14z" fill="#e1a040"/>` },
    patates: { name: 'Patates Kızartması', svg: `${shadow}
      <g fill="#ffd54f" stroke="#e0a800" stroke-width="1.5">
        <rect x="38" y="16" width="8" height="50" rx="2" transform="rotate(-10 42 40)"/><rect x="50" y="10" width="8" height="54" rx="2"/>
        <rect x="62" y="14" width="8" height="52" rx="2" transform="rotate(8 66 40)"/><rect x="74" y="20" width="8" height="46" rx="2" transform="rotate(16 78 40)"/>
        <rect x="44" y="20" width="8" height="46" rx="2" transform="rotate(4 48 40)"/></g>
      <path d="M32 48 h56 l-8 58 h-40z" fill="#e74c3c"/>
      <path d="M32 48 q28 18 56 0" fill="#c0392b"/>
      <circle cx="60" cy="80" r="9" fill="#ffd54f"/>` },
    pizza: { name: 'Pizza Dilimi', svg: `${shadow}
      <path d="M60 104 L20 28 q40 -20 80 0 Z" fill="#f6c343" stroke="#d4943a" stroke-width="3" stroke-linejoin="round"/>
      <path d="M20 28 q40 -20 80 0 l-4 8 q-36 -16 -72 0z" fill="#d4943a"/>
      <g fill="#c0392b"><circle cx="48" cy="48" r="7"/><circle cx="70" cy="52" r="7"/><circle cx="58" cy="74" r="6"/></g>
      <g fill="#27ae60"><circle cx="60" cy="40" r="2.5"/><circle cx="44" cy="64" r="2.5"/><circle cx="72" cy="68" r="2.5"/></g>` },
    nargile: { name: 'Diğer', svg: `${shadow}
      <rect x="28" y="30" width="64" height="74" rx="10" fill="#34495e"/>
      <text x="60" y="78" font-family="Arial Black,Arial" font-size="38" fill="#ecf0f1" text-anchor="middle">?</text>` },
  };

  function svgFor(key) {
    const a = ART[key] || ART.nargile;
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">${a.svg}</svg>`;
  }

  window.PRODUCT_ART = ART;
  window.productArtSvg = svgFor;
})();
