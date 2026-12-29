/* CALCUL MAGIQUE 2 — Planète des Sciences (CP à CM2) : étape 2b.
   Banques de questions écrites à la main (faits scolaires courants, une seule bonne réponse, mauvaises réponses clairement fausses).
   Chaque item : [niveau minimal 1=CP…5=CM2, question, bonne réponse, [3 mauvaises réponses], explication (facultative)]. */
CM.sciences = (() => {
  const mk = CM.exo.mk;
  const opts = (ans, pool, n = 3) => shuffle([ans, ...shuffle(pool.filter(x => x !== ans)).slice(0, n)]);
  const BANK = {
    sc_corps: [
      [1, 'Quel organe sert à voir ?', 'les yeux', ['les oreilles', 'le nez', 'la langue'], 'Les yeux nous permettent de voir.'],
      [1, 'Avec quoi entend-on les sons ?', 'les oreilles', ['les yeux', 'le nez', 'les mains'], 'Les oreilles captent les sons.'],
      [1, 'Quel organe sert à sentir les odeurs ?', 'le nez', ['la langue', 'les oreilles', 'les yeux'], 'Le nez sent les odeurs : c\'est l\'odorat.'],
      [1, 'Avec quoi goûte-t-on les aliments ?', 'la langue', ['le nez', 'les oreilles', 'les yeux'], 'La langue reconnaît les goûts : sucré, salé, acide, amer.'],
      [1, 'Quel sens utilise-t-on surtout avec la peau ?', 'le toucher', ['la vue', 'l\'ouïe', 'le goût'], 'La peau sent le chaud, le froid, le doux et le piquant.'],
      [1, 'Que faut-il faire avant de manger ?', 'se laver les mains', ['courir partout', 'se coucher', 'regarder la télévision'], 'Se laver les mains enlève les microbes.'],
      [1, 'Combien de fois par jour faut-il se brosser les dents ?', '2 fois', ['0 fois', '1 fois par mois', '10 fois'], 'On se brosse les dents le matin et le soir.'],
      [2, 'Quel organe pompe le sang dans tout le corps ?', 'le cœur', ['les poumons', 'l\'estomac', 'le cerveau'], 'Le cœur est une pompe : il envoie le sang dans le corps.'],
      [2, 'Quels organes nous permettent de respirer ?', 'les poumons', ['le cœur', 'l\'estomac', 'les reins'], 'Les poumons prennent l\'oxygène de l\'air.'],
      [2, 'Quel organe reçoit les aliments après l\'œsophage ?', 'l\'estomac', ['les poumons', 'le cerveau', 'le cœur'], 'Les aliments descendent dans l\'estomac, où ils sont mélangés.'],
      [2, 'Quel organe commande tout le corps ?', 'le cerveau', ['le cœur', 'l\'estomac', 'les poumons'], 'Le cerveau reçoit les messages des sens et commande les mouvements.'],
      [3, 'Comment s\'appelle l\'os qui protège le cerveau ?', 'le crâne', ['le fémur', 'une côte', 'le tibia'], 'Le crâne est l\'os de la tête qui entoure le cerveau.'],
      [3, 'Quel est le plus long os du corps humain ?', 'le fémur', ['le crâne', 'une côte', 'l\'humérus'], 'Le fémur est l\'os de la cuisse.'],
      [3, 'Que protègent les côtes ?', 'le cœur et les poumons', ['les yeux', 'les genoux', 'le cerveau'], 'Les côtes forment la cage thoracique.'],
      [3, 'Que fait un muscle quand il se contracte ?', 'il se raccourcit', ['il s\'allonge', 'il se casse', 'il devient liquide'], 'En se raccourcissant, le muscle tire sur l\'os et le fait bouger.'],
      [3, 'Combien d\'heures un enfant d\'école doit-il dormir environ ?', 'entre 9 et 11 heures', ['2 heures', '4 heures', '15 heures'], 'Le sommeil permet au corps et au cerveau de se reposer.'],
      [4, 'Quel liquide transporte l\'oxygène dans le corps ?', 'le sang', ['la salive', 'l\'urine', 'la sueur'], 'Le sang circule dans les vaisseaux et distribue l\'oxygène.'],
      [4, 'Quel gaz respirons-nous pour vivre ?', 'l\'oxygène', ['le gaz carbonique', 'l\'hélium', 'l\'hydrogène'], 'On inspire de l\'oxygène et on rejette du gaz carbonique.'],
      [4, 'Comment s\'appelle le trou noir au centre de l\'œil ?', 'la pupille', ['l\'iris', 'la paupière', 'le cil'], 'La pupille laisse entrer la lumière.'],
      [5, 'Où passent surtout les nutriments des aliments vers le sang ?', 'dans l\'intestin grêle', ['dans la bouche', 'dans l\'œsophage', 'dans les poumons'], 'L\'intestin grêle absorbe les nutriments qui passent dans le sang.'],
      [5, 'Quel organe filtre le sang et fabrique l\'urine ?', 'les reins', ['le foie', 'les poumons', 'le cœur'], 'Les reins nettoient le sang.']
    ],
    sc_plantes: [
      [1, 'Quelle partie de la plante est dans la terre ?', 'les racines', ['les feuilles', 'la fleur', 'la tige'], 'Les racines tiennent la plante dans le sol.'],
      [1, 'Quelle partie de la plante est souvent colorée et sent bon ?', 'la fleur', ['la racine', 'la tige', 'la graine'], 'La fleur attire les insectes.'],
      [2, 'Quelle partie soutient les feuilles et les fleurs ?', 'la tige', ['la racine', 'la graine', 'le fruit'], 'La tige porte les feuilles et les fleurs.'],
      [2, 'Que puise la plante dans la terre avec ses racines ?', 'de l\'eau et des sels minéraux', ['des cailloux', 'du lait', 'de l\'huile'], 'Les racines absorbent l\'eau et les sels minéraux.'],
      [2, 'Quel arbre perd ses feuilles en automne ?', 'le chêne', ['le sapin', 'le pin', 'le cyprès'], 'Le chêne perd ses feuilles : il est « à feuilles caduques ». Le sapin garde ses aiguilles.'],
      [2, 'Que faut-il pour qu\'une graine germe ?', 'de l\'eau, de l\'air et de la chaleur', ['seulement du bruit', 'du sucre et du sel', 'de l\'huile et du vent'], 'Sans eau, sans air ou sans chaleur, la graine ne germe pas.'],
      [3, 'Que devient la fleur après la pollinisation ?', 'un fruit', ['une racine', 'une feuille', 'une tige'], 'La fleur fécondée donne un fruit qui contient des graines.'],
      [3, 'Comment s\'appelle la fabrication de nourriture par les feuilles grâce à la lumière ?', 'la photosynthèse', ['la digestion', 'l\'évaporation', 'la fusion'], 'Avec la lumière, l\'eau et le gaz carbonique, la plante fabrique sa nourriture.'],
      [3, 'Qui transporte le pollen d\'une fleur à l\'autre ?', 'les insectes et le vent', ['les poissons', 'la neige', 'les cailloux'], 'Les abeilles, les papillons et le vent transportent le pollen.'],
      [4, 'Quel gaz les plantes rejettent-elles grâce à la photosynthèse ?', 'l\'oxygène', ['le gaz carbonique', 'l\'hélium', 'l\'hydrogène'], 'La photosynthèse produit de l\'oxygène.'],
      [5, 'Quel gaz les plantes absorbent-elles pour la photosynthèse ?', 'le gaz carbonique', ['l\'oxygène', 'l\'hélium', 'l\'hydrogène'], 'Les feuilles absorbent le gaz carbonique de l\'air.'],
      [5, 'Dans quelle partie de la plante se fait surtout la photosynthèse ?', 'dans les feuilles', ['dans les racines', 'dans la graine', 'dans l\'écorce'], 'Les feuilles contiennent la chlorophylle verte qui capte la lumière.']
    ],
    sc_eau: [
      [1, 'Quand l\'eau gèle, elle devient…', 'de la glace', ['de la vapeur', 'du sable', 'de l\'huile'], 'L\'eau gelée est de la glace.'],
      [1, 'Quand l\'eau bout, elle devient de la…', 'vapeur', ['glace', 'neige', 'farine'], 'L\'eau qui bout se transforme en vapeur.'],
      [2, 'Dans quel état est l\'eau d\'un glaçon ?', 'solide', ['liquide', 'gazeux', 'aucun état'], 'La glace est de l\'eau à l\'état solide.'],
      [2, 'Dans quel état est l\'eau du robinet ?', 'liquide', ['solide', 'gazeux', 'aucun état'], 'L\'eau qui coule est liquide.'],
      [2, 'À quelle température l\'eau pure gèle-t-elle ?', '0 °C', ['10 °C', '100 °C', '-20 °C'], 'L\'eau gèle à 0 °C.'],
      [2, 'À quelle température l\'eau pure bout-elle (au niveau de la mer) ?', '100 °C', ['0 °C', '50 °C', '37 °C'], 'L\'eau bout à 100 °C.'],
      [3, 'Comment s\'appelle le passage de l\'eau liquide à la vapeur ?', 'l\'évaporation', ['la condensation', 'la fusion', 'la solidification'], 'Liquide → gaz : évaporation.'],
      [3, 'Comment s\'appelle le passage de la vapeur d\'eau à l\'eau liquide ?', 'la condensation', ['l\'évaporation', 'la fusion', 'la congélation'], 'Gaz → liquide : condensation.'],
      [3, 'Comment s\'appelle le passage de la glace à l\'eau liquide ?', 'la fusion', ['la solidification', 'la condensation', 'l\'évaporation'], 'Solide → liquide : fusion.'],
      [3, 'De quoi sont faits les nuages ?', 'de gouttelettes d\'eau ou de glace', ['de fumée', 'de coton', 'de poussière de lune'], 'Les nuages sont de minuscules gouttes d\'eau ou cristaux de glace.'],
      [4, 'Que se passe-t-il juste après la condensation dans le cycle de l\'eau ?', 'les précipitations (pluie, neige)', ['l\'évaporation', 'la congélation', 'la sécheresse'], 'Les nuages se forment, puis la pluie ou la neige tombent.'],
      [4, 'Quelle énergie fait évaporer l\'eau des océans ?', 'la chaleur du Soleil', ['la Lune', 'les marées', 'les volcans'], 'Le Soleil chauffe l\'eau, qui s\'évapore.'],
      [5, 'Pourquoi la glace flotte-t-elle sur l\'eau ?', 'elle est moins dense que l\'eau liquide', ['elle est plus lourde', 'elle est plus chaude', 'elle contient de l\'air chaud'], 'En gelant, l\'eau occupe plus de place : la glace est moins dense.'],
      [5, 'Quelle part de la surface de la Terre est couverte par les océans ?', 'environ 70 %', ['environ 10 %', 'environ 30 %', 'environ 100 %'], 'Les océans couvrent environ 70 % de la Terre.']
    ],
    sc_espace: [
      [1, 'Comment s\'appelle l\'étoile au centre de notre système solaire ?', 'le Soleil', ['la Lune', 'Mars', 'Jupiter'], 'Le Soleil est une étoile : il produit lumière et chaleur.'],
      [1, 'Sur quelle planète vivons-nous ?', 'la Terre', ['Mars', 'Vénus', 'Jupiter'], 'Nous vivons sur la Terre.'],
      [1, 'Quel astre tourne autour de la Terre ?', 'la Lune', ['le Soleil', 'Mars', 'Saturne'], 'La Lune tourne autour de la Terre.'],
      [2, 'Combien y a-t-il de planètes dans le système solaire ?', '8', ['5', '9', '12'], 'Il y a 8 planètes, de Mercure à Neptune.'],
      [2, 'Quelle est la planète la plus proche du Soleil ?', 'Mercure', ['Vénus', 'Mars', 'Neptune'], 'Mercure est la plus proche du Soleil.'],
      [2, 'Quelle est la plus grosse planète du système solaire ?', 'Jupiter', ['Saturne', 'la Terre', 'Mars'], 'Jupiter est la plus grosse planète.'],
      [2, 'Quelle planète est entourée d\'anneaux très visibles ?', 'Saturne', ['Mars', 'Mercure', 'Vénus'], 'Saturne a de grands anneaux de glace et de roche.'],
      [2, 'Quelle planète est surnommée la planète rouge ?', 'Mars', ['Vénus', 'Jupiter', 'Mercure'], 'Mars est rouge à cause de la rouille de son sol.'],
      [3, 'En combien de temps la Terre fait-elle un tour sur elle-même ?', '24 heures (un jour)', ['un an', 'une semaine', 'un mois'], 'La Terre tourne sur elle-même en 24 heures.'],
      [3, 'En combien de temps la Terre fait-elle le tour du Soleil ?', 'un an (environ 365 jours)', ['un jour', 'un mois', 'une semaine'], 'Un tour autour du Soleil dure une année.'],
      [3, 'Qu\'est-ce qui explique le jour et la nuit ?', 'la Terre qui tourne sur elle-même', ['la Lune qui cache le Soleil', 'les nuages', 'le Soleil qui tourne autour de la Terre'], 'Quand notre côté de la Terre est face au Soleil, c\'est le jour.'],
      [4, 'Quelle est la 3e planète en partant du Soleil ?', 'la Terre', ['Vénus', 'Mars', 'Mercure'], 'L\'ordre : Mercure, Vénus, Terre, Mars…'],
      [4, 'Comment appelle-t-on un astre qui tourne autour d\'une planète ?', 'un satellite', ['une étoile', 'une galaxie', 'une comète'], 'La Lune est le satellite naturel de la Terre.'],
      [4, 'Pourquoi y a-t-il des saisons ?', 'parce que l\'axe de la Terre est incliné', ['parce que la Lune change de forme', 'parce que le Soleil s\'éteint l\'hiver', 'parce que la Terre grossit'], 'L\'inclinaison de la Terre change la quantité de lumière reçue au cours de l\'année.'],
      [5, 'Comment s\'appelle notre galaxie ?', 'la Voie lactée', ['Andromède', 'la Ceinture d\'astéroïdes', 'le Grand Chariot'], 'Le système solaire fait partie de la Voie lactée.']
    ],
    sc_matiere: [
      [1, 'Quel objet est attiré par un aimant ?', 'un clou en fer', ['une feuille de papier', 'un bouchon de liège', 'un verre'], 'Un aimant attire le fer.'],
      [2, 'Que fait un bouchon de liège mis dans l\'eau ?', 'il flotte', ['il coule', 'il fond', 'il bout'], 'Le liège est léger : il flotte.'],
      [2, 'Que fait un caillou lâché dans l\'eau ?', 'il coule', ['il flotte', 'il s\'envole', 'il fond'], 'Le caillou est plus lourd que l\'eau : il coule.'],
      [2, 'Quel matériau conduit l\'électricité ?', 'le cuivre', ['le plastique', 'le caoutchouc', 'le verre'], 'Les métaux comme le cuivre conduisent l\'électricité.'],
      [2, 'Un matériau qui ne laisse pas passer le courant est un…', 'isolant', ['conducteur', 'aimant', 'générateur'], 'Le plastique est un isolant.'],
      [3, 'Quel est l\'état de l\'air ?', 'gazeux', ['solide', 'liquide', 'pâteux'], 'L\'air est un mélange de gaz.'],
      [3, 'Laquelle de ces énergies est renouvelable ?', 'l\'énergie du vent', ['le pétrole', 'le charbon', 'l\'uranium'], 'Le vent se renouvelle sans cesse ; le pétrole et le charbon s\'épuisent.'],
      [3, 'Quelle énergie vient du Soleil ?', 'l\'énergie solaire', ['le pétrole', 'le charbon', 'le gaz naturel'], 'Les panneaux solaires utilisent la lumière du Soleil.'],
      [4, 'À quoi sert un interrupteur ?', 'ouvrir ou fermer le circuit', ['produire l\'électricité', 'stocker l\'énergie', 'fabriquer de la lumière'], 'Ouvert : le courant ne passe pas. Fermé : il passe.'],
      [4, 'Pour qu\'une ampoule s\'allume, le circuit doit être…', 'fermé', ['ouvert', 'coupé', 'vide'], 'Le courant circule seulement dans un circuit fermé.'],
      [4, 'Quel élément fournit l\'électricité dans un circuit simple ?', 'une pile', ['un fil', 'une ampoule', 'un interrupteur'], 'La pile est le générateur du circuit.'],
      [5, 'Quel est le gaz le plus abondant dans l\'air ?', 'l\'azote', ['l\'oxygène', 'le gaz carbonique', 'l\'hydrogène'], 'L\'air contient environ 78 % d\'azote.'],
      [5, 'Quelle part de l\'air est de l\'oxygène ?', 'environ 21 %', ['environ 5 %', 'environ 50 %', 'environ 78 %'], 'L\'air contient environ 21 % d\'oxygène.']
    ],
    sc_nature: [
      [1, 'Où jette-t-on les épluchures de légumes ?', 'au compost', ['dans la mer', 'par terre', 'dans le conteneur à verre'], 'Le compost transforme les épluchures en terreau.'],
      [1, 'Où met-on une bouteille en verre vide ?', 'dans le conteneur à verre', ['dans la nature', 'dans le compost', 'dans l\'évier'], 'Le verre se recycle à l\'infini.'],
      [2, 'Quel geste économise l\'eau ?', 'fermer le robinet en se brossant les dents', ['laisser couler l\'eau', 'prendre de très longues douches', 'laver la voiture tous les jours'], 'Fermer le robinet évite de gaspiller de l\'eau.'],
      [2, 'Quel geste économise l\'électricité ?', 'éteindre la lumière en quittant la pièce', ['laisser la télévision allumée', 'laisser le frigo ouvert', 'laisser toutes les lampes allumées'], 'Une lumière éteinte ne consomme rien.'],
      [3, 'Comment appelle-t-on le fait de transformer des objets usagés en nouveaux objets ?', 'le recyclage', ['le gaspillage', 'la pollution', 'l\'évaporation'], 'Recycler économise des matières premières.'],
      [4, 'Quelle activité humaine augmente l\'effet de serre ?', 'brûler du pétrole et du charbon', ['planter des arbres', 'recycler le verre', 'marcher à pied'], 'Brûler du pétrole ou du charbon rejette beaucoup de gaz carbonique.'],
      [4, 'Pourquoi faut-il protéger la biodiversité ?', 'pour garder en équilibre toutes les espèces vivantes', ['pour avoir moins d\'animaux', 'pour construire plus de routes', 'pour que les arbres disparaissent'], 'Chaque espèce joue un rôle dans la nature.'],
      [5, 'Qu\'est-ce qu\'un déchet biodégradable ?', 'un déchet que la nature peut décomposer', ['un déchet en plastique', 'un déchet qui brille', 'un déchet qui ne pourrit jamais'], 'Les épluchures sont biodégradables ; le plastique ne l\'est presque pas.'],
      [5, 'Combien de temps faut-il à une bouteille en plastique pour se dégrader dans la nature ?', 'plusieurs centaines d\'années', ['quelques jours', 'une semaine', 'un mois'], 'Le plastique reste très longtemps dans la nature : il faut le trier.']
    ],
    sc_meteo: [
      [1, 'En quelle saison fait-il le plus chaud ?', 'en été', ['en hiver', 'en automne', 'au printemps'], 'L\'été est la saison la plus chaude.'],
      [1, 'En quelle saison neige-t-il le plus souvent ?', 'en hiver', ['en été', 'au printemps', 'en automne'], 'La neige tombe surtout en hiver.'],
      [1, 'Que voit-on parfois quand il pleut et qu\'il y a du soleil ?', 'un arc-en-ciel', ['une étoile filante', 'un volcan', 'une éclipse'], 'La lumière du Soleil se sépare dans les gouttes de pluie.'],
      [2, 'En quelle saison les feuilles des arbres tombent-elles ?', 'en automne', ['au printemps', 'en été', 'en hiver seulement'], 'Beaucoup d\'arbres perdent leurs feuilles en automne.'],
      [3, 'Quel instrument mesure la température ?', 'le thermomètre', ['le baromètre', 'l\'anémomètre', 'le pluviomètre'], 'Le thermomètre indique s\'il fait chaud ou froid.'],
      [3, 'Quel instrument mesure la quantité de pluie tombée ?', 'le pluviomètre', ['le thermomètre', 'l\'anémomètre', 'la boussole'], 'Le pluviomètre recueille l\'eau de pluie.'],
      [3, 'Quel est l\'ordre des saisons en partant du printemps ?', 'printemps, été, automne, hiver', ['printemps, automne, été, hiver', 'été, printemps, hiver, automne', 'hiver, printemps, automne, été'], 'Les saisons se suivent : printemps, été, automne, hiver.'],
      [4, 'Quel instrument mesure la vitesse du vent ?', 'l\'anémomètre', ['le thermomètre', 'le pluviomètre', 'la boussole'], 'L\'anémomètre tourne plus vite quand le vent souffle fort.']
    ]
  };
  function gBank(id){
    return d => {
      const all = BANK[id], pool = all.filter(x => x[0] <= d && x[0] >= d - 2), src = pool.length ? pool : all.filter(x => x[0] <= Math.max(d, 1));
      const it = pick(src.length ? src : all);
      return mk({skill: id, txt: it[1], say: it[1], ans: it[2], choices: opts(it[2], it[3], 3), why: `La bonne réponse est « ${it[2]} ». ${it[4] || ''}`, num: false, hint: 'Lis bien toutes les réponses avant de choisir.'});
    };
  }
  /* animaux : classification et régime alimentaire */
  const EM = {chat: '🐈', chien: '🐕', vache: '🐄', baleine: '🐋', dauphin: '🐬', 'chauve-souris': '🦇', aigle: '🦅', pingouin: '🐧', poule: '🐔', requin: '🦈', saumon: '🐟', serpent: '🐍', tortue: '🐢', crocodile: '🐊', lézard: '🦎', grenouille: '🐸', papillon: '🦋', fourmi: '🐜', abeille: '🐝', coccinelle: '🐞', mouche: '🪰', lion: '🦁', loup: '🐺', lapin: '🐇', girafe: '🦒', éléphant: '🐘', zèbre: '🦓', cheval: '🐴', ours: '🐻', cochon: '🐖', sanglier: '🐗'};
  const CLS = [['chat', 'un mammifère', 1], ['chien', 'un mammifère', 1], ['vache', 'un mammifère', 1], ['baleine', 'un mammifère', 2], ['dauphin', 'un mammifère', 2], ['chauve-souris', 'un mammifère', 3], ['aigle', 'un oiseau', 1], ['poule', 'un oiseau', 1], ['pingouin', 'un oiseau', 2], ['requin', 'un poisson', 2], ['saumon', 'un poisson', 1], ['serpent', 'un reptile', 2], ['tortue', 'un reptile', 2], ['crocodile', 'un reptile', 2], ['lézard', 'un reptile', 2], ['grenouille', 'un amphibien', 3], ['papillon', 'un insecte', 1], ['fourmi', 'un insecte', 1], ['abeille', 'un insecte', 1], ['coccinelle', 'un insecte', 1], ['mouche', 'un insecte', 1]];
  const CWHY = {'un mammifère': 'Les mammifères ont des poils et nourrissent leurs petits avec du lait.', 'un oiseau': 'Les oiseaux ont des plumes, un bec et pondent des œufs.', 'un poisson': 'Les poissons vivent dans l\'eau, respirent avec des branchies et ont des nageoires.', 'un reptile': 'Les reptiles ont la peau couverte d\'écailles et la plupart pondent des œufs.', 'un amphibien': 'Les amphibiens ont la peau nue et humide et vivent dans l\'eau puis sur terre.', 'un insecte': 'Les insectes ont 6 pattes et le corps en 3 parties.'};
  const REG = [['lion', 'carnivore', 2], ['loup', 'carnivore', 2], ['requin', 'carnivore', 2], ['aigle', 'carnivore', 2], ['chat', 'carnivore', 2], ['vache', 'herbivore', 2], ['lapin', 'herbivore', 2], ['girafe', 'herbivore', 2], ['éléphant', 'herbivore', 2], ['zèbre', 'herbivore', 2], ['cheval', 'herbivore', 2], ['ours', 'omnivore', 3], ['cochon', 'omnivore', 3], ['sanglier', 'omnivore', 3]];
  const RWHY = {carnivore: 'Un carnivore mange de la viande.', herbivore: 'Un herbivore mange des plantes.', omnivore: 'Un omnivore mange de tout : des plantes et de la viande.'};
  function gAnimaux(d){
    if (d >= 2 && Math.random() < .4){
      const [a, r] = pick(REG.filter(x => x[2] <= d)); const rs = d >= 3 ? ['carnivore', 'herbivore', 'omnivore'] : ['carnivore', 'herbivore'];
      return mk({skill: 'sc_animaux', txt: `${EM[a] || ''} Que mange le ${a} ? C'est un animal…`.trim(), say: `Que mange le ${a} ? C'est un animal…`, ans: r, choices: shuffle(rs), why: `Le ${a} est ${r}. ${RWHY[r]}`, num: false, hint: 'Pense à ce que l\'animal mange dans la nature.'});
    }
    const pool = CLS.filter(x => x[2] <= Math.max(d, 1)), [a, c] = pick(pool), cl = [...new Set(pool.map(x => x[1]))];
    return mk({skill: 'sc_animaux', txt: `${EM[a] || ''} À quelle famille appartient le ${a} ?`.trim(), say: `À quelle famille appartient le ${a} ?`, ans: c, choices: shuffle(cl), why: `Le ${a} est ${c}. ${CWHY[c]}`, num: false, hint: 'Regarde comment est recouvert son corps et comment il se déplace.'});
  }
  const LIST = [['sc_corps', '🫀', 'Le corps humain', 1, 'Organes, sens, santé'], ['sc_animaux', '🦁', 'Les animaux', 1, 'Familles et alimentation'], ['sc_plantes', '🌱', 'Les plantes', 1, 'Racines, fleurs, photosynthèse'], ['sc_eau', '💧', 'L\'eau', 1, 'États, cycle de l\'eau'], ['sc_espace', '🪐', 'L\'espace', 1, 'Soleil, planètes, Lune'], ['sc_matiere', '⚡', 'Matière et énergie', 1, 'Aimants, électricité, énergies'], ['sc_nature', '♻️', 'Nature et environnement', 1, 'Trier, économiser, protéger'], ['sc_meteo', '🌦️', 'Météo et saisons', 1, 'Saisons, instruments']];
  const GENR = {sc_animaux: gAnimaux}; LIST.forEach(l => { if (BANK[l[0]]) GENR[l[0]] = gBank(l[0]); });
  const NAMES = {}, ICONS = {}; LIST.forEach(l => { NAMES[l[0]] = l[2]; ICONS[l[0]] = l[1]; });
  LIST.forEach(l => { CM.SKILLS.push(l[0]); CM.exo.SKILL_GEN[l[0]] = d => GENR[l[0]](Math.min(5, d)); });
  Object.assign(CM.SKILL_NAMES, NAMES); Object.assign(CM.SKILL_ICONS, ICONS);

  let grade = null; const GR = CM.mots.GRADES;
  const myGrade = p => grade || Math.max(1, Math.min(5, p.age - 5));
  CM.screens.sciences = () => {
    const p = CM.store.P(); CM.scene.set('u2'); const g = myGrade(p);
    const cards = LIST.map(l => { const s = p.skills[l[0]], n = s ? s.ok + s.half + s.ko : 0, pc = n ? Math.round((s.ok + s.half * .5) / n * 100) : null;
      return `<button class="skc" data-act="scgo" data-s="${l[0]}"><span class="ge">${l[1]}</span><b>${esc(l[2])}</b><small>${esc(l[4])}</small>${pc != null ? `<i class="gs">${pc} % de réussite</i>` : '<i class="gs">À découvrir</i>'}</button>`; }).join('');
    return `<div class="topbar"><button class="icon" data-act="home" aria-label="Accueil">🏠</button><h1 class="h">🧪 Planète des Sciences</h1></div>
      <div class="row"><div class="owl-sm">${owl('happy')}</div><div class="bubble">Choisis ta classe, puis un thème. Chaque réponse est expliquée !</div></div>
      <div class="topics">${GR.map(x => `<button class="chip ${x[0] === g ? 'on' : ''}" data-act="scgrade" data-g="${x[0]}">${x[1]}</button>`).join('')}</div><div class="gridg">${cards}</div>
      <p class="sub">Les questions viennent de listes écrites à la main sur des faits du programme. Un parent peut les relire : chaque réponse est expliquée.</p>`;
  };
  CM.acts.scgrade = t => { grade = +t.dataset.g; CM.go('sciences'); };
  CM.acts.scgo = t => CM.session.start({mode: 'free', topic: t.dataset.s, n: 10, d: myGrade(CM.store.P()), typed: false});
  CM.acts.gosciences = () => CM.go('sciences');
  return {LIST, BANK, GENR};
})();
