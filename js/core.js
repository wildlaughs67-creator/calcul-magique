/* CALCUL MAGIQUE 2 — noyau : outils, navigation, fenêtres, effets visuels */
'use strict';
const CM = window.CM = {VERSION: '2.3.0', acts: {}, screens: {}, leave: [], cur: null};
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pad2 = n => String(n).padStart(2, '0');
const todayStr = (d = new Date()) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
function weekStr(d = new Date()){            /* semaine ISO : AAAA-Sxx */
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return t.getUTCFullYear() + '-S' + pad2(Math.ceil(((t - y0) / 864e5 + 1) / 7));
}
const dayDiff = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const seeded = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join('');
const fmtTime = s => { s = Math.round(s); return s >= 3600 ? Math.floor(s / 3600) + ' h ' + pad2(Math.floor(s % 3600 / 60)) + ' min' : s >= 60 ? Math.floor(s / 60) + ' min ' + pad2(s % 60) + ' s' : s + ' s'; };
const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- les nombres en lettres (0 à 9999) ---------- */
const UW = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const TW = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
function below100(n, fin){
  if (n < 20) return UW[n];
  if (n < 70){ const t = Math.floor(n / 10), u = n % 10; return TW[t] + (u === 1 ? ' et un' : u ? '-' + UW[u] : ''); }
  if (n < 80){ const u = n - 60; return 'soixante' + (u === 11 ? ' et onze' : '-' + UW[u]); }
  if (n === 80) return fin ? 'quatre-vingts' : 'quatre-vingt';
  return 'quatre-vingt-' + UW[n - 80];
}
function numWords(n, fin = true){
  if (n < 100) return below100(n, fin);
  if (n < 1000){
    const h = Math.floor(n / 100), r = n % 100;
    if (h === 1) return 'cent' + (r ? ' ' + below100(r, fin) : '');
    return UW[h] + ' cent' + (r ? ' ' + below100(r, fin) : (fin ? 's' : ''));
  }
  const th = Math.floor(n / 1000), r = n % 1000;
  return (th === 1 ? 'mille' : UW[th] + ' mille') + (r ? ' ' + numWords(r, fin) : '');
}

/* ---------- navigation ---------- */
CM.onLeave = fn => CM.leave.push(fn);
CM.go = function(name, params){
  for (const f of CM.leave.splice(0)) { try { f(); } catch (e) {} }
  if (CM.speechStop) CM.speechStop();
  CM.cur = {name, params};
  const sc = CM.screens[name]; if (!sc) throw new Error('écran inconnu : ' + name);
  const out = sc(params || {});
  const app = $('#screen'); app.className = 'screen s-' + name;
  app.innerHTML = typeof out === 'string' ? out : out.html;
  app.scrollTop = 0; window.scrollTo(0, 0);
  if (out && out.after) out.after(app);
  if (CM.onScreen) CM.onScreen(name, params);
};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t || t.disabled || t.getAttribute('aria-disabled') === 'true') return;
  if (CM.audio) CM.audio.unlock();
  const f = CM.acts[t.dataset.act]; if (f) { try { f(t, e); } catch (err) { CM.fail(err); } }
});
CM.errors = [];
CM.fail = err => { CM.errors.push(String(err && err.stack || err)); try { console.error(err); } catch (e) {} };
window.addEventListener('error', e => { CM.errors.push(String(e.message)); });
window.addEventListener('unhandledrejection', e => { CM.errors.push(String(e.reason && e.reason.stack || e.reason)); });

/* ---------- fenêtres et messages ---------- */
CM.toast = (msg, ms = 2600) => {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(CM._tt);
  CM._tt = setTimeout(() => t.classList.remove('on'), ms);
};
CM.modal = function({title, html, buttons, dismiss = true}){
  return new Promise(res => {
    const m = $('#modal'), box = $('#modalBox');
    box.innerHTML = `${title ? `<h2>${esc(title)}</h2>` : ''}<div class="mbody">${html || ''}</div><div class="mbtns">${(buttons || [{label: 'OK', v: true}]).map((b, i) => `<button class="btn ${b.cls || ''}" data-mi="${i}">${b.label}</button>`).join('')}</div>`;
    m.hidden = false; m.classList.add('on');
    const done = v => { m.classList.remove('on'); m.hidden = true; m.onclick = null; box.onclick = null; res(v); };
    box.onclick = e => { const b = e.target.closest('[data-mi]'); if (b){ const x = (buttons || [{v: true}])[+b.dataset.mi]; done(x.v); } e.stopPropagation(); };
    m.onclick = () => { if (dismiss) done(false); };
    const first = $('[data-mi]', box); if (first) first.focus();
    CM.modalDone = done;
  });
};
CM.confirm = (msg, ok = 'Oui', no = 'Non') => CM.modal({html: `<p>${msg}</p>`, buttons: [{label: no, v: false, cls: 'alt'}, {label: ok, v: true}]});
CM.alert = (msg, title) => CM.modal({title, html: `<p>${msg}</p>`});

/* ---------- effets visuels : confettis, étincelles, texte flottant ---------- */
CM.fx = (() => {
  let cv, cx, parts = [], run = false;
  function init(){ cv = $('#fx'); cx = cv.getContext('2d'); size(); addEventListener('resize', size); }
  function size(){ const r = devicePixelRatio > 1.5 ? 1.5 : 1; cv.width = innerWidth * r; cv.height = innerHeight * r; cv._r = r; }
  function loop(){
    if (!parts.length){ run = false; cx.clearRect(0, 0, cv.width, cv.height); return; }
    cx.clearRect(0, 0, cv.width, cv.height);
    const r = cv._r;
    for (const p of parts){
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      cx.save(); cx.globalAlpha = Math.min(1, p.life / 25); cx.translate(p.x * r, p.y * r); cx.rotate(p.rot); cx.fillStyle = p.c;
      if (p.star){ cx.font = (p.s * 2.2 * r) + 'px sans-serif'; cx.textAlign = 'center'; cx.fillText('★', 0, 0); }
      else cx.fillRect(-p.s * r / 2, -p.s * r / 4, p.s * r, p.s * r / 2);
      cx.restore();
    }
    parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
    requestAnimationFrame(loop);
  }
  const COL = ['#ffc83d', '#ff77c0', '#4be3a0', '#5ac8ff', '#b388ff', '#ff8a4d', '#fff'];
  return {
    init,
    confetti(x, y, n = 46){
      if (reduceMotion() || !cv) return;
      x = x == null ? innerWidth / 2 : x; y = y == null ? innerHeight * .4 : y;
      for (let i = 0; i < n; i++){ const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 7; parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, g: .28, rot: Math.random() * 6, vr: (Math.random() - .5) * .4, s: 6 + Math.random() * 7, c: pick(COL), star: Math.random() < .25, life: 60 + Math.random() * 50}); }
      if (parts.length > 260) parts.splice(0, parts.length - 260);
      if (!run){ run = true; requestAnimationFrame(loop); }
    },
    rain(n = 70){ for (let i = 0; i < 4; i++) setTimeout(() => this.confetti(Math.random() * innerWidth, innerHeight * .25, n / 4), i * 220); },
    floatText(el, text, cls){
      if (!el) return; const r = el.getBoundingClientRect(), s = document.createElement('div');
      s.className = 'floaty ' + (cls || ''); s.textContent = text; s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
      document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
    }
  };
})();

/* ---------- fond animé : lucioles, bulles, étoiles (léger, mis en pause quand l'appli est cachée) ---------- */
CM.bg = (() => {
  let cv, cx, P = [], kind = 'stars', run = false, last = 0;
  const KINDS = {stars: ['#fff', 60, 'twinkle'], forest: ['#e8ff7a', 38, 'float'], castle: ['#ffd9f4', 32, 'float'], ocean: ['#bff4ff', 36, 'bubble'], galaxy: ['#ffffff', 70, 'twinkle']};
  function make(){ const [c, n] = KINDS[kind]; P = Array.from({length: reduceMotion() ? 0 : n}, () => ({x: Math.random(), y: Math.random(), r: .6 + Math.random() * 2.2, s: .02 + Math.random() * .06, ph: Math.random() * 6.28, c})); }
  function size(){ cv.width = innerWidth; cv.height = innerHeight; }
  function frame(t){
    if (!run) return;
    if (document.hidden){ run = false; return; }
    if (t - last > 45){
      last = t; cx.clearRect(0, 0, cv.width, cv.height); const m = KINDS[kind][2];
      for (const p of P){
        if (m === 'bubble'){ p.y -= p.s * .006; if (p.y < -.05) { p.y = 1.05; p.x = Math.random(); } p.ph += .03; cx.globalAlpha = .35; cx.strokeStyle = p.c; cx.lineWidth = 1.4; cx.beginPath(); cx.arc((p.x + Math.sin(p.ph) * .01) * cv.width, p.y * cv.height, p.r * 2.2, 0, 6.3); cx.stroke(); }
        else if (m === 'float'){ p.ph += .02; p.x += Math.sin(p.ph) * .0007; p.y += Math.cos(p.ph * .7) * .0005; cx.globalAlpha = .35 + .55 * Math.abs(Math.sin(p.ph * 1.3)); cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 8; cx.beginPath(); cx.arc(p.x * cv.width, p.y * cv.height, p.r, 0, 6.3); cx.fill(); cx.shadowBlur = 0; }
        else { p.ph += .04 * p.s * 12; cx.globalAlpha = .25 + .75 * Math.abs(Math.sin(p.ph)); cx.fillStyle = p.c; cx.fillRect(p.x * cv.width, p.y * cv.height, p.r, p.r); }
      }
      cx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }
  function start(){ if (run || !cv) return; run = true; requestAnimationFrame(frame); }
  return {
    init(){ cv = $('#bg'); cx = cv.getContext('2d'); size(); addEventListener('resize', size); make(); start(); document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); }); },
    set(k){ if (!KINDS[k] || k === kind) return; kind = k; make(); start(); }
  };
})();
