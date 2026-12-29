/* CALCUL MAGIQUE 2 — les exercices.
   Chaque question est CALCULÉE par le programme (jamais écrite à la main) et porte :
   txt (ce qui s'affiche), say (ce que lit la voix), ans (la bonne réponse), choices (réponses proposées), vis (images),
   why (explication pédagogique après une erreur), hint (petit coup de pouce), eq / meta (pour vérifier la réponse par un test indépendant). */
CM.exo = (() => {
  const PLUS = '+', MOINS = '−', FOIS = '×', DIV = '÷';
  const ITEMS = [{e: '🍎', n: 'pommes'}, {e: '⭐', n: 'étoiles', el: true}, {e: '🐟', n: 'poissons'}, {e: '🎈', n: 'ballons'}, {e: '🍓', n: 'fraises'}, {e: '🐥', n: 'poussins'}, {e: '🦋', n: 'papillons'}];
  const OBJ = [['pommes', '🍎'], ['billes', '🔮'], ['bonbons', '🍬'], ['cartes', '🃏'], ['fleurs', '🌸'], ['livres', '📚'], ['crayons', '✏️'], ['poissons', '🐟'], ['ballons', '🎈'], ['gâteaux', '🧁'], ['cerises', '🍒']];
  const NAMES = [{n: 'Léa', f: 1}, {n: 'Tom'}, {n: 'Inès', f: 1}, {n: 'Noé'}, {n: 'Maya', f: 1}, {n: 'Lucas'}, {n: 'Jade', f: 1}, {n: 'Hugo'}];
  const grp = (e, n, gone) => '<span class="grp">' + Array.from({length: n}, (_, i) => `<span class="${gone && i >= n - gone ? 'gone' : ''}">${e}</span>`).join('') + '</span>';
  const strong = x => `<b>${x}</b>`;

  function mk(o){
    const ans = String(o.ans), isNum = /^-?\d+$/.test(ans) && o.num !== false;
    return {skill: o.skill, txt: o.txt, say: o.say || o.txt, ans, num: isNum, choices: (o.choices || numChoices(+ans)).map(String), vis: o.vis || '', why: o.why || '', hint: o.hint || HINTS[o.skill] || '', eq: o.eq || '', meta: o.meta || {}};
  }
  const HINTS = {
    comptage: 'Touche chaque image avec ton doigt en comptant doucement.', nombres: 'Regarde bien les chiffres un par un.',
    addition: 'Essaie de partir du plus grand nombre et d\'avancer petit à petit.', soustraction: 'Pars du premier nombre et recule petit à petit.',
    multiplication: 'Pense à ajouter plusieurs fois le même nombre.', division: 'Cherche dans la table : quel nombre fois le diviseur donne le grand nombre ?',
    tables: 'Pense à la table, ou à des additions répétées.', mental: 'Décompose le calcul en petites étapes faciles.', comparer: 'Regarde d\'abord les chiffres de gauche.',
    manquant: 'Fais l\'opération inverse pour trouver le nombre caché.', suites: 'Regarde de combien on passe d\'un nombre au suivant.',
    problemes: 'Relis l\'histoire : on ajoute, on enlève, on répète ou on partage ?', priorites: 'La multiplication et la division passent avant + et −. Les parenthèses passent avant tout.'
  };
  function numChoices(ans, n = 3){
    const cand = [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 5, ans - 5, ans * 2, Math.round(ans / 2), ans + 3, ans - 3];
    if (ans >= 10){ const s = String(ans); cand.push(+(s.slice(0, -2) + s.slice(-1) + s.slice(-2, -1))); if (ans >= 100) cand.push(ans + 100, ans - 100); }
    const set = new Set(shuffle(cand).filter(x => Number.isInteger(x) && x >= 0 && x !== ans && Math.abs(x - ans) <= Math.max(12, ans)));
    let k = 4; while (set.size < n){ if (ans + k !== ans) set.add(ans + k); k++; }
    return shuffle([ans, ...Array.from(set).slice(0, n)]);
  }
  const lit = (n, g = 0) => String(n);

  /* ---------- explications ---------- */
  const place = n => { const o = []; if (n >= 1000) o.push(Math.floor(n / 1000) * 1000); if (n % 1000 >= 100) o.push(Math.floor(n % 1000 / 100) * 100); if (n % 100 >= 10) o.push(Math.floor(n % 100 / 10) * 10); if (n % 10) o.push(n % 10); return o; };
  function addWhy(a, b){
    if (b <= 5 && a + b <= 20){ let s = [a]; for (let i = 1; i <= b; i++) s.push(a + i); return `Pars de ${strong(a)} et avance de ${b} : ${s.join(' → ')}. Donc ${a} + ${b} = ${strong(a + b)}.`; }
    const parts = place(b); if (parts.length === 1) return `${a} + ${parts[0]} = ${strong(a + b)}.`;
    let cur = a, steps = []; for (const p of parts){ steps.push(`${cur} + ${p} = ${cur + p}`); cur += p; }
    return `On ajoute ${b} en morceaux : ${steps.join(', puis ')}. Donc ${a} + ${b} = ${strong(a + b)}.`;
  }
  function subWhy(a, b){
    if (b <= 5 && a <= 20){ let s = [a]; for (let i = 1; i <= b; i++) s.push(a - i); return `Pars de ${strong(a)} et recule de ${b} : ${s.join(' → ')}. Donc ${a} − ${b} = ${strong(a - b)}.`; }
    const parts = place(b); if (parts.length === 1) return `${a} − ${parts[0]} = ${strong(a - b)}.`;
    let cur = a, steps = []; for (const p of parts){ steps.push(`${cur} − ${p} = ${cur - p}`); cur -= p; }
    return `On enlève ${b} en morceaux : ${steps.join(', puis ')}. Donc ${a} − ${b} = ${strong(a - b)}.`;
  }
  function mulWhy(a, b){
    const s = Math.min(a, b), l = Math.max(a, b);
    if (s <= 5 && l <= 12) return `${l} × ${s}, c'est ${Array(s).fill(l).join(' + ')} = ${strong(a * b)}.`;
    if (l >= 10 && s <= 9){ const parts = place(l); return `On sépare ${l} : ${parts.map(p => `${p} × ${s} = ${p * s}`).join(' et ')}. On additionne : ${parts.map(p => p * s).join(' + ')} = ${strong(a * b)}.`; }
    return `${a} × ${b} = ${l} × 5 + ${l} × ${s - 5} = ${l * 5} + ${l * (s - 5)} = ${strong(a * b)}.`;
  }
  const divWhy = (a, b, q) => `Cherche le nombre qui, multiplié par ${b}, donne ${a} : ${q} × ${b} = ${a}. Donc ${a} ÷ ${b} = ${strong(q)}.`;

  /* ---------- générateurs ---------- */
  const elide = it => (it.el ? "d'" : 'de ') + it.n;
  function gCount(max){
    const n = R(1, max), it = pick(ITEMS);
    return mk({skill: 'comptage', txt: `Combien y a-t-il ${elide(it)} ?`, vis: grp(it.e, n), ans: n, eq: String(n), meta: {n},
      why: `On compte un par un : ${Array.from({length: Math.min(n, 20)}, (_, i) => i + 1).join(', ')}. Il y en a ${strong(n)}.`});
  }
  function gPic(max, kind){
    const it = pick(ITEMS);
    if (kind === 'sub'){ const a = R(2, max), b = R(1, a - 1);
      return mk({skill: 'soustraction', txt: `${a} ${MOINS} ${b} = ?`, vis: grp(it.e, a, b), ans: a - b, eq: `${a}-${b}`, meta: {op: 'sub', a, b}, why: `On barre ${b} images sur ${a}. Il en reste ${strong(a - b)}.`, hint: 'Compte seulement les images qui ne sont pas barrées.'}); }
    const a = R(1, max - 1), b = R(1, max - a);
    return mk({skill: 'addition', txt: `${a} ${PLUS} ${b} = ?`, vis: grp(it.e, a) + '<span class="op">+</span>' + grp(it.e, b), ans: a + b, eq: `${a}+${b}`, meta: {op: 'add', a, b}, why: addWhy(a, b), hint: 'Compte toutes les images ensemble.'});
  }
  function gRecog(d){
    const variants = [];
    const dig = max => () => { const n = R(1, max), w = numWords(n); return mk({skill: 'nombres', txt: `Touche le nombre « ${w} »`, say: `Touche le nombre ${w}`, ans: n, eq: String(n), meta: {w, n}, why: `Le nombre « ${w} » s'écrit avec les chiffres ${strong(n)}.`}); };
    const words = (lo, hi) => () => { const n = R(lo, hi), w = numWords(n); return mk({skill: 'nombres', txt: `Quel est ce nombre : « ${w} » ?`, say: `Quel est ce nombre : ${w} ?`, ans: n, eq: String(n), meta: {w, n}, why: `« ${w} » s'écrit ${strong(n)}.`}); };
    const next = (lo, hi, back) => () => { const n = R(lo, hi); const r = back ? n - 1 : n + 1; return mk({skill: 'nombres', txt: `Quel nombre vient juste ${back ? 'avant' : 'après'} ${n} ?`, ans: r, eq: `${n}${back ? '-' : '+'}1`, meta: {n, back}, why: `${back ? 'Avant' : 'Après'} ${n}, on dit ${strong(r)} : ${back ? r + ' → ' + n : n + ' → ' + r}.`}); };
    const digit = (lo, hi, names) => () => { const n = R(lo, hi), s = String(n), pos = R(1, Math.min(s.length, names.length)), v = +s[s.length - pos];
      return mk({skill: 'nombres', txt: `Quel est le chiffre des ${names[pos - 1]} dans ${n} ?`, ans: v, eq: String(v), meta: {n, pos}, why: `${n} = ${place(n).join(' + ')}. Le chiffre des ${names[pos - 1]} est ${strong(v)}.`}); };
    if (d <= 1) variants.push(dig(10), dig(10), next(1, 8, false));
    else if (d === 2) variants.push(next(1, 19, false), next(2, 20, true), words(11, 69), dig(20));
    else if (d === 3) variants.push(words(20, 99), words(70, 99), digit(10, 99, ['unités', 'dizaines']), next(10, 99, false));
    else if (d === 4) variants.push(words(100, 999), digit(100, 999, ['unités', 'dizaines', 'centaines']), next(100, 999, true));
    else variants.push(words(1000, 9999), digit(1000, 9999, ['unités', 'dizaines', 'centaines', 'milliers']), next(1000, 9999, false));
    return pick(variants)();
  }
  function gAdd(d){
    const max = [10, 20, 100, 1000, 10000][clamp(d, 1, 5) - 1], lo = [1, 1, 10, 10, 100][clamp(d, 1, 5) - 1];
    let a, b; do { a = R(lo, max - lo); b = R(lo, max - a); } while (b < lo);
    return mk({skill: 'addition', txt: `${a} ${PLUS} ${b} = ?`, ans: a + b, eq: `${a}+${b}`, meta: {op: 'add', a, b}, why: addWhy(a, b)});
  }
  function gSub(d){
    const max = [10, 20, 100, 1000, 10000][clamp(d, 1, 5) - 1], lo = [1, 1, 10, 10, 100][clamp(d, 1, 5) - 1];
    const a = R(Math.min(lo * 2, max), max), b = R(lo, a - 1 >= lo ? a - 1 : lo);
    return mk({skill: 'soustraction', txt: `${a} ${MOINS} ${b} = ?`, ans: a - b, eq: `${a}-${b}`, meta: {op: 'sub', a, b}, why: subWhy(a, b)});
  }
  const TABLES = [[[2, 5, 10], 5], [[2, 3, 4, 5, 10], 10], [[2, 3, 4, 5, 6, 7, 8, 9], 10], [[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 12], [[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 12]];
  function mulFact(list, nMax, skill){
    const t = pick(list), n = R(2, nMax), sw = Math.random() < .5, a = sw ? n : t, b = sw ? t : n;
    return mk({skill: skill || 'multiplication', txt: `${a} ${FOIS} ${b} = ?`, ans: a * b, eq: `${a}*${b}`, meta: {op: 'mul', a, b}, why: mulWhy(a, b)});
  }
  function gMulBig(){ const a = R(12, 49), b = R(3, 9); return mk({skill: 'multiplication', txt: `${a} ${FOIS} ${b} = ?`, ans: a * b, eq: `${a}*${b}`, meta: {op: 'mul', a, b}, why: mulWhy(a, b)}); }
  function gMul(d){ d = clamp(d, 1, 5); if (d === 5 && Math.random() < .5) return gMulBig(); const [l, n] = TABLES[d - 1]; return mulFact(l, n); }
  function divFact(list, qMax){
    const b = pick(list), q = R(2, qMax), a = b * q;
    return mk({skill: 'division', txt: `${a} ${DIV} ${b} = ?`, ans: q, eq: `${a}/${b}`, meta: {op: 'div', a, b}, why: divWhy(a, b, q)});
  }
  function gDivBig(){ const b = R(2, 9), q = R(Math.ceil(12 / b), Math.floor(99 / b)), a = b * q; return mk({skill: 'division', txt: `${a} ${DIV} ${b} = ?`, ans: q, eq: `${a}/${b}`, meta: {op: 'div', a, b}, why: divWhy(a, b, q)}); }
  function gDiv(d){ d = clamp(d, 1, 5); if (d === 5 && Math.random() < .5) return gDivBig(); const [l, n] = TABLES[d - 1]; return divFact(l, n); }
  function gTables(list, nMax){ return mulFact(list || TABLES[3][0], nMax || 10, 'tables'); }

  function gMental(d){
    d = clamp(d, 1, 5);
    const big = [10, 20, 50, 100, 250][d - 1];
    const L = [];
    L.push(() => { const n = R(2, big), r = n * 2; return {txt: `Quel est le double de ${n} ?`, ans: r, eq: `${n}*2`, why: `Le double, c'est ajouter le nombre à lui-même : ${n} + ${n} = ${strong(r)}.`}; });
    L.push(() => { const h = R(1, Math.floor(big / 2)), n = h * 2; return {txt: `Quelle est la moitié de ${n} ?`, ans: h, eq: `${n}/2`, why: `La moitié, c'est partager en 2 : ${h} + ${h} = ${n}. Donc la moitié de ${n} est ${strong(h)}.`}; });
    if (d >= 2){
      L.push(() => { const n = R(5, d >= 3 ? 90 : 20); return {txt: `Combien font ${n} ${PLUS} 10 ?`, ans: n + 10, eq: `${n}+10`, why: `Ajouter 10, c'est ajouter 1 dizaine : ${n} + 10 = ${strong(n + 10)}.`}; });
      L.push(() => { const n = R(11, d >= 3 ? 99 : 29); return {txt: `Combien font ${n} ${MOINS} 10 ?`, ans: n - 10, eq: `${n}-10`, why: `Enlever 10, c'est enlever 1 dizaine : ${n} − 10 = ${strong(n - 10)}.`}; });
      L.push(() => { const a = R(1, 9); return {txt: `${a} ${PLUS} ? = 10`, ans: 10 - a, eq: `${a}+${10 - a}===10`, why: `Pour aller à 10, il manque ${10} − ${a} = ${strong(10 - a)}.`}; });
    }
    if (d >= 3){
      L.push(() => { const n = R(3, 40); return {txt: `Combien font ${n} ${PLUS} 9 ?`, ans: n + 9, eq: `${n}+9`, why: `Ajouter 9, c'est ajouter 10 puis enlever 1 : ${n} + 10 = ${n + 10}, puis − 1 = ${strong(n + 9)}.`}; });
      L.push(() => { const n = R(2, d >= 4 ? 99 : 20); return {txt: `Combien font ${n} ${FOIS} 10 ?`, ans: n * 10, eq: `${n}*10`, why: `Multiplier par 10, c'est décaler d'un rang : ${n} × 10 = ${strong(n * 10)}.`}; });
      L.push(() => { const a = R(1, 99); return {txt: `${a} ${PLUS} ? = 100`, ans: 100 - a, eq: `${a}+${100 - a}===100`, why: `Pour aller à 100, il manque ${100} − ${a} = ${strong(100 - a)}.`}; });
    }
    if (d >= 4) L.push(() => { const n = R(2, 40) * 10; return {txt: `Combien font ${n} ${DIV} 10 ?`, ans: n / 10, eq: `${n}/10`, why: `Diviser par 10, c'est décaler d'un rang : ${n} ÷ 10 = ${strong(n / 10)}.`}; });
    const o = pick(L)(); return mk({skill: 'mental', txt: o.txt, ans: o.ans, eq: o.eq, why: o.why, meta: {}});
  }
  function gCompare(d){
    d = clamp(d, 1, 5); const max = [10, 20, 100, 1000, 10000][d - 1], v = Math.random();
    if (v < .4){ const a = R(0, max), b = (() => { let x; do { x = R(0, max); } while (x === a); return x; })(), big = Math.random() < .5;
      const r = big ? Math.max(a, b) : Math.min(a, b);
      return mk({skill: 'comparer', txt: `Quel est le plus ${big ? 'grand' : 'petit'} nombre : ${a} ou ${b} ?`, ans: r, choices: shuffle([a, b]), eq: `Math.${big ? 'max' : 'min'}(${a},${b})`, meta: {a, b, big}, why: `On compare ${a} et ${b} : ${big ? 'le plus grand' : 'le plus petit'} est ${strong(r)}.`, hint: 'Compare d\'abord les chiffres de gauche.'}); }
    if (v < .75 || d < 3){ const a = R(0, max), b = Math.random() < .2 ? a : R(0, max), r = a < b ? '<' : a > b ? '>' : '=';
      return mk({skill: 'comparer', txt: `Complète avec <, > ou = :  ${a} ○ ${b}`, say: `Compare ${a} et ${b}. Choisis : plus petit, plus grand ou égal.`, ans: r, choices: ['<', '=', '>'], num: false, eq: `${a}${r === '=' ? '===' : r}${b}`, meta: {a, b, r}, why: `${a} ${r === '<' ? 'est plus petit que' : r === '>' ? 'est plus grand que' : 'est égal à'} ${b}, donc on écrit ${strong(a + ' ' + r + ' ' + b)}.`, hint: 'Le signe < ou > s\'ouvre vers le plus grand nombre.'}); }
    const a = R(5, max / 2 | 0 || 5), b = R(1, max / 2 | 0 || 1), s = a + b, c = Math.random() < .25 ? s : R(Math.max(0, s - 8), s + 8), r = s < c ? '<' : s > c ? '>' : '=';
    return mk({skill: 'comparer', txt: `Complète avec <, > ou = :  ${a} ${PLUS} ${b} ○ ${c}`, say: `Calcule ${a} plus ${b}, puis compare avec ${c}. Choisis : plus petit, plus grand ou égal.`, ans: r, choices: ['<', '=', '>'], num: false, eq: `${s}${r === '=' ? '===' : r}${c}`, meta: {a, b, c, r}, why: `D'abord ${a} + ${b} = ${s}. Ensuite on compare ${s} et ${c} : on écrit ${strong(s + ' ' + r + ' ' + c)}.`});
  }
  function gMissing(d){
    d = clamp(d, 1, 5); const kind = d >= 3 && Math.random() < .45 ? 'mul' : 'add';
    if (kind === 'mul'){
      const [l, n] = TABLES[Math.min(d, 4) - 1], t = pick(l), k = R(2, n), c = t * k, form = R(0, 3);
      if (form === 0) return mk({skill: 'manquant', txt: `${t} ${FOIS} ? = ${c}`, ans: k, eq: `${t}*${k}===${c}`, why: `Quel nombre fois ${t} donne ${c} ? ${c} ÷ ${t} = ${strong(k)}. Vérifie : ${t} × ${k} = ${c}.`});
      if (form === 1) return mk({skill: 'manquant', txt: `? ${FOIS} ${k} = ${c}`, ans: t, eq: `${t}*${k}===${c}`, why: `${c} ÷ ${k} = ${strong(t)}. Vérifie : ${t} × ${k} = ${c}.`});
      if (form === 2) return mk({skill: 'manquant', txt: `${c} ${DIV} ? = ${k}`, ans: t, eq: `${c}/${t}===${k}`, why: `Quel nombre rentre ${k} fois dans ${c} ? C'est ${strong(t)}, car ${t} × ${k} = ${c}.`});
      return mk({skill: 'manquant', txt: `? ${DIV} ${t} = ${k}`, ans: c, eq: `${c}/${t}===${k}`, why: `Le nombre caché, c'est ${k} × ${t} = ${strong(c)}. Vérifie : ${c} ÷ ${t} = ${k}.`});
    }
    const max = [10, 20, 100, 1000, 1000][d - 1], a = R(1, max - 1), b = R(1, max - a), c = a + b, form = R(0, 2);
    if (form === 0) return mk({skill: 'manquant', txt: `${a} ${PLUS} ? = ${c}`, ans: b, eq: `${a}+${b}===${c}`, why: `Il faut aller de ${a} à ${c} : ${c} − ${a} = ${strong(b)}. Vérifie : ${a} + ${b} = ${c}.`});
    if (form === 1) return mk({skill: 'manquant', txt: `? ${PLUS} ${b} = ${c}`, ans: a, eq: `${a}+${b}===${c}`, why: `${c} − ${b} = ${strong(a)}. Vérifie : ${a} + ${b} = ${c}.`});
    return mk({skill: 'manquant', txt: `${c} ${MOINS} ? = ${a}`, ans: b, eq: `${c}-${b}===${a}`, why: `${c} − ${a} = ${strong(b)}. Vérifie : ${c} − ${b} = ${a}.`});
  }
  function gSeq(d){
    d = clamp(d, 1, 5); let t = [], rule, k, type, len = 4;
    const arith = (steps, startMax) => { k = pick(steps); const dn = Math.random() < .3 && d >= 2; type = dn ? 'sub' : 'add'; const s = dn ? R(k * 5, k * 5 + startMax) : R(0, startMax); t = Array.from({length: len + 1}, (_, i) => dn ? s - k * i : s + k * i); rule = dn ? `on enlève ${k} à chaque fois` : `on ajoute ${k} à chaque fois`; };
    if (d === 1) arith([1, 2], 5);
    else if (d === 2) arith([2, 5, 10], 20);
    else if (d === 3) arith([3, 4, 6, 7, 9], 30);
    else if (d === 4){
      if (Math.random() < .5) arith([25, 50, 100, 15, 12, 11], 100);
      else { type = 'mul'; k = pick([2, 3]); const s = R(1, 5); t = Array.from({length: len + 1}, (_, i) => s * k ** i); rule = `on multiplie par ${k} à chaque fois`; }
    } else {
      const v = R(0, 3);
      if (v === 0){ type = 'mul'; k = pick([2, 3, 4]); const s = R(1, 6); t = Array.from({length: len + 1}, (_, i) => s * k ** i); rule = `on multiplie par ${k} à chaque fois`; }
      else if (v === 1){ type = 'sq'; const s = R(1, 4); t = Array.from({length: len + 1}, (_, i) => (s + i) ** 2); rule = 'ce sont les carrés : 1×1, 2×2, 3×3…'; }
      else if (v === 2){ type = 'fib'; const a = R(1, 4), b = R(1, 4); t = [a, b]; while (t.length < len + 1) t.push(t[t.length - 1] + t[t.length - 2]); rule = 'chaque nombre est la somme des deux précédents'; }
      else arith([13, 17, 25, 50, 75, 125], 200);
    }
    const ans = t[t.length - 1], shown = t.slice(0, -1);
    const diffs = shown.map((x, i) => i ? x - shown[i - 1] : null).slice(1);
    return mk({skill: 'suites', txt: `Complète la suite : ${shown.join(', ')}, ?`, ans, eq: String(ans), meta: {terms: shown, type, k: k || 0}, why: `Regarde la règle : ${rule}. ${type === 'add' ? shown[shown.length - 1] + ' + ' + k : type === 'sub' ? shown[shown.length - 1] + ' − ' + k : type === 'mul' ? shown[shown.length - 1] + ' × ' + k : 'La suite continue ainsi'} = ${strong(ans)}.`});
  }
  function gProblem(d, ops){
    d = clamp(d, 1, 5); const who = pick(NAMES), Pr = who.f ? 'Elle' : 'Il', pr = Pr.toLowerCase(), [on, oe] = pick(OBJ);
    const list = ops || (d <= 2 ? ['add', 'sub'] : d === 3 ? ['add', 'sub', 'mul', 'div'] : d === 4 ? ['add', 'sub', 'mul', 'div'] : ['add', 'sub', 'mul', 'div', 'two']);
    const op = pick(list), max = [10, 20, 60, 200, 500][d - 1];
    const tab = [5, 5, 6, 10, 12][d - 1];
    let o;
    if (op === 'add'){ const a = R(2, max - 2), b = R(1, max - a); o = {txt: `${who.n} a ${a} ${on}. ${Pr} en reçoit ${b}. Combien en a-t-${pr} maintenant ?`, ans: a + b, eq: `${a}+${b}`, vis: a + b <= 14 ? grp(oe, a) + '<span class="op">+</span>' + grp(oe, b) : '', why: `On ajoute : ${a} + ${b}. ${addWhy(a, b)}`, meta: {op, a, b}}; }
    else if (op === 'sub'){ const a = R(3, max), b = R(1, a - 1); o = {txt: `${who.n} a ${a} ${on}. ${Pr} en donne ${b}. Combien lui en reste-t-il ?`, ans: a - b, eq: `${a}-${b}`, vis: a <= 14 ? grp(oe, a, b) : '', why: `On enlève : ${a} − ${b}. ${subWhy(a, b)}`, meta: {op, a, b}}; }
    else if (op === 'mul'){ const a = R(2, tab), b = R(2, d <= 3 ? 5 : 10); o = {txt: `Il y a ${a} sacs. Dans chaque sac, il y a ${b} ${on}. Combien y a-t-il de ${on} en tout ?`, ans: a * b, eq: `${a}*${b}`, vis: a * b <= 20 ? Array.from({length: a}, () => grp(oe, b)).join('<span class="op">|</span>') : '', why: `${a} sacs de ${b} : on multiplie. ${mulWhy(a, b)}`, meta: {op, a, b}}; }
    else if (op === 'div'){ const a = R(2, Math.min(tab, 9)), b = R(2, d <= 3 ? 5 : 10); o = {txt: `${who.n} partage ${a * b} ${on} en parts égales entre ${a} amis. Combien de ${on} chaque ami reçoit-il ?`, ans: b, eq: `${a * b}/${a}`, why: `On partage en parts égales : on divise. ${divWhy(a * b, a, b)}`, meta: {op, a: a * b, b: a}}; }
    else { const a = R(2, 6), b = R(3, 9), tot = a * b, c = R(1, tot - 1); o = {txt: `${who.n} a ${a} boîtes de ${b} ${on}. ${Pr} en perd ${c}. Combien lui en reste-t-il ?`, ans: tot - c, eq: `${a}*${b}-${c}`, why: `Étape 1 : ${a} × ${b} = ${tot}. Étape 2 : ${tot} − ${c} = ${strong(tot - c)}.`, meta: {op, a, b, c}}; }
    return mk({skill: 'problemes', txt: o.txt, ans: o.ans, eq: o.eq, vis: o.vis, why: o.why, meta: o.meta});
  }
  function gPrio(d){
    d = clamp(d, 3, 5); const m = d === 3 ? 9 : d === 4 ? 12 : 20, v = R(0, 4); let a, b, c, ans, txt, why, eq;
    if (v === 0){ a = R(1, 20); b = R(2, 9); c = R(2, 9); ans = a + b * c; txt = `${a} ${PLUS} ${b} ${FOIS} ${c} = ?`; eq = `${a}+${b}*${c}`; why = `La multiplication passe avant : ${b} × ${c} = ${b * c}. Ensuite ${a} + ${b * c} = ${strong(ans)}.`; }
    else if (v === 1){ a = R(2, 9); b = R(2, m); c = R(1, 20); ans = a * b + c; txt = `${a} ${FOIS} ${b} ${PLUS} ${c} = ?`; eq = `${a}*${b}+${c}`; why = `La multiplication passe avant : ${a} × ${b} = ${a * b}. Ensuite ${a * b} + ${c} = ${strong(ans)}.`; }
    else if (v === 2){ a = R(2, 9); b = R(2, 9); c = R(1, a * b - 1); ans = a * b - c; txt = `${a} ${FOIS} ${b} ${MOINS} ${c} = ?`; eq = `${a}*${b}-${c}`; why = `La multiplication passe avant : ${a} × ${b} = ${a * b}. Ensuite ${a * b} − ${c} = ${strong(ans)}.`; }
    else if (v === 3){ a = R(1, 9); b = R(1, 9); c = R(2, 9); ans = (a + b) * c; txt = `(${a} ${PLUS} ${b}) ${FOIS} ${c} = ?`; eq = `(${a}+${b})*${c}`; why = `Les parenthèses passent avant : ${a} + ${b} = ${a + b}. Ensuite ${a + b} × ${c} = ${strong(ans)}.`; }
    else { c = R(2, 9); b = R(2, 9); a = c * b + R(0, 20); ans = a - b * c; txt = `${a} ${MOINS} ${b} ${FOIS} ${c} = ?`; eq = `${a}-${b}*${c}`; why = `La multiplication passe avant : ${b} × ${c} = ${b * c}. Ensuite ${a} − ${b * c} = ${strong(ans)}.`; }
    return mk({skill: 'priorites', txt, ans, eq, why, meta: {v}});
  }
  /* chaîne de calculs pour le boss : le résultat d'une étape sert à la suivante */
  function chain(d, steps){
    d = clamp(d, 1, 5); const max = [20, 40, 100, 200, 500][d - 1]; let cur = R(2, Math.min(12, max / 2)), out = [];
    for (let i = 0; i < steps; i++){
      const ops = ['add', 'sub']; if (d >= 2) ops.push('mul'); if (d >= 3) ops.push('div');
      let op = pick(ops), b, res, txt;
      for (let tries = 0; tries < 20; tries++){
        res = null; op = pick(ops);
        if (op === 'add'){ b = R(1, Math.max(2, Math.floor(max / 4))); res = cur + b; }
        else if (op === 'sub'){ if (cur < 3) continue; b = R(1, cur - 1); res = cur - b; }
        else if (op === 'mul'){ b = R(2, d >= 4 ? 9 : 5); res = cur * b; if (res > max * 2) continue; }
        else { const dv = [2, 3, 4, 5, 6, 8, 9, 10].filter(x => cur % x === 0 && cur / x >= 1 && x < cur); if (!dv.length) continue; b = pick(dv); res = cur / b; }
        break;
      }
      if (res == null || (op === 'sub' && b >= cur)){ op = 'add'; b = R(1, 9); res = cur + b; }
      const sym = {add: PLUS, sub: MOINS, mul: FOIS, div: DIV}[op];
      const w = {add: addWhy, sub: subWhy, mul: mulWhy}[op];
      out.push(mk({skill: op === 'add' ? 'addition' : op === 'sub' ? 'soustraction' : op === 'mul' ? 'multiplication' : 'division', txt: `${cur} ${sym} ${b} = ?`, ans: res, eq: `${cur}${{add: '+', sub: '-', mul: '*', div: '/'}[op]}${b}`, meta: {op, a: cur, b}, why: op === 'div' ? divWhy(cur, b, res) : w(cur, b)}));
      cur = res;
    }
    return out;
  }

  /* ---------- niveaux du parcours (les 12 niveaux et leurs trésors, comme avant) ---------- */
  const mix = list => () => { let t = Math.random() * list.reduce((s, x) => s + x[0], 0); for (const [w, f] of list){ if ((t -= w) < 0) return f(); } return list[0][1](); };
  const L = (name, desc, prize, gen) => ({name, desc, prize, gen});
  const UNIS = [
    {age: '3–5 ans', name: 'Forêt des Lucioles', emoji: '🌳', desc: 'Compter et additionner avec des images', c1: '#2bbf7a', c2: '#0b4f45', n: 3, d: 1, levels: [
      L('Compte avec moi', 'Compter jusqu\'à 5', ['🍄', 'Champignon doré'], mix([[6, () => gCount(5)], [4, () => gRecog(1)]])),
      L('Ajoute les amis', 'Petites additions en images', ['🦋', 'Papillon lumineux'], mix([[7, () => gPic(5, 'add')], [3, () => gCount(8)]])),
      L('Plus ou moins', 'Additions et soustractions en images', ['🌈', 'Arc-en-ciel magique'], mix([[5, () => gPic(6, 'add')], [5, () => gPic(6, 'sub')]]))]},
    {age: '6–7 ans', name: 'Château des Étoiles', emoji: '🏰', desc: 'Additions et soustractions jusqu\'à 50', c1: '#ff77c0', c2: '#4a2090', n: 4, d: 2, levels: [
      L('La tour de 10', 'Calculs jusqu\'à 10', ['👑', 'Couronne royale'], mix([[4, () => { const q = gAdd(1); return q; }], [4, () => gSub(1)], [2, () => gMissing(1)]])),
      L('Le pont de 20', 'Calculs jusqu\'à 20', ['🗝️', 'Clé enchantée'], mix([[35, () => gAdd(2)], [35, () => gSub(2)], [15, () => gMissing(2)], [15, () => gCompare(2)]])),
      L('La salle des 50', 'Calculs jusqu\'à 50', ['🐉', 'Bébé dragon'], mix([[30, () => gAdd(3)], [30, () => gSub(3)], [15, () => gMissing(2)], [10, () => gSeq(2)], [15, () => gProblem(2)]]))]},
    {age: '8–10 ans', name: 'Océan des Perles', emoji: '🌊', desc: 'Calculs jusqu\'à 100 et tables de multiplication', c1: '#20c2f0', c2: '#16318f', n: 4, d: 3, levels: [
      L('Le récif', 'Additions et soustractions jusqu\'à 100', ['🐚', 'Coquillage nacré'], mix([[30, () => gAdd(3)], [30, () => gSub(3)], [10, () => gCompare(3)], [10, () => gSeq(3)], [20, () => gProblem(3, ['add', 'sub'])]])),
      L('Le banc de poissons', 'Tables de 2, 3, 4, 5 et 10', ['🐬', 'Dauphin ami'], mix([[50, () => mulFact([2, 3, 4, 5, 10], 10)], [20, () => gMissing(3)], [20, () => divFact([2, 3, 4, 5, 10], 10)], [10, () => gMental(3)]])),
      L('Le trésor englouti', 'Toutes les tables, de 2 à 9', ['🐙', 'Poulpe savant'], mix([[50, () => mulFact([2, 3, 4, 5, 6, 7, 8, 9], 10)], [25, () => divFact([2, 3, 4, 5, 6, 7, 8, 9], 10)], [15, () => gMissing(3)], [10, () => gProblem(3, ['mul', 'div'])]]))]},
    {age: '11–12 ans', name: 'Galaxie Magique', emoji: '🪐', desc: 'Grands nombres, divisions et priorités', c1: '#ff7a4d', c2: '#34177f', n: 4, d: 5, levels: [
      L('La Lune', 'Multiplications et divisions à 2 chiffres', ['🚀', 'Fusée turbo'], mix([[35, gMulBig], [30, gDivBig], [15, () => gMental(4)], [20, () => gProblem(4, ['mul', 'div'])]])),
      L('Mars', 'Grands nombres et tables jusqu\'à 12', ['☄️', 'Comète filante'], mix([[25, () => gAdd(4)], [30, () => mulFact([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 12)], [20, () => divFact([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 12)], [10, () => gSeq(4)], [15, () => gMental(4)]])),
      L('Le trou noir', 'Priorités de calcul et défis', ['🔮', 'Boule de cristal'], mix([[40, () => gPrio(4)], [25, () => gProblem(5)], [15, () => gMissing(4)], [20, () => gSeq(5)]]))]}
  ];

  /* ---------- exercices libres, révision, jeux ---------- */
  const SKILL_GEN = {
    comptage: d => gCount([5, 10, 15, 20, 20][clamp(d, 1, 5) - 1]), nombres: gRecog, addition: gAdd, soustraction: gSub, multiplication: gMul, division: gDiv,
    tables: d => gTables(null, d >= 4 ? 12 : 10), mental: gMental, comparer: gCompare, manquant: gMissing, suites: gSeq, problemes: d => gProblem(d), priorites: d => gPrio(Math.max(3, d))
  };
  const WEIGHTS = {
    1: {comptage: 3, nombres: 2, addition: 2, soustraction: 1.5, comparer: 1, manquant: .5},
    2: {nombres: 1, addition: 2, soustraction: 2, multiplication: .5, comparer: 1, manquant: 1, suites: 1, mental: .5, problemes: 1},
    3: {addition: 1.5, soustraction: 1.5, multiplication: 1.5, division: 1, mental: 1, comparer: .5, manquant: 1, suites: .5, problemes: 1.5},
    4: {addition: 1, soustraction: 1, multiplication: 1.5, division: 1.5, mental: 1, manquant: 1, suites: .5, problemes: 1.5, priorites: 1, nombres: .5},
    5: {addition: 1, soustraction: 1, multiplication: 1.5, division: 1.5, mental: 1, manquant: 1, suites: .7, problemes: 1.5, priorites: 1.5, nombres: .5}
  };
  const TOPICS = {tout: 'Un peu de tout', addition: 'Additions', soustraction: 'Soustractions', multiplication: 'Multiplications', division: 'Divisions'};
  function pickSkill(d, topic){
    if (topic && topic !== 'tout' && SKILL_GEN[topic]) return topic;
    const w = WEIGHTS[clamp(d, 1, 5)]; const keys = Object.keys(w); let t = Math.random() * keys.reduce((s, k) => s + w[k], 0);
    for (const k of keys){ if ((t -= w[k]) < 0) return k; } return keys[0];
  }
  function make(o){
    o = o || {}; const d = clamp(o.d || 3, 1, 5);
    for (let i = 0; i < 12; i++){ const sk = o.skill && o.skill !== 'tout' ? o.skill : pickSkill(d, o.topic); const q = SKILL_GEN[sk](d); if (!o.num || q.num) return q; }
    return gAdd(d);
  }
  /* niveau de difficulté conseillé pour un enfant */
  const diffFor = p => clamp((p.age <= 4 ? 1 : p.age <= 6 ? 2 : p.age <= 8 ? 3 : p.age <= 10 ? 4 : 5) + (p.diff || 0), 1, 5);
  const suggestedUni = p => p.age <= 5 ? 0 : p.age <= 7 ? 1 : p.age <= 10 ? 2 : 3;
  return {UNIS, TOPICS, SKILL_GEN, make, chain, gCount, diffFor, suggestedUni, pickSkill, numChoices, mk};
})();
CM.SKILL_NAMES = {nombres: 'Les nombres', comptage: 'Compter', addition: 'Additions', soustraction: 'Soustractions', multiplication: 'Multiplications', division: 'Divisions', tables: 'Tables', mental: 'Calcul mental', comparer: 'Comparer', manquant: 'Nombres à compléter', suites: 'Suites logiques', problemes: 'Problèmes', priorites: 'Priorités de calcul'};
CM.SKILL_ICONS = {nombres: '🔢', comptage: '🍎', addition: '➕', soustraction: '➖', multiplication: '✖️', division: '➗', tables: '📋', mental: '🧠', comparer: '⚖️', manquant: '❓', suites: '🔗', problemes: '📖', priorites: '🧮'};
