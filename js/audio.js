/* CALCUL MAGIQUE 2 — sons synthétisés (aucun fichier audio), musique douce, voix de l'appareil.
   La voix ne lit QUE le texte des questions de maths (jamais un prénom ni une donnée de l'enfant). */
CM.audio = (() => {
  let ac = null, master = null, musicOn = false, musicTimer = null, step = 0;
  const db = () => CM.store.db;
  function unlock(){
    if (!ac){ try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination); } catch (e) { ac = null; return; } }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    if (db() && db().music && !musicOn) music(true);
  }
  function tone(f, t0, dur, type = 'sine', vol = .18, slide){
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + .05);
  }
  const N = {c: 523.25, d: 587.33, e: 659.25, g: 783.99, a: 880, c2: 1046.5, e2: 1318.5, g2: 1568};
  const SFX = {
    tap: t => tone(660, t, .06, 'triangle', .08),
    ok: t => { [N.c, N.e, N.g].forEach((f, i) => tone(f, t + i * .07, .22, 'triangle', .16)); },
    ko: t => { tone(300, t, .18, 'sine', .12, 220); },
    star: t => { [N.g, N.c2, N.e2, N.g2].forEach((f, i) => tone(f, t + i * .08, .3, 'sine', .14)); },
    coin: t => { tone(988, t, .08, 'square', .06); tone(1319, t + .07, .25, 'square', .06); },
    pop: t => { tone(500, t, .1, 'sine', .2, 90); },
    whoosh: t => { tone(200, t, .25, 'sawtooth', .04, 900); },
    chest: t => { [N.c, N.e, N.g, N.c2, N.e2].forEach((f, i) => tone(f, t + i * .06, .35, 'triangle', .13)); },
    boss: t => { tone(110, t, .4, 'sawtooth', .12, 55); },
    win: t => { [N.c, N.e, N.g, N.c2, N.g, N.c2, N.e2, N.g2].forEach((f, i) => tone(f, t + i * .11, .38, 'triangle', .15)); },
    lose: t => { [N.g, N.e, N.c].forEach((f, i) => tone(f * .7, t + i * .16, .3, 'sine', .12)); },
    hop: t => { tone(400, t, .12, 'sine', .12, 800); }
  };
  function sfx(name){ const d = db(); if (!d || !d.sound || !ac) return; try { if (ac.state === 'suspended') ac.resume(); SFX[name] && SFX[name](ac.currentTime + .005); } catch (e) {} }
  /* musique d'ambiance : petite mélodie douce en gamme pentatonique */
  const MEL = [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 7, 9, 12, 9, 7, 4], CH = [[0, 4, 7], [-3, 0, 4], [-5, -1, 2], [-7, -3, 0]];
  const sf = n => 261.63 * Math.pow(2, n / 12);
  function tick(){
    if (!musicOn || !ac || document.hidden) return;
    const t = ac.currentTime + .05, i = step % 16, bar = Math.floor(step / 16) % 4;
    tone(sf(MEL[i] + (bar === 2 ? -2 : 0)), t, .5, 'sine', .035);
    if (i % 4 === 0) CH[bar].forEach(n => tone(sf(n - 12), t, 1.6, 'triangle', .02));
    step++;
  }
  function music(on){
    musicOn = !!on && !!db() && db().music; clearInterval(musicTimer);
    if (musicOn && ac) musicTimer = setInterval(tick, 420);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && ac && ac.state === 'running') ac.suspend().catch(() => {}); else if (ac && musicOn) ac.resume().catch(() => {}); });
  return {unlock, sfx, music};
})();

/* ---------- voix : le texte lu est exactement l'énoncé, « ? » devient « combien ? » seulement à côté d'un signe de calcul ---------- */
function speakText(text){
  const SIG = '+−×÷=(', FIN = '+−×÷=)';
  return String(text)
    .replace(/\?/g, (m, i, s) => { const av = s.slice(0, i).trimEnd().slice(-1), ap = s.slice(i + 1).trimStart().charAt(0); return (av === '' || SIG.includes(av) || (ap !== '' && FIN.includes(ap))) ? ' combien ?' : m; })
    .replace(/×/g, ' fois ').replace(/÷/g, ' divisé par ').replace(/−/g, ' moins ').replace(/\+/g, ' plus ').replace(/=/g, ' égale ')
    .replace(/</g, ' plus petit que ').replace(/>/g, ' plus grand que ')
    .replace(/\s+/g, ' ').trim();
}
/* voix du téléphone : on classe les voix françaises, les plus naturelles d'abord */
CM.voices = () => {
  try {
    const sc = v => (/neural|natural|enhanced|premium|haute|high/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (/fr[-_]FR/i.test(v.lang) ? 1 : 0) + (v.localService ? 0 : .5);
    return (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^fr/i.test(v.lang)).sort((x, y) => sc(y) - sc(x));
  } catch (e) { return []; }
};
try { if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => {}; } catch (e) {}
function speak(text, force, lang){
  const d = CM.store.db; if (!d || (!force && (!d.sound || !d.voice))) return;
  try {
    const s = window.speechSynthesis; if (!s) return; s.cancel();
    const t = speakText(text);
    const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = d.vrate || .9; u.pitch = d.vpitch || 1.1;
    if (lang === 'en'){ const en = s.getVoices().find(x => /^en[-_]GB/i.test(x.lang)) || s.getVoices().find(x => /^en/i.test(x.lang)); u.lang = en ? en.lang : 'en-GB'; if (en) u.voice = en; u.rate = Math.min(u.rate, .85); s.speak(u); return; }
    const all = CM.voices(), v = (d.voiceName && all.find(x => x.name === d.voiceName)) || all[0]; if (v){ u.voice = v; u.lang = v.lang; } s.speak(u);
  } catch (e) {}
}
CM.speechStop = () => { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} };
