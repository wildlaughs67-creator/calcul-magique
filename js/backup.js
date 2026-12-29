/* CALCUL MAGIQUE 2 — sauvegardes : codes « CALCULMAGIQUE-2… » (clair) et « CALCULMAGIQUE-P2… » (protégé par mot de passe).
   Lit aussi les codes de l'ancienne version (« -1 » et « -P1 »). Contient prénoms, avatars, âges, progression. JAMAIS le code parental. */
CM.backup = (() => {
  const bErr = (msg, code) => Object.assign(new Error(msg), {code});
  const HAS = !!(window.crypto && crypto.subtle);
  const toB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
  const fromB64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
  async function sha8(str){
    if (!HAS) return '00000000';
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(h).slice(0, 4), b => b.toString(16).padStart(2, '0')).join('');
  }
  async function aesKey(pass, salt, usage){
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, [usage]);
  }
  const data = () => { const d = CM.store.db; return {app: 'calcul-magique', v: 4, saved: todayStr(), current: d.current, profiles: d.profiles}; };

  async function make(pass){
    const bytes = new TextEncoder().encode(JSON.stringify(data()));
    if (!pass){ const b = toB64(bytes); return 'CALCULMAGIQUE-2.' + await sha8(b) + '.' + b; }
    if (!HAS) throw bErr('Cet appareil ne permet pas de protéger une sauvegarde par mot de passe.');
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, await aesKey(pass, salt, 'encrypt'), bytes));
    const all = new Uint8Array(28 + ct.length); all.set(salt, 0); all.set(iv, 16); all.set(ct, 28);
    const b = toB64(all); return 'CALCULMAGIQUE-P2.' + await sha8(b) + '.' + b;
  }
  async function parse(text, pass){
    const t0 = String(text), i0 = t0.indexOf('CALCULMAGIQUE-'), t = (i0 > 0 ? t0.slice(i0) : t0).replace(/\s+/g, '');
    if (t.length > 3000000) throw bErr('Ce texte est beaucoup trop long pour être une sauvegarde.');
    const m = t.match(/^CALCULMAGIQUE-(P?[12])\.([0-9a-f]{8})\.([A-Za-z0-9+/]+={0,2})$/);
    if (!m) throw bErr('Ce texte n\'est pas un code de sauvegarde CALCUL MAGIQUE. Copie le code en entier, depuis « CALCULMAGIQUE ».');
    if (HAS && await sha8(m[3]) !== m[2]) throw bErr('Le code semble incomplet ou modifié. Copie-le en entier, sans rien changer.');
    let bytes; try { bytes = fromB64(m[3]); } catch (e) { throw bErr('Le code est illisible.'); }
    const enc = m[1][0] === 'P', oldFmt = m[1].endsWith('1');
    if (enc){
      if (!HAS) throw bErr('Ce code est protégé, mais cet appareil ne permet pas de le déverrouiller ici.');
      if (!pass) throw bErr('Ce code est protégé par un mot de passe.', 'needpass');
      if (bytes.length < 45) throw bErr('Le code semble incomplet.');
      try { bytes = new Uint8Array(await crypto.subtle.decrypt({name: 'AES-GCM', iv: bytes.slice(16, 28)}, await aesKey(pass, bytes.slice(0, 16), 'decrypt'), bytes.slice(28))); }
      catch (e) { throw bErr('Mot de passe incorrect, ou code modifié. Rien n\'a été changé.', 'badpass'); }
    }
    let d; try { d = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)); } catch (e) { throw bErr('Le code est illisible.'); }
    if (!d || d.app !== 'calcul-magique' || !Array.isArray(d.profiles)) throw bErr('Ce code ne ressemble pas à une sauvegarde de CALCUL MAGIQUE.');
    if (d.profiles.length > 40) throw bErr('Ce code contient trop de profils.');
    const profiles = d.profiles.map(p => oldFmt ? CM.store.fromOld(p) : CM.store.fixProfile(p)).filter(Boolean);
    if (!profiles.length) throw bErr('Ce code ne contient aucun profil.');
    return {profiles, info: {encrypted: enc, fromOld: oldFmt, saved: String(d.saved || '').slice(0, 10), rejected: d.profiles.length - profiles.length}};
  }
  function download(name, text){
    try {
      const url = URL.createObjectURL(new Blob([text], {type: 'text/plain;charset=utf-8'})), a = document.createElement('a');
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); return true;
    } catch (e) { return false; }
  }
  const fileText = code => 'Sauvegarde CALCUL MAGIQUE du ' + todayStr() + '\r\nGarde ce fichier ailleurs que sur le téléphone (ordinateur, clé USB, e-mail).\r\nPour restaurer : Espace parent > Sauvegardes > Restaurer, puis choisis ce fichier.\r\n\r\n' + code + '\r\n';
  return {make, parse, download, fileText, HAS};
})();
