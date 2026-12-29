/* CALCUL MAGIQUE 2 — espace parent : code secret (4 chiffres, jamais en clair), statistiques, profils, réglages, sauvegardes.
   Le code protège l'accès des enfants à cet espace ; il n'est JAMAIS inclus dans les sauvegardes. */
CM.GRADES = [[3, '3 ans'], [4, '4 ans'], [5, '5 ans'], [6, 'CP (6 ans)'], [7, 'CE1 (7 ans)'], [8, 'CE2 (8 ans)'], [9, 'CM1 (9 ans)'], [10, 'CM2 (10 ans)'], [11, '11 ans'], [12, '12 ans']];
CM.gradeOf = age => (CM.GRADES.find(g => g[0] === age) || [0, age + ' ans'])[1];
CM.gradeOpts = sel => CM.GRADES.map(g => `<option value="${g[0]}" ${g[0] === sel ? 'selected' : ''}>${g[1]}</option>`).join('');

CM.parent = (() => {
  let openedAt = 0, lastTouch = 0, hiddenAt = 0;
  const hex = u8 => Array.from(u8, b => b.toString(16).padStart(2, '0')).join('');
  const unhex = s => Uint8Array.from(s.match(/../g), h => parseInt(h, 16));
  async function hashPin(pin, saltHex, it){
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode('cm-pin:' + pin), 'PBKDF2', false, ['deriveBits']);
    return hex(new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', salt: unhex(saltHex), iterations: it, hash: 'SHA-256'}, base, 256)));
  }
  const ok = () => openedAt > 0 && Date.now() - lastTouch < 5 * 60 * 1000;
  const touch = () => { lastTouch = Date.now(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 30000){ close(); } });
  document.addEventListener('pointerdown', () => { if (openedAt) touch(); }, true);
  function close(){ openedAt = 0; if (CM.cur && CM.cur.name === 'parent') CM.go('home'); }

  /* fenêtre avec champs : on lit les champs après la fermeture (le contenu reste dans la page) */
  async function form(title, html, okLabel){
    const v = await CM.modal({title, html, buttons: [{label: 'Annuler', v: false, cls: 'alt'}, {label: okLabel || 'OK', v: true}]});
    return v;
  }
  const pinField = (id, label) => `<label class="fld">${label}<input id="${id}" type="password" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]*" class="inp pin"></label>`;
  const val = id => ($('#' + id) || {}).value || '';

  async function setupPin(){
    if (!CM.backup.HAS) { await CM.alert('Cet appareil ne permet pas de protéger l\'espace parent par un code. Mets à jour ton navigateur Android.'); return false; }
    const v = await form('Crée ton code secret', '<p>Choisis 4 chiffres. Il empêchera les enfants d\'entrer dans l\'espace parent. <b>Note-le quelque part</b> : s\'il est oublié, les profils des enfants restent intacts mais il faudra réinitialiser ce code (voir l\'aide).</p>' + pinField('pn1', 'Nouveau code') + pinField('pn2', 'Encore une fois'), 'Enregistrer');
    if (!v) return false;
    const a = val('pn1'), b = val('pn2');
    if (!/^\d{4}$/.test(a)){ await CM.alert('Le code doit faire exactement 4 chiffres.'); return setupPin(); }
    if (a !== b){ await CM.alert('Les deux codes sont différents. On recommence.'); return setupPin(); }
    const salt = hex(crypto.getRandomValues(new Uint8Array(16))), it = 150000;
    CM.store.db.pin = {salt, it, hash: await hashPin(a, salt, it)}; CM.store.db.lock = {fails: 0, until: 0, level: 0}; CM.store.persist();
    return true;
  }
  async function unlock(){
    const db = CM.store.db, L = db.lock, now = Date.now();
    if (L.until > now){ await CM.alert(`Trop d'essais. Réessaie dans ${fmtTime(Math.ceil((L.until - now) / 1000))}.`); return false; }
    const v = await CM.modal({title: 'Espace parent', html: '<p>Entre ton code secret.</p>' + pinField('pnu', 'Code'), buttons: [{label: 'Annuler', v: false, cls: 'alt'}, {label: 'Code oublié ?', v: 'forgot', cls: 'alt'}, {label: 'Entrer', v: true}]});
    if (v === 'forgot') return forgot();
    if (!v) return false;
    const good = /^\d{4}$/.test(val('pnu')) && await hashPin(val('pnu'), db.pin.salt, db.pin.it) === db.pin.hash;
    if (good){ db.lock = {fails: 0, until: 0, level: 0}; CM.store.persist(); return true; }
    L.fails++; if (L.fails >= 5){ const steps = [30, 120, 600, 3600]; L.until = Date.now() + steps[Math.min(L.level, 3)] * 1000; L.level++; L.fails = 0; }
    CM.store.persist(); await CM.alert('Ce n\'est pas le bon code.'); return false;
  }
  /* code oublié : un calcul d'adulte permet d'en choisir un nouveau. Les profils des enfants ne sont jamais touchés. */
  async function forgot(){
    const a = R(13, 29), b = R(6, 9);
    const v = await form('Code oublié', `<p>Pour choisir un nouveau code, résous ce calcul d'adulte. Les profils des enfants ne sont pas touchés.</p><p class="qtxt">${a} × ${b} = ?</p><label class="fld">Réponse<input id="fg" type="text" inputmode="numeric" autocomplete="off" class="inp"></label>`, 'Valider');
    if (!v) return false;
    if (val('fg').trim() !== String(a * b)){ await CM.alert('Ce n\'est pas la bonne réponse.'); return false; }
    return setupPin();
  }
  async function enter(){
    if (ok()){ touch(); return CM.go('parent'); }
    const db = CM.store.db; let good;
    if (!db.pin) good = await setupPin(); else good = await unlock();
    if (good){ openedAt = Date.now(); touch(); CM.go('parent'); }
  }

  /* ---------- écran ---------- */
  const SK = id => (CM.SKILL_NAMES || {})[id] || id;
  function childCard(p){
    const t = p.tot, n = t.ok + t.half + t.ko, pct = n ? Math.round((t.ok + t.half * .5) / n * 100) : 0;
    const weak = CM.session.weakSkills(p).map(SK).join(', ') || 'rien de particulier pour l\'instant';
    const sk = Object.entries(p.skills).map(([k, v]) => [k, v.ok + v.half + v.ko, v.ok + v.half * .5]).filter(x => x[1] > 0).map(x => `<div class="skl"><span>${esc(SK(x[0]))}</span><i><b style="width:${Math.round(x[2] / x[1] * 100)}%"></b></i><em>${Math.round(x[2] / x[1] * 100)} %</em></div>`).join('') || '<p class="sub">Pas encore de réponses enregistrées.</p>';
    const hist = p.history.slice(-5).reverse().map(h => `<li>${new Date(h.t).toLocaleDateString('fr-FR')} · ${esc(h.m)} ${esc(String(h.s))} · ${h.ok + h.half}/${h.ok + h.half + h.ko} ${'⭐'.repeat(h.st)}</li>`).join('') || '<li>Aucune partie.</li>';
    return `<details class="pcard" ${p.id === CM.store.db.current ? 'open' : ''}><summary><span class="av">${p.avatar}</span> <b>${esc(p.name)}</b> · ${esc(CM.gradeOf(p.age))} · ⭐ ${CM.store.totalStars(p)}</summary>
      <div class="pbody"><p>Pièces : <b>${p.coins}</b> · Parties : <b>${t.sessions}</b> · Temps de jeu : <b>${fmtTime(t.sec)}</b> · Série : <b>${p.streak.n}</b> jour(s) (record ${p.streak.best})</p>
      <p>Réussite globale : <b>${pct} %</b> (${t.ok} du 1er coup, ${t.half} au 2e essai, ${t.ko} à revoir)</p>
      <p>À retravailler : <b>${esc(weak)}</b>. Exercices en attente de révision : <b>${p.review.length}</b>.</p>
      <h4>Compétences</h4>${sk}<h4>Dernières parties</h4><ul class="hist">${hist}</ul>
      <div class="rbtns"><button class="btn alt" data-act="pedit" data-id="${p.id}">✏️ Modifier</button><button class="btn alt" data-act="preset" data-id="${p.id}">↺ Remettre à zéro</button><button class="btn alt danger" data-act="pdel" data-id="${p.id}">🗑️ Supprimer</button></div></div></details>`;
  }
  CM.screens.parent = () => {
    if (!ok()){ setTimeout(() => CM.go('home'), 0); return '<div class="center"><p>…</p></div>'; }
    const db = CM.store.db; CM.scene.set('home');
    const copies = CM.store.listCopies().slice().reverse().slice(0, 12).map(c => `<li>${new Date(c.t).toLocaleString('fr-FR')} · ${esc(c.why)} · ${c.n} profil(s)<button class="mini" data-act="pcopy" data-k="${esc(c.key)}">Restaurer</button></li>`).join('') || '<li>Aucune copie pour le moment.</li>';
    const old = CM.store.readOld(); const sw = (id, on, label) => `<label class="sw"><input type="checkbox" id="${id}" data-act="pset" data-k="${id}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
    return `<div class="topbar"><button class="icon" data-act="pclose" aria-label="Fermer">✕</button><h1 class="h">Espace parent</h1></div>
      <section class="psec"><h2>👧 Les enfants</h2>${db.profiles.map(childCard).join('') || '<p>Aucun profil.</p>'}<button class="btn" data-act="padd">➕ Ajouter un enfant</button></section>
      <section class="psec"><h2>⚙️ Réglages</h2>${sw('sound', db.sound, 'Sons et bruitages')}${sw('music', db.music, 'Musique douce')}${sw('voice', db.voice, 'Voix d\'Orion (synthèse vocale de l\'appareil)')}<div class="vbox"><label class="fld">Voix d'Orion<select id="vname" class="inp"><option value="">Automatique (la plus naturelle)</option>${CM.voices().map(v => `<option value="${esc(v.name)}" ${v.name === db.voiceName ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></label>
      <label class="fld">Vitesse : <span id="vrv">${(db.vrate || .9).toFixed(2)}</span><input id="vrate" type="range" min=".6" max="1.2" step=".05" value="${db.vrate || .9}" class="rng"></label>
      <label class="fld">Hauteur : <span id="vpv">${(db.vpitch || 1.1).toFixed(2)}</span><input id="vpitch" type="range" min=".8" max="1.4" step=".05" value="${db.vpitch || 1.1}" class="rng"></label>
      <button class="btn alt" data-act="vtest">🔊 Écouter Orion</button></div>
      <p class="sub">${CM.voices().length ? CM.voices().length + ' voix française(s) trouvée(s) sur ce téléphone.' : 'Aucune voix française trouvée.'} Pour des voix plus naturelles : Paramètres Android › Synthèse vocale › Synthèse vocale Google › Installer les données vocales (français, qualité haute).</p></section>
      <section class="psec"><h2>💾 Sauvegardes</h2><p>La progression est enregistrée <b>uniquement sur ce téléphone</b>. Une sauvegarde permet de la retrouver si on change de téléphone ou si les données du navigateur sont effacées.</p>
      <div class="rbtns"><button class="btn" data-act="bexport" data-p="0">📤 Créer une sauvegarde</button><button class="btn alt" data-act="bexport" data-p="1">🔒 Avec mot de passe</button><button class="btn alt" data-act="bimport">📥 Restaurer un code</button>${old.length ? `<button class="btn gold" data-act="bold">🧙 Récupérer l'ancienne version (${old.length})</button>` : ''}</div>
      <h4>Copies de sécurité automatiques</h4><ul class="hist">${copies}</ul><p class="sub">Une copie est faite chaque jour (les 7 dernières sont gardées), et avant toute suppression ou restauration. <button class="mini" data-act="pcopiesdel">Supprimer toutes les copies</button></p></section>
      <section class="psec"><h2>📱 Application</h2><div class="rbtns"><button class="btn alt" data-act="pinstall">Installer sur l'écran d'accueil</button><button class="btn alt" data-act="pupdate">Chercher une mise à jour</button><button class="btn alt" data-act="ppin">🔑 Changer le code</button></div><p class="sub"><a href="politique-confidentialite.html">Politique de confidentialité</a> · Version ${CM.VERSION} · 100 % gratuite, sans publicité, sans achat, sans compte.</p></section>`;
  };
  CM.acts.parent = enter; CM.acts.pclose = () => { openedAt = 0; CM.go('home'); };
  CM.acts.pset = t => { const db = CM.store.db; db[t.dataset.k] = t.checked; CM.store.persist(); if (t.dataset.k === 'music') CM.audio.music(db.music && db.sound); if (t.dataset.k === 'sound' && !t.checked) CM.audio.music(false); if (t.dataset.k === 'voice' && !t.checked) CM.speechStop(); };
  CM.acts.vtest = () => speak('Bonjour ! Je suis Orion la chouette magique. Combien font sept plus cinq ?', true);
  document.addEventListener('change', e => { const t = e.target, db = CM.store.db; if (!db || !t.id) return;
    if (t.id === 'vname'){ db.voiceName = t.value; CM.store.persist(); CM.acts.vtest(); }
    if (t.id === 'vrate'){ db.vrate = +t.value; const s = $('#vrv'); if (s) s.textContent = (+t.value).toFixed(2); CM.store.persist(); CM.acts.vtest(); }
    if (t.id === 'vpitch'){ db.vpitch = +t.value; const s = $('#vpv'); if (s) s.textContent = (+t.value).toFixed(2); CM.store.persist(); CM.acts.vtest(); } });
  CM.acts.ppin = async () => { if (await setupPin()) CM.toast('Code changé ✔'); };

  /* ---------- profils ---------- */
  const diffOpts = d => [[-1, 'Plus facile'], [0, 'Adapté à l\'âge'], [1, 'Plus difficile']].map(x => `<option value="${x[0]}" ${x[0] === d ? 'selected' : ''}>${x[1]}</option>`).join('');
  CM.acts.padd = async () => {
    if (CM.store.db.profiles.length >= CM.MAX_KIDS) return CM.alert('Tu peux avoir jusqu\'à ' + CM.MAX_KIDS + ' enfants.');
    const ok0 = await form('Nouvel enfant', `<label class="fld">Prénom ou pseudo<input id="fn" class="inp" maxlength="12" autocomplete="off"></label><label class="fld">Classe / âge<select id="fa" class="inp">${CM.gradeOpts(7)}</select></label><label class="fld">Avatar<select id="fv" class="inp">${CM.AVATARS.map(a => `<option>${a}</option>`).join('')}</select></label>`, 'Créer');
    if (!ok0) return; const name = val('fn').trim(); if (!name) return CM.alert('Écris un prénom ou un pseudo.');
    CM.store.addProfile({name, avatar: val('fv'), age: +val('fa')}); CM.go('parent');
  };
  CM.acts.pedit = async t => {
    const p = CM.store.db.profiles.find(x => x.id === t.dataset.id); if (!p) return;
    const ok0 = await form('Modifier ' + p.name, `<label class="fld">Prénom<input id="fn" class="inp" maxlength="12" value="${esc(p.name)}"></label><label class="fld">Classe / âge<select id="fa" class="inp">${CM.gradeOpts(p.age)}</select></label><label class="fld">Difficulté<select id="fd" class="inp">${diffOpts(p.diff)}</select></label><label class="fld">Avatar<select id="fv" class="inp">${CM.AVATARS.map(a => `<option ${a === p.avatar ? 'selected' : ''}>${a}</option>`).join('')}</select></label>`, 'Enregistrer');
    if (!ok0) return; const name = val('fn').trim(); if (!name) return CM.alert('Le prénom ne peut pas être vide.');
    Object.assign(p, CM.store.fixProfile(Object.assign({}, p, {name, age: +val('fa'), diff: +val('fd'), avatar: val('fv')}))); CM.store.persist(); CM.go('parent');
  };
  CM.acts.preset = async t => {
    const p = CM.store.db.profiles.find(x => x.id === t.dataset.id); if (!p) return;
    if (!await CM.confirm(`Remettre ${esc(p.name)} à zéro ? Étoiles, pièces et trophées seront effacés. Une copie de sécurité est faite avant.`, 'Oui, remettre à zéro', 'Non')) return;
    CM.store.resetProfile(p.id); CM.toast('Profil remis à zéro (copie de sécurité conservée)'); CM.go('parent');
  };
  CM.acts.pdel = async t => {
    const p = CM.store.db.profiles.find(x => x.id === t.dataset.id); if (!p) return;
    if (!await CM.confirm(`Supprimer le profil de ${esc(p.name)} ? Une copie de sécurité est faite avant, mais pense à créer une sauvegarde.`, 'Oui, supprimer', 'Non')) return;
    CM.store.removeProfile(p.id); CM.go('parent');
  };

  /* ---------- sauvegardes ---------- */
  CM.acts.bexport = async t => {
    if (!CM.store.db.profiles.length) return CM.alert('Il n\'y a encore aucun profil à sauvegarder.');
    let pass = '';
    if (t.dataset.p === '1'){
      const v = await form('Mot de passe', '<p>Ce mot de passe sera demandé pour restaurer. <b>S\'il est perdu, la sauvegarde sera illisible.</b></p><label class="fld">Mot de passe (6 caractères minimum)<input id="bp" type="password" class="inp" autocomplete="off"></label>', 'Créer');
      if (!v) return; pass = val('bp'); if (pass.length < 6) return CM.alert('Mot de passe trop court (6 caractères minimum).');
    }
    let code; try { code = await CM.backup.make(pass); } catch (e) { return CM.alert(esc(e.message)); }
    await CM.modal({title: 'Ta sauvegarde est prête', html: `<p>Copie ce code et garde-le (message à toi-même, e-mail…), ou enregistre le fichier.</p><textarea id="bcode" class="inp code" readonly rows="5">${esc(code)}</textarea>`, buttons: [{label: 'Fermer', v: false, cls: 'alt'}, {label: '📄 Enregistrer le fichier', v: 'f'}, {label: '📋 Copier', v: 'c'}]}).then(async v => {
      if (v === 'c'){ try { await navigator.clipboard.writeText(code); CM.toast('Code copié ✔'); } catch (e) { const ta = $('#bcode'); ta.hidden = false; ta.select(); document.execCommand && document.execCommand('copy'); CM.toast('Code copié ✔'); } }
      if (v === 'f'){ CM.backup.download('calcul-magique-sauvegarde-' + todayStr() + '.txt', CM.backup.fileText(code)) ? CM.toast('Fichier enregistré dans Téléchargements ✔') : CM.alert('Le fichier n\'a pas pu être créé. Copie le code à la place.'); }
    });
  };
  async function importList(list, from){
    const names = list.map(p => esc(p.name)).join(', ');
    if (!await CM.confirm(`${list.length} profil(s) trouvé(s) : <b>${names}</b>. Ils seront ajoutés ou mis à jour seulement si leur progression est plus avancée. Rien n'est supprimé, et une copie de sécurité est faite avant.`, 'Importer', 'Annuler')) return;
    const r = CM.store.applyProfiles(list);
    await CM.alert(`Ajoutés : ${r.added.length ? esc(r.added.join(', ')) : 'aucun'}.<br>Mis à jour : ${r.updated.length ? esc(r.updated.join(', ')) : 'aucun'}.<br>Déjà à jour : ${r.same.length}.${r.skipped.length ? '<br>Pas de place pour : ' + esc(r.skipped.join(', ')) + ' (maximum ' + CM.MAX_KIDS + ').' : ''}`, 'Importation terminée');
    CM.go('parent');
  }
  CM.acts.bimport = async () => {
    const v = await form('Restaurer une sauvegarde', '<p>Colle ici le code (« CALCULMAGIQUE-… »). Les codes de l\'ancienne version fonctionnent aussi.</p><textarea id="bin" class="inp code" rows="5"></textarea><label class="fld">Mot de passe (si le code est protégé)<input id="bpw" type="password" class="inp" autocomplete="off"></label>', 'Lire le code');
    if (!v) return; let res; try { res = await CM.backup.parse(val('bin'), val('bpw')); } catch (e) { return CM.alert(esc(e.message)); }
    importList(res.profiles);
  };
  CM.acts.bold = async () => { const l = CM.store.readOld(); if (!l.length) return CM.alert('Aucune ancienne progression trouvée sur cet appareil.'); await importList(l); };
  CM.acts.pcopy = async t => {
    const l = CM.store.readCopy(t.dataset.k); if (!l || !l.length) return CM.alert('Cette copie est illisible.'); importList(l);
  };
  CM.acts.pcopiesdel = async () => {
    const l = CM.store.listCopies(); if (!l.length) return CM.alert('Il n\'y a aucune copie à supprimer.');
    if (!await CM.confirm(`Supprimer les ${l.length} copies de sécurité ? Elles contiennent les données des enfants. Les sauvegardes que tu as enregistrées ailleurs ne sont pas touchées.`, 'Oui, supprimer', 'Non')) return;
    l.forEach(c => CM.store.delCopy(c.key)); CM.toast('Copies supprimées'); CM.go('parent');
  };
  CM.acts.pinstall = () => CM.pwa && CM.pwa.install();
  CM.acts.pupdate = () => CM.pwa && CM.pwa.check(true);
  return {enter, ok, close, setupPin};
})();
