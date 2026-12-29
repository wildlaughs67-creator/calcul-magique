/* CALCUL MAGIQUE 2 — Forêt des Mots (français, CP à CM2) : étape 2a.
   Tous les exercices viennent de listes écrites à la main ou de règles de conjugaison calculées. Aucune réponse n'est devinée.
   Ils utilisent le même moteur que les maths : correction expliquée, 2 essais, révision des erreurs, étoiles et pièces. */
CM.mots = (() => {
  const mk = CM.exo.mk;
  /* niveaux : d=1 CP, 2 CE1, 3 CE2, 4 CM1, 5 CM2 */
  const GRADES = [[1, 'CP'], [2, 'CE1'], [3, 'CE2'], [4, 'CM1'], [5, 'CM2']];
  const opts = (ans, pool, n = 3) => shuffle([ans, ...shuffle(pool.filter(x => x !== ans)).filter((x, i, a) => a.indexOf(x) === i).slice(0, n)]);
  const q = (skill, txt, ans, choices, why, extra) => mk(Object.assign({skill, txt, say: txt.replace(/_+/g, 'blanc'), ans, choices, why, num: false}, extra || {}));

  /* ---- alphabet (CP) ---- */
  const AL = 'abcdefghijklmnopqrstuvwxyz'.split('');
  function gAlpha(d){
    const type = pick(d <= 1 ? ['apres', 'avant'] : ['apres', 'avant', 'entre']);
    if (type === 'apres'){ const i = R(0, 24); return q('fr_alphabet', `Quelle lettre vient juste après « ${AL[i]} » dans l'alphabet ?`, AL[i + 1], opts(AL[i + 1], [AL[i], AL[i + 2] || 'a', AL[i - 1] || 'z', AL[Math.min(25, i + 3)]]), `Dans l'alphabet : ${AL.slice(Math.max(0, i - 1), i + 3).join(', ')}… Après « ${AL[i]} » vient « ${AL[i + 1]} ».`, {hint: 'Récite l\'alphabet doucement : a, b, c…'}); }
    if (type === 'avant'){ const i = R(1, 25); return q('fr_alphabet', `Quelle lettre vient juste avant « ${AL[i]} » dans l'alphabet ?`, AL[i - 1], opts(AL[i - 1], [AL[i], AL[i - 2] || 'z', AL[i + 1] || 'a', AL[Math.max(0, i - 3)]]), `Dans l'alphabet : ${AL.slice(Math.max(0, i - 2), i + 2).join(', ')}… Avant « ${AL[i]} » vient « ${AL[i - 1]} ».`, {hint: 'Récite l\'alphabet doucement : a, b, c…'}); }
    const i = R(1, 24); return q('fr_alphabet', `Quelle lettre est entre « ${AL[i - 1]} » et « ${AL[i + 1]} » ?`, AL[i], opts(AL[i], [AL[i - 1], AL[i + 1], AL[i + 2] || 'a', AL[i - 2] || 'z']), `L'alphabet continue ainsi : ${AL[i - 1]}, ${AL[i]}, ${AL[i + 1]}. La lettre du milieu est « ${AL[i]} ».`);
  }

  /* ---- syllabes (CP, CE1) : les mots sont découpés à la main ---- */
  const SYL = ['pa-pa', 'ma-man', 'cho-co-lat', 'ba-teau', 'é-toi-le', 'ma-i-son'.replace('ma-i-son', 'mai-son'), 'sou-ris', 'ba-na-ne', 'lu-ne', 'ta-ble', 'cha-peau', 'o-ran-ge', 'vé-lo', 'é-lé-phant', 'gre-nouil-le', 'pa-ra-plui-e'.replace('pa-ra-plui-e', 'pa-ra-pluie'), 'ca-hier', 'bi-blio-thè-que', 'or-di-na-teur', 'fe-nê-tre', 'ti-gre', 'pi-ra-te', 'cro-co-di-le', 'chat', 'sol', 'pain', 'fleur', 'pom-me', 'lapin'.replace('lapin', 'la-pin'), 'ca-na-ri'];
  function gSyl(d){
    const pool = SYL.filter(w => { const n = w.split('-').length; return d <= 1 ? n <= 2 : d <= 2 ? n <= 3 : true; });
    const w = pick(pool), parts = w.split('-'), word = parts.join('');
    return q('fr_syllabes', `Combien y a-t-il de syllabes dans le mot « ${word} » ?`, String(parts.length), null, `On découpe : ${parts.join(' – ')}. Il y a ${parts.length} syllabe${parts.length > 1 ? 's' : ''}.`, {num: true, hint: 'Frappe dans tes mains à chaque morceau du mot.'});
  }

  /* ---- ponctuation (CP+) ---- */
  const PON = [['Comment t\'appelles-tu', '?'], ['Où est mon cartable', '?'], ['Veux-tu jouer avec moi', '?'], ['Quelle heure est-il', '?'], ['Il fait beau aujourd\'hui', '.'], ['Le chat dort sur le canapé', '.'], ['Nous mangeons une pomme', '.'], ['Maman prépare le dîner', '.'], ['Quelle belle journée', '!'], ['Attention au chien', '!'], ['Bravo, tu as gagné', '!'], ['Comme ce gâteau est bon', '!']];
  function gPonct(d){
    const [s, p] = pick(PON); const kind = p === '?' ? 'une question' : p === '!' ? 'une exclamation (surprise, joie, danger…)' : 'une phrase qui raconte';
    return q('fr_ponctuation', `Quel signe faut-il à la fin ? « ${s} … »`, p, ['.', '?', '!', ','].sort(() => Math.random() - .5), `« ${s}${p} » est ${kind}. On écrit donc « ${p} » à la fin.`, {hint: 'Pose-toi la question : est-ce que je raconte, je demande ou je m\'exclame ?'});
  }

  /* ---- genre : un / une (CP, CE1) ---- */
  const GEN = {table: 'une', chaise: 'une', fenêtre: 'une', maison: 'une', voiture: 'une', école: 'une', lune: 'une', étoile: 'une', fleur: 'une', porte: 'une', pomme: 'une', souris: 'une', livre: 'un', stylo: 'un', cahier: 'un', chapeau: 'un', arbre: 'un', tableau: 'un', soleil: 'un', nuage: 'un', jardin: 'un', crayon: 'un', château: 'un', bateau: 'un'};
  function gGenre(d){
    const w = pick(Object.keys(GEN)), a = GEN[w];
    return q('fr_genre', `Quel petit mot va devant : « ____ ${w} » ?`, a, ['un', 'une'], `On dit « ${a} ${w} ». ${a === 'une' ? 'Le mot est féminin.' : 'Le mot est masculin.'}`, {hint: 'Dis-le dans ta tête avec « le » ou « la » : ça t\'aide à entendre.'});
  }

  /* ---- pluriel (CE1+) ---- */
  const PL1 = [['chat', 'chats'], ['maison', 'maisons'], ['livre', 'livres'], ['fleur', 'fleurs'], ['arbre', 'arbres'], ['table', 'tables'], ['crayon', 'crayons'], ['étoile', 'étoiles'], ['lapin', 'lapins'], ['voiture', 'voitures']];
  const PL2 = [['bateau', 'bateaux', 'Les noms en -eau prennent un x au pluriel.'], ['gâteau', 'gâteaux', 'Les noms en -eau prennent un x au pluriel.'], ['château', 'châteaux', 'Les noms en -eau prennent un x au pluriel.'], ['oiseau', 'oiseaux', 'Les noms en -eau prennent un x au pluriel.'], ['cheval', 'chevaux', 'Beaucoup de noms en -al font -aux au pluriel.'], ['animal', 'animaux', 'Beaucoup de noms en -al font -aux au pluriel.'], ['journal', 'journaux', 'Beaucoup de noms en -al font -aux au pluriel.'], ['hôpital', 'hôpitaux', 'Beaucoup de noms en -al font -aux au pluriel.'], ['nez', 'nez', 'Les noms qui finissent par z ne changent pas au pluriel.'], ['souris', 'souris', 'Les noms qui finissent par s ne changent pas au pluriel.'], ['bijou', 'bijoux', 'Bijou fait partie des 7 mots en -ou qui prennent un x.'], ['genou', 'genoux', 'Genou fait partie des 7 mots en -ou qui prennent un x.'], ['caillou', 'cailloux', 'Caillou fait partie des 7 mots en -ou qui prennent un x.'], ['chou', 'choux', 'Chou fait partie des 7 mots en -ou qui prennent un x.']];
  function gPlur(d){
    const hard = d >= 3 && Math.random() < .7, [s, p, why] = hard ? pick(PL2) : [...pick(PL1), 'En général, on ajoute un s pour faire le pluriel.'];
    const wrong = [s + 's', s + 'x', s.replace(/al$/, 'als'), s.replace(/eau$/, 'eaus'), s, p + 's'].filter(x => x !== p);
    return q('fr_pluriel', `Quel est le pluriel de « ${s} » ?`, p, opts(p, wrong), `Le pluriel de « ${s} » s'écrit « ${p} ». ${why}`, {hint: 'Pense à la fin du mot : -s, -x, -aux ?'});
  }

  /* ---- homophones (CE1+) ---- */
  const HOM = [
    [2, 'a', 'à', 'Léo ____ un chien.', 'a', '« a » = verbe avoir. On peut dire « avait » : Léo avait un chien.'],
    [2, 'a', 'à', 'Je vais ____ l\'école.', 'à', '« à » est un petit mot de lieu. On ne peut pas dire « avait ».'],
    [2, 'a', 'à', 'Elle ____ mangé une pomme.', 'a', '« a » = verbe avoir. On peut dire « avait mangé ».'],
    [2, 'a', 'à', 'Nous allons ____ la piscine.', 'à', '« à » est un petit mot de lieu. On ne peut pas dire « avait ».'],
    [2, 'a', 'à', 'Il ____ très faim.', 'a', '« a » = verbe avoir. On peut dire « avait très faim ».'],
    [2, 'a', 'à', 'Tom joue ____ la balle.', 'à', '« à » est un petit mot. On ne peut pas dire « avait ».'],
    [2, 'et', 'est', 'Le ciel ____ bleu.', 'est', '« est » = verbe être. On peut dire « était » : le ciel était bleu.'],
    [2, 'et', 'est', 'Papa ____ maman sont là.', 'et', '« et » sert à relier. On ne peut pas dire « était ».'],
    [2, 'et', 'est', 'La soupe ____ chaude.', 'est', '« est » = verbe être. On peut dire « était chaude ».'],
    [2, 'et', 'est', 'Marie ____ Paul jouent.', 'et', '« et » sert à relier. On ne peut pas dire « était ».'],
    [3, 'on', 'ont', '____ va au parc.', 'On', '« on » peut se remplacer par « il ». Pas « avaient ».'],
    [3, 'on', 'ont', 'Les enfants ____ faim.', 'ont', '« ont » = verbe avoir. On peut dire « avaient faim ».'],
    [3, 'on', 'ont', 'Ils ____ un vélo.', 'ont', '« ont » = verbe avoir. On peut dire « avaient un vélo ».'],
    [3, 'on', 'ont', 'Demain, ____ joue ensemble.', 'on', '« on » peut se remplacer par « nous » ou « il ». Pas « avaient ».'],
    [3, 'son', 'sont', 'Il range ____ cartable.', 'son', '« son » est possessif : « son cartable » = le cartable à lui. On ne peut pas dire « étaient ».'],
    [3, 'son', 'sont', 'Les fleurs ____ belles.', 'sont', '« sont » = verbe être. On peut dire « étaient belles ».'],
    [3, 'son', 'sont', 'Ils ____ contents.', 'sont', '« sont » = verbe être. On peut dire « étaient contents ».'],
    [3, 'son', 'sont', 'Elle prend ____ manteau.', 'son', '« son » est possessif : « son manteau » = le manteau à elle.'],
    [4, 'ou', 'où', 'Veux-tu du thé ____ du café ?', 'ou', '« ou » veut dire « ou bien ». On peut dire « ou bien du café ».'],
    [4, 'ou', 'où', '____ est mon cartable ?', 'Où', '« où » parle d\'un lieu. Il porte un accent.'],
    [4, 'ou', 'où', 'La ville ____ j\'habite est grande.', 'où', '« où » parle d\'un lieu. Il porte un accent.'],
    [4, 'ou', 'où', 'Tu viens à pied ____ en vélo ?', 'ou', '« ou » veut dire « ou bien ».']];
  function gHomo(d){
    const [, A, B, s, a, why] = pick(HOM.filter(h => h[0] <= Math.max(d, 2)));
    return q('fr_homophones', `Complète : « ${s} »`, a, [A, B].map((x, i) => s.startsWith('____') ? x[0].toUpperCase() + x.slice(1) : x), `La bonne réponse est « ${a} ». ${why}`, {hint: 'Essaie de remplacer par un autre mot (avait, était, avaient, ou bien…).'});
  }

  /* ---- conjugaison (CE1+) : formes calculées par les règles ---- */
  const PRON = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
  const IRR = {
    'être': {pres: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], fut: ['serai', 'seras', 'sera', 'serons', 'serez', 'seront'], part: 'été'},
    'avoir': {pres: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], fut: ['aurai', 'auras', 'aura', 'aurons', 'aurez', 'auront'], part: 'eu'},
    'aller': {pres: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'], fut: ['irai', 'iras', 'ira', 'irons', 'irez', 'iront'], part: 'allé'},
    'faire': {pres: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'], fut: ['ferai', 'feras', 'fera', 'ferons', 'ferez', 'feront'], part: 'fait'}
  };
  const ER = ['chanter', 'jouer', 'regarder', 'parler', 'danser', 'chercher', 'donner', 'marcher', 'porter', 'travailler', 'écouter', 'dessiner'];
  const IR = ['finir', 'choisir', 'grandir', 'réussir'];
  function forms(v, t){
    if (IRR[v] && t !== 'pc') return IRR[v][t];
    const r = v.slice(0, -2);
    if (v.endsWith('er')){ if (t === 'pres') return ['e', 'es', 'e', 'ons', 'ez', 'ent'].map(e => r + e); if (t === 'fut') return ['ai', 'as', 'a', 'ons', 'ez', 'ont'].map(e => v + e); }
    if (v.endsWith('ir')){ if (t === 'pres') return ['is', 'is', 'it', 'issons', 'issez', 'issent'].map(e => r + e); if (t === 'fut') return ['ai', 'as', 'a', 'ons', 'ez', 'ont'].map(e => v + e); }
    return null;
  }
  const PART = v => IRR[v] ? IRR[v].part : v.endsWith('er') ? v.slice(0, -2) + 'é' : v.slice(0, -1);
  const AUX = ['ai', 'as', 'a', 'avons', 'avez', 'ont'];
  const TNAME = {pres: 'au présent', fut: 'au futur', pc: 'au passé composé'};
  function gConj(d){
    const t = d >= 4 && Math.random() < .35 ? 'pc' : d >= 3 && Math.random() < .4 ? 'fut' : 'pres';
    const verbs = d <= 2 ? ['être', 'avoir', ...ER.slice(0, 6)] : d === 3 ? ['être', 'avoir', 'aller', ...ER] : ['être', 'avoir', 'aller', 'faire', ...ER, ...IR];
    const v = t === 'pc' ? pick([...ER, ...IR]) : pick(verbs);
    let i = pick([1, 2, 3, 4, 5]); /* on évite « je » (j'ai, j'aime…) pour garder des phrases simples */
    let ans, wrongPool;
    if (t === 'pc'){ const p = PART(v); ans = `${AUX[i]} ${p}`; wrongPool = [`${AUX[(i + 1) % 6]} ${p}`, `${AUX[(i + 2) % 6]} ${p}`, `${AUX[i]} ${p.endsWith('é') ? v.slice(0, -2) + 'er' : p + 's'}`, `${AUX[(i + 3) % 6]} ${p}`]; }
    else { const f = forms(v, t); ans = f[i]; wrongPool = f.filter((_, j) => j !== i).concat([f[i] + 's', f[i].replace(/(ent|ons|ez)$/, '') + 'e']); }
    const label = t === 'pc' ? 'Hier, ' : t === 'fut' ? 'Demain, ' : '';
    const pr = PRON[i];
    return q('fr_conjugaison', `${label}${pr} ____ (${v}) — ${TNAME[t]}`, ans, opts(ans, wrongPool.filter(x => x !== ans)), `${t === 'pc' ? 'Au passé composé : avoir au présent + participe passé (« ' + PART(v) + ' »)' : 'Le verbe « ' + v + ' » ' + TNAME[t]}, avec « ${pr} » : <b>${pr} ${ans}</b>.`, {hint: `Cherche la terminaison qui va avec « ${pr} ».`});
  }

  /* ---- nature des mots (CM1+) ---- */
  const NAT = [
    ['Le chat dort.', 'chat', 'un nom', 'Le mot « chat » désigne un animal : c\'est un nom.'], ['Le chat dort.', 'dort', 'un verbe', '« dort » dit ce que fait le chat : c\'est un verbe (dormir).'], ['Le chat dort.', 'Le', 'un déterminant', '« Le » accompagne le nom « chat » : c\'est un déterminant.'],
    ['Un grand arbre pousse.', 'grand', 'un adjectif', '« grand » dit comment est l\'arbre : c\'est un adjectif.'], ['Un grand arbre pousse.', 'arbre', 'un nom', '« arbre » désigne une chose : c\'est un nom.'], ['Un grand arbre pousse.', 'pousse', 'un verbe', '« pousse » dit ce que fait l\'arbre : c\'est un verbe (pousser).'],
    ['Elle mange une pomme.', 'Elle', 'un pronom', '« Elle » remplace une personne : c\'est un pronom.'], ['Elle mange une pomme.', 'mange', 'un verbe', '« mange » est une action : c\'est un verbe (manger).'], ['Elle mange une pomme.', 'pomme', 'un nom', '« pomme » désigne un fruit : c\'est un nom.'],
    ['Les petits oiseaux chantent.', 'petits', 'un adjectif', '« petits » dit comment sont les oiseaux : c\'est un adjectif.'], ['Les petits oiseaux chantent.', 'Les', 'un déterminant', '« Les » accompagne le nom « oiseaux » : c\'est un déterminant.'], ['Les petits oiseaux chantent.', 'chantent', 'un verbe', '« chantent » est une action : c\'est un verbe (chanter).'],
    ['Nous lisons un livre rouge.', 'Nous', 'un pronom', '« Nous » remplace des personnes : c\'est un pronom.'], ['Nous lisons un livre rouge.', 'rouge', 'un adjectif', '« rouge » dit comment est le livre : c\'est un adjectif.'], ['Nous lisons un livre rouge.', 'livre', 'un nom', '« livre » désigne une chose : c\'est un nom.'],
    ['Ma sœur joue au ballon.', 'Ma', 'un déterminant', '« Ma » accompagne le nom « sœur » : c\'est un déterminant.'], ['Ma sœur joue au ballon.', 'sœur', 'un nom', '« sœur » désigne une personne : c\'est un nom.'], ['Ma sœur joue au ballon.', 'joue', 'un verbe', '« joue » est une action : c\'est un verbe (jouer).']];
  function gNature(d){
    const [s, w, a, why] = pick(NAT);
    return q('fr_nature', `Dans « ${s} », quelle est la nature du mot « ${w} » ?`, a, opts(a, ['un nom', 'un verbe', 'un adjectif', 'un déterminant', 'un pronom'], 3), why, {hint: 'Un verbe, on peut le conjuguer. Un nom, on peut mettre « le » ou « un » devant.'});
  }

  /* ---- contraires et synonymes (CE1+) ---- */
  const ANTO = [['grand', 'petit', 'T'], ['chaud', 'froid', 'C'], ['jour', 'nuit', 'J'], ['ouvrir', 'fermer', 'O'], ['monter', 'descendre', 'M'], ['rapide', 'lent', 'R'], ['heureux', 'triste', 'H'], ['début', 'fin', 'D'], ['lourd', 'léger', 'L'], ['plein', 'vide', 'P'], ['facile', 'difficile', 'F'], ['gentil', 'méchant', 'G'], ['beau', 'laid', 'B'], ['propre', 'sale', 'S'], ['riche', 'pauvre', 'I'], ['vrai', 'faux', 'V'], ['haut', 'bas', 'A']];
  function gAnto(d){
    const [w, a, g] = pick(ANTO), flip = Math.random() < .5, W = flip ? a : w, A = flip ? w : a;
    const pool = ANTO.filter(x => x[2] !== g && !(['T', 'A', 'L'].includes(g) && ['T', 'A', 'L'].includes(x[2]))).flatMap(x => [x[0], x[1]]);
    return q('fr_contraires', `Quel est le contraire de « ${W} » ?`, A, opts(A, pool), `Le contraire de « ${W} » est « ${A} ».`, {hint: 'Pense à une phrase avec le mot, puis à son opposé.'});
  }
  const SYN = [['joli', 'beau'], ['content', 'heureux'], ['voiture', 'auto'], ['bateau', 'navire'], ['commencer', 'débuter'], ['peur', 'crainte'], ['enfant', 'gamin'], ['maison', 'habitation']];
  function gSyn(d){
    const [w, s] = pick(SYN), pool = ['froid', 'nuit', 'fermer', 'lent', 'vide', 'sale', 'descendre', 'petit', 'fin'].filter(x => x !== s);
    return q('fr_synonymes', `Quel mot veut dire presque la même chose que « ${w} » ?`, s, opts(s, pool), `« ${w} » et « ${s} » sont des synonymes : ils ont presque le même sens.`, {hint: 'Un synonyme peut remplacer le mot dans la phrase.'});
  }

  /* ---- orthographe (CE2+) : bon mot parmi des erreurs classiques ---- */
  const ORT = [['maison', ['maizon', 'meson']], ['hiver', ['ivert', 'hivert']], ['éléphant', ['élephant', 'éléphan']], ['grenouille', ['grenouile', 'grenoulle']], ['fenêtre', ['fenetre', 'fenaître']], ['chocolat', ['chocolas', 'chocolât']], ['bibliothèque', ['bibliotèque', 'bibliothèke']], ['vacances', ['vacanses', 'vaccances']], ['difficile', ['dificile', 'difficille']], ['étoile', ['étoille', 'étoale']], ['magicien', ['magisien', 'majicien']], ['escalier', ['escalié', 'escallier']], ['bouteille', ['bouteile', 'boutaille']], ['légume', ['légum', 'léguhme']], ['ordinateur', ['ordinatteur', 'ordinateure']], ['oiseau', ['oisau', 'oiseaux'.replace('oiseaux', 'oizeau')]], ['chaussure', ['chosure', 'chaussur']], ['cerise', ['cerize', 'serise']], ['orange', ['orrange', 'orenge']], ['bonjour', ['bonjoure', 'bonjours'.replace('bonjours', 'bonjor')]]];
  function gOrtho(d){
    const [w, bad] = pick(ORT);
    return q('fr_orthographe', 'Quel mot est bien écrit ?', w, shuffle([w, ...bad]), `Le mot s'écrit « ${w} ». Retiens-le en le recopiant une fois, doucement.`, {hint: 'Ferme les yeux et « photographie » le mot dans ta tête.'});
  }

  /* ---- compréhension de petits textes (CP+) ---- */
  const LEC = [
    ['Léa a un chat noir. Il s\'appelle Nuage.', 'Comment s\'appelle le chat ?', 'Nuage', ['Nuage', 'Léa', 'Noir', 'Minou'], 'Le texte dit : « Il s\'appelle Nuage ».'],
    ['Léa a un chat noir. Il s\'appelle Nuage.', 'De quelle couleur est le chat ?', 'noir', ['noir', 'blanc', 'gris', 'roux'], 'Le texte dit : « un chat noir ».'],
    ['Tom mange une pomme rouge dans le jardin.', 'Où Tom mange-t-il sa pomme ?', 'dans le jardin', ['dans le jardin', 'à l\'école', 'dans la cuisine', 'au parc'], 'Le texte dit : « dans le jardin ».'],
    ['Tom mange une pomme rouge dans le jardin.', 'Que mange Tom ?', 'une pomme', ['une pomme', 'une poire', 'un gâteau', 'une orange'], 'Le texte dit : « Tom mange une pomme rouge ».'],
    ['Samedi, Inès va à la piscine avec son grand frère. Ils nagent pendant une heure.', 'Avec qui Inès va-t-elle à la piscine ?', 'avec son grand frère', ['avec son grand frère', 'avec sa maman', 'avec son chien', 'toute seule'], 'Le texte dit : « avec son grand frère ».'],
    ['Samedi, Inès va à la piscine avec son grand frère. Ils nagent pendant une heure.', 'Combien de temps nagent-ils ?', 'une heure', ['une heure', 'deux heures', 'dix minutes', 'une journée'], 'Le texte dit : « pendant une heure ».'],
    ['Le soir, Mamie raconte une histoire. Les enfants sont en pyjama et écoutent sans bruit.', 'Que fait Mamie le soir ?', 'Elle raconte une histoire.', ['Elle raconte une histoire.', 'Elle prépare le dîner.', 'Elle joue au ballon.', 'Elle dort.'], 'Le texte dit : « Mamie raconte une histoire ».'],
    ['Le soir, Mamie raconte une histoire. Les enfants sont en pyjama et écoutent sans bruit.', 'Comment sont habillés les enfants ?', 'en pyjama', ['en pyjama', 'en manteau', 'en maillot', 'en costume'], 'Le texte dit : « Les enfants sont en pyjama ».']];
  function gLecture(d){
    const [t, qu, a, ch, why] = pick(LEC);
    return q('fr_lecture', `${t} ${qu}`, a, shuffle(ch), why, {hint: 'Relis le texte : la réponse y est écrite.'});
  }

  const GENR = {fr_alphabet: gAlpha, fr_syllabes: gSyl, fr_ponctuation: gPonct, fr_genre: gGenre, fr_lecture: gLecture, fr_pluriel: gPlur, fr_homophones: gHomo, fr_conjugaison: gConj, fr_nature: gNature, fr_contraires: gAnto, fr_synonymes: gSyn, fr_orthographe: gOrtho};
  /* [id, icône, nom, niveau minimal (1=CP…5=CM2), explication courte] */
  const LIST = [
    ['fr_alphabet', '🔤', 'L\'alphabet', 1, 'Les lettres dans l\'ordre'], ['fr_syllabes', '👏', 'Les syllabes', 1, 'Compter les morceaux d\'un mot'], ['fr_ponctuation', '❗', 'La ponctuation', 1, 'Point, point d\'interrogation, d\'exclamation'],
    ['fr_genre', '🎀', 'Un ou une ?', 1, 'Le genre des noms'], ['fr_lecture', '📖', 'Lire et comprendre', 1, 'Petits textes et questions'], ['fr_contraires', '↔️', 'Les contraires', 2, 'Trouver l\'opposé'],
    ['fr_pluriel', '🐱', 'Le pluriel', 2, 'Un seul, plusieurs'], ['fr_homophones', '🎭', 'a / à, et / est…', 2, 'Les petits mots qui se ressemblent'], ['fr_conjugaison', '⏳', 'Conjugaison', 2, 'Présent, futur, passé composé'],
    ['fr_synonymes', '🟰', 'Les synonymes', 3, 'Des mots qui veulent dire pareil'], ['fr_orthographe', '✍️', 'Orthographe', 3, 'Bien écrire les mots'], ['fr_nature', '🧩', 'Nature des mots', 4, 'Nom, verbe, adjectif…']];
  const NAMES = {}, ICONS = {}; LIST.forEach(l => { NAMES[l[0]] = l[2]; ICONS[l[0]] = l[1]; });

  /* branchement sur le moteur existant */
  LIST.forEach(l => { CM.SKILLS.push(l[0]); CM.exo.SKILL_GEN[l[0]] = d => GENR[l[0]](Math.min(5, d)); });
  Object.assign(CM.SKILL_NAMES, NAMES); Object.assign(CM.SKILL_ICONS, ICONS);

  /* ---- écran : la Forêt des Mots ---- */
  let grade = null;
  const myGrade = p => grade || Math.max(1, Math.min(5, p.age - 5));
  CM.screens.mots = () => {
    const p = CM.store.P(); CM.scene.set('u0'); const g = myGrade(p);
    const cards = LIST.filter(l => l[3] <= g).map(l => { const s = p.skills[l[0]], n = s ? s.ok + s.half + s.ko : 0, pc = n ? Math.round((s.ok + s.half * .5) / n * 100) : null;
      return `<button class="skc" data-act="motsgo" data-s="${l[0]}"><span class="ge">${l[1]}</span><b>${esc(l[2])}</b><small>${esc(l[4])}</small>${pc != null ? `<i class="gs">${pc} % de réussite</i>` : '<i class="gs">À découvrir</i>'}</button>`; }).join('');
    return `<div class="topbar"><button class="icon" data-act="home" aria-label="Accueil">🏠</button><h1 class="h">📖 Forêt des Mots</h1></div>
      <div class="row"><div class="owl-sm">${owl('happy')}</div><div class="bubble">Choisis ta classe, puis un jeu de mots. Chaque réponse est corrigée avec une explication !</div></div>
      <div class="topics">${GRADES.map(x => `<button class="chip ${x[0] === g ? 'on' : ''}" data-act="motsgrade" data-g="${x[0]}">${x[1]}</button>`).join('')}</div>
      <div class="gridg">${cards}</div>
      <p class="sub">Les exercices viennent de listes vérifiées. Un parent peut relire les corrections : elles apparaissent après chaque réponse.</p>`;
  };
  CM.acts.motsgrade = t => { grade = +t.dataset.g; CM.go('mots'); };
  CM.acts.motsgo = t => CM.session.start({mode: 'free', topic: t.dataset.s, n: 10, d: myGrade(CM.store.P()), typed: false});
  CM.acts.gomots = () => CM.go('mots');
  return {LIST, GENR, GRADES};
})();
