/* CALCUL MAGIQUE 2 — Orion le hibou, décors des royaumes, château d'Orion (tout en SVG : léger et net sur tous les écrans) */
CM.COLORS = {
  brun: {body: '#c98b4e', wing: '#a86a30', name: 'Brun chocolat'}, bleu: {body: '#5f86e8', wing: '#3f63c4', name: 'Bleu nuit'},
  violet: {body: '#a77ae0', wing: '#7d4fc0', name: 'Violet magique'}, vert: {body: '#5cb98a', wing: '#3a9468', name: 'Vert forêt'}, or: {body: '#e3b53a', wing: '#b88a1c', name: 'Or du soleil'}
};
const HATS_SVG = {
  magic: `<ellipse cx="100" cy="62" rx="66" ry="13" fill="#2b1d78"/><path d="M56 62 C70 38 84 14 108 -6 C116 -12 128 -4 124 8 C120 22 132 44 144 62 Z" fill="#3b2a9c"/><path d="M58 55 Q100 68 142 55 L145 64 Q100 77 55 64 Z" fill="#ffc83d"/><text x="88" y="38" font-size="17" fill="#ffc83d" font-family="sans-serif">★</text><text x="112" y="26" font-size="11" fill="#fff" font-family="sans-serif">★</text><circle cx="124" cy="6" r="6" fill="#ffc83d"/>`,
  crown: `<path d="M56 66 L60 30 L82 50 L100 22 L118 50 L140 30 L144 66 Z" fill="#ffc83d" stroke="#d9a000" stroke-width="3" stroke-linejoin="round"/><rect x="56" y="60" width="88" height="10" rx="3" fill="#ffb300"/><circle cx="100" cy="40" r="6" fill="#ff4d6d"/><circle cx="78" cy="55" r="4" fill="#4be3a0"/><circle cx="122" cy="55" r="4" fill="#5ac8ff"/><circle cx="60" cy="30" r="4" fill="#fff"/><circle cx="140" cy="30" r="4" fill="#fff"/><circle cx="100" cy="22" r="4" fill="#fff"/>`,
  astro: `<ellipse cx="100" cy="98" rx="72" ry="66" fill="rgba(170,225,255,.22)" stroke="#eef5ff" stroke-width="7"/><path d="M52 70 Q100 40 148 70" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="5" stroke-linecap="round"/><line x1="148" y1="48" x2="160" y2="22" stroke="#cfd8ff" stroke-width="4"/><circle cx="161" cy="20" r="5" fill="#ff4d6d"/>`,
  pirate: `<path d="M44 66 Q100 40 156 66 Q150 40 100 18 Q50 40 44 66 Z" fill="#23232e"/><path d="M44 66 Q100 78 156 66 L150 72 Q100 84 50 72 Z" fill="#14141c"/><text x="100" y="56" font-size="20" text-anchor="middle">☠️</text>`,
  party: `<path d="M70 66 L100 -4 L130 66 Z" fill="#ff77c0"/><circle cx="92" cy="40" r="4" fill="#ffc83d"/><circle cx="108" cy="30" r="4" fill="#5ac8ff"/><circle cx="102" cy="54" r="4" fill="#fff"/><circle cx="100" cy="-6" r="7" fill="#ffc83d"/><path d="M66 62 Q100 74 134 62" fill="none" stroke="#ffc83d" stroke-width="5" stroke-linecap="round"/>`,
  flowers: `<path d="M52 66 Q100 46 148 66" fill="none" stroke="#3a9468" stroke-width="6" stroke-linecap="round"/><text x="64" y="64" font-size="20" text-anchor="middle">🌸</text><text x="86" y="53" font-size="20" text-anchor="middle">🌼</text><text x="108" y="50" font-size="20" text-anchor="middle">🌺</text><text x="130" y="57" font-size="20" text-anchor="middle">🌸</text>`
};
function owl(mood, o){
  o = o || {}; mood = mood || 'happy';
  const p = CM.store.P(), cols = CM.COLORS[o.color || (p && p.orion.color) || 'brun'] || CM.COLORS.brun, hat = HATS_SVG[o.hat || (p && p.orion.hat) || 'magic'] || HATS_SVG.magic;
  const stage = o.stage != null ? o.stage : (p ? CM.cat.stageOf(CM.store.totalStars(p)) : 0);
  const dx = mood === 'think' ? 5 : 0, dy = mood === 'think' ? -4 : 0;
  const eyes = mood === 'cheer'
    ? '<path d="M58 102 Q78 78 98 102" fill="none" stroke="#241a5c" stroke-width="6" stroke-linecap="round"/><path d="M102 102 Q122 78 142 102" fill="none" stroke="#241a5c" stroke-width="6" stroke-linecap="round"/>'
    : mood === 'sad'
    ? `<circle cx="78" cy="100" r="25" fill="#fff6e4" stroke="#d9a15e" stroke-width="3"/><circle cx="122" cy="100" r="25" fill="#fff6e4" stroke="#d9a15e" stroke-width="3"/><circle cx="78" cy="106" r="14" fill="#2f7de1"/><circle cx="122" cy="106" r="14" fill="#2f7de1"/><circle cx="78" cy="107" r="8" fill="#241a5c"/><circle cx="122" cy="107" r="8" fill="#241a5c"/><circle cx="73" cy="101" r="4" fill="#fff"/><circle cx="117" cy="101" r="4" fill="#fff"/><path d="M52 80 Q66 74 82 82 M148 80 Q134 74 118 82" fill="none" stroke="#7a4a1d" stroke-width="4" stroke-linecap="round"/>`
    : `<circle cx="78" cy="98" r="25" fill="#fff6e4" stroke="#d9a15e" stroke-width="3"/><circle cx="122" cy="98" r="25" fill="#fff6e4" stroke="#d9a15e" stroke-width="3"/>
       <circle cx="${78 + dx}" cy="${98 + dy}" r="15" fill="#2f7de1"/><circle cx="${122 + dx}" cy="${98 + dy}" r="15" fill="#2f7de1"/>
       <circle cx="${78 + dx}" cy="${98 + dy}" r="8.5" fill="#241a5c"/><circle cx="${122 + dx}" cy="${98 + dy}" r="8.5" fill="#241a5c"/>
       <circle cx="${73 + dx}" cy="${92 + dy}" r="4" fill="#fff"/><circle cx="${117 + dx}" cy="${92 + dy}" r="4" fill="#fff"/><g class="blink"><rect x="50" y="72" width="100" height="52" rx="26" fill="${cols.body}" opacity="0"/></g>`;
  const brow = mood === 'think' ? '<path d="M104 71 Q124 62 144 72" fill="none" stroke="#7a4a1d" stroke-width="5" stroke-linecap="round"/>' : '';
  const halo = stage >= 3 ? `<circle cx="100" cy="120" r="108" fill="url(#oaura)" class="aura"/>` : '';
  const sp = stage >= 1 ? `<text class="spark" x="26" y="60" font-size="18">✨</text>` + (stage >= 2 ? `<text class="spark s2" x="170" y="30" font-size="16">✨</text>` : '') + (stage >= 4 ? `<text class="spark s3" x="10" y="150" font-size="14">⭐</text>` : '') : '';
  const cape = stage >= 2 ? `<path d="M56 120 Q30 190 52 232 L100 214 L148 232 Q170 190 144 120 Z" fill="#7b3fe4" opacity=".92"/><path d="M56 120 Q30 190 52 232 L62 228 Q46 190 66 126 Z" fill="#ffc83d" opacity=".5"/>` : '';
  const ring = stage >= 5 ? `<ellipse cx="100" cy="-14" rx="46" ry="9" fill="none" stroke="#ffe27a" stroke-width="5" class="aura"/>` : '';
  return `<svg class="owl" data-mood="${mood}" viewBox="-10 -34 220 276" role="img" aria-label="Orion, le hibou magicien">
    <defs><radialGradient id="oaura"><stop offset="0" stop-color="#ffe27a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient></defs>
    ${halo}${sp}
    <ellipse cx="100" cy="230" rx="46" ry="6" fill="rgba(0,0,0,.22)"/>
    ${cape}
    <ellipse cx="80" cy="222" rx="17" ry="8" fill="#ff9b2f"/><ellipse cx="120" cy="222" rx="17" ry="8" fill="#ff9b2f"/>
    <ellipse cx="100" cy="152" rx="60" ry="68" fill="${cols.body}"/>
    <ellipse cx="100" cy="166" rx="40" ry="48" fill="#ffe9c7"/>
    <path d="M78 150q6 9 12 0M100 150q6 9 12 0M122 150q-6 9 -12 0M88 172q6 9 12 0M110 172q6 9 12 0M78 194q6 9 12 0M100 194q6 9 12 0" fill="none" stroke="#e6c18f" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="100" cy="100" rx="58" ry="50" fill="${cols.body}"/>
    <g class="wl"><ellipse cx="44" cy="154" rx="16" ry="40" transform="rotate(14 44 154)" fill="${cols.wing}"/></g>
    ${eyes}${brow}
    <path d="M91 114 L109 114 L100 132 Z" fill="#ff9b2f" stroke="#d9741a" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="58" cy="118" r="8" fill="#ff7aa8" opacity=".55"/><circle cx="142" cy="118" r="8" fill="#ff7aa8" opacity=".55"/>
    ${mood === 'sad' ? '' : ''}${hat}${ring}
    <g class="wr"><ellipse cx="156" cy="154" rx="16" ry="40" transform="rotate(-14 156 154)" fill="${cols.wing}"/>
      <line x1="160" y1="132" x2="190" y2="84" stroke="#5a2f9e" stroke-width="6" stroke-linecap="round"/>
      <line x1="160" y1="132" x2="165" y2="124" stroke="#ffc83d" stroke-width="7" stroke-linecap="round"/>
      <text class="spark" x="190" y="86" font-size="30" text-anchor="middle">✨</text></g>
  </svg>`;
}
CM.owl = owl;

/* ---------- décors des royaumes (couches qui bougent doucement) ---------- */
CM.scene = (() => {
  const hills = (y, amp, fill, seed, op = 1) => { const r = seeded(seed); let d = `M0 200 L0 ${y}`; for (let x = 0; x <= 400; x += 25) d += ` Q${x + 12} ${y - r() * amp} ${x + 25} ${y - r() * amp * .4}`; return `<path d="${d} L400 200 Z" fill="${fill}" opacity="${op}"/>`; };
  const pines = (y, h, fill, seed) => { const r = seeded(seed); let s = ''; for (let x = -10; x < 410; x += 18 + r() * 14){ const hh = h * (.7 + r() * .6); s += `<path d="M${x} ${y} L${x + 9} ${y - hh} L${x + 18} ${y}Z M${x + 1} ${y - hh * .35} L${x + 9} ${y - hh * 1.05} L${x + 17} ${y - hh * .35}Z" fill="${fill}"/>`; } return s + `<rect x="0" y="${y - 2}" width="400" height="${210 - y}" fill="${fill}"/>`; };
  const castles = (y, fill, seed) => { const r = seeded(seed); let s = ''; for (let x = 10; x < 400; x += 46 + r() * 30){ const w = 18 + r() * 16, h = 38 + r() * 46; s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${fill}"/><path d="M${x - 3} ${y - h} L${x + w / 2} ${y - h - 20} L${x + w + 3} ${y - h}Z" fill="${fill}"/><rect x="${x + w / 2 - 2}" y="${y - h + 10}" width="4" height="8" fill="rgba(255,225,140,.85)"/>`; } return s + `<rect x="0" y="${y}" width="400" height="${210 - y}" fill="${fill}"/>`; };
  const waves = (y, fill, seed, op) => { const r = seeded(seed); let d = `M0 ${y}`; for (let x = 0; x < 400; x += 50) d += ` q25 ${-10 - r() * 8} 50 0`; return `<path d="${d} L400 200 L0 200Z" fill="${fill}" opacity="${op}"/>`; };
  const planet = (cx, cy, r, c1, c2, ring) => `<defs><radialGradient id="pl${cx}" cx=".35" cy=".3"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#pl${cx})"/>${ring ? `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.7}" ry="${r * .35}" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="3" transform="rotate(-18 ${cx} ${cy})"/>` : ''}`;
  const L = (cls, body, vb = '0 0 400 200') => `<svg class="ly ${cls}" viewBox="${vb}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${body}</svg>`;
  const SC = {
    home: () => L('l0', `<circle cx="318" cy="46" r="26" fill="#fff7d6"/><circle cx="318" cy="46" r="44" fill="#fff7d6" opacity=".12"/>`) + L('l1', hills(150, 30, '#2a1c7a', 1, .9)) + L('l2', castles(168, '#1c1359', 4) + hills(178, 16, '#150f3d', 7)),
    u0: () => L('l0', `<circle cx="70" cy="40" r="20" fill="#f4ffb0" opacity=".85"/>`) + L('l1', pines(168, 70, '#0f6a52', 3)) + L('l2', pines(186, 60, '#083b33', 9)),
    u1: () => L('l0', `<circle cx="300" cy="60" r="30" fill="#ffe7a8" opacity=".9"/><ellipse cx="90" cy="48" rx="46" ry="10" fill="#fff" opacity=".35"/><ellipse cx="220" cy="30" rx="36" ry="8" fill="#fff" opacity=".3"/>`) + L('l1', castles(176, '#7a2a9c', 11)) + L('l2', hills(190, 14, '#4a2090', 5)),
    u2: () => L('l0', `<ellipse cx="200" cy="30" rx="140" ry="22" fill="#fff" opacity=".12"/>`) + L('l1', waves(140, '#2aa7e6', 2, .55) + waves(160, '#1a76c8', 6, .7)) + L('l2', waves(180, '#16318f', 8, .95)),
    u3: () => L('l0', planet(80, 56, 28, '#ffb27a', '#b8431e', false) + planet(320, 36, 18, '#9ee7ff', '#2f6fd6', true) + `<circle cx="250" cy="90" r="40" fill="#ff77c0" opacity=".12"/><circle cx="130" cy="120" r="55" fill="#6e5bff" opacity=".12"/>`) + L('l1', hills(184, 20, '#34177f', 12, .9)) + L('l2', hills(196, 10, '#1c0d55', 3))
  };
  const BG = {home: 'stars', u0: 'forest', u1: 'castle', u2: 'ocean', u3: 'galaxy'};
  return {set(k){ const el = $('#scene'); if (!SC[k]) k = 'home'; el.className = 'sc-' + k; if (el._k !== k){ el.innerHTML = SC[k](); el._k = k; } CM.bg.set(BG[k]); }};
})();

/* ---------- le château d'Orion : il grandit avec les étoiles, les décors achetés s'y installent ---------- */
CM.castleSvg = function(stage, items, opts){
  opts = opts || {};
  const has = id => items.includes(id), dec = (CM.cat && CM.cat.decor) || [];
  const flag = (x, y, c) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 22}" stroke="#d8c7ff" stroke-width="2"/><path d="M${x} ${y - 22} l16 5 l-16 6z" fill="${c}" class="flagw"/>`;
  const tower = (x, h, w, roof) => `<rect x="${x}" y="${190 - h}" width="${w}" height="${h}" fill="#c9b6ff"/><rect x="${x}" y="${190 - h}" width="${w}" height="${h}" fill="url(#cgs)"/><path d="M${x - 5} ${190 - h} L${x + w / 2} ${190 - h - 30} L${x + w + 5} ${190 - h}Z" fill="${roof}"/><rect x="${x + w / 2 - 3}" y="${190 - h + 14}" width="6" height="12" rx="3" fill="#ffe08a"/>`;
  let g = `<defs><linearGradient id="cgs" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient><linearGradient id="csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a9c"/><stop offset="1" stop-color="#ff9ad5"/></linearGradient></defs>`;
  g += `<rect width="360" height="240" rx="18" fill="url(#csky)"/><circle cx="300" cy="44" r="18" fill="#fff7d6"/>`;
  g += `<path d="M0 200 Q90 168 180 190 T360 186 L360 240 L0 240Z" fill="#2fae6a"/><path d="M0 214 Q120 190 240 210 T360 204 L360 240 L0 240Z" fill="#1e8a52"/>`;
  g += tower(138, 96, 84, '#ff5fa8');                                         /* donjon */
  g += `<rect x="168" y="152" width="24" height="38" rx="12" fill="#5a2f9e"/><rect x="171" y="156" width="18" height="34" rx="9" fill="#2b1d78"/>`;
  g += flag(180, 160 - 30 + 0, '#ffc83d');
  if (stage >= 1) g += tower(96, 70, 40, '#5ac8ff');
  if (stage >= 2) g += tower(224, 70, 40, '#5ac8ff');
  if (stage >= 3) g += `<rect x="96" y="170" width="168" height="20" fill="#b7a2f5"/><rect x="96" y="170" width="168" height="20" fill="url(#cgs)"/>` + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${102 + i * 28}" y="162" width="14" height="10" fill="#b7a2f5"/>`).join('');
  if (stage >= 4){ g += flag(116, 190 - 70 - 28, '#ff5fa8') + flag(244, 190 - 70 - 28, '#4be3a0'); }
  if (stage >= 5) g += `<circle cx="180" cy="${190 - 96 - 40}" r="10" fill="#ffe27a"/><circle cx="180" cy="${190 - 96 - 40}" r="22" fill="#ffe27a" opacity=".25"/>`;
  for (const d of dec) if (has(d.id)) g += `<text x="${d.x}" y="${d.y}" font-size="${d.s}" text-anchor="middle" class="dec">${d.e}</text>`;
  return `<svg class="castle" viewBox="0 0 360 240" role="img" aria-label="Le château d'Orion">${g}</svg>`;
};
