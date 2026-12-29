/* CALCUL MAGIQUE 2 — étape 2c : Anglais, Géographie, Histoire, Logique, Atelier de dessin.
   Même principe que le français et les sciences : listes écrites à la main ou énoncés calculés, une seule bonne réponse, correction expliquée. */
CM.worlds = CM.worlds || [];
CM.royaumes = (() => {
  const mk = CM.exo.mk, GR = CM.mots.GRADES;
  const opts = (ans, pool, n = 3) => shuffle([ans, ...shuffle([...new Set(pool)].filter(x => x !== ans)).slice(0, n)]);
  const Q = (skill, txt, ans, choices, why, extra) => mk(Object.assign({skill, txt, say: txt, ans, choices, why, num: false}, extra || {}));
  const bankGen = (id, bank) => d => { const p = bank.filter(x => x[0] <= d && x[0] >= d - 2), s = p.length ? p : bank.filter(x => x[0] <= Math.max(d, 1)), it = pick(s.length ? s : bank);
    return Q(id, it[1], it[2], opts(it[2], it[3], 3), `La bonne réponse est « ${it[2]} ». ${it[4] || ''}`, {hint: 'Lis bien toutes les réponses avant de choisir.'}); };

  /* ================= ANGLAIS ================= */
  const EN = {
    couleurs: [[1, 'rouge', 'red'], [1, 'bleu', 'blue'], [1, 'vert', 'green'], [1, 'jaune', 'yellow'], [1, 'noir', 'black'], [1, 'blanc', 'white'], [2, 'rose', 'pink'], [2, 'orange', 'orange'], [2, 'violet', 'purple'], [2, 'marron', 'brown'], [3, 'gris', 'grey']],
    animaux: [[1, 'chat', 'cat'], [1, 'chien', 'dog'], [1, 'oiseau', 'bird'], [1, 'poisson', 'fish'], [2, 'cheval', 'horse'], [2, 'vache', 'cow'], [2, 'cochon', 'pig'], [2, 'lapin', 'rabbit'], [2, 'souris', 'mouse'], [2, 'canard', 'duck'], [3, 'mouton', 'sheep'], [3, 'singe', 'monkey'], [3, 'éléphant', 'elephant']],
    nombres: [[1, 'un', 'one'], [1, 'deux', 'two'], [1, 'trois', 'three'], [1, 'quatre', 'four'], [1, 'cinq', 'five'], [1, 'six', 'six'], [1, 'sept', 'seven'], [1, 'huit', 'eight'], [1, 'neuf', 'nine'], [1, 'dix', 'ten'], [3, 'onze', 'eleven'], [3, 'douze', 'twelve'], [3, 'quinze', 'fifteen'], [3, 'vingt', 'twenty']],
    famille: [[2, 'mère', 'mother'], [2, 'père', 'father'], [2, 'frère', 'brother'], [2, 'sœur', 'sister'], [2, 'bébé', 'baby'], [3, 'grand-mère', 'grandmother'], [3, 'grand-père', 'grandfather'], [3, 'ami', 'friend']],
    ecole: [[2, 'livre', 'book'], [2, 'crayon', 'pencil'], [2, 'stylo', 'pen'], [2, 'cartable', 'school bag'], [2, 'règle', 'ruler'], [3, 'chaise', 'chair'], [3, 'bureau', 'desk'], [3, 'professeur', 'teacher'], [3, 'classe', 'classroom']],
    nourriture: [[1, 'pomme', 'apple'], [1, 'pain', 'bread'], [1, 'lait', 'milk'], [1, 'eau', 'water'], [2, 'fromage', 'cheese'], [2, 'gâteau', 'cake'], [2, 'œuf', 'egg'], [2, 'banane', 'banana'], [3, 'riz', 'rice'], [3, 'poulet', 'chicken']],
    maison: [[2, 'maison', 'house'], [2, 'porte', 'door'], [2, 'fenêtre', 'window'], [3, 'chambre', 'bedroom'], [3, 'cuisine', 'kitchen'], [3, 'jardin', 'garden']],
    vetements: [[3, 'chapeau', 'hat'], [3, 'chaussures', 'shoes'], [3, 'manteau', 'coat'], [3, 'robe', 'dress'], [3, 'chaussettes', 'socks'], [3, 'chemise', 'shirt']],
    jours: [[2, 'lundi', 'Monday'], [2, 'mardi', 'Tuesday'], [2, 'mercredi', 'Wednesday'], [2, 'jeudi', 'Thursday'], [2, 'vendredi', 'Friday'], [2, 'samedi', 'Saturday'], [2, 'dimanche', 'Sunday']],
    mois: [[4, 'janvier', 'January'], [4, 'février', 'February'], [4, 'mars', 'March'], [4, 'avril', 'April'], [4, 'mai', 'May'], [4, 'juin', 'June'], [4, 'juillet', 'July'], [4, 'août', 'August'], [4, 'septembre', 'September'], [4, 'octobre', 'October'], [4, 'novembre', 'November'], [4, 'décembre', 'December']],
    meteo: [[3, 'ensoleillé', 'sunny'], [3, 'pluvieux', 'rainy'], [3, 'neigeux', 'snowy'], [3, 'venteux', 'windy'], [3, 'nuageux', 'cloudy']]
  };
  const ENALL = Object.entries(EN).flatMap(([g, l]) => l.map(x => ({g, lv: x[0], fr: x[1], en: x[2]})));
  function enPick(d){ const pool = ENALL.filter(x => x.lv <= Math.max(d, 1) && x.lv >= d - 3); const it = pick(pool.length ? pool : ENALL.filter(x => x.lv <= Math.max(d, 1))); return [it, ENALL.filter(x => x.g === it.g && x.fr !== it.fr)]; }
  function gEnVocab(d){
    const [it, same] = enPick(d), dir = Math.random() < .5;
    const near = same.length >= 3 ? same : same.concat(ENALL.filter(x => x.g !== it.g && x.lv <= Math.max(d, 1)));
    return dir ? Q('en_vocab', `Comment dit-on « ${it.fr} » en anglais ?`, it.en, opts(it.en, near.map(x => x.en)), `« ${it.fr} » se dit « ${it.en} » en anglais.`, {hint: 'Essaie de te rappeler la chanson ou l\'image du mot.'})
      : Q('en_vocab', `Que veut dire « ${it.en} » en français ?`, it.fr, opts(it.fr, near.map(x => x.fr)), `« ${it.en} » veut dire « ${it.fr} ».`, {hint: 'Dis le mot à voix haute : tu le reconnaîtras peut-être.'});
  }
  function gEnEcoute(d){
    const [it, same] = enPick(d), near = same.length >= 3 ? same : same.concat(ENALL.filter(x => x.g !== it.g && x.lv <= Math.max(d, 1)));
    return Q('en_ecoute', '🔊 Écoute (touche le haut-parleur) : quel mot entends-tu ?', it.en, opts(it.en, near.map(x => x.en)), `Le mot était « ${it.en} » (en français : « ${it.fr} »).`, {say: it.en, hint: 'Touche le haut-parleur 🔊 autant de fois que tu veux.'});
  }
  const PH = [
    [2, 'Comment dit-on « Bonjour » en anglais ?', 'Hello', ['Goodbye', 'Thank you', 'Please'], '« Hello » est la façon de dire bonjour.'],
    [2, 'Comment dit-on « Au revoir » en anglais ?', 'Goodbye', ['Hello', 'Please', 'Sorry'], '« Goodbye » veut dire au revoir.'],
    [2, 'Comment dit-on « Merci » en anglais ?', 'Thank you', ['Please', 'Hello', 'Sorry'], '« Thank you » veut dire merci.'],
    [2, 'Comment dit-on « S\'il te plaît » en anglais ?', 'Please', ['Thank you', 'Sorry', 'Goodbye'], '« Please » veut dire s\'il te plaît.'],
    [3, 'Comment dit-on « Bonne nuit » en anglais ?', 'Good night', ['Good morning', 'Good afternoon', 'Goodbye'], '« Good night » se dit avant d\'aller dormir.'],
    [3, 'Comment dit-on « Bonjour » (le matin) en anglais ?', 'Good morning', ['Good night', 'Good evening', 'Goodbye'], '« Good morning » se dit le matin.'],
    [3, 'Comment dit-on « Comment t\'appelles-tu ? » en anglais ?', 'What\'s your name?', ['How old are you?', 'How are you?', 'Where are you?'], '« What\'s your name? » demande le prénom.'],
    [3, 'Comment dit-on « Je m\'appelle Léa » en anglais ?', 'My name is Léa.', ['I am ten.', 'I like Léa.', 'You are Léa.'], '« My name is… » sert à se présenter.'],
    [3, 'Comment dit-on « Comment vas-tu ? » en anglais ?', 'How are you?', ['What\'s your name?', 'How old are you?', 'Where are you?'], '« How are you? » demande comment ça va.'],
    [4, 'Comment dit-on « J\'ai dix ans » en anglais ?', 'I am ten years old.', ['I have ten years.', 'I am ten year.', 'My age is ten years old have.'], 'En anglais on dit « I am ten years old » (verbe être), pas « avoir ».'],
    [4, 'Comment dit-on « J\'aime les pommes » en anglais ?', 'I like apples.', ['I am apples.', 'I apples like.', 'Me like apple.'], '« I like… » veut dire j\'aime…'],
    [5, 'Que veut dire « Where is the school? » ?', 'Où est l\'école ?', ['Quelle est l\'école ?', 'Qui est à l\'école ?', 'Quand est l\'école ?'], '« Where » veut dire « où ».']
  ];
  const SUBJ = [['I', 'am'], ['You', 'are'], ['He', 'is'], ['She', 'is'], ['It', 'is'], ['We', 'are'], ['They', 'are']], ADJ = ['happy', 'tired', 'hungry', 'ready'];
  function gEnGram(d){
    const [s, v] = pick(SUBJ), adj = pick(ADJ);
    return Q('en_phrases', `Complète : « ${s} ____ ${adj}. »`, v, ['am', 'is', 'are'], `Avec « ${s} », on écrit « ${v} » : ${s} ${v} ${adj}.`, {hint: 'I → am ; he, she, it → is ; you, we, they → are.'});
  }
  const gEnPhrases = d => (d >= 4 && Math.random() < .35) ? gEnGram(d) : bankGen('en_phrases', PH)(d);

  /* ================= LOGIQUE ================= */
  const SHAPES = ['🔴', '🟢', '🔵', '🟡', '⭐', '🌙', '🍎', '🐟', '🌸', '🔺'];
  function gSuite(d){
    const t = pick(d <= 2 ? ['add'] : d <= 3 ? ['add', 'sub', 'mul'] : ['add', 'sub', 'mul', 'carre', 'alt']);
    let seq, ans, why;
    if (t === 'add'){ const st = R(1, 3 + d * 2), a = R(0, 10 + d * 5), k = d <= 2 ? 5 : 6; seq = Array.from({length: k}, (_, i) => a + st * i); ans = seq.pop(); why = `On ajoute ${st} à chaque fois.`; }
    else if (t === 'sub'){ const st = R(2, 3 + d), a = R(40, 90); seq = Array.from({length: 6}, (_, i) => a - st * i); ans = seq.pop(); why = `On enlève ${st} à chaque fois.`; }
    else if (t === 'mul'){ const m = pick([2, 3]), a = pick([1, 2, 3]); seq = Array.from({length: 5}, (_, i) => a * m ** i); ans = seq.pop(); why = `On multiplie par ${m} à chaque fois.`; }
    else if (t === 'carre'){ seq = [1, 2, 3, 4, 5, 6].map(i => i * i); ans = seq.pop(); why = 'Ce sont les carrés : 1×1, 2×2, 3×3, 4×4, 5×5, 6×6.'; }
    else { const a = R(1, 9), c = R(3, 9), b = R(1, c - 1); /* alternance : +c puis -b (toujours positive) */ let seq0 = [a]; seq = seq0; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? c : -b)); ans = seq.pop(); why = `On ajoute ${c}, puis on enlève ${b}, et on recommence.`; }
    return Q('lg_suites', `Quel nombre continue la suite ? ${seq.join(', ')}, …`, String(ans), null, `${why} Le nombre suivant est ${ans}.`, {num: true, hint: 'Regarde de combien on passe d\'un nombre au suivant.'});
  }
  function gMotif(d){
    const n = d <= 2 ? 2 : d <= 4 ? 3 : 4, base = shuffle(SHAPES).slice(0, n), len = n * 2 + R(1, n - 1 || 1), seq = Array.from({length: len + 1}, (_, i) => base[i % n]), ans = seq.pop();
    return Q('lg_motifs', `Quelle image continue ? ${seq.join(' ')} …`, ans, opts(ans, SHAPES), `Le motif ${base.join(' ')} se répète. L\'image suivante est ${ans}.`, {hint: 'Cherche le petit groupe d\'images qui revient.'});
  }
  const INTRUS = [
    [['pomme', 'poire', 'banane', 'cerise'], 'carotte', 'La carotte est un légume ; les autres sont des fruits.'], [['chien', 'chat', 'lapin', 'cheval'], 'voiture', 'La voiture n\'est pas un animal.'],
    [['rouge', 'bleu', 'vert', 'jaune'], 'table', 'La table n\'est pas une couleur.'], [['vélo', 'train', 'avion', 'bateau'], 'fromage', 'Le fromage n\'est pas un moyen de transport.'],
    [['crayon', 'stylo', 'gomme', 'règle'], 'pomme', 'La pomme n\'est pas un objet d\'école.'], [['lundi', 'mardi', 'jeudi', 'samedi'], 'avril', 'Avril est un mois ; les autres sont des jours.'],
    [['chaise', 'table', 'lit', 'armoire'], 'banane', 'La banane n\'est pas un meuble.'], [['soleil', 'lune', 'étoile', 'planète'], 'tomate', 'La tomate n\'est pas dans le ciel.'],
    [['2', '4', '6', '8'], '7', 'Le 7 est impair ; les autres nombres sont pairs.'], [['3', '5', '7', '9'], '8', 'Le 8 est pair ; les autres nombres sont impairs.'], [['oiseau', 'avion', 'papillon', 'abeille'], 'poisson', 'Le poisson ne vole pas ; les autres volent.'],
    [['rose', 'tulipe', 'marguerite', 'violette'], 'sapin', 'Le sapin est un arbre ; les autres sont des fleurs.']];
  function gIntrus(d){ const [g, o, w] = pick(INTRUS); return Q('lg_intrus', 'Trouve l\'intrus : lequel n\'est pas comme les autres ?', o, shuffle([...g.slice(0, 3), o]), w, {hint: 'Cherche ce que 3 mots ont en commun.'}); }
  const ANA = [['chat', 'chaton', 'chien', 'chiot'], ['vache', 'veau', 'cheval', 'poulain'], ['poule', 'poussin', 'chèvre', 'chevreau'], ['jour', 'nuit', 'été', 'hiver'], ['main', 'gant', 'pied', 'chaussette'], ['oiseau', 'nid', 'abeille', 'ruche'], ['œil', 'voir', 'oreille', 'entendre'], ['chaud', 'froid', 'grand', 'petit'], ['livre', 'lire', 'chanson', 'écouter'], ['peintre', 'pinceau', 'écrivain', 'stylo']];
  function gAnalogie(d){ const [a, b, c, e] = pick(ANA), pool = ANA.map(x => x[3]).concat(ANA.map(x => x[1])); return Q('lg_analogies', `« ${a} » est à « ${b} » comme « ${c} » est à…`, e, opts(e, pool), `Le lien entre « ${a} » et « ${b} » est le même qu'entre « ${c} » et « ${e} ».`, {hint: 'Trouve d\'abord le lien entre les deux premiers mots.'}); }
  const NOMS = ['Léo', 'Mia', 'Sam', 'Zoé', 'Noé', 'Lina', 'Tom', 'Emma'];
  function gDeduction(d){
    const [a, b, c] = shuffle(NOMS).slice(0, 3), big = Math.random() < .5;
    const w = big ? 'grand' : 'petit', sup = big ? 'plus grand' : 'plus petit'; const who = big ? a : a;
    return Q('lg_deduction', `${a} est ${sup} que ${b}. ${b} est ${sup} que ${c}. Qui est le ${big ? 'plus grand' : 'plus petit'} ?`, a, shuffle([a, b, c]), `${a} > ${b} > ${c} (${sup}). Donc le ${big ? 'plus grand' : 'plus petit'} est ${a}.`, {hint: 'Range les trois prénoms du plus grand au plus petit.'});
  }
  const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  function gCalendrier(d){
    const i = R(0, 6), n = R(2, d >= 4 ? 10 : 5), fwd = Math.random() < .7, ans = JOURS[((i + (fwd ? n : -n)) % 7 + 7) % 7];
    return Q('lg_calendrier', `Aujourd'hui, c'est ${JOURS[i]}. Quel jour ${fwd ? 'sera-t-on dans' : 'était-on il y a'} ${n} jours ?`, ans, opts(ans, JOURS), `On avance${fwd ? '' : ' (en arrière)'} de ${n} jours à partir de ${JOURS[i]} : on arrive ${ans}.`, {hint: 'Compte les jours sur tes doigts à partir d\'aujourd\'hui.'});
  }

  /* ================= GÉOGRAPHIE ================= */
  const CAP = [[2, 'la France', 'Paris'], [2, 'l\'Espagne', 'Madrid'], [2, 'l\'Italie', 'Rome'], [2, 'l\'Allemagne', 'Berlin'], [2, 'le Royaume-Uni', 'Londres'], [3, 'le Portugal', 'Lisbonne'], [3, 'la Belgique', 'Bruxelles'], [3, 'la Suisse', 'Berne'], [3, 'la Grèce', 'Athènes'], [3, 'les Pays-Bas', 'Amsterdam'], [4, 'l\'Autriche', 'Vienne'], [4, 'l\'Irlande', 'Dublin'], [4, 'la Pologne', 'Varsovie'], [4, 'la Suède', 'Stockholm'], [4, 'la Norvège', 'Oslo'], [4, 'le Danemark', 'Copenhague'], [4, 'le Maroc', 'Rabat'], [4, 'l\'Algérie', 'Alger'], [4, 'la Tunisie', 'Tunis'], [4, 'l\'Égypte', 'Le Caire'], [4, 'le Japon', 'Tokyo'], [5, 'la Chine', 'Pékin'], [5, 'l\'Inde', 'New Delhi'], [5, 'le Brésil', 'Brasilia'], [5, 'le Canada', 'Ottawa'], [5, 'les États-Unis', 'Washington'], [5, 'le Mexique', 'Mexico'], [5, 'l\'Argentine', 'Buenos Aires'], [5, 'l\'Australie', 'Canberra'], [5, 'la Russie', 'Moscou'], [5, 'la Turquie', 'Ankara']];
  function gCapitales(d){
    const pool = CAP.filter(x => x[0] <= d && x[0] >= d - 2), [, p, c] = pick(pool.length ? pool : CAP.filter(x => x[0] <= Math.max(d, 2)));
    return Q('geo_capitales', `Quelle est la capitale de ${p} ?`, c, opts(c, CAP.filter(x => x[0] <= Math.max(d, 2)).map(x => x[2])), `La capitale de ${p} est ${c}.`, {hint: 'Pense à une ville célèbre de ce pays.'});
  }
  const GEO = [
    [1, 'Dans quel pays vit-on si on habite à Paris ?', 'la France', ['l\'Italie', 'le Japon', 'le Brésil'], 'Paris est la capitale de la France.'],
    [1, 'Quel océan borde l\'ouest de la France ?', 'l\'océan Atlantique', ['l\'océan Pacifique', 'l\'océan Indien', 'l\'océan Arctique'], 'La côte ouest de la France donne sur l\'océan Atlantique.'],
    [1, 'Quelle mer borde le sud de la France ?', 'la mer Méditerranée', ['la mer Baltique', 'la mer Rouge', 'la mer Noire'], 'Marseille et Nice sont au bord de la Méditerranée.'],
    [2, 'Combien y a-t-il de continents ?', '7', ['3', '5', '10'], 'Les 7 continents : Afrique, Amérique du Nord, Amérique du Sud, Antarctique, Asie, Europe, Océanie.'],
    [2, 'Sur quel continent se trouve la France ?', 'l\'Europe', ['l\'Asie', 'l\'Afrique', 'l\'Océanie'], 'La France est en Europe.'],
    [2, 'Quel fleuve traverse Paris ?', 'la Seine', ['la Loire', 'le Rhône', 'la Garonne'], 'La Seine traverse Paris.'],
    [2, 'Quel est le plus long fleuve de France ?', 'la Loire', ['la Seine', 'le Rhône', 'la Garonne'], 'La Loire mesure environ 1 000 km.'],
    [2, 'Dans quelle ville se trouve la tour Eiffel ?', 'Paris', ['Lyon', 'Marseille', 'Bordeaux'], 'La tour Eiffel est à Paris.'],
    [3, 'Quelle chaîne de montagnes sépare la France et l\'Espagne ?', 'les Pyrénées', ['les Alpes', 'les Vosges', 'le Jura'], 'Les Pyrénées forment la frontière sud-ouest de la France.'],
    [3, 'Quelle est la plus haute montagne d\'Europe de l\'Ouest, en France ?', 'le Mont Blanc', ['le Puy de Dôme', 'le Ballon d\'Alsace', 'le mont Ventoux'], 'Le Mont Blanc, dans les Alpes, est à environ 4 800 m.'],
    [3, 'Quel pays touche la France ?', 'l\'Espagne', ['le Portugal', 'l\'Autriche', 'la Pologne'], 'La France touche notamment l\'Espagne, la Belgique, l\'Allemagne, la Suisse et l\'Italie.'],
    [3, 'Combien y a-t-il d\'océans sur Terre ?', '5', ['2', '3', '7'], 'Pacifique, Atlantique, Indien, Arctique et Austral.'],
    [3, 'Quel est le plus grand océan ?', 'l\'océan Pacifique', ['l\'océan Atlantique', 'l\'océan Indien', 'l\'océan Arctique'], 'Le Pacifique est le plus grand océan.'],
    [3, 'Quelle ville française est au bord du Rhône et de la Saône ?', 'Lyon', ['Rennes', 'Lille', 'Strasbourg'], 'Lyon est au confluent du Rhône et de la Saône.'],
    [4, 'Quelle est la capitale de la Bretagne ?', 'Rennes', ['Nantes', 'Brest', 'Lorient'], 'Rennes est la capitale de la région Bretagne.'],
    [4, 'Combien la France métropolitaine compte-t-elle de régions ?', '13', ['5', '22', '50'], 'Depuis 2016, la France métropolitaine a 13 régions.'],
    [4, 'Quel fleuve traverse Toulouse et Bordeaux ?', 'la Garonne', ['la Seine', 'la Loire', 'le Rhin'], 'La Garonne coule à Toulouse puis à Bordeaux.'],
    [4, 'Quelle ville est la capitale de l\'Alsace ?', 'Strasbourg', ['Lille', 'Rouen', 'Nice'], 'Strasbourg est la grande ville d\'Alsace.'],
    [4, 'Quel est le plus grand désert chaud du monde ?', 'le Sahara', ['le Gobi', 'l\'Atacama', 'le Kalahari'], 'Le Sahara est en Afrique du Nord.'],
    [5, 'Quel est le plus haut sommet du monde ?', 'l\'Everest', ['le Mont Blanc', 'le Kilimandjaro', 'l\'Aconcagua'], 'L\'Everest (Himalaya) culmine à environ 8 850 m.'],
    [5, 'Quel est le plus long fleuve d\'Europe ?', 'la Volga', ['la Seine', 'le Danube', 'le Rhin'], 'La Volga, en Russie, est le plus long fleuve d\'Europe.'],
    [5, 'Quel continent est le plus peuplé ?', 'l\'Asie', ['l\'Europe', 'l\'Afrique', 'l\'Amérique du Sud'], 'Plus de la moitié des humains vivent en Asie.']
  ];

  /* ================= HISTOIRE ================= */
  const HIS = [
    [1, 'Comment s\'appelle la période avant l\'invention de l\'écriture ?', 'la Préhistoire', ['le Moyen Âge', 'l\'Antiquité', 'les Temps modernes'], 'La Préhistoire commence avec les premiers humains et finit avec l\'écriture.'],
    [1, 'Quelle découverte a changé la vie des hommes préhistoriques ?', 'la maîtrise du feu', ['la télévision', 'l\'avion', 'l\'imprimerie'], 'Le feu servait à se chauffer, s\'éclairer et cuire les aliments.'],
    [1, 'Que trouve-t-on dans la grotte de Lascaux ?', 'des peintures préhistoriques', ['des pyramides', 'des châteaux forts', 'des armures'], 'La grotte de Lascaux, en Dordogne, est ornée de peintures vieilles de milliers d\'années.'],
    [2, 'Dans quel pays les pharaons ont-ils construit des pyramides ?', 'l\'Égypte', ['la France', 'le Japon', 'le Canada'], 'Les pyramides de Gizeh sont en Égypte.'],
    [2, 'Comment s\'appelle l\'écriture des anciens Égyptiens ?', 'les hiéroglyphes', ['l\'alphabet latin', 'le braille', 'le morse'], 'Les hiéroglyphes sont des dessins qui représentent des mots et des sons.'],
    [2, 'Comment s\'appelle le roi de l\'Égypte ancienne ?', 'le pharaon', ['l\'empereur', 'le sultan', 'le chevalier'], 'Le pharaon dirigeait l\'Égypte.'],
    [2, 'Qui habitait dans un château fort au Moyen Âge ?', 'le seigneur et sa famille', ['les astronautes', 'les pharaons', 'les hommes préhistoriques'], 'Le château fort protégeait le seigneur et ses habitants.'],
    [2, 'Comment s\'appelle le soldat à cheval du Moyen Âge ?', 'le chevalier', ['le gladiateur', 'le pharaon', 'le pirate'], 'Le chevalier portait une armure.'],
    [3, 'Quel peuple vivait en Gaule avant les Romains ?', 'les Gaulois', ['les Vikings', 'les Aztèques', 'les Égyptiens'], 'Les Gaulois étaient nos ancêtres celtes.'],
    [3, 'Quel chef gaulois a affronté Jules César à Alésia ?', 'Vercingétorix', ['Charlemagne', 'Clovis', 'Napoléon'], 'Vercingétorix a été vaincu à Alésia en 52 avant J.-C.'],
    [3, 'Dans quelle ville se trouve le Colisée, un grand amphithéâtre romain ?', 'Rome', ['Athènes', 'Paris', 'Le Caire'], 'Le Colisée est à Rome.'],
    [3, 'Dans quel pays les Jeux olympiques sont-ils nés ?', 'la Grèce', ['l\'Égypte', 'la France', 'les États-Unis'], 'Les Jeux olympiques antiques avaient lieu à Olympie, en Grèce.'],
    [4, 'Qui a été couronné empereur en l\'an 800 ?', 'Charlemagne', ['Louis XIV', 'Napoléon', 'Clovis'], 'Charlemagne est couronné empereur à Noël de l\'an 800.'],
    [4, 'Quelle héroïne a aidé le roi Charles VII pendant la guerre de Cent Ans ?', 'Jeanne d\'Arc', ['Cléopâtre', 'Marie Curie', 'Aliénor'], 'Jeanne d\'Arc a délivré Orléans en 1429.'],
    [4, 'Quel explorateur est arrivé en Amérique en 1492 ?', 'Christophe Colomb', ['Vasco de Gama', 'Charlemagne', 'Napoléon'], 'Christophe Colomb a atteint l\'Amérique en 1492.'],
    [4, 'Quel roi de France était surnommé le Roi-Soleil ?', 'Louis XIV', ['Louis XVI', 'Charlemagne', 'Henri IV'], 'Louis XIV a fait construire le château de Versailles.'],
    [4, 'Quel château Louis XIV a-t-il fait agrandir pour y vivre ?', 'le château de Versailles', ['le château de Chambord', 'le Louvre', 'le Mont-Saint-Michel'], 'Louis XIV s\'est installé à Versailles.'],
    [5, 'En quelle année a eu lieu la Révolution française ?', '1789', ['1492', '1914', '1969'], 'La Révolution commence en 1789.'],
    [5, 'Quel événement est célébré le 14 juillet en France ?', 'la prise de la Bastille', ['la fin de la guerre de 1945', 'la naissance de Napoléon', 'le sacre de Charlemagne'], 'Le 14 juillet 1789, le peuple de Paris prend la Bastille.'],
    [5, 'Qui est devenu empereur des Français en 1804 ?', 'Napoléon Bonaparte', ['Louis XIV', 'Charlemagne', 'Clovis'], 'Napoléon Ier est sacré empereur en 1804.'],
    [5, 'Quelle guerre a duré de 1914 à 1918 ?', 'la Première Guerre mondiale', ['la guerre de Cent Ans', 'la Seconde Guerre mondiale', 'la Révolution'], 'Elle s\'est terminée par l\'armistice du 11 novembre 1918.'],
    [5, 'Quel savant a mis au point un vaccin contre la rage en 1885 ?', 'Louis Pasteur', ['Marie Curie', 'Isaac Newton', 'Léonard de Vinci'], 'Louis Pasteur a mis au point le vaccin contre la rage.'],
    [5, 'Qui a posé le premier pied sur la Lune en 1969 ?', 'Neil Armstrong', ['Yuri Gagarine', 'Thomas Pesquet', 'Christophe Colomb'], 'Neil Armstrong a marché sur la Lune le 21 juillet 1969.']
  ];
  const FR = [[-52, 'la bataille d\'Alésia', 3], [800, 'le couronnement de Charlemagne', 4], [1431, 'la mort de Jeanne d\'Arc', 4], [1492, 'l\'arrivée de Colomb en Amérique', 4], [1643, 'le début du règne de Louis XIV', 4], [1789, 'la prise de la Bastille', 5], [1804, 'le sacre de Napoléon', 5], [1889, 'l\'inauguration de la tour Eiffel', 5], [1914, 'le début de la Première Guerre mondiale', 5], [1945, 'la fin de la Seconde Guerre mondiale', 5], [1969, 'les premiers pas sur la Lune', 5]];
  function gFrise(d){
    const pool = FR.filter(x => x[2] <= Math.max(d, 4)); let a, b; do { a = pick(pool); b = pick(pool); } while (a === b || Math.abs(a[0] - b[0]) < 150);
    const first = a[0] < b[0] ? a : b, second = first === a ? b : a, y = x => x[0] < 0 ? `${-x[0]} av. J.-C.` : String(x[0]);
    return Q('his_frise', 'Sur la frise du temps, quel événement est arrivé en premier ?', first[1], shuffle([first[1], second[1]]), `${first[1]} (${y(first)}) a eu lieu avant ${second[1]} (${y(second)}).`, {hint: 'Pense aux grandes périodes : Antiquité, Moyen Âge, Temps modernes…'});
  }
  const gHistoire = d => Math.random() < .25 && d >= 3 ? gFrise(d) : bankGen('his_questions', HIS)(d);

  const LISTS = {
    anglais: {act: 'goanglais', scene: 'u3', icon: '🇬🇧', title: 'Îles de l\'Anglais', sub: 'CP au CM2 · vocabulaire, écoute, phrases', c: ['#d6336c', '#7a1f4a'], note: 'L\'écoute utilise la voix anglaise du téléphone, si elle est installée. Sinon, elle peut être lue avec une voix française : demande à un adulte de vérifier.',
      list: [['en_vocab', '🔤', 'Les mots', 1, 'Couleurs, animaux, nombres, famille…'], ['en_ecoute', '🎧', 'J\'écoute', 1, 'Reconnaître un mot entendu'], ['en_phrases', '💬', 'Les phrases', 2, 'Saluer, se présenter, I am / he is']], gens: {en_vocab: gEnVocab, en_ecoute: gEnEcoute, en_phrases: gEnPhrases}},
    geo: {act: 'gogeo', scene: 'u2', icon: '🌍', title: 'Continent des Explorateurs', sub: 'CP au CM2 · France, monde, capitales', c: ['#1f8f6a', '#0e4b3a'], note: 'Les questions viennent de listes écrites à la main (faits scolaires courants).',
      list: [['geo_capitales', '🏛️', 'Les capitales', 2, 'Pays et capitales'], ['geo_questions', '🗺️', 'La France et le monde', 1, 'Fleuves, montagnes, océans, villes']], gens: {geo_capitales: gCapitales, geo_questions: bankGen('geo_questions', GEO)}},
    histoire: {act: 'gohistoire', scene: 'u1', icon: '🏺', title: 'Royaume des Histoires', sub: 'CP au CM2 · de la Préhistoire à aujourd\'hui', c: ['#b9772e', '#5c3510'], note: 'Les dates et les faits viennent de listes écrites à la main (programme d\'histoire de l\'école).',
      list: [['his_questions', '📜', 'Personnages et époques', 1, 'Préhistoire, Antiquité, Moyen Âge…']], gens: {his_questions: gHistoire}},
    logique: {act: 'gologique', scene: 'u0', icon: '🧩', title: 'Vallée des Énigmes', sub: 'CP au CM2 · suites, intrus, déductions', c: ['#7b4bd9', '#2e1a73'], note: 'Les énoncés sont créés par le programme et vérifiés par calcul.',
      list: [['lg_suites', '🔢', 'Suites de nombres', 1, 'Quel nombre continue ?'], ['lg_motifs', '🔷', 'Suites d\'images', 1, 'Quel motif continue ?'], ['lg_intrus', '🕵️', 'L\'intrus', 1, 'Trouver ce qui ne va pas'], ['lg_analogies', '🔗', 'Analogies', 3, 'A est à B comme C est à ?'], ['lg_deduction', '🧠', 'Déduction', 2, 'Qui est le plus grand ?'], ['lg_calendrier', '📅', 'Les jours', 2, 'Quel jour sera-t-on ?']],
      gens: {lg_suites: gSuite, lg_motifs: gMotif, lg_intrus: gIntrus, lg_analogies: gAnalogie, lg_deduction: gDeduction, lg_calendrier: gCalendrier}}
  };
  Object.entries(LISTS).forEach(([key, K]) => {
    const names = {}, icons = {};
    K.list.forEach(l => { names[l[0]] = l[2]; icons[l[0]] = l[1]; CM.SKILLS.push(l[0]); CM.exo.SKILL_GEN[l[0]] = d => K.gens[l[0]](Math.min(5, d)); });
    Object.assign(CM.SKILL_NAMES, names); Object.assign(CM.SKILL_ICONS, icons);
    let grade = null; const myGrade = p => grade || Math.max(1, Math.min(5, p.age - 5));
    CM.screens[key] = () => {
      const p = CM.store.P(); CM.scene.set(K.scene); const g = myGrade(p);
      const cards = K.list.filter(l => l[3] <= g).map(l => { const s = p.skills[l[0]], n = s ? s.ok + s.half + s.ko : 0, pc = n ? Math.round((s.ok + s.half * .5) / n * 100) : null;
        return `<button class="skc" data-act="${key}go" data-s="${l[0]}"><span class="ge">${l[1]}</span><b>${esc(l[2])}</b><small>${esc(l[4])}</small>${pc != null ? `<i class="gs">${pc} % de réussite</i>` : '<i class="gs">À découvrir</i>'}</button>`; }).join('');
      return `<div class="topbar"><button class="icon" data-act="home" aria-label="Accueil">🏠</button><h1 class="h">${K.icon} ${esc(K.title)}</h1></div>
        <div class="row"><div class="owl-sm">${owl('happy')}</div><div class="bubble">Choisis ta classe, puis un jeu. Chaque réponse est expliquée !</div></div>
        <div class="topics">${GR.map(x => `<button class="chip ${x[0] === g ? 'on' : ''}" data-act="${key}grade" data-g="${x[0]}">${x[1]}</button>`).join('')}</div><div class="gridg">${cards}</div><p class="sub">${esc(K.note)}</p>`;
    };
    CM.acts[key + 'grade'] = t => { grade = +t.dataset.g; CM.go(key); };
    CM.acts[key + 'go'] = t => CM.session.start({mode: 'free', topic: t.dataset.s, n: 10, d: myGrade(CM.store.P()), typed: t.dataset.s === 'lg_suites'});
    CM.acts[K.act] = () => CM.go(key);
    CM.worlds.push({act: K.act, icon: K.icon, name: K.title, sub: K.sub, c1: K.c[0], c2: K.c[1]});
  });

  /* ================= ATELIER DE DESSIN (arts) ================= */
  const COL = ['#1d1d1f', '#ffffff', '#ff4d4d', '#ff9f1c', '#ffd23f', '#2bd48a', '#2aa7e6', '#7a5cff', '#ff5fa8', '#8b5a2b'];
  let pen = {c: '#7a5cff', s: 8, eraser: false}, hist = [];
  CM.screens.atelier = () => {
    CM.scene.set('home');
    return {html: `<div class="topbar"><button class="icon" data-act="home" aria-label="Accueil">🏠</button><h1 class="h">🎨 Atelier de dessin</h1></div>
      <canvas id="cv" class="drawcv" width="640" height="640" aria-label="Zone de dessin"></canvas>
      <div class="pal">${COL.map(c => `<button class="sw2 ${c === pen.c && !pen.eraser ? 'on' : ''}" data-act="acol" data-c="${c}" style="background:${c}" aria-label="Couleur ${c}"></button>`).join('')}</div>
      <div class="rbtns"><button class="btn alt" data-act="asize" data-s="4">Fin</button><button class="btn alt" data-act="asize" data-s="10">Moyen</button><button class="btn alt" data-act="asize" data-s="24">Gros</button><button class="btn alt" data-act="aeraser">🧽 Gomme</button><button class="btn alt" data-act="aundo">↶ Annuler</button><button class="btn alt" data-act="aclear">🗑️ Tout effacer</button><button class="btn gold" data-act="asave">💾 Enregistrer l'image</button></div>
      <p class="sub">Tes dessins restent sur ce téléphone. « Enregistrer » crée une image dans tes Téléchargements.</p>`,
      after: () => {
        const cv = $('#cv'), cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, 640, 640); cx.lineCap = cx.lineJoin = 'round'; hist = [];
        let drawing = false, last = null;
        const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 640 / r.height]; };
        const line = (a, b) => { cx.strokeStyle = pen.eraser ? '#fff' : pen.c; cx.lineWidth = pen.s; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); };
        cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); hist.push(cx.getImageData(0, 0, 640, 640)); if (hist.length > 12) hist.shift(); drawing = true; last = pos(e); line(last, [last[0] + .01, last[1] + .01]); });
        cv.addEventListener('pointermove', e => { if (!drawing) return; e.preventDefault(); const p = pos(e); line(last, p); last = p; });
        const end = () => { drawing = false; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
        CM.acts.aundo = () => { const h = hist.pop(); if (h) cx.putImageData(h, 0, 0); };
        CM.acts.aclear = async () => { if (await CM.confirm('Effacer tout le dessin ?', 'Oui, effacer', 'Non')){ hist.push(cx.getImageData(0, 0, 640, 640)); cx.fillStyle = '#fff'; cx.fillRect(0, 0, 640, 640); } };
        CM.acts.asave = () => { cv.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'dessin-' + todayStr() + '.png'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); CM.toast('Image enregistrée ✔'); CM.rewards && 0; }, 'image/png'); };
      }};
  };
  CM.acts.acol = t => { pen.c = t.dataset.c; pen.eraser = false; $$('.sw2').forEach(b => b.classList.toggle('on', b.dataset.c === pen.c)); };
  CM.acts.asize = t => { pen.s = +t.dataset.s; };
  CM.acts.aeraser = () => { pen.eraser = true; $$('.sw2').forEach(b => b.classList.remove('on')); };
  CM.acts.goatelier = () => CM.go('atelier');
  CM.worlds.push({act: 'goatelier', icon: '🎨', name: 'Royaume de la Créativité', sub: 'Dessin libre · enregistre tes images', c1: '#e8590c', c2: '#862e9c'});
  return {EN, LISTS};
})();
CM.langOf = q => (q && q.skill === 'en_ecoute') ? 'en' : 'fr';
