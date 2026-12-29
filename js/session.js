/* CALCUL MAGIQUE 2 — séance de questions : parcours, entraînement libre, révision personnalisée, défi chrono.
   Règles : 2 essais par question (le 2e essai vaut une demi-réussite), explication après une erreur, jamais de punition. */
CM.keypad = (() => {
  let val = '', cb = null, max = 7;
  const html = () => `<div class="kp"><div class="kpv" id="kpv" aria-live="polite">&nbsp;</div><div class="kpg">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="kb" data-act="kp" data-k="${n}">${n}</button>`).join('')}<button class="kb alt" data-act="kp" data-k="del" aria-label="Effacer">⌫</button><button class="kb" data-act="kp" data-k="0">0</button><button class="kb ok" data-act="kp" data-k="ok" aria-label="Valider">✔</button></div></div>`;
  const show = () => { const e = $('#kpv'); if (e) e.textContent = val || '\u00a0'; };
  CM.acts.kp = t => {
    const k = t.dataset.k; CM.audio.sfx('tap');
    if (k === 'del') val = val.slice(0, -1); else if (k === 'ok'){ if (val && cb){ const v = val; val = ''; show(); cb(v); return; } } else if (val.length < max) val += k;
    show();
  };
  return {html, bind(fn, m){ cb = fn; val = ''; max = m || 7; setTimeout(show, 0); }, clear(){ val = ''; show(); }, unbind(){ cb = null; }};
})();

CM.session = (() => {
  let S = null;
  const pctStars = (score, n) => { const r = score / n; return r >= .85 ? 3 : r >= .65 ? 2 : r >= .4 ? 1 : 0; };

  function weakSkills(p){
    return Object.entries(p.skills).map(([k, v]) => [k, v.ko / Math.max(1, v.ok + v.half + v.ko), v.ok + v.half + v.ko]).filter(x => x[2] >= 3 && x[1] > .15).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
  }
  function start(cfg){
    const p = CM.store.P(); if (!p) return CM.go('home');
    const d = cfg.d || CM.exo.diffFor(p);
    S = {cfg: Object.assign({}, cfg, {d}), p, tallies: [], wrong: [], solved: [], idx: 0, n: cfg.n || (cfg.mode === 'chrono' ? 999 : 8), t0: Date.now(), left: cfg.mode === 'chrono' ? 60 : 0, queue: [], done: false, lock: false};
    if (cfg.mode === 'review'){
      S.queue = p.review.slice(0, 8).map(r => ({skill: r.skill, txt: r.txt, say: r.say, ans: r.ans, choices: shuffle(r.choices.length ? r.choices : CM.exo.numChoices(+r.ans)), why: r.why, vis: '', hint: '', eq: '', meta: {}, num: r.num, review: true}));
      const weak = weakSkills(p); S.n = Math.max(6, Math.min(8, S.queue.length + 3));
      S.weak = weak.length ? weak : ['addition', 'soustraction'];
    }
    CM.go('session');
  }
  function nextQ(){
    const c = S.cfg;
    if (S.queue.length) return S.queue.shift();
    if (c.mode === 'parcours') return CM.exo.UNIS[c.u].levels[c.l].gen();
    if (c.mode === 'review') return CM.exo.make({skill: pick(S.weak), d: c.d});
    return CM.exo.make({skill: c.skill, topic: c.topic, d: c.d, num: c.typed});
  }
  function screen(){
    if (!S) return '<div class="center"><p>Rien en cours.</p><button class="btn" data-act="home">Accueil</button></div>';
    const c = S.cfg, u = c.mode === 'parcours' ? CM.exo.UNIS[c.u] : null;
    CM.scene.set(u ? 'u' + c.u : 'home');
    return {html: `<div class="topbar"><button class="icon" data-act="quit" aria-label="Quitter">✕</button><div class="prog"><i id="progBar" style="width:0"></i></div><div class="chips" id="sChips"></div></div>
      <div class="row"><div class="owl-sm" id="qOwl">${owl('happy')}</div><div class="bubble" id="qSay"></div></div>
      <div class="qcard"><div id="qVis" class="vis"></div><div class="qtxt" id="qTxt"></div><button class="spk" id="sayBtn" data-act="say" aria-label="Écouter la question">🔊</button></div>
      <div id="qIn"></div><div id="fb" class="fb" aria-live="polite"></div>`, after: () => { ask(); if (c.mode === 'chrono') tickTimer(); }};
  }
  function chips(){
    const e = $('#sChips'); if (!e) return; const c = S.cfg;
    e.innerHTML = c.mode === 'chrono' ? `⏱️ <b>${S.left}</b> s · ✅ ${S.tallies.filter(t => t.res !== 'ko').length}` : `${Math.min(S.n, S.idx + 1)}/${S.n}`;
    const bar = $('#progBar'); if (bar) bar.style.width = (c.mode === 'chrono' ? (60 - S.left) / 60 * 100 : S.idx / S.n * 100) + '%';
  }
  function tickTimer(){
    clearInterval(S.timer);
    S.timer = setInterval(() => { if (!S || S.done) return clearInterval(S && S.timer); S.left--; chips(); if (S.left <= 0){ clearInterval(S.timer); finish(); } }, 1000);
    CM.onLeave(() => S && clearInterval(S.timer));
  }
  function ask(){
    if (!S || S.done) return;
    if (S.cfg.mode !== 'chrono' && S.idx >= S.n) return finish();
    S.q = nextQ(); S.attempt = 0; S.lock = false; S.q0 = Date.now();
    const q = S.q; $('#qTxt').textContent = q.txt; $('#qVis').innerHTML = q.vis; $('#fb').innerHTML = ''; $('#qSay').textContent = pick(['Réfléchis bien, tu peux le faire !', 'Prends ton temps.', 'À toi de jouer !', 'Je suis avec toi.']);
    $('#qOwl').innerHTML = owl('happy');
    const typed = S.cfg.typed && q.num;
    $('#qIn').innerHTML = typed ? CM.keypad.html() : `<div class="choices n${q.choices.length}" id="choices">${q.choices.map(c => `<button class="ch" data-act="pick" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
    if (typed) CM.keypad.bind(v => answer(v), 7);
    chips();
    const auto = S.p.age <= 6 || S.cfg.mode === 'parcours' && S.cfg.u === 0; if (auto) setTimeout(() => S && !S.done && speak(q.say, false, CM.langOf(q)), 350);
  }
  function answer(v, btn){
    if (!S || S.done || S.lock) return; const q = S.q; v = String(v).trim();
    const good = v === q.ans || (q.num && /^\d+$/.test(v) && String(+v) === q.ans);
    const chrono = S.cfg.mode === 'chrono';
    if (good){
      S.lock = true; const res = S.attempt === 0 ? 'ok' : 'half'; S.tallies.push({skill: q.skill, res}); if (q.review) S.solved.push(q.txt);
      if (btn) btn.classList.add('good'); CM.audio.sfx('ok'); const r = btn ? btn.getBoundingClientRect() : null; CM.fx.confetti(r ? r.left + r.width / 2 : null, r ? r.top : null, res === 'ok' ? 28 : 14);
      $('#qOwl').innerHTML = owl('cheer'); $('#qSay').textContent = res === 'ok' ? pick(['Bravo, petit magicien !', 'Abracadabra, c\'est juste !', 'Magique !', 'Tu es fantastique !', 'Excellent !']) : 'Bien joué, tu as trouvé !';
      S.idx++; chips(); setTimeout(() => ask(), chrono ? 450 : 1000);
      return;
    }
    CM.audio.sfx('ko'); if (btn){ btn.classList.add('bad'); btn.disabled = true; }
    if (chrono || S.attempt >= 1){
      S.lock = true; S.tallies.push({skill: q.skill, res: 'ko'}); if (!q.review || true) S.wrong.push(q);
      $$('#choices .ch').forEach(b => { if (b.dataset.v === q.ans) b.classList.add('good'); b.disabled = true; });
      $('#qOwl').innerHTML = owl('sad');
      if (chrono){ $('#fb').innerHTML = `<div class="why">La bonne réponse : <b>${esc(q.ans)}</b></div>`; S.idx++; chips(); setTimeout(() => ask(), 1100); return; }
      $('#qSay').textContent = 'Ce n\'est pas grave, on apprend ensemble !';
      $('#fb').innerHTML = `<div class="why"><b>La bonne réponse est ${esc(q.ans)}.</b><br>${q.why}</div><button class="btn" data-act="nextq">Continuer →</button>`;
      if (S.cfg.typed) $('#qIn').innerHTML = '';
      S.idx++; chips(); speakWhy(q);
      return;
    }
    S.attempt = 1; $('#qOwl').innerHTML = owl('think'); $('#qSay').textContent = 'Presque ! Essaie encore. ' + (q.hint || '');
    if (S.cfg.typed) CM.keypad.clear();
  }
  const speakWhy = () => {};
  function finish(){
    if (!S || S.done) return; S.done = true; clearInterval(S.timer); CM.keypad.unbind(); CM.speechStop();
    const c = S.cfg, n = S.tallies.length, ok = S.tallies.filter(t => t.res === 'ok').length, half = S.tallies.filter(t => t.res === 'half').length;
    const score = ok + half * .5;
    let stars = 0;
    if (c.mode === 'chrono'){ const good = ok + half; stars = good >= 12 ? 3 : good >= 8 ? 2 : good >= 4 ? 1 : 0; }
    else stars = n ? pctStars(score, n) : 0;
    const r = {mode: c.mode, u: c.u, l: c.l, skill: c.skill || c.topic, tallies: S.tallies, stars, sec: (Date.now() - S.t0) / 1000, wrong: S.wrong, solved: S.solved};
    const sum = CM.rewards.finish(r);
    CM.result.show({cfg: c, sum, wrong: S.wrong, ok, half, ko: n - ok - half, n, stars, title: c.mode === 'chrono' ? 'Défi chrono terminé !' : c.mode === 'review' ? 'Révision terminée !' : 'Partie terminée !'});
    S = null;
  }
  CM.screens.session = screen;
  CM.acts.pick = t => answer(t.dataset.v, t);
  CM.acts.nextq = () => { if (S) { S.lock = false; ask(); } };
  CM.acts.say = () => { if (S && S.q) speak(S.q.say, false, CM.langOf(S.q)); };
  CM.acts.quit = async () => {
    if (!S) return CM.go('home');
    const tallied = S.tallies.length; const yes = await CM.confirm(S.cfg.mode === 'parcours' ? 'Tu veux arrêter ? Cette partie ne comptera pas.' : tallied >= 3 ? 'Tu veux arrêter ? Ce que tu as déjà réussi sera enregistré.' : 'Tu veux vraiment arrêter ?', 'Oui, arrêter', 'Continuer');
    if (!yes) return;
    if (tallied >= 3 && S.cfg.mode !== 'parcours'){ finish(); return; }
    const was = S.cfg; clearInterval(S.timer); S = null; CM.keypad.unbind(); CM.go(was.mode === 'parcours' ? 'uni' : 'home', {u: was.u});
  };
  return {start, finish, get state(){ return S; }, pctStars, weakSkills, answer};
})();

/* ---------- écran de fin de partie (parcours, révision, chrono ET mini-jeux) ---------- */
CM.result = (() => {
  let last = null;
  function show(o){
    last = o; CM.go('result', o);
  }
  CM.screens.result = o => {
    const sum = o.sum || {coins: 0, trophies: [], treasures: [], missions: [], stars: o.stars}, p = CM.store.P(), win = o.win !== false && (o.stars > 0 || o.win);
    CM.scene.set(o.cfg && o.cfg.mode === 'parcours' ? 'u' + o.cfg.u : 'home');
    const mood = o.stars >= 2 || o.win ? 'cheer' : o.stars === 1 ? 'happy' : 'happy';
    const stars = [1, 2, 3].map(i => `<span class="rs ${i <= o.stars ? 'on' : ''}" style="animation-delay:${i * .25}s">⭐</span>`).join('');
    const line = (e, t) => `<div class="rline">${e} ${t}</div>`;
    let ex = '';
    if (o.n != null) ex += line('✅', `${o.ok + o.half} bonne${o.ok + o.half > 1 ? 's' : ''} réponse${o.ok + o.half > 1 ? 's' : ''} sur ${o.n}`);
    if (o.extra) ex += o.extra;
    ex += line('🪙', `<b>+${sum.coins}</b> pièces magiques`);
    if (sum.stageUp) ex += `<div class="rline big">🎉 Orion devient <b>${esc(sum.stage)}</b> !</div>`;
    for (const t of sum.treasures || []) ex += `<div class="rline big">${t.e} Nouveau trésor : <b>${esc(t.n)}</b></div>`;
    for (const t of sum.trophies || []) ex += `<div class="rline big">${t.e} Trophée : <b>${esc(t.n)}</b> (+${t.coins} 🪙)</div>`;
    for (const m of sum.missions || []) ex += line('🎯', `Mission réussie : ${esc(m.t)} (+${m.rew} 🪙)`);
    if (sum.bonusMission) ex += `<div class="rline big">🎁 Les 3 missions du jour sont finies ! +30 🪙</div>`;
    if (sum.streakMsg) ex += line('', esc(sum.streakMsg));
    if (sum.weekMsg) ex += line('', esc(sum.weekMsg));
    const wrong = (o.wrong || []).slice(0, 3).map(q => `<details class="rv"><summary>À revoir : <b>${esc(q.txt)}</b> → ${esc(q.ans)}</summary><div class="why">${q.why}</div></details>`).join('');
    const c = o.cfg || {}; let btns = '';
    if (c.mode === 'parcours'){
      const nl = nextLevel(c.u, c.l);
      btns += `<button class="btn" data-act="replay">🔁 Rejouer</button>`;
      if (nl && (p.stars[c.u + '-' + c.l] || 0) >= 1) btns += `<button class="btn gold" data-act="gonext" data-u="${nl[0]}" data-l="${nl[1]}">Niveau suivant →</button>`;
      btns += `<button class="btn alt" data-act="gouni" data-u="${c.u}">Le royaume</button>`;
    } else if (c.game) btns += `<button class="btn" data-act="replay">🔁 Rejouer</button><button class="btn alt" data-act="gogames">Mini-jeux</button>`;
    else btns += `<button class="btn" data-act="replay">🔁 Rejouer</button>`;
    btns += `<button class="btn alt" data-act="home">🏠 Accueil</button>`;
    return {html: `<div class="center rs-wrap"><div class="owl-big" id="resOwl">${owl(mood)}</div><h1 class="title">${esc(o.title || 'Bravo !')}</h1><div class="rstars">${stars}</div>${o.msg ? `<p class="sub">${esc(o.msg)}</p>` : `<p class="sub">${esc(msgFor(o))}</p>`}<div class="rbox">${ex}</div>${wrong}<div class="rbtns">${btns}</div></div>`,
      after: () => { CM.audio.sfx(o.stars >= 1 || o.win ? 'win' : 'ok'); if (o.stars >= 1 || o.win) CM.fx.rain(80); if (sum.trophies && sum.trophies.length) setTimeout(() => CM.audio.sfx('star'), 700); }};
  };
  const msgFor = o => o.stars === 3 ? 'Incroyable ! Tu es un vrai magicien des nombres !' : o.stars === 2 ? 'Très bien joué ! Encore un petit effort pour les 3 étoiles.' : o.stars === 1 ? 'C\'est un bon début ! Chaque partie te rend plus fort.' : 'Tu as bien travaillé ! On recommence ensemble ? Orion croit en toi.';
  function nextLevel(u, l){ const U = CM.exo.UNIS; if (l + 1 < U[u].levels.length) return [u, l + 1]; return null; }
  CM.acts.replay = () => { if (last && last.cfg){ const c = last.cfg; if (c.game) CM.games.run(c.game, c.gcfg); else CM.session.start(c); } else CM.go('home'); };
  CM.acts.gonext = t => CM.go('uni', {u: +t.dataset.u, play: +t.dataset.l});
  CM.acts.gouni = t => CM.go('uni', {u: +t.dataset.u});
  CM.acts.gogames = () => CM.go('games');
  return {show, get last(){ return last; }};
})();
