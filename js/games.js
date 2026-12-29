/* CALCUL MAGIQUE 2 — les 7 mini-jeux de maths (tous jouables, tous avec règles, objectif, victoire/défaite, rejouer).
   Règle commune : 1re réponse juste = réussite, juste au 2e essai = demi-réussite, 2 erreurs ou abandon = à revoir. Aucune punition : on gagne toujours des pièces. */
CM.games = (() => {
  const GAMES = CM.cat.GAMES, info = id => GAMES.find(g => g[0] === id);
  let topic = 'tout', cur = null, prepId = null;
  const RULES = {
    ballons: ['Éclate le ballon qui porte la bonne réponse !', '12 questions · 3 cœurs · chaque mauvais ballon coûte un cœur.'],
    coffres: ['Tape le code avec le clavier pour ouvrir les 6 coffres.', '2 essais par coffre · calcule bien avant de valider.'],
    course: ['Cours plus vite que l\'Ombre ! Chaque bonne réponse te fait avancer d\'un pas.', '10 pas pour gagner · une erreur te fait trébucher 1 seconde.'],
    riviere: ['Traverse la rivière en sautant sur le nénuphar qui porte la bonne réponse.', '8 pierres · deux erreurs de suite et Orion recule d\'un pas (il ne tombe jamais dans l\'eau pour de vrai !).'],
    chateau: ['Reconstruis le château pierre après pierre.', 'Chaque bonne réponse pose une pièce · 10 pièces à poser.'],
    boss: ['Affronte le Dragon des nombres avec des calculs enchaînés !', 'Le résultat d\'un calcul sert au suivant · 3 cœurs · 9 coups à donner.'],
    etoiles: ['Déplace Orion sur les 3 chemins pour attraper l\'étoile qui porte la bonne réponse.', 'Touche un chemin pour y aller · 8 bonnes étoiles à attraper · 3 cœurs.']
  };
  const four = q => shuffle([q.ans, ...shuffle(q.choices.filter(c => c !== q.ans)).slice(0, 3)]);
  const hearts = (n, max) => '❤️'.repeat(Math.max(0, n)) + '🤍'.repeat(Math.max(0, max - n));
  const head = q => `<div class="gm-q"><div class="vis">${q.vis || ''}</div><div class="qtxt">${esc(q.txt)}</div><button class="spk" data-act="gsay" aria-label="Écouter la question">🔊</button></div>`;
  const fb = () => '<div class="gm-fb fb" id="gFb" aria-live="polite"></div>';
  const chips = h => { const e = $('#gChips'); if (e) e.innerHTML = h; };
  const showWhy = q => { const e = $('#gFb'); if (e) e.innerHTML = `<div class="why"><b>La bonne réponse est ${esc(q.ans)}.</b><br>${q.why}</div>`; };
  const say = (t, mood) => { const e = $('#gOwl'); if (e) e.innerHTML = owl(mood || 'happy'); const b = $('#gSay'); if (b && t) b.textContent = t; };
  const owlRow = () => `<div class="row gm-owl"><div class="owl-sm" id="gOwl">${owl('happy')}</div><div class="bubble" id="gSay">À toi de jouer !</div></div>`;

  /* contrôleur de tentatives d'une question */
  function attempt(ctx, q){
    let a = 0, done = false;
    return {
      get done(){ return done; },
      try(v){
        if (done) return 'done'; v = String(v);
        if (v === q.ans || (q.num && /^\d+$/.test(v) && String(+v) === q.ans)){ done = true; const r = a === 0 ? 'ok' : 'half'; ctx.rec(q, r); return r; }
        a++; if (a >= 2){ done = true; ctx.rec(q, 'ko'); return 'ko'; } return 'wrong';
      },
      giveUp(){ if (!done){ done = true; ctx.rec(q, 'ko'); } }
    };
  }

  function makeCtx(id, cfg, host){
    const p = CM.store.P(), d = cfg.d || CM.exo.diffFor(p);
    const ctx = {id, cfg, host, p, d, tallies: [], wrong: [], t0: Date.now(), over: false, timers: [], ints: [], raf: 0, tap: null, curQ: null,
      q(o){ return CM.exo.make(Object.assign({topic: cfg.topic, d}, o || {})); },
      rec(q, res){ ctx.tallies.push({skill: q.skill, res}); if (res === 'ko') ctx.wrong.push(q); },
      later(fn, ms){ const t = setTimeout(() => { if (!ctx.over) fn(); }, ms); ctx.timers.push(t); return t; },
      every(fn, ms){ const t = setInterval(() => { if (!ctx.over) fn(); }, ms); ctx.ints.push(t); return t; },
      stop(){ ctx.over = true; ctx.timers.forEach(clearTimeout); ctx.ints.forEach(clearInterval); cancelAnimationFrame(ctx.raf); CM.keypad.unbind(); CM.speechStop(); },
      score(){ return ctx.tallies.reduce((s, t) => s + (t.res === 'ok' ? 1 : t.res === 'half' ? .5 : 0), 0); },
      pct(){ return CM.session.pctStars(ctx.score(), Math.max(1, ctx.tallies.length)); },
      end(r){
        if (ctx.over) return; ctx.stop(); r = r || {};
        const n = ctx.tallies.length, ok = ctx.tallies.filter(t => t.res === 'ok').length, half = ctx.tallies.filter(t => t.res === 'half').length;
        const stars = Math.max(0, Math.min(3, r.stars | 0));
        const sum = CM.rewards.finish({mode: 'game', game: id, tallies: ctx.tallies, stars, score: r.score != null ? r.score : Math.round(ctx.score() * 10), win: !!r.win, sec: (Date.now() - ctx.t0) / 1000, wrong: ctx.wrong});
        cur = null;
        CM.result.show({cfg: {mode: 'game', game: id, gcfg: cfg}, sum, wrong: ctx.wrong, ok, half, ko: n - ok - half, n, stars, win: !!r.win, title: r.title || (r.win ? 'Victoire !' : 'Belle partie !'), msg: r.msg, extra: r.extra});
      }
    };
    return ctx;
  }

  /* ========== 1. BALLONS MAGIQUES ========== */
  function ballons(ctx){
    const H = ctx.host, total = 12; let n = 0, hp = 3;
    const upd = () => chips(`${hearts(hp, 3)} · ${Math.min(n + 1, total)}/${total}`);
    function next(){
      if (n >= total) return ctx.end({win: true, stars: ctx.pct(), title: 'Tous les ballons éclatés !', msg: 'Quelle précision, petit magicien !'});
      const q = ctx.q(), at = attempt(ctx, q); ctx.curQ = q; upd();
      H.innerHTML = owlRow() + head(q) + `<div class="balloons">${four(q).map((c, i) => `<button class="balloon b${i % 4}" style="--i:${i}" data-act="gtap" data-v="${esc(c)}"><span>${esc(c)}</span></button>`).join('')}</div>` + fb();
      if (ctx.p.age <= 6) speak(q.say);
      ctx.tap = (v, b) => {
        if (at.done) return; const r = at.try(v);
        if (r === 'ok' || r === 'half'){
          b.classList.add('pop'); CM.audio.sfx('pop'); const rc = b.getBoundingClientRect(); CM.fx.confetti(rc.left + rc.width / 2, rc.top + 20, r === 'ok' ? 26 : 12);
          say(r === 'ok' ? 'Pouf ! Bien visé !' : 'Tu as trouvé !', 'cheer'); n++; upd(); ctx.later(next, 750);
        } else {
          CM.audio.sfx('ko'); b.classList.add('bad'); b.disabled = true; hp--; upd(); say('Oups ! Essaie un autre ballon.', 'think');
          if (r === 'ko' || hp <= 0){
            at.giveUp(); $$('.balloon').forEach(x => { x.disabled = true; if (x.dataset.v === q.ans) x.classList.add('good'); }); showWhy(q); say('On apprend ensemble !', 'sad');
            if (hp <= 0) return ctx.later(() => ctx.end({win: false, stars: 0, title: 'Plus de cœurs…', msg: 'Ce n\'est pas grave : relis les corrections et rejoue !'}), 2600);
            n++; ctx.later(next, 2600);
          }
        }
      };
    }
    next();
  }

  /* ========== 2. COFFRES À CLÉS ========== */
  function coffres(ctx){
    const H = ctx.host, total = 6; let n = 0; const state = Array(total).fill('closed');
    const chestRow = () => `<div class="chests">${state.map((s, i) => `<div class="chest ${s} ${i === n ? 'now' : ''}">${s === 'open' ? '💰' : s === 'miss' ? '🔒' : '🧰'}</div>`).join('')}</div>`;
    function next(){
      if (n >= total){ const g = state.filter(s => s === 'open').length; return ctx.end({win: g >= 3, stars: ctx.pct(), title: g === total ? 'Tous les coffres sont ouverts !' : 'Coffres terminés', msg: `${g} coffre${g > 1 ? 's' : ''} ouvert${g > 1 ? 's' : ''} sur ${total}.`}); }
      const q = ctx.q({num: true}), at = attempt(ctx, q); ctx.curQ = q; chips(`🧰 ${n + 1}/${total}`);
      H.innerHTML = owlRow() + chestRow() + head(q) + CM.keypad.html() + fb();
      if (ctx.p.age <= 6) speak(q.say);
      CM.keypad.bind(v => {
        if (at.done) return; const r = at.try(v);
        if (r === 'ok' || r === 'half'){ state[n] = 'open'; CM.audio.sfx('chest'); CM.fx.confetti(null, null, 30); say('Clic ! Le coffre s\'ouvre !', 'cheer'); n++; CM.keypad.unbind(); ctx.later(next, 1100); }
        else if (r === 'ko'){ state[n] = 'miss'; CM.audio.sfx('ko'); showWhy(q); say('Le code était ' + q.ans + '. On continue !', 'sad'); n++; CM.keypad.unbind(); ctx.later(next, 2800); }
        else { CM.audio.sfx('ko'); say('Pas tout à fait… essaie encore ! ' + (q.hint || ''), 'think'); CM.keypad.clear(); }
      }, 7);
    }
    next();
  }

  /* ========== 3. COURSE MAGIQUE contre l'Ombre ========== */
  function course(ctx){
    const H = ctx.host, steps = 10, pace = [12, 11, 10, 9, 8][ctx.d - 1] * 1000; let me = 0, sh = 0, frozen = false, shT = 0;
    H.innerHTML = owlRow() + `<div class="track"><div class="lane"><span class="runner" id="rOwl">🦉</span><i class="flag">🏁</i></div><div class="lane dark"><span class="runner" id="rSh">👤</span><i class="flag">🏁</i></div><div class="meta" id="rMeta"></div></div><div id="rQ"></div>` + fb();
    const pos = () => { $('#rOwl').style.left = (me / steps * 82) + '%'; $('#rSh').style.left = (sh / steps * 82) + '%'; $('#rMeta').textContent = `Toi ${me}/${steps} · Ombre ${sh}/${steps}`; };
    function check(){ if (me >= steps) return ctx.end({win: true, stars: Math.max(1, ctx.pct()), title: 'Tu as battu l\'Ombre !', msg: 'Quelle vitesse !'}); if (sh >= steps) return ctx.end({win: false, stars: 0, title: 'L\'Ombre a gagné cette fois', msg: 'Pas de souci : réfléchis à ton rythme et reviens plus fort !'}); return false; }
    function next(){
      if (check() !== false) return;
      const q = ctx.q(), at = attempt(ctx, q); ctx.curQ = q; frozen = false;
      $('#rQ').innerHTML = head(q) + `<div class="choices n${q.choices.length}">${q.choices.map(c => `<button class="ch" data-act="gtap" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`; $('#gFb').innerHTML = '';
      if (ctx.p.age <= 6) speak(q.say);
      ctx.tap = (v, b) => {
        if (frozen || at.done) return; const r = at.try(v);
        if (r === 'ok' || r === 'half'){ b.classList.add('good'); CM.audio.sfx('hop'); me++; pos(); say('Vas-y, cours !', 'cheer'); ctx.later(next, 450); }
        else { CM.audio.sfx('ko'); b.classList.add('bad'); b.disabled = true; frozen = true; say('Aïe, tu as trébuché !', 'think');
          if (r === 'ko'){ $$('#rQ .ch').forEach(x => { x.disabled = true; if (x.dataset.v === q.ans) x.classList.add('good'); }); showWhy(q); ctx.later(next, 2400); }
          else ctx.later(() => { frozen = false; say('Réessaie !', 'happy'); }, 1200); }
      };
    }
    pos(); chips('🏃 Course'); ctx.every(() => { sh++; pos(); check(); }, pace); next();
  }

  /* ========== 4. RIVIÈRE AUX NÉNUPHARS ========== */
  function riviere(ctx){
    const H = ctx.host, cols = 8, maxQ = 20; let pos = 0, asked = 0;
    const bank = () => `<div class="river">${Array.from({length: cols + 1}, (_, i) => `<span class="rcol ${i < pos ? 'past' : ''} ${i === pos ? 'here' : ''}">${i === pos ? '🦉' : i === cols ? '🏰' : i < pos ? '🪷' : '·'}</span>`).join('')}</div>`;
    function next(){
      if (pos >= cols) return ctx.end({win: true, stars: Math.max(1, ctx.pct()), title: 'Rivière traversée !', msg: 'Orion est de l\'autre côté, au sec !'});
      if (asked >= maxQ) return ctx.end({win: false, stars: 0, title: 'La rive est encore loin…', msg: 'Tu as bien avancé. On retente la traversée ?'});
      asked++; const q = ctx.q(), at = attempt(ctx, q); ctx.curQ = q; chips(`🪷 ${pos}/${cols}`);
      H.innerHTML = owlRow() + bank() + head(q) + `<div class="pads">${four(q).slice(0, 3).concat([]).map((c, i) => `<button class="pad p${i}" data-act="gtap" data-v="${esc(c)}"><span>${esc(c)}</span></button>`).join('')}</div>` + fb();
      if (!$$('.pad').some(x => x.dataset.v === q.ans)){ $$('.pad')[0].dataset.v = q.ans; $$('.pad')[0].querySelector('span').textContent = q.ans; }
      if (ctx.p.age <= 6) speak(q.say);
      ctx.tap = (v, b) => {
        if (at.done) return; const r = at.try(v);
        if (r === 'ok' || r === 'half'){ b.classList.add('good'); CM.audio.sfx('hop'); pos++; say('Hop ! Un pas de plus !', 'cheer'); ctx.later(next, 700); }
        else { CM.audio.sfx('ko'); b.classList.add('bad'); b.disabled = true; say('Ce nénuphar glisse… essaie un autre !', 'think');
          if (r === 'ko'){ $$('.pad').forEach(x => { x.disabled = true; if (x.dataset.v === q.ans) x.classList.add('good'); }); showWhy(q); pos = Math.max(0, pos - 1); say('Orion recule d\'un pas. On apprend !', 'sad'); ctx.later(next, 2600); } }
      };
    }
    next();
  }

  /* ========== 5. CHÂTEAU À BÂTIR ========== */
  const PIECES = [
    '<rect x="40" y="130" width="220" height="70" fill="#d9c3a5" stroke="#8a6d4b" stroke-width="2"/>',
    '<rect x="14" y="90" width="48" height="110" fill="#cfb594" stroke="#8a6d4b" stroke-width="2"/>',
    '<rect x="238" y="90" width="48" height="110" fill="#cfb594" stroke="#8a6d4b" stroke-width="2"/>',
    '<path d="M128 200v-34a22 22 0 0 1 44 0v34z" fill="#6b3f1d" stroke="#3d2310" stroke-width="2"/>',
    '<rect x="28" y="112" width="20" height="24" rx="10" fill="#27306b"/><rect x="252" y="112" width="20" height="24" rx="10" fill="#27306b"/><rect x="82" y="150" width="16" height="22" rx="8" fill="#27306b"/><rect x="202" y="150" width="16" height="22" rx="8" fill="#27306b"/>',
    '<rect x="108" y="80" width="84" height="56" fill="#e0cbad" stroke="#8a6d4b" stroke-width="2"/>',
    '<g fill="#cfb594" stroke="#8a6d4b"><rect x="108" y="70" width="14" height="12"/><rect x="143" y="70" width="14" height="12"/><rect x="178" y="70" width="14" height="12"/><rect x="14" y="80" width="12" height="12"/><rect x="38" y="80" width="12" height="12"/><rect x="238" y="80" width="12" height="12"/><rect x="262" y="80" width="12" height="12"/></g>',
    '<path d="M8 90l30-44 30 44z" fill="#d9475a" stroke="#8a2433" stroke-width="2"/><path d="M232 90l30-44 30 44z" fill="#d9475a" stroke="#8a2433" stroke-width="2"/>',
    '<path d="M104 70l46-52 46 52z" fill="#5b6cff" stroke="#2c3aa8" stroke-width="2"/>',
    '<path d="M150 18V-4" stroke="#5a3b1c" stroke-width="3"/><path d="M150 -4l28 8-28 8z" fill="#ffd23f" stroke="#c99a00"/><circle cx="150" cy="104" r="5" fill="#ffd23f"/>'
  ];
  function chateau(ctx){
    const H = ctx.host, total = PIECES.length, maxQ = 14; let placed = 0, asked = 0;
    const svg = () => `<svg class="castle-build" viewBox="0 -16 300 226" aria-label="Château en construction">${PIECES.map((p, i) => `<g class="piece ${i < placed ? 'on' : ''}" id="pc${i}">${p}</g>`).join('')}</svg>`;
    function next(){
      if (placed >= total) return ctx.end({win: true, stars: Math.max(1, ctx.pct()), title: 'Le château est reconstruit !', msg: 'Le royaume te dit merci !'});
      if (asked >= maxQ) return ctx.end({win: false, stars: 0, title: 'Presque terminé !', msg: `Tu as posé ${placed} pièces sur ${total}. On finit la prochaine fois ?`});
      asked++; const q = ctx.q(), at = attempt(ctx, q); ctx.curQ = q; chips(`🏰 ${placed}/${total}`);
      H.innerHTML = owlRow() + svg() + head(q) + `<div class="choices n${q.choices.length}">${q.choices.map(c => `<button class="ch" data-act="gtap" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>` + fb();
      if (ctx.p.age <= 6) speak(q.say);
      ctx.tap = (v, b) => {
        if (at.done) return; const r = at.try(v);
        if (r === 'ok' || r === 'half'){ b.classList.add('good'); CM.audio.sfx('star'); const g = $('#pc' + placed); if (g) g.classList.add('on', 'drop'); placed++; chips(`🏰 ${placed}/${total}`); say('Une pièce de plus !', 'cheer'); $$('.ch').forEach(x => x.disabled = true); ctx.later(next, 1000); }
        else { CM.audio.sfx('ko'); b.classList.add('bad'); b.disabled = true; say('Cette pierre ne va pas… réessaie !', 'think');
          if (r === 'ko'){ $$('.ch').forEach(x => { x.disabled = true; if (x.dataset.v === q.ans) x.classList.add('good'); }); showWhy(q); ctx.later(next, 2600); } }
      };
    }
    next();
  }

  /* ========== 6. DRAGON DES NOMBRES (boss) ========== */
  function boss(ctx){
    const H = ctx.host, rounds = 3, per = 3, hpMax = rounds * per; let hp = hpMax, lives = 3, round = 0, step = 0, chain = [];
    const upd = () => chips(`${hearts(lives, 3)} · 🐲 ${hp}/${hpMax}`);
    function next(){
      if (hp <= 0) return ctx.end({win: true, stars: Math.max(1, lives === 3 ? Math.max(ctx.pct(), 2) : ctx.pct()), title: 'Le dragon est vaincu !', msg: 'Les nombres n\'ont plus de secret pour toi !'});
      if (lives <= 0) return ctx.end({win: false, stars: 0, title: 'Le dragon s\'endort…', msg: 'Il t\'attendra : relis les corrections et reviens le défier !'});
      if (step === 0){ round++; chain = CM.exo.chain(ctx.d, per); }
      const q = chain[step], at = attempt(ctx, q); ctx.curQ = q; upd();
      H.innerHTML = owlRow() + `<div class="dragon" id="drg"><span>🐲</span><div class="hpbar"><i style="width:${hp / hpMax * 100}%"></i></div><small>Manche ${Math.min(round, rounds)}/${rounds} · calcul ${step + 1}/${per}</small></div>` + head(q) + `<div class="choices n${q.choices.length}">${q.choices.map(c => `<button class="ch" data-act="gtap" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>` + fb();
      if (ctx.p.age <= 6) speak(q.say);
      ctx.tap = (v, b) => {
        if (at.done) return; const r = at.try(v);
        if (r === 'ok' || r === 'half'){ b.classList.add('good'); CM.audio.sfx('boss'); hp--; step = (step + 1) % per; const d = $('#drg'); if (d) d.classList.add('hit'); say('Touché !', 'cheer'); $$('.ch').forEach(x => x.disabled = true); ctx.later(next, 900); }
        else { CM.audio.sfx('ko'); b.classList.add('bad'); b.disabled = true; say('Le dragon souffle… réessaie !', 'think');
          if (r === 'ko'){ lives--; step = (step + 1) % per; $$('.ch').forEach(x => { x.disabled = true; if (x.dataset.v === q.ans) x.classList.add('good'); }); showWhy(q); upd(); ctx.later(next, 2600); } }
      };
    }
    next();
  }

  /* ========== 7. PLUIE D'ÉTOILES ========== */
  function etoiles(ctx){
    const H = ctx.host, need = 8; let lane = 1, hp = 3, got = 0, wave = null, q = null, at = null, last = 0;
    const speed = .16 + .025 * ctx.d, hitY = .84;
    H.innerHTML = owlRow() + '<div id="eQ"></div><div class="sky" id="sky"><div class="slane" data-act="gtap" data-v="0"></div><div class="slane" data-act="gtap" data-v="1"></div><div class="slane" data-act="gtap" data-v="2"></div><div class="catcher" id="cat">🦉</div></div>' + fb();
    const upd = () => chips(`${hearts(hp, 3)} · ⭐ ${got}/${need}`);
    const place = () => { $('#cat').style.left = (lane * 33.333 + 16.666) + '%'; };
    function spawn(){
      if (!at || at.done){ q = ctx.q(); at = attempt(ctx, q); ctx.curQ = q; $('#eQ').innerHTML = head(q); $('#gFb').innerHTML = ''; if (ctx.p.age <= 6) speak(q.say); }
      const vals = shuffle([q.ans, ...shuffle(q.choices.filter(c => c !== q.ans)).slice(0, 2)]);
      const sky = $('#sky'); $$('.fall').forEach(e => e.remove());
      wave = {y: 0, items: vals.map((v, i) => { const e = document.createElement('div'); e.className = 'fall'; e.style.left = (i * 33.333 + 16.666) + '%'; e.innerHTML = `<b>⭐</b><span>${esc(v)}</span>`; sky.appendChild(e); return {v, e, i}; })};
    }
    function resolve(){
      const it = wave.items[lane]; wave.items.forEach(x => x.e.remove()); wave = null;
      const r = at.try(it.v);
      if (r === 'ok' || r === 'half'){ CM.audio.sfx('star'); got++; CM.fx.confetti(null, null, r === 'ok' ? 22 : 10); say('Attrapée !', 'cheer'); upd(); if (got >= need) return ctx.end({win: true, stars: Math.max(1, ctx.pct()), title: 'Pluie d\'étoiles récoltée !', msg: 'Le ciel brille grâce à toi !'}); }
      else { CM.audio.sfx('ko'); hp--; upd(); say('Pas la bonne étoile ! Regarde bien.', 'think'); if (r === 'ko'){ showWhy(q); say('On apprend ensemble !', 'sad'); } if (hp <= 0) return ctx.end({win: false, stars: 0, title: 'Le ciel se calme…', msg: 'Tu as attrapé ' + got + ' étoiles. On rejoue ?'}); }
      ctx.later(spawn, r === 'ko' ? 2200 : 500);
    }
    function frame(t){
      if (ctx.over) return; const dt = Math.min(.1, (t - (last || t)) / 1000); last = t;
      if (wave){ wave.y += speed * dt; wave.items.forEach(x => { x.e.style.top = (wave.y * 100) + '%'; }); if (wave.y >= hitY) resolve(); }
      ctx.raf = requestAnimationFrame(frame);
    }
    ctx.tap = v => { lane = +v; place(); CM.audio.sfx('tap'); };
    upd(); place(); spawn(); ctx.raf = requestAnimationFrame(frame);
  }

  const IMPL = {ballons, coffres, course, riviere, chateau, boss, etoiles};

  function run(id, cfg){
    cfg = Object.assign({topic}, cfg || {}); CM.go('gameplay', {id, cfg});
  }
  CM.screens.gameplay = o => {
    const g = info(o.id); if (!g || !IMPL[o.id]) return '<div class="center"><p>Jeu introuvable.</p><button class="btn" data-act="gogames">Retour</button></div>';
    CM.scene.set('home');
    return {html: `<div class="topbar"><button class="icon" data-act="gquit" aria-label="Quitter">✕</button><div class="gtitle">${g[1]} ${esc(g[2])}</div><div class="chips" id="gChips"></div></div><div id="gHost" class="ghost"></div>`,
      after: () => { const ctx = makeCtx(o.id, o.cfg, $('#gHost')); cur = ctx; CM.onLeave(() => { ctx.stop(); if (cur === ctx) cur = null; }); try { IMPL[o.id](ctx); } catch (e){ CM.fail(e); } }};
  };
  CM.acts.gtap = (t) => { if (cur && cur.tap) cur.tap(t.dataset.v, t); };
  CM.acts.gsay = () => { if (cur && cur.curQ) speak(cur.curQ.say); };
  CM.acts.gquit = async () => {
    if (!cur) return CM.go('games');
    const yes = await CM.confirm('Tu veux arrêter ce jeu ? Cette partie ne comptera pas.', 'Oui, arrêter', 'Continuer'); if (!yes) return;
    if (cur) cur.stop(); cur = null; CM.go('games');
  };

  /* ---------- hub et préparation ---------- */
  CM.screens.games = () => {
    const p = CM.store.P(); CM.scene.set('home');
    const cards = GAMES.map(g => { const s = (p.games[g[0]] || {}).stars || 0; return `<button class="gcard" data-act="gprep" data-g="${g[0]}"><span class="ge">${g[1]}</span><b>${esc(g[2])}</b><small>${esc(RULES[g[0]][0])}</small><i class="gs">${[1, 2, 3].map(i => i <= s ? '⭐' : '☆').join('')}</i></button>`; }).join('');
    return `<div class="topbar"><button class="icon" data-act="home" aria-label="Accueil">🏠</button><h1 class="h">Mini-jeux</h1></div><p class="sub">Choisis un jeu. Chaque victoire te donne des pièces et un trésor !</p><div class="gridg">${cards}</div>`;
  };
  CM.screens.gprep = o => {
    const id = o.g || prepId, g = info(id); prepId = id; if (!g) return CM.screens.games();
    const p = CM.store.P(), d = CM.exo.diffFor(p), st = (p.games[id] || {}).stars || 0;
    CM.scene.set('home');
    return `<div class="topbar"><button class="icon" data-act="gogames" aria-label="Retour">←</button><h1 class="h">${g[1]} ${esc(g[2])}</h1></div>
      <div class="center"><div class="owl-big">${owl('happy')}</div><div class="rbox"><p><b>But :</b> ${esc(RULES[id][0])}</p><p><b>Règles :</b> ${esc(RULES[id][1])}</p><p>Niveau automatique : ${'⭐'.repeat(d)} (adapté à ${esc(p.name)}).</p>${st ? `<p>Ton record : ${'⭐'.repeat(st)}</p>` : ''}</div>
      <p class="lbl">Sujet des calculs</p><div class="topics">${Object.entries(CM.exo.TOPICS).map(([k, v]) => `<button class="chip ${k === topic ? 'on' : ''}" data-act="gtopic" data-k="${k}">${esc(v)}</button>`).join('')}</div>
      <button class="btn gold big" data-act="gstart" data-g="${id}">▶ Jouer</button></div>`;
  };
  CM.acts.gprep = t => CM.go('gprep', {g: t.dataset.g});
  CM.acts.gtopic = t => { topic = t.dataset.k; $$('.topics .chip').forEach(c => c.classList.toggle('on', c.dataset.k === topic)); };
  CM.acts.gstart = t => run(t.dataset.g, {topic});
  return {run, list: GAMES, IMPL, RULES, get _cur(){ return cur; }};
})();
