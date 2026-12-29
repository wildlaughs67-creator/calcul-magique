/* CALCUL MAGIQUE 2 — récompenses : étoiles, pièces, trophées, trésors, missions du jour, objectif de la semaine, série de jours, boutique d'Orion.
   Principe : les récompenses encouragent l'effort. Une erreur ne fait jamais perdre d'étoile ni de pièce. */
CM.cat = (() => {
  const STAGES = [[0, 'Apprenti magicien'], [6, 'Magicien'], [18, 'Grand magicien'], [30, 'Archimage'], [60, 'Maître des étoiles'], [100, 'Légende magique']];
  const stageOf = s => { let r = 0; STAGES.forEach((x, i) => { if (s >= x[0]) r = i; }); return r; };
  const GAMES = [
    ['ballons', '🎈', 'Ballons magiques', 'Ballon doré'], ['coffres', '🗝️', 'Coffres à clés', 'Diamant magique'], ['course', '🏃', 'Course magique', 'Coupe de la course'],
    ['riviere', '🪨', 'Rivière aux nénuphars', 'Nénuphar enchanté'], ['chateau', '🏰', 'Château à bâtir', 'Brique d\'or'], ['boss', '🐲', 'Dragon des nombres', 'Écaille de dragon'], ['etoiles', '🌠', 'Pluie d\'étoiles', 'Étoile filante']
  ];
  const hats = [
    {id: 'magic', n: 'Chapeau magique', e: '🎩', cost: 0}, {id: 'party', n: 'Chapeau de fête', e: '🥳', cost: 40}, {id: 'flowers', n: 'Couronne de fleurs', e: '🌸', cost: 50},
    {id: 'crown', n: 'Couronne royale', e: '👑', cost: 60}, {id: 'pirate', n: 'Bonnet de pirate', e: '🏴‍☠️', cost: 70}, {id: 'astro', n: 'Casque d\'astronaute', e: '🧑‍🚀', cost: 90}
  ];
  const colors = [{id: 'brun', n: 'Brun chocolat', cost: 0}, {id: 'bleu', n: 'Bleu nuit', cost: 40}, {id: 'vert', n: 'Vert forêt', cost: 50}, {id: 'violet', n: 'Violet magique', cost: 60}, {id: 'or', n: 'Or du soleil', cost: 90}];
  const decor = [
    {id: 'lune', n: 'Lune douce', e: '🌙', cost: 30, x: 40, y: 54, s: 30}, {id: 'drapeau', n: 'Drapeau royal', e: '🚩', cost: 20, x: 328, y: 150, s: 26},
    {id: 'fontaine', n: 'Fontaine', e: '⛲', cost: 40, x: 60, y: 202, s: 34}, {id: 'etoile', n: 'Étoile géante', e: '⭐', cost: 50, x: 180, y: 34, s: 34},
    {id: 'bateau', n: 'Petit bateau', e: '⛵', cost: 60, x: 306, y: 218, s: 30}, {id: 'phare', n: 'Phare', e: '🗼', cost: 70, x: 330, y: 190, s: 34},
    {id: 'arc', n: 'Arc-en-ciel', e: '🌈', cost: 80, x: 110, y: 90, s: 44}, {id: 'moulin', n: 'Grande roue', e: '🎡', cost: 90, x: 28, y: 172, s: 38},
    {id: 'licorne', n: 'Licorne', e: '🦄', cost: 100, x: 262, y: 206, s: 32}, {id: 'fusee', n: 'Fusée', e: '🚀', cost: 110, x: 250, y: 60, s: 30},
    {id: 'dragon', n: 'Dragon ami', e: '🐉', cost: 120, x: 100, y: 214, s: 34}, {id: 'arbre', n: 'Arbre fleuri', e: '🌳', cost: 25, x: 300, y: 196, s: 34}
  ];
  const allLevels = () => { const o = []; CM.exo.UNIS.forEach((u, ui) => u.levels.forEach((l, li) => o.push(ui + '-' + li))); return o; };
  const lvStars = (p, k) => p.stars[k] || 0;
  const trophies = [
    {id: 'premier', e: '🌱', n: 'Premier pas', d: 'Termine une première partie.', coins: 10, t: p => p.tot.sessions >= 1},
    {id: 's10', e: '⭐', n: 'Dix étoiles', d: 'Gagne 10 étoiles.', coins: 20, t: p => CM.store.totalStars(p) >= 10},
    {id: 's30', e: '🌟', n: 'Trente étoiles', d: 'Gagne 30 étoiles.', coins: 30, t: p => CM.store.totalStars(p) >= 30},
    {id: 's100', e: '💫', n: 'Cent étoiles', d: 'Gagne 100 étoiles.', coins: 80, t: p => CM.store.totalStars(p) >= 100},
    {id: 'ok100', e: '💯', n: 'Cent bonnes réponses', d: 'Réussis 100 réponses.', coins: 20, t: p => p.tot.ok + p.tot.half >= 100},
    {id: 'ok500', e: '🎯', n: 'Cinq cents réponses', d: 'Réussis 500 réponses.', coins: 50, t: p => p.tot.ok + p.tot.half >= 500},
    {id: 'ok2000', e: '🏅', n: 'Champion des réponses', d: 'Réussis 2000 réponses.', coins: 120, t: p => p.tot.ok + p.tot.half >= 2000},
    {id: 'parfait', e: '✨', n: 'Sans faute !', d: 'Réussis une partie sans aucune erreur (au moins 6 questions).', coins: 25, t: (p, c) => !!c.perfect},
    {id: 'serie10', e: '🔥', n: 'Série de feu', d: 'Enchaîne 10 bonnes réponses d\'affilée.', coins: 25, t: (p, c) => c.maxStreak >= 10 || p.tot.bestRun >= 10},
    {id: 'j3', e: '📅', n: 'Trois jours de suite', d: 'Joue 3 jours d\'affilée.', coins: 20, t: p => p.streak.best >= 3},
    {id: 'j7', e: '🗓️', n: 'Une semaine magique', d: 'Joue 7 jours d\'affilée.', coins: 60, t: p => p.streak.best >= 7},
    {id: 'j30', e: '🏆', n: 'Un mois de magie', d: 'Joue 30 jours d\'affilée.', coins: 200, t: p => p.streak.best >= 30},
    {id: 'touslesjeux', e: '🎮', n: 'Joueur complet', d: 'Joue une fois à chacun des 7 mini-jeux.', coins: 40, t: p => GAMES.every(g => p.games[g[0]] && p.games[g[0]].played >= 1)},
    {id: 'boss', e: '🐲', n: 'Dompteur de dragon', d: 'Vaincs le dragon des nombres.', coins: 40, t: p => (p.games.boss || {stars: 0}).stars >= 1},
    {id: 'chateau', e: '🏰', n: 'Bâtisseur', d: 'Termine le château à bâtir.', coins: 30, t: p => (p.games.chateau || {stars: 0}).stars >= 1},
    {id: 'eclair', e: '⚡', n: 'Éclair', d: 'Gagne la course magique avec 3 étoiles.', coins: 30, t: p => (p.games.course || {stars: 0}).stars >= 3},
    {id: 'tables', e: '✖️', n: 'Roi des tables', d: 'Obtiens 3 étoiles aux niveaux « Le banc de poissons » et « Le trésor englouti ».', coins: 60, t: p => lvStars(p, '2-1') >= 3 && lvStars(p, '2-2') >= 3},
    {id: 'explor', e: '🧭', n: 'Explorateur', d: 'Obtiens au moins 1 étoile dans les 12 niveaux.', coins: 100, t: p => allLevels().every(k => lvStars(p, k) >= 1)},
    {id: 'maitre', e: '👑', n: 'Maître des royaumes', d: 'Obtiens 3 étoiles dans les 12 niveaux.', coins: 300, t: p => allLevels().every(k => lvStars(p, k) >= 3)},
    {id: 'revision', e: '📚', n: 'Je révise !', d: 'Termine une révision personnalisée.', coins: 20, t: (p, c) => c.mode === 'review'},
    {id: 'mission', e: '🎁', n: 'Mission accomplie', d: 'Termine les 3 missions du jour.', coins: 30, t: p => p.missions.bonus},
    {id: 'semaine', e: '🎖️', n: 'Semaine parfaite', d: 'Atteins l\'objectif de la semaine.', coins: 40, t: p => Object.keys(p.treasures).some(k => k.startsWith('w-'))},
    {id: 'chic', e: '🎩', n: 'Orion se fait beau', d: 'Offre un nouveau chapeau ou une couleur à Orion.', coins: 15, t: p => p.orion.hats.length > 1 || p.orion.colors.length > 1},
    {id: 'deco', e: '🏡', n: 'Décorateur', d: 'Installe 3 décors dans le château.', coins: 30, t: p => p.items.length >= 3}
  ];
  const treasures = () => {
    const o = [];
    CM.exo.UNIS.forEach((u, ui) => u.levels.forEach((l, li) => o.push({id: 'lv-' + ui + '-' + li, e: l.prize[0], n: l.prize[1], from: u.name})));
    GAMES.forEach(g => o.push({id: 'g-' + g[0], e: g[1], n: g[3], from: g[2]}));
    return o;
  };
  const MISSIONS = [
    {k: 'ok', goals: [10, 15, 20], t: n => `Réussis ${n} bonnes réponses`, rew: 12},
    {k: 'games', goals: [1, 2], t: n => n === 1 ? 'Joue à un mini-jeu' : `Joue à ${n} mini-jeux`, rew: 15},
    {k: 'level', goals: [1], t: () => 'Termine un niveau du parcours', rew: 15},
    {k: 'stars', goals: [2, 3], t: n => `Gagne ${n} étoiles`, rew: 15},
    {k: 'series', goals: [5, 7], t: n => `Enchaîne ${n} bonnes réponses d'affilée`, rew: 15},
    {k: 'review', goals: [1], t: () => 'Fais une révision personnalisée', rew: 12}
  ];
  return {STAGES, stageOf, GAMES, hats, colors, decor, trophies, treasures, MISSIONS, allLevels};
})();

CM.rewards = (() => {
  const S = CM.store;
  /* missions du jour : tirées au hasard mais toujours les mêmes pour un enfant donné un jour donné */
  function ensureDaily(p){
    const today = todayStr(), wk = weekStr();
    if (p.missions.date !== today){
      const rnd = seeded(hashStr(p.id + today)), pool = CM.cat.MISSIONS.filter(m => m.k !== 'review' || p.review.length);
      const order = pool.map(m => [rnd(), m]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 3);
      p.missions = {date: today, bonus: false, list: order.map(m => { const g = m.goals[Math.floor(rnd() * m.goals.length)]; return {k: m.k, goal: g, prog: 0, rew: m.rew, done: false}; })};
    }
    if (p.weekly.week !== wk) p.weekly = {week: wk, days: [], done: false};
  }
  const mText = m => { const t = CM.cat.MISSIONS.find(x => x.k === m.k); return t ? t.t(m.goal) : m.k; };

  /* appelé à la fin de chaque partie ; renvoie ce qu'il faut célébrer */
  function finish(r){
    const p = S.P(); if (!p) return null;
    ensureDaily(p);
    const sum = {coins: 0, stars: 0, newStars: 0, trophies: [], treasures: [], missions: [], streakMsg: '', weekMsg: '', stageUp: false, bonusMission: false};
    const before = S.totalStars(p), stageBefore = CM.cat.stageOf(before);
    let ok = 0, half = 0, ko = 0, run = 0, maxRun = 0;
    for (const t of r.tallies || []){
      const sk = p.skills[t.skill] || (p.skills[t.skill] = {ok: 0, half: 0, ko: 0}); sk[t.res]++;
      if (t.res === 'ok') ok++; else if (t.res === 'half') half++; else ko++;
      if (t.res === 'ko') run = 0; else { run++; maxRun = Math.max(maxRun, run); }
    }
    const total = ok + half + ko, st = clamp(r.stars | 0, 0, 3), sec = clamp(Math.round(r.sec || 0), 0, 1500);
    if (r.mode === 'parcours'){
      const key = r.u + '-' + r.l, lv = p.levels[key] || (p.levels[key] = {played: 0, ok: 0, half: 0, ko: 0});
      lv.played++; lv.ok += ok; lv.half += half; lv.ko += ko;
      const old = p.stars[key] || 0; if (st > old){ sum.newStars += st - old; p.stars[key] = st; }
      if (p.stars[key] >= 1 && !p.treasures['lv-' + key]){ p.treasures['lv-' + key] = Date.now(); const lvl = CM.exo.UNIS[r.u].levels[r.l]; sum.treasures.push({e: lvl.prize[0], n: lvl.prize[1]}); }
    } else if (r.mode === 'game'){
      const g = p.games[r.game] || (p.games[r.game] = {stars: 0, best: 0, played: 0});
      g.played++; g.best = Math.max(g.best, Math.min(r.score | 0, 1e6));
      if (st > g.stars){ sum.newStars += st - g.stars; g.stars = st; }
      if (g.stars >= 1 && !p.treasures['g-' + r.game]){ p.treasures['g-' + r.game] = Date.now(); const gg = CM.cat.GAMES.find(x => x[0] === r.game); sum.treasures.push({e: gg[1], n: gg[3]}); }
    }
    sum.stars = st;
    /* pièces : on récompense l'effort, jamais l'échec */
    sum.coins = (r.coins != null ? r.coins : ok * 2 + half) + st * 3 + (r.win ? 5 : 0) + (total >= 3 ? 3 : 1);
    p.coins += sum.coins;
    p.tot.sessions++; p.tot.ok += ok; p.tot.half += half; p.tot.ko += ko; p.tot.sec += sec; p.tot.bestRun = Math.max(p.tot.bestRun || 0, maxRun);
    p.last = Date.now();
    p.history.push({t: Date.now(), m: r.mode === 'game' ? 'jeu' : r.mode.slice(0, 8), s: r.game || (r.mode === 'parcours' ? r.u + '-' + r.l : (r.skill || 'tout')), ok, half, ko, sec, st});
    if (p.history.length > 200) p.history.splice(0, p.history.length - 200);
    /* révision : les erreurs sont gardées pour être retravaillées, les réussites de la révision les effacent */
    if (r.solved && r.solved.length) p.review = p.review.filter(x => !r.solved.includes(x.txt));
    for (const q of r.wrong || []){ if (!p.review.some(x => x.txt === q.txt)) p.review.unshift({skill: q.skill, txt: q.txt, say: q.say, ans: q.ans, choices: q.choices, why: q.why, num: q.num}); }
    p.review = p.review.slice(0, 40);
    /* série de jours et objectif de la semaine */
    const today = todayStr(); sum.streakDays = 0;
    if (p.streak.last !== today){
      const gap = p.streak.last ? dayDiff(p.streak.last, today) : 99;
      if (gap === 1) p.streak.n++; else { if (p.streak.n > 1 && gap > 1) sum.streakMsg = 'Nouveau départ ! Orion est content de te revoir.'; p.streak.n = 1; }
      p.streak.last = today; p.streak.best = Math.max(p.streak.best, p.streak.n);
      const gift = {3: 20, 7: 50, 14: 100, 30: 200}[p.streak.n];
      if (gift){ p.coins += gift; sum.coins += gift; sum.streakMsg = `🔥 ${p.streak.n} jours de suite ! Cadeau : ${gift} pièces.`; }
    }
    sum.streakDays = p.streak.n;
    if (!p.days.includes(today)) p.days.push(today); p.days = p.days.slice(-20);
    if (!p.weekly.days.includes(today)) p.weekly.days.push(today);
    if (p.weekly.days.length >= 4 && !p.weekly.done){
      p.weekly.done = true; p.coins += 60; sum.coins += 60; p.treasures['w-' + p.weekly.week] = Date.now();
      sum.weekMsg = '🎖️ Objectif de la semaine atteint ! +60 pièces et une médaille.'; sum.treasures.push({e: '🎖️', n: 'Médaille de la semaine'});
    }
    /* missions du jour */
    const gains = {ok: ok + half, games: r.mode === 'game' ? 1 : 0, level: r.mode === 'parcours' ? 1 : 0, stars: sum.newStars, review: r.mode === 'review' ? 1 : 0};
    for (const m of p.missions.list){
      if (m.done) continue;
      if (m.k === 'series') m.prog = Math.max(m.prog, maxRun); else m.prog += gains[m.k] || 0;
      if (m.prog >= m.goal){ m.prog = m.goal; m.done = true; p.coins += m.rew; sum.coins += m.rew; sum.missions.push({t: mText(m), rew: m.rew}); }
    }
    if (!p.missions.bonus && p.missions.list.length && p.missions.list.every(m => m.done)){ p.missions.bonus = true; p.coins += 30; sum.coins += 30; sum.bonusMission = true; }
    /* trophées */
    const ctx = {mode: r.mode, game: r.game, perfect: ko === 0 && total >= 6, maxStreak: maxRun, win: r.win};
    for (const t of CM.cat.trophies){ if (!p.trophies[t.id] && t.t(p, ctx)){ p.trophies[t.id] = Date.now(); p.coins += t.coins; sum.coins += t.coins; sum.trophies.push({e: t.e, n: t.n, coins: t.coins}); } }
    sum.stageUp = CM.cat.stageOf(S.totalStars(p)) > stageBefore;
    sum.stage = CM.cat.STAGES[CM.cat.stageOf(S.totalStars(p))][1];
    sum.ok = ok; sum.half = half; sum.ko = ko; sum.total = total;
    S.persist();
    return sum;
  }
  /* boutique */
  function buy(kind, id){
    const p = S.P(), list = {hat: CM.cat.hats, color: CM.cat.colors, decor: CM.cat.decor}[kind], it = list && list.find(x => x.id === id); if (!p || !it) return {ok: false, msg: 'Objet inconnu.'};
    const own = kind === 'hat' ? p.orion.hats : kind === 'color' ? p.orion.colors : p.items;
    if (own.includes(id)) return {ok: true, msg: ''};
    if (p.coins < it.cost) return {ok: false, msg: `Il te manque ${it.cost - p.coins} pièces. Continue à jouer !`};
    p.coins -= it.cost; own.push(id);
    if (kind === 'hat') p.orion.hat = id; if (kind === 'color') p.orion.color = id;
    S.persist(); return {ok: true, msg: 'Super achat !'};
  }
  function equip(kind, id){ const p = S.P(); if (!p) return; if (kind === 'hat' && p.orion.hats.includes(id)) p.orion.hat = id; if (kind === 'color' && p.orion.colors.includes(id)) p.orion.color = id; S.persist(); }
  return {finish, ensureDaily, mText, buy, equip};
})();
