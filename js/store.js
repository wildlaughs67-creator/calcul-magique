/* CALCUL MAGIQUE 2 — stockage local sûr : profils, copies de sécurité, import des anciennes données.
   RÈGLE ABSOLUE : cette application n'écrit, ne modifie et ne supprime QUE des clés commençant par « cm3- ».
   Les anciennes données (« calcul-magique-… ») ne sont jamais touchées : elles sont seulement LUES pour être copiées. */
CM.AVATARS = ['🦊', '🐼', '🐯', '🦁', '🐸', '🐵', '🦄', '🐧', '🐰', '🐻', '🐙', '🦖'];
CM.SKILLS = ['nombres', 'comptage', 'addition', 'soustraction', 'multiplication', 'division', 'tables', 'mental', 'comparer', 'manquant', 'suites', 'problemes', 'priorites'];
CM.MAX_KIDS = 6;

CM.store = (() => {
  const KEY = 'cm3-main', COPY = 'cm3-copie-', BAD = 'cm3-abime-', OLD = 'calcul-magique-v2';
  let db = null, notice = null, writeFail = false;
  const num = (v, max = 1e9) => { v = Math.floor(+v); return isFinite(v) && v > 0 ? Math.min(v, max) : 0; };
  const idOK = s => /^[a-z0-9_-]{1,30}$/.test(s);
  const obj = o => (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
  const arr = a => Array.isArray(a) ? a : [];
  const dateOK = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

  const blank = () => ({v: 3, sound: true, music: false, voice: true, current: null, pin: null, lock: {fails: 0, until: 0, level: 0}, profiles: [], created: Date.now()});

  /* un profil venant du stockage, d'un code collé ou d'une ancienne version est toujours nettoyé avant usage */
  function fixProfile(p){
    p = obj(p); if (!Object.keys(p).length) return null;
    const out = {
      id: (String(p.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 20)) || newId(),
      name: String(p.name || '').replace(/\s+/g, ' ').trim().slice(0, 12) || 'Enfant',
      avatar: CM.AVATARS.includes(p.avatar) ? p.avatar : CM.AVATARS[0],
      age: clamp(Math.floor(+p.age) || 6, 3, 12), diff: clamp(Math.round(+p.diff) || 0, -1, 1),
      stars: {}, levels: {}, games: {}, coins: num(p.coins, 1e7), skills: {}, review: [], trophies: {}, treasures: {},
      streak: {last: dateOK(obj(p.streak).last) ? p.streak.last : '', n: num(obj(p.streak).n, 5000), best: num(obj(p.streak).best, 5000)},
      days: arr(p.days).filter(dateOK).slice(-20), missions: {date: '', list: [], bonus: false}, weekly: {week: '', days: [], done: false},
      orion: {hat: 'magic', color: 'brun', hats: ['magic'], colors: ['brun']}, items: [],
      tot: {sec: num(obj(p.tot).sec, 1e8), sessions: num(obj(p.tot).sessions, 1e7), ok: num(obj(p.tot).ok, 1e8), half: num(obj(p.tot).half, 1e8), ko: num(obj(p.tot).ko, 1e8), bestRun: num(obj(p.tot).bestRun, 99999)},
      history: [], created: +p.created > 0 ? +p.created : Date.now(), last: +p.last > 0 ? +p.last : 0
    };
    for (const k of Object.keys(obj(p.stars))) if (/^[0-3]-[0-2]$/.test(k)){ const n = Math.floor(+p.stars[k]); if (n >= 1 && n <= 3) out.stars[k] = n; }
    for (const k of Object.keys(obj(p.levels))) if (/^[0-3]-[0-2]$/.test(k)){ const s = obj(p.levels[k]); out.levels[k] = {played: num(s.played, 1e6), ok: num(s.ok, 1e6), half: num(s.half, 1e6), ko: num(s.ko, 1e6)}; }
    for (const k of Object.keys(obj(p.games))) if (idOK(k)){ const g = obj(p.games[k]); out.games[k] = {stars: clamp(num(g.stars, 3), 0, 3), best: num(g.best, 1e6), played: num(g.played, 1e6)}; }
    for (const k of CM.SKILLS){ const s = p.skills && p.skills[k]; if (s && typeof s === 'object'){ const v = {ok: num(s.ok, 1e7), half: num(s.half, 1e7), ko: num(s.ko, 1e7)}; if (v.ok + v.half + v.ko) out.skills[k] = v; } }
    for (const r0 of arr(p.review).slice(0, 40)){ const r = obj(r0);
      if (!CM.SKILLS.includes(r.skill) || typeof r.txt !== 'string' || !r.txt || r.ans == null) continue;
      out.review.push({skill: r.skill, txt: String(r.txt).slice(0, 160), say: String(r.say || r.txt).slice(0, 200), ans: String(r.ans).slice(0, 24), choices: arr(r.choices).slice(0, 6).map(x => String(x).slice(0, 24)), why: String(r.why || '').slice(0, 400), num: !!r.num}); }
    for (const k of Object.keys(obj(p.trophies))) if (idOK(k) && +p.trophies[k] > 0) out.trophies[k] = +p.trophies[k];
    for (const k of Object.keys(obj(p.treasures))) if (idOK(k) && +p.treasures[k] > 0) out.treasures[k] = +p.treasures[k];
    const m = obj(p.missions);
    if (dateOK(m.date)){ out.missions.date = m.date; out.missions.bonus = !!m.bonus;
      out.missions.list = arr(m.list).slice(0, 3).map(x => obj(x)).filter(x => idOK(String(x.k))).map(x => ({k: String(x.k), goal: num(x.goal, 999) || 1, prog: num(x.prog, 9999), rew: num(x.rew, 500), done: !!x.done})); }
    const w = obj(p.weekly); if (/^\d{4}-S\d{2}$/.test(w.week || '')){ out.weekly.week = w.week; out.weekly.days = arr(w.days).filter(dateOK).slice(0, 7); out.weekly.done = !!w.done; }
    const o = obj(p.orion);
    out.orion.hats = ['magic'].concat(arr(o.hats).filter(x => idOK(String(x)) && x !== 'magic')).slice(0, 20);
    out.orion.colors = ['brun'].concat(arr(o.colors).filter(x => idOK(String(x)) && x !== 'brun')).slice(0, 20);
    out.orion.hat = out.orion.hats.includes(o.hat) ? o.hat : 'magic'; out.orion.color = out.orion.colors.includes(o.color) ? o.color : 'brun';
    out.items = arr(p.items).filter(x => idOK(String(x))).slice(0, 40);
    for (const h0 of arr(p.history).slice(-200)){ const h = obj(h0); if (+h.t > 0) out.history.push({t: +h.t, m: String(h.m || '').slice(0, 12), s: String(h.s || '').slice(0, 14), ok: num(h.ok, 999), half: num(h.half, 999), ko: num(h.ko, 999), sec: num(h.sec, 7200), st: clamp(num(h.st, 3), 0, 3)}); }
    return out;
  }
  function fixDb(d){
    d = obj(d); const b = blank();
    b.sound = d.sound !== false; b.music = !!d.music; b.voice = d.voice !== false; b.voiceName = typeof d.voiceName === 'string' ? d.voiceName.slice(0, 120) : ''; b.vrate = Math.min(1.2, Math.max(.6, +d.vrate || .9)); b.vpitch = Math.min(1.4, Math.max(.8, +d.vpitch || 1.1)); b.created = +d.created > 0 ? +d.created : b.created;
    const pin = obj(d.pin);
    if (typeof pin.salt === 'string' && /^[0-9a-f]{32}$/.test(pin.salt) && typeof pin.hash === 'string' && /^[0-9a-f]{64}$/.test(pin.hash) && +pin.it >= 1000 && +pin.it <= 2e6) b.pin = {salt: pin.salt, it: Math.floor(+pin.it), hash: pin.hash};
    const l = obj(d.lock); b.lock = {fails: num(l.fails, 99), until: +l.until > 0 ? +l.until : 0, level: clamp(num(l.level, 9), 0, 9)};
    const seen = new Set();
    for (const p of arr(d.profiles).slice(0, 40)){ const f = fixProfile(p); if (f && !seen.has(f.id) && b.profiles.length < CM.MAX_KIDS){ seen.add(f.id); b.profiles.push(f); } }
    b.current = b.profiles.some(p => p.id === d.current) ? d.current : (b.profiles[0] ? b.profiles[0].id : null);
    return b;
  }

  function persist(){
    try { localStorage.setItem(KEY, JSON.stringify(db)); writeFail = false; return true; }
    catch (e) { if (!writeFail){ writeFail = true; if (CM.toast) CM.toast('⚠️ Impossible d\'enregistrer : la mémoire du téléphone est peut-être pleine.', 6000); } return false; }
  }
  const copyKeys = () => { const ks = []; try { for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k && k.startsWith(COPY)) ks.push(k); } } catch (e) {} return ks.sort(); };
  function makeCopy(why){
    if (!db) return null;
    const key = COPY + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    try { localStorage.setItem(key, JSON.stringify({t: Date.now(), why, data: {profiles: db.profiles, current: db.current}})); } catch (e) { return null; }
    if (why === 'auto-jour'){ const mine = listCopies().filter(c => c.why === 'auto-jour'); for (const c of mine.slice(0, Math.max(0, mine.length - 7))) { try { localStorage.removeItem(c.key); } catch (e) {} } }
    return key;
  }
  function listCopies(){
    const out = [];
    for (const k of copyKeys()){ try { const c = JSON.parse(localStorage.getItem(k)); const ps = arr(obj(c.data).profiles); out.push({key: k, t: +c.t || 0, why: String(c.why || ''), n: ps.length, names: ps.map(p => String(obj(p).name || '')).slice(0, 6)}); } catch (e) {} }
    return out.sort((a, b) => a.t - b.t);
  }
  function readCopy(key){ if (!key.startsWith(COPY)) return null; try { const c = JSON.parse(localStorage.getItem(key)); return arr(obj(c.data).profiles).map(fixProfile).filter(Boolean); } catch (e) { return null; } }
  function delCopy(key){ if (key.startsWith(COPY)) try { localStorage.removeItem(key); } catch (e) {} }

  function load(){
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { notice = 'Le stockage de cet appareil est inaccessible : la progression ne sera pas conservée.'; db = blank(); return; }
    if (raw == null){ db = blank(); return; }
    try { db = fixDb(JSON.parse(raw)); }
    catch (e) {
      /* fichier abîmé : on le garde tel quel, puis on repart de la dernière copie de sécurité */
      try { localStorage.setItem(BAD + Date.now(), raw); } catch (e2) {}
      db = blank(); const cs = listCopies(); let n = 0;
      for (const c of cs.slice().reverse()){ const ps = readCopy(c.key); if (ps && ps.length){ db.profiles = ps.slice(0, CM.MAX_KIDS); db.current = db.profiles[0].id; n = ps.length; break; } }
      notice = n ? 'Les données étaient abîmées. Les profils ont été retrouvés dans la dernière copie de sécurité.' : 'Les données étaient abîmées et aucune copie n\'a été trouvée.';
      persist();
    }
  }
  function init(){
    load();
    const today = todayStr();
    if (db.profiles.length && !listCopies().some(c => c.why === 'auto-jour' && todayStr(new Date(c.t)) === today)) makeCopy('auto-jour');
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  }

  const P = () => db.profiles.find(p => p.id === db.current) || null;
  const score = p => totalStars(p) * 100 + p.coins + p.tot.ok;
  const parcoursStars = p => Object.values(p.stars).reduce((a, b) => a + b, 0);
  const gameStars = p => Object.values(p.games).reduce((a, g) => a + g.stars, 0);
  function totalStars(p){ return parcoursStars(p) + gameStars(p); }

  function addProfile({name, avatar, age}){
    if (db.profiles.length >= CM.MAX_KIDS) return null;
    const p = fixProfile({id: newId(), name, avatar, age, created: Date.now()});
    db.profiles.push(p); db.current = p.id; persist(); return p;
  }
  function removeProfile(id){
    makeCopy('avant-suppression');
    db.profiles = db.profiles.filter(p => p.id !== id);
    if (db.current === id) db.current = db.profiles[0] ? db.profiles[0].id : null;
    persist();
  }
  function resetProfile(id){
    const p = db.profiles.find(x => x.id === id); if (!p) return;
    makeCopy('avant-remise-a-zero');
    const f = fixProfile({id: p.id, name: p.name, avatar: p.avatar, age: p.age, diff: p.diff, created: p.created});
    db.profiles[db.profiles.indexOf(p)] = f; persist();
  }
  /* ajoute ou met à jour des profils venus d'une sauvegarde / d'une copie / de l'ancienne version. Ne supprime jamais rien. */
  function applyProfiles(list){
    makeCopy('avant-import');
    const rep = {added: [], updated: [], same: [], skipped: []};
    for (const inc of list){
      const cur = db.profiles.find(p => p.id === inc.id);
      if (!cur){ if (db.profiles.length < CM.MAX_KIDS){ db.profiles.push(inc); rep.added.push(inc.name); } else rep.skipped.push(inc.name); }
      else if (score(inc) > score(cur)){ db.profiles[db.profiles.indexOf(cur)] = inc; rep.updated.push(inc.name); }
      else rep.same.push(inc.name);
    }
    if (!db.current && db.profiles[0]) db.current = db.profiles[0].id;
    persist(); return rep;
  }

  /* ----- ancienne version (lecture seule) ----- */
  function fromOld(op){
    op = obj(op); const old = Object.assign({}, op);
    const p = fixProfile(old); if (!p) return null;
    for (const k of Object.keys(p.stars)) if (p.stars[k] >= 1) p.treasures['lv-' + k] = p.created || Date.now();
    p.coins = Math.max(p.coins, parcoursStars(p) * 5);          /* cadeau de retrouvailles : 5 pièces par étoile déjà gagnée */
    return p;
  }
  function readOld(){
    try { const raw = localStorage.getItem(OLD); if (!raw) return []; const d = JSON.parse(raw);
      return arr(obj(d).profiles).slice(0, 12).map(fromOld).filter(Boolean); } catch (e) { return []; }
  }

  return {
    init, persist, P, fixProfile, fixDb, addProfile, removeProfile, resetProfile, applyProfiles, makeCopy, listCopies, readCopy, delCopy,
    fromOld, readOld, parcoursStars, gameStars, totalStars, score, blank,
    get db(){ return db; }, set db(v){ db = v; }, get notice(){ const n = notice; notice = null; return n; }
  };
})();
