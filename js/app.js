/* CALCUL MAGIQUE 2 — écrans principaux : bienvenue, monde, royaumes, entraînement, missions, album, château, profils, PWA. */
(() => {
  const P = () => CM.store.P();
  const SKN = id => (CM.SKILL_NAMES || {})[id] || id;
  const nextStage = ts => CM.cat.STAGES.find(s => s[0] > ts);
  const levelOpen = (p, u, l) => l === 0 || (p.stars[u + '-' + (l - 1)] || 0) >= 1;

  function bar(p, back){
    const ts = CM.store.totalStars(p);
    return `<div class="topbar">${back ? `<button class="icon" data-act="home" aria-label="Accueil">🏠</button>` : `<button class="icon" data-act="parent" aria-label="Espace parent">🔒</button>`}
      <button class="pchip" data-act="switch" aria-label="Changer d'enfant"><span class="av">${p.avatar}</span><b>${esc(p.name)}</b></button>
      <div class="chips"><span class="chip2">⭐ ${ts}</span><span class="chip2">🪙 ${p.coins}</span>${p.streak.n > 1 ? `<span class="chip2">🔥 ${p.streak.n}</span>` : ''}</div></div>`;
  }
  const greet = p => { const h = new Date().getHours(); return (h < 6 || h >= 19 ? 'Bonsoir ' : h < 12 ? 'Bonjour ' : 'Salut ') + p.name + ' ! ' + pick(['On explore les nombres ?', 'Prêt pour une aventure ?', 'Quel royaume veux-tu visiter ?', 'Je suis content de te voir !']); };

  /* ---------- bienvenue / création du premier profil ---------- */
  let wAv = CM.AVATARS[0];
  CM.screens.welcome = () => {
    CM.scene.set('home'); const old = CM.store.readOld();
    return `<div class="center welcome"><div class="owl-big">${owl('cheer')}</div><h1 class="title">CALCUL MAGIQUE</h1><p class="sub">Je suis Orion, la chouette magique ! Qui joue aujourd'hui ?</p>
      <div class="card"><label class="fld">Ton prénom ou pseudo<input id="wn" class="inp" maxlength="12" autocomplete="off" placeholder="Par exemple : Léo"></label>
      <label class="fld">Ta classe<select id="wa" class="inp">${CM.gradeOpts(7)}</select></label>
      <div class="avs" id="wavs">${CM.AVATARS.map(a => `<button class="avb ${a === wAv ? 'on' : ''}" data-act="wav" data-a="${a}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div>
      <button class="btn gold big" data-act="wcreate">C'est parti ! ✨</button></div>
      ${old.length ? `<div class="card"><p>🧙 J'ai trouvé <b>${old.length}</b> profil(s) de l'ancienne version sur ce téléphone.</p><button class="btn" data-act="wold">Les récupérer</button><p class="sub">Rien n'est supprimé de l'ancienne version.</p></div>` : ''}
      <p class="sub">100 % gratuit · sans publicité · sans compte · tout reste sur ce téléphone</p></div>`;
  };
  CM.acts.wav = t => { wAv = t.dataset.a; $$('#wavs .avb').forEach(b => b.classList.toggle('on', b.dataset.a === wAv)); CM.audio.sfx('tap'); };
  CM.acts.wcreate = () => {
    const name = ($('#wn').value || '').trim(); if (!name) return CM.alert('Écris ton prénom ou un pseudo pour commencer.');
    CM.store.addProfile({name, avatar: wAv, age: +$('#wa').value}); CM.go('home');
  };
  CM.acts.wold = async () => {
    const l = CM.store.readOld(); if (!l.length) return;
    const r = CM.store.applyProfiles(l); await CM.alert(`Bienvenue de retour ! Profils récupérés : <b>${esc(r.added.concat(r.updated).join(', ') || 'déjà à jour')}</b>. Chaque étoile déjà gagnée t'a rapporté 5 pièces magiques.`); CM.go('home');
  };

  /* ---------- accueil : le monde ---------- */
  CM.screens.home = () => {
    const p = P(); if (!p) return CM.screens.welcome();
    CM.rewards.ensureDaily(p); CM.store.persist(); CM.scene.set('home');
    const ts = CM.store.totalStars(p), st = CM.cat.stageOf(ts), nx = nextStage(ts), sug = CM.exo.suggestedUni(p);
    const regions = CM.exo.UNIS.map((u, i) => { const got = u.levels.reduce((s, _, l) => s + (p.stars[i + '-' + l] || 0), 0); return `<button class="region r${i}" data-act="gouni" data-u="${i}" style="--c1:${u.c1};--c2:${u.c2}"><span class="re">${u.emoji}</span><b>${esc(u.name)}</b><small>${esc(u.age)} · ⭐ ${got}/${u.levels.length * 3}</small>${i === sug ? '<i class="tag">Pour toi</i>' : ''}</button>`; }).join('');
    const done = p.missions.list.filter(m => m.done).length;
    const soon = [['🌍', 'Continent des Explorateurs'], ['🏺', 'Royaume des Histoires'], ['🇬🇧', 'Îles de l\'Anglais'], ['🧩', 'Vallée des Énigmes'], ['🎨', 'Royaume de la Créativité']].map(s => `<div class="soon" aria-disabled="true"><span>${s[0]}</span><b>${s[1]}</b><small>En construction</small></div>`).join('');
    return `${bar(p)}<div class="hero"><button class="owl-hero" data-act="orion" aria-label="Toucher Orion">${owl('happy')}</button><div class="bubble" id="hBub">${esc(greet(p))}</div></div>
      <p class="stage">${CM.cat.STAGES[st][1]}${nx ? ` · encore ${nx[0] - ts} ⭐ pour devenir <b>${esc(nx[1])}</b>` : ' · niveau maximum !'}</p>
      <h2 class="sec">🔢 Royaume des Nombres</h2><div class="regions">${regions}</div>
      <div class="acts">
        <button class="tile" data-act="gogames"><span>🎮</span><b>Mini-jeux</b></button>
        <button class="tile" data-act="gotrain"><span>🏋️</span><b>Entraînement</b></button>
        <button class="tile" data-act="gomissions"><span>🎯</span><b>Missions</b><i class="tag">${done}/${p.missions.list.length}</i></button>
        <button class="tile" data-act="goalbum"><span>🏆</span><b>Album</b></button>
        <button class="tile" data-act="gocastle"><span>🏰</span><b>Mon château</b></button>
        <button class="tile" data-act="startreview"><span>🔁</span><b>À revoir</b>${p.review.length ? `<i class="tag">${p.review.length}</i>` : ''}</button></div>
      <h2 class="sec">📖 Forêt des Mots</h2><div class="regions"><button class="region r0" data-act="gomots" style="--c1:#1f7a4d;--c2:#0d4a33"><span class="re">📖</span><b>Français</b><small>CP au CM2 · lecture, conjugaison, orthographe…</small></button></div>
      <h2 class="sec">🧪 Planète des Sciences</h2><div class="regions"><button class="region r2" data-act="gosciences" style="--c1:#2b6fe0;--c2:#16307a"><span class="re">🪐</span><b>Sciences</b><small>CP au CM2 · corps, animaux, plantes, espace…</small></button></div>
      <h2 class="sec">🌌 Prochains royaumes</h2><p class="sub">Ils arrivent dans les prochaines versions. Ils ne sont pas encore jouables.</p><div class="soons">${soon}</div>
      <div id="upd" class="upd" hidden>✨ Nouvelle version prête ! <button class="mini" data-act="doupdate">Mettre à jour</button></div>`;
  };
  CM.acts.home = () => CM.go('home');
  CM.acts.orion = () => { const t = pick(['Hou hou ! Ça chatouille !', 'Tu es un magicien des nombres !', 'Moi, j\'adore les étoiles !', 'On joue ensemble ?', 'Abracadabra !']); const b = $('#hBub'); if (b) b.textContent = t; CM.audio.sfx('star'); speak(t); const o = $('.owl-hero'); if (o){ o.classList.remove('wiggle'); void o.offsetWidth; o.classList.add('wiggle'); } };
  CM.acts.gotrain = () => CM.go('training'); CM.acts.gomissions = () => CM.go('missions'); CM.acts.goalbum = () => CM.go('album'); CM.acts.gocastle = () => CM.go('castle');
  CM.acts.startreview = () => { const p = P(); if (!p.review.length && !CM.session.weakSkills(p).length) CM.toast('Rien à revoir pour le moment : bravo !'); CM.session.start({mode: 'review'}); };

  /* ---------- changer d'enfant ---------- */
  CM.acts.switch = async () => {
    const db = CM.store.db, btns = db.profiles.map(p => ({label: `${p.avatar} ${esc(p.name)}`, v: p.id})); if (db.profiles.length < CM.MAX_KIDS) btns.push({label: '➕ Nouvel enfant', v: 'new', cls: 'alt'}); btns.push({label: 'Annuler', v: false, cls: 'alt'});
    const v = await CM.modal({title: 'Qui joue ?', html: '', buttons: btns});
    if (v === 'new'){ wAv = CM.AVATARS[0]; return CM.go('welcome'); }
    if (v){ db.current = v; CM.store.persist(); CM.go('home'); }
  };

  /* ---------- un royaume et ses niveaux ---------- */
  CM.screens.uni = o => {
    const p = P(), u = CM.exo.UNIS[o.u || 0]; if (!p || !u) return CM.screens.home(); const ui = o.u || 0;
    CM.scene.set('u' + ui);
    const lv = u.levels.map((l, i) => { const s = p.stars[ui + '-' + i] || 0, open = levelOpen(p, ui, i), got = p.treasures['lv-' + ui + '-' + i];
      return `<button class="lvl ${open ? '' : 'lock'} ${s ? 'done' : ''}" ${open ? `data-act="playlvl" data-u="${ui}" data-l="${i}"` : 'disabled'}><span class="ln">${open ? i + 1 : '🔒'}</span><div><b>${esc(l.name)}</b><small>${esc(l.desc)}${open ? '' : ' · gagne une étoile au niveau précédent'}</small></div><span class="ls">${[1, 2, 3].map(k => k <= s ? '⭐' : '☆').join('')}${got ? `<em>${l.prize[0]}</em>` : ''}</span></button>`; }).join('');
    return {html: `<div class="topbar"><button class="icon" data-act="home" aria-label="Retour">←</button><h1 class="h">${u.emoji} ${esc(u.name)}</h1></div><div class="row"><div class="owl-sm">${owl('happy')}</div><div class="bubble">${esc(u.desc)}</div></div><div class="levels">${lv}</div>`, after: () => { if (o.play != null) CM.acts.playlvl({dataset: {u: ui, l: o.play}}); }};
  };
  CM.acts.gouni = t => CM.go('uni', {u: +t.dataset.u});
  CM.acts.playlvl = t => { const u = +t.dataset.u, l = +t.dataset.l; if (!levelOpen(P(), u, l)) return; CM.session.start({mode: 'parcours', u, l}); };

  /* ---------- entraînement libre ---------- */
  let tTopic = 'tout', tTyped = false;
  CM.screens.training = () => {
    const p = P(); CM.scene.set('home'); const weak = CM.session.weakSkills(p).map(SKN);
    return `${bar(p, true)}<h1 class="h">🏋️ Entraînement</h1><div class="card"><p class="lbl">Je veux m'entraîner sur…</p><div class="topics">${Object.entries(CM.exo.TOPICS).map(([k, v]) => `<button class="chip ${k === tTopic ? 'on' : ''}" data-act="ttopic" data-k="${k}">${esc(v)}</button>`).join('')}</div>
      <label class="sw"><input type="checkbox" id="ttyped" ${tTyped ? 'checked' : ''} data-act="ttyped"><span>Taper la réponse moi-même (au lieu de choisir)</span></label>
      <div class="rbtns"><button class="btn gold" data-act="tgo">▶ Commencer (10 questions)</button><button class="btn" data-act="tchrono">⏱️ Défi chrono (60 s)</button></div></div>
      <div class="card"><p>🔁 <b>Révision personnalisée</b> : ${p.review.length ? `${p.review.length} exercice(s) à retravailler` : 'aucune erreur en attente'}${weak.length ? ` · Orion te conseille : ${esc(weak.join(', '))}` : ''}.</p><button class="btn alt" data-act="startreview">Lancer la révision</button></div>`;
  };
  CM.acts.ttopic = t => { tTopic = t.dataset.k; $$('.topics .chip').forEach(c => c.classList.toggle('on', c.dataset.k === tTopic)); };
  CM.acts.ttyped = t => { tTyped = t.checked; };
  CM.acts.tgo = () => CM.session.start({mode: 'free', topic: tTopic, n: 10, typed: tTyped});
  CM.acts.tchrono = () => CM.session.start({mode: 'chrono', topic: tTopic, typed: false});

  /* ---------- missions ---------- */
  CM.screens.missions = () => {
    const p = P(); CM.scene.set('home'); CM.rewards.ensureDaily(p); CM.store.persist();
    const rows = p.missions.list.map(m => `<div class="mis ${m.done ? 'done' : ''}"><span>${m.done ? '✅' : '🎯'}</span><div><b>${esc(CM.rewards.mText(m))}</b><div class="prog"><i style="width:${Math.round(m.prog / m.goal * 100)}%"></i></div><small>${m.prog}/${m.goal} · +${m.rew} 🪙</small></div></div>`).join('');
    const d = p.weekly.days.length;
    return `${bar(p, true)}<h1 class="h">🎯 Missions du jour</h1><div class="card">${rows}${p.missions.bonus ? '<p>🎁 Bonus du jour reçu !</p>' : '<p class="sub">Réussis les 3 missions pour un cadeau de 30 pièces.</p>'}</div>
      <h2 class="sec">📅 Objectif de la semaine</h2><div class="card"><p>Joue <b>4 jours différents</b> cette semaine : ${[0, 1, 2, 3].map(i => i < d ? '🌟' : '☆').join(' ')} ${p.weekly.done ? '— objectif atteint, médaille gagnée ! 🎖️' : ''}</p><p>🔥 Série : <b>${p.streak.n}</b> jour(s) · record <b>${p.streak.best}</b>. Cadeaux à 3, 7, 14 et 30 jours.</p><p class="sub">Pas de pression : revenir jouer un peu, c'est déjà très bien.</p></div>`;
  };

  /* ---------- album : trophées, trésors, étapes ---------- */
  CM.screens.album = () => {
    const p = P(); CM.scene.set('home'); const ts = CM.store.totalStars(p), st = CM.cat.stageOf(ts);
    const stages = CM.cat.STAGES.map((s, i) => `<span class="stg ${i <= st ? 'on' : ''}">${i <= st ? '⭐' : '🔒'} ${esc(s[1])} <small>(${s[0]} ⭐)</small></span>`).join('');
    const tro = CM.cat.trophies.map(t => `<div class="trf ${p.trophies[t.id] ? 'on' : ''}"><span>${p.trophies[t.id] ? t.e : '❔'}</span><b>${esc(t.n)}</b><small>${esc(t.d)}</small></div>`).join('');
    const tre = CM.cat.treasures().map(t => `<div class="trf ${p.treasures[t.id] ? 'on' : ''}"><span>${p.treasures[t.id] ? t.e : '❔'}</span><b>${p.treasures[t.id] ? esc(t.n) : '???'}</b><small>${esc(t.from)}</small></div>`).join('');
    const nT = Object.keys(p.trophies).length, nR = CM.cat.treasures().filter(t => p.treasures[t.id]).length;
    return `${bar(p, true)}<h1 class="h">🏆 Mon album</h1><div class="card"><div class="owl-med">${owl('cheer')}</div><div class="stgs">${stages}</div></div>
      <h2 class="sec">Trophées ${nT}/${CM.cat.trophies.length}</h2><div class="trgrid">${tro}</div><h2 class="sec">Trésors ${nR}/${CM.cat.treasures().length}</h2><div class="trgrid">${tre}</div>`;
  };

  /* ---------- château et boutique ---------- */
  CM.screens.castle = () => {
    const p = P(); CM.scene.set('home'); const st = CM.cat.stageOf(CM.store.totalStars(p));
    const item = (kind, it, own, on) => `<button class="shop ${own ? 'own' : ''} ${on ? 'on' : ''}" data-act="${own ? 'equip' : 'buy'}" data-kind="${kind}" data-id="${it.id}"><span>${it.e || '🪶'}</span><b>${esc(it.n)}</b><small>${on ? 'Porté' : own ? (kind === 'decor' ? 'Posé' : 'Mettre') : it.cost + ' 🪙'}</small></button>`;
    return `${bar(p, true)}<h1 class="h">🏰 Mon château</h1><p class="sub">Il grandit quand tu gagnes des étoiles. Les pièces servent à décorer et à habiller Orion : tout est gratuit, rien ne s'achète avec de l'argent.</p>
      <div class="castle-wrap">${CM.castleSvg(st, p.items)}</div><div class="card"><div class="owl-med">${owl('happy')}</div></div>
      <h2 class="sec">🎩 Chapeaux</h2><div class="shops">${CM.cat.hats.map(h => item('hat', h, p.orion.hats.includes(h.id), p.orion.hat === h.id)).join('')}</div>
      <h2 class="sec">🪶 Plumage</h2><div class="shops">${CM.cat.colors.map(c => item('color', c, p.orion.colors.includes(c.id), p.orion.color === c.id)).join('')}</div>
      <h2 class="sec">🌙 Décors du château</h2><div class="shops">${CM.cat.decor.map(d => item('decor', d, p.items.includes(d.id), false)).join('')}</div>`;
  };
  CM.acts.buy = t => { const r = CM.rewards.buy(t.dataset.kind, t.dataset.id); if (r.msg) CM.toast(r.msg); if (r.ok){ CM.audio.sfx('coin'); CM.fx.confetti(null, null, 20); } CM.go('castle'); };
  CM.acts.equip = t => { if (t.dataset.kind !== 'decor') CM.rewards.equip(t.dataset.kind, t.dataset.id); CM.go('castle'); };

  /* ---------- PWA : installation et mises à jour ---------- */
  CM.pwa = (() => {
    let bip = null, reg = null;
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; });
    window.addEventListener('appinstalled', () => { bip = null; CM.toast('Application installée ✔'); });
    const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    function banner(){ const b = $('#upd'); if (b) b.hidden = false; CM.updReady = true; }
    function track(r){
      reg = r; if (r.waiting && navigator.serviceWorker.controller) banner();
      r.addEventListener('updatefound', () => { const w = r.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) banner(); }); });
    }
    function init(){
      if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
      navigator.serviceWorker.register('service-worker.js').then(track).catch(e => CM.fail(e));
      let reloading = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) return; reloading = true; location.reload(); });
    }
    return {init,
      async install(){ if (standalone()) return CM.alert('L\'application est déjà installée sur cet appareil.'); if (bip){ bip.prompt(); const r = await bip.userChoice.catch(() => null); bip = null; return r; } return CM.alert('Pour l\'installer : ouvre le menu ⋮ de Chrome, puis « Ajouter à l\'écran d\'accueil » (ou « Installer l\'application »).'); },
      async check(manual){ if (!reg){ if (manual) CM.alert('Les mises à jour ne sont pas disponibles ici (hors ligne ou navigateur non compatible).'); return; } try { await reg.update(); } catch (e) { if (manual) return CM.alert('Impossible de vérifier : pas de connexion Internet ?'); } if (reg.waiting) banner(); else if (manual) CM.toast('Tu as déjà la dernière version ✔'); },
      apply(){ if (reg && reg.waiting) reg.waiting.postMessage({type: 'SKIP_WAITING'}); else location.reload(); }};
  })();
  CM.acts.doupdate = () => CM.pwa.apply();
  CM.onScreen = name => { if (name === 'home' && CM.updReady){ const b = $('#upd'); if (b) b.hidden = false; } };

  /* ---------- démarrage ---------- */
  window.addEventListener('error', e => CM.fail(e.error || e.message));
  window.addEventListener('unhandledrejection', e => CM.fail(e.reason));
  function boot(){
    try {
      CM.store.init(); CM.fx.init(); CM.bg.init();
      const n = CM.store.notice; CM.go(P() ? 'home' : 'welcome');
      if (n) setTimeout(() => CM.alert(esc(n), 'Information'), 300);
      CM.pwa.init(); setInterval(() => CM.pwa.check(false), 6 * 3600 * 1000);
      const l = $('#loader'); if (l) l.remove();
    } catch (e) { CM.fail(e); const l = $('#loader'); if (l) l.innerHTML = '<p>Oups, un problème est survenu au démarrage. Recharge la page. Tes données ne sont pas effacées.</p>'; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
