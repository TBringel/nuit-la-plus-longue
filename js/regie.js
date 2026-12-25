// La régie : le MJ pilote l'écran et suit sa partie. Les textes secrets sont déchiffrés ici, avec le mot de passe.
let MJ = null, vue = 'scene';
const CLE_P = 'nuit-mj';
const VIDE = () => ({ faites: {}, qui: {}, qui2: {}, signe: {}, but: {}, votes: {}, jeu: '', disparue: 0, passes: {} });
let prive = { ...VIDE(), ...lire(CLE_P, {}) };
const garder = () => ecrire(CLE_P, prive);
const nomDe = id => { const p = PERSOS.find(x => x.id === id); return p ? p.nom.replace(/^(Dr|Me|Cdt) /, '') : ''; };
const court = id => nomDe(id).split(' ').pop();
const avecNom = id => court(id) + (etat.noms?.[id] ? ` (${etat.noms[id]})` : '');

// Déchiffrement
const net = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[\s_-]+/g, '-');
async function dechiffrer(mdp) {
  const b = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), C = crypto.subtle;
  const base = await C.importKey('raw', new TextEncoder().encode(net(mdp)), 'PBKDF2', false, ['deriveKey']);
  const cle = await C.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b(MJ_CHIFFRE.sel), iterations: MJ_CHIFFRE.iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await C.decrypt({ name: 'AES-GCM', iv: b(MJ_CHIFFRE.iv) }, cle, b(MJ_CHIFFRE.texte))));
}
async function entrer(mdp, discret) {
  if (!window.crypto?.subtle) { $('#erreur').textContent = 'Ce navigateur bloque le déchiffrement ici. Ouvre la page en https.'; return; }
  $('#erreur').textContent = discret ? '' : 'Ouverture…';
  try { MJ = await dechiffrer(mdp); } catch { $('#erreur').textContent = discret ? '' : 'Mot de passe incorrect.'; return; }
  try { sessionStorage.setItem('nuit-mdp', mdp); } catch { /* tant pis */ }
  $('#porte').hidden = true; $('#regie').hidden = false; $('#erreur').textContent = '';
  dessiner(); relier(); veille();
}
$('#porte').onsubmit = e => { e.preventDefault(); entrer($('#mdp').value); };
$('#porte button').disabled = false; // le bouton n'est actif qu'une fois la page prête
$('#voir').onchange = e => { $('#mdp').type = e.target.checked ? 'text' : 'password'; };

// Étapes et temps
function allerEtape(i) {
  const s = MJ.etapes[i]; if (!s) return;
  Sync.maj(e => Object.assign(e, { etape: i, titre: s.titre, question: s.question, consignes: s.consignes, acte: s.acte, duree: s.duree, pendule: s.pendule || null, scene: null, onglet: 'nuit', chrono: { cumul: 0, depuis: s.duree ? Date.now() : 0 } }));
  vue = 'scene'; dessiner(); scrollTo(0, 0);
}
$('#prec').onclick = () => demander('Revenir à l\'étape précédente ?', "Le temps de l'étape repart de zéro.", 'Revenir', () => allerEtape(etat.etape - 1));
$('#suiv').onclick = () => { const s = MJ.etapes[etat.etape + 1]; if (s) demander(s.nom, "L'écran change tout de suite et le temps démarre.", 'Lancer', () => allerEtape(etat.etape + 1)); };
$('#pause').onclick = () => Sync.maj(e => basculer(e.chrono));
$('#regie header').addEventListener('click', e => { const m = e.target.closest('[data-min]'); if (m) Sync.maj(x => { x.duree = Math.max(1, x.duree + Number(m.dataset.min)); }); });
function demander(titre, texte, oui, faire) {
  const d = $('#d'); d.innerHTML = `<form method="dialog"><h2>${h(titre)}</h2><p>${h(texte)}</p><button class="or" value="oui">${h(oui)}</button><button value="non">Annuler</button></form>`;
  d.returnValue = ''; d.onclose = () => { if (d.returnValue === 'oui') faire(d); }; d.showModal(); return d;
}
const projeter = s => Sync.maj(e => { e.scene = { type: 'texte', ...s, id: Date.now() }; });

function entete() {
  if (!MJ) return;
  const s = MJ.etapes[etat.etape], reste = etat.duree * 60000 - ecoule(etat.chrono);
  $('#etape').textContent = s.nom; $('#temps').textContent = etat.duree ? (reste >= 0 ? mmss(reste) : mmss(reste) + ' de retard') : 'Prêt';
  $('#temps').classList.toggle('tard', etat.duree > 0 && reste < 0);
  $('#prec').disabled = etat.etape === 0; $('#suiv').disabled = etat.etape === MJ.etapes.length - 1;
  $('#pause').textContent = enMarche(etat.chrono) ? 'Pause' : 'Reprendre'; $$('#regie header .boutons button').forEach(b => { b.disabled = !etat.duree; });
  const c = $('#chrono-scene'); if (c && etat.scene?.chrono) c.textContent = mmss(Math.max(0, etat.scene.duree * 1000 - ecoule(etat.scene.chrono)));
}
setInterval(entete, 500);

// Vues
const btn = (a, v, t, p) => `<button data-a="${a}" data-x="${h(v)}"${p === undefined ? '' : ` aria-pressed="${!!p}"`}>${h(t)}</button>`;
const options = (sel, ids = JOUEURS.map(p => p.id), vide = '…') => `<option value="">${vide}</option>` + ids.map(id => `<option value="${id}"${sel === id ? ' selected' : ''}>${h(avecNom(id))}</option>`).join('');
const champ = (cle, id, val, ids, vide) => `<select data-c="${cle}" data-id="${id}" aria-label="${h(cle + ' ' + id)}">${options(val, ids, vide)}</select>`;
const VUES = {
  scene() {
    const i = etat.etape, s = MJ.etapes[i], sc = etat.scene, a = MJ.aides[i];
    return `<section><h2>À faire</h2><div class="faire">${s.faire.map((t, k) => `<label><input type="checkbox" data-f="${i}-${k}"${prive.faites[i + '-' + k] ? ' checked' : ''}><span>${h(t)}</span></label>`).join('')}</div>
      ${i < MJ.etapes.length - 1 ? `<p style="margin-top:.8em"><button class="or" data-a="suivante">Étape suivante : ${h(MJ.etapes[i + 1].nom)}</button></p>` : ''}</section>
    ${s.annonces.length ? `<section><h2>À lire à voix haute</h2>${s.annonces.map(k => { const n = MJ.annonces[k]; return `<div class="dire"><strong>${h(n.titre)}</strong>${n.textes.map(t => `<p>${h(t)}</p>`).join('')}<div class="boutons">${btn('annonce', k, sc?.cle === k ? "À l'écran" : "Projeter à l'écran", sc?.cle === k)}</div></div>`; }).join('')}</section>` : ''}
    ${i === 6 ? `<section><h2>Plaidoiries</h2><p class="note">${h(MJ.notes.plaidoiries)}</p><div class="boutons" style="margin-top:.6em">${JOUEURS.map(p => btn('plaidoirie', p.id, avecNom(p.id), prive.passes[p.id])).join('')}</div></section>` : ''}
    <section><h2>L'écran des joueurs</h2>
      <div class="boutons">${[['nuit', 'La nuit'], ['plan', 'Le plan'], ['cercle', 'Le Cercle'], ['preuves', 'Les preuves'], ['regles', 'Les règles']].map(([k, t]) => btn('onglet', k, t, etat.onglet === k)).join('')}</div>
      ${sc ? `<p style="margin:.8em 0 .4em">À l'écran : <b>${h(sc.titre || sc.piece?.titre || nomDe(sc.qui?.[0]) || 'une annonce')}</b> <span id="chrono-scene"></span></p><div class="boutons">${btn('fermer', '', "Fermer l'annonce")}${sc.chrono ? btn('chrono', '', enMarche(sc.chrono) ? 'Pause' : 'Reprendre') : ''}</div>` : ''}
      <h3>Moments</h3><div class="boutons">${btn('confrontation', '', 'Confrontation, 3 min')}${btn('murmure', '', 'Lire un murmure')}${btn('surprise', '', 'Surprise au hasard')}</div>
      <label class="ligne" style="margin-top:1em"><input type="checkbox" data-o="hasard"${etat.hasard ? ' checked' : ''}> Surprises automatiques, toutes les 5 à 9 minutes pendant les actes</label>
      <label class="ligne" style="margin-top:.7em"><input type="checkbox" data-o="afficherReste"${etat.afficherReste ? ' checked' : ''}> Montrer aux joueurs le temps restant</label></section>
    ${a ? `<section><h2>Aider ou brouiller</h2><h3>Aider, du plus discret au plus direct</h3><ul>${a.aider.map(t => `<li>${h(t)}</li>`).join('')}</ul><h3>Brouiller, sans mentir sur un fait</h3><ul>${a.brouiller.map(t => `<li>${h(t)}</li>`).join('')}</ul></section>` : ''}
    ${s.section ? `<section class="guide"><h2>Le guide de cette étape</h2><div class="defile">${MJ.trame[s.section - 1].html}</div></section>` : ''}`;
  },
  fouilles() {
    const vus = [1, 2, 3].sort((x, y) => (y === Math.max(1, etat.acte)) - (x === Math.max(1, etat.acte)) || x - y);
    return `<section class="large"><p><b>Pris</b> pose un jeton sur le plan. <b>Sur la table</b> montre la pièce à tous, dans l'onglet Les preuves.</p></section>` + vus.map(n => `<section><h2>Acte ${['', 'I', 'II', 'III'][n]}</h2>${MJ.pieces.filter(p => p.acte === n).map(p => {
      const pris = etat.jetons.includes(p.place), pose = etat.preuves.some(x => x.n === p.n);
      return `<div class="lieu"><b>${p.n}. ${h(p.titre)}</b><p class="note">${h(p.lieu)}</p><p>${h(p.texte)}</p><div class="boutons">${champ('qui', p.n, prive.qui[p.n], undefined, 'Qui ?')}${n === 3 ? champ('qui2', p.n, prive.qui2[p.n], undefined, 'Et qui ?') : ''}${btn('pris', p.n, 'Pris', pris)}${btn('table', p.n, 'Sur la table', pose)}</div></div>`;
    }).join('')}</section>`).join('') + `<section><h2>${h(MJ.notes.coupTitre)}</h2><p>${h(MJ.notes.coup)}</p><div class="champ"><label for="disp">Pièce disparue</label><select id="disp" data-disp><option value="0">Aucune</option>${MJ.pieces.map(p => `<option value="${p.n}"${prive.disparue === p.n ? ' selected' : ''}>${p.n}. ${h(p.titre)}</option>`).join('')}</select></div></section>`;
  },
  persos() {
    return `<section><h2>Qui joue qui</h2><p class="note">Les prénoms s'affichent sur l'écran, sous les portraits.</p>${JOUEURS.map(p => `<div class="champ"><label for="n-${p.id}">${h(nomDe(p.id))}</label><input id="n-${p.id}" data-nom="${p.id}" value="${h(etat.noms?.[p.id] || '')}" placeholder="Prénom" autocomplete="off"></div>`).join('')}</section>
    <section><h2>Présenter à l'écran</h2><div class="boutons">${PERSOS.map(p => btn('perso', p.id, court(p.id), etat.scene?.type === 'perso' && etat.scene.qui?.[0] === p.id)).join('')}</div></section>
    <section class="tab"><h2>Qui était où</h2><div class="defile">${MJ.trame[12].html}</div></section>
    <section class="guide"><h2>${h(MJ.trame[14].titre)}</h2><div class="defile">${MJ.trame[14].html}</div></section>`;
  },
  final() {
    const r = resultat();
    return `<section><h2>${h(MJ.notes.lettreTitre)}</h2><p class="note">${h(MJ.notes.lettre)}</p>${JOUEURS.filter(p => p.id !== MJ.notes.lettrePour).map(p => `<div class="champ"><span>${h(avecNom(p.id))}</span><select data-c="signe" data-id="${p.id}" aria-label="Signature de ${h(court(p.id))}">${[['', "N'a pas signé"], ['1', 'A signé'], ['2', 'Maintient']].map(([v, t]) => `<option value="${v}"${(prive.signe[p.id] || '') === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`).join('')}<p><b>${Object.values(prive.signe).filter(v => v === '2').length}</b> signatures maintenues.</p></section>
    <section><h2>Les accusations</h2>${JOUEURS.map(p => `<h3>${h(avecNom(p.id))} accuse</h3><div class="champ">${champ('va', p.id, prive.votes[p.id]?.a, PERSOS.filter(x => x.id !== 'vauquelin').map(x => x.id), "L'assassin")}${champ('vc', p.id, prive.votes[p.id]?.c, PERSOS.filter(x => x.id !== 'vauquelin').map(x => x.id), 'Le complice')}</div>`).join('')}
      <p style="margin:1em 0 .5em">${r.total ? `${r.total} feuille${r.total > 1 ? 's' : ''} sur 6. ${r.demasque ? "L'assassin est démasqué." : r.egalite ? "Égalité en tête : l'assassin n'est pas démasqué." : "L'assassin n'est pas démasqué."}` : 'Aucune feuille saisie.'}</p><div class="boutons">${btn('depouiller', '', 'Projeter le dépouillement')}</div></section>
    <section><h2>Les buts personnels</h2>${JOUEURS.map(p => `<h3>${h(avecNom(p.id))}</h3><ul>${MJ.buts[p.id].map(t => `<li>${h(t)}</li>`).join('')}</ul><div class="boutons">${[['0', 'Manqué'], ['1', 'À moitié'], ['2', 'Atteint']].map(([v, t]) => btn('but', p.id + ':' + v, t, String(prive.but[p.id] ?? '') === v)).join('')}</div>`).join('')}</section>
    <section><h2>Les étoiles</h2><div class="champ"><label for="jr">Meilleur jeu de rôle</label><select id="jr" data-jeu>${options(prive.jeu)}</select></div>
      <div class="tab"><table>${r.points.map(([id, n]) => `<tr><td>${h(avecNom(id))}</td><td>${n} ★</td></tr>`).join('')}</table></div><div class="boutons" style="margin-top:.8em">${btn('etoiles', '', 'Projeter le classement')}</div></section>
    <section><h2>Nouvelle soirée</h2><p>Remet l'écran et tes notes à zéro. Fais-le après un essai, avant la vraie partie.</p><div class="boutons" style="margin-top:.6em">${btn('raz', '', 'Tout remettre à zéro')}</div></section>`;
  },
  guide() { return `<section class="large guide"><h2>Le guide complet</h2>${MJ.trame.map(t => `<details><summary>${h(t.titre)}</summary><div class="defile">${t.html}</div></details>`).join('')}<div class="boutons" style="margin-top:1em">${btn('verrou', '', 'Verrouiller la régie')}</div></section>`; },
};
function resultat() {
  const v = {}, feuilles = JOUEURS.map(p => prive.votes[p.id]?.a).filter(Boolean); feuilles.forEach(a => { v[a] = (v[a] || 0) + 1; });
  const rang = Object.entries(v).sort((a, b) => b[1] - a[1]), egalite = rang.length > 1 && rang[0][1] === rang[1][1];
  const demasque = !!rang.length && !egalite && rang[0][0] === MJ.assassin;
  const points = JOUEURS.map(({ id }) => {
    const camp = id === MJ.assassin || id === MJ.complice, w = prive.votes[id] || {};
    return [id, (camp ? (feuilles.length && !demasque ? 2 : 0) : (w.a === MJ.assassin ? 2 : 0) + (w.c === MJ.complice ? 1 : 0)) + Number(prive.but[id] || 0) + (prive.jeu === id ? 1 : 0)];
  }).sort((a, b) => b[1] - a[1]);
  return { rang, egalite, demasque, points, total: feuilles.length };
}
function dessiner() {
  if (!MJ) return;
  $$('#menu button').forEach(b => b.toggleAttribute('aria-current', b.dataset.v === vue));
  const ouverts = $$('#vue details').map(d => d.open), foyer = document.activeElement?.id;
  $('#vue').innerHTML = VUES[vue](); $$('#vue details').forEach((d, i) => { d.open = !!ouverts[i]; });
  if (foyer) document.getElementById(foyer)?.focus(); entete();
}
$('#menu').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { vue = b.dataset.v; $('#vue').innerHTML = ''; dessiner(); scrollTo(0, 0); } };

// Actions
const piece = n => MJ.pieces.find(p => p.n === Number(n));
const publique = p => ({ n: p.n, titre: p.titre, lieu: p.lieu, texte: p.texte });
const chrono = () => ({ cumul: 0, depuis: Date.now() });
const ACTIONS = {
  suivante: () => $('#suiv').click(),
  annonce: k => { const { pendule, ...a } = MJ.annonces[k]; Sync.maj(e => { if (e.scene?.cle === k) { e.scene = null; return; } e.scene = { type: 'texte', ...a, cle: k, id: Date.now() }; if (pendule) e.pendule = pendule; }); },
  onglet: k => Sync.maj(e => { e.onglet = k; e.scene = null; }),
  fermer: () => Sync.maj(e => { e.scene = null; }),
  chrono: () => Sync.maj(e => { if (e.scene?.chrono) basculer(e.scene.chrono); }),
  perso: id => Sync.maj(e => { e.scene = e.scene?.type === 'perso' && e.scene.qui[0] === id ? null : { type: 'perso', qui: [id], id: Date.now() }; }),
  surprise: () => Sync.maj(e => { let n; do n = Math.floor(Math.random() * SURPRISES.length); while (n === e.surprise?.n); e.surprise = { id: Date.now(), n }; }),
  plaidoirie: id => { prive.passes[id] = 1; garder(); projeter({ type: 'chrono', titre: 'La parole est à ' + nomDe(id), qui: [id], duree: 60, chrono: chrono() }); },
  confrontation() {
    const ids = PERSOS.filter(p => p.id !== 'vauquelin').map(p => p.id);
    const d = demander('Confrontation', 'Trois minutes, questions libres, devant tous.', "Lancer à l'écran", () => { const [a, b] = [$('#c1').value, $('#c2').value]; if (a && b && a !== b) projeter({ type: 'chrono', titre: 'Confrontation', qui: [a, b], duree: 180, chrono: chrono() }); });
    $('p', d).insertAdjacentHTML('afterend', `<select id="c1" aria-label="Première personne">${options('', ids, 'Première personne')}</select><select id="c2" aria-label="Seconde personne">${options('', ids, 'Seconde personne')}</select>`);
  },
  murmure() {
    const d = demander('Un murmure', "Recopie le mot trouvé dans la boîte. L'écran l'affiche sans signature.", "Projeter à l'écran", () => { const t = $('#mur').value.trim(); if (t) projeter({ titre: "On murmure, dans l'Observatoire…", textes: ['« ' + t + ' »'], son: 'vent' }); });
    $('p', d).insertAdjacentHTML('afterend', '<textarea id="mur" rows="3" maxlength="240" aria-label="Texte du murmure"></textarea>');
  },
  pris: n => Sync.maj(e => { const l = piece(n).place; if (e.jetons.includes(l)) { e.jetons = e.jetons.filter(x => x !== l); e.preuves = e.preuves.filter(x => x.n !== Number(n)); } else e.jetons.push(l); }),
  table: n => Sync.maj(e => { const p = piece(n); if (e.preuves.some(x => x.n === p.n)) e.preuves = e.preuves.filter(x => x.n !== p.n); else { e.preuves.push(publique(p)); if (!e.jetons.includes(p.place)) e.jetons.push(p.place); if (prive.disparue === p.n) { prive.disparue = 0; garder(); } } }),
  but: v => { const [id, n] = v.split(':'); prive.but[id] = Number(n); garder(); dessiner(); },
  depouiller() { const r = resultat(); if (r.total) projeter({ type: 'liste', titre: 'Le Cercle accuse', lignes: r.rang.map(([id, n]) => [nomDe(id), n + ' voix']), textes: [r.egalite ? 'Égalité. Les personnes en tête se lèvent.' : `${nomDe(r.rang[0][0])}, levez-vous.`], son: 'gong' }); },
  etoiles: () => projeter({ type: 'liste', titre: 'Les étoiles de la nuit', lignes: resultat().points.map(([id, n]) => [avecNom(id), n ? '★'.repeat(n) : '0']), son: 'cloche' }),
  raz: () => demander('Tout remettre à zéro ?', "Les jetons, les preuves, les votes et tes notes seront effacés. Les prénoms restent.", 'Tout effacer', () => { prive = VIDE(); garder(); const noms = etat.noms; Sync.maj(e => Object.assign(e, NEUF(), { noms, cree: Date.now() })); vue = 'scene'; dessiner(); }),
  verrou: () => { try { sessionStorage.removeItem('nuit-mdp'); } catch { /* rien */ } location.reload(); },
};
$('#vue').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACTIONS[b.dataset.a](b.dataset.x); });
$('#vue').addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.f) { prive.faites[d.f] = t.checked; garder(); return; }
  if (d.o) return Sync.maj(x => { x[d.o] = t.checked; });
  if (d.nom) return Sync.maj(x => { x.noms = { ...x.noms, [d.nom]: t.value.trim().slice(0, 24) }; });
  if ('disp' in d) { prive.disparue = Number(t.value); garder(); if (prive.disparue) Sync.maj(x => { x.preuves = x.preuves.filter(p => p.n !== prive.disparue); }); return; }
  if ('jeu' in d) prive.jeu = t.value;
  else if (d.c === 'va' || d.c === 'vc') prive.votes[d.id] = { ...prive.votes[d.id], [d.c[1]]: t.value };
  else if (d.c) prive[d.c][d.id] = t.value;
  garder(); if (vue === 'final') dessiner();
});

// Liaison avec l'écran : même navigateur (automatique) ou téléphone (code)
let pair, conn, code = (location.hash.slice(1) || lire('nuit-code-ecran', '')).toUpperCase(), essai;
function dire(t, ok, saisie) { const l = $('#lien'); l.className = ok ? 'ok' : ''; l.innerHTML = h(t) + (saisie ? ' <button id="saisir">Saisir le code de l\'écran</button>' : ''); }
function relier() {
  if (window.opener) { Sync.ouvrir(window.opener); return dire("Reliée à l'écran, sur cet ordinateur.", true); }
  try { Sync.canal?.postMessage({ nuit: 1, bonjour: 1 }); } catch { /* seul */ }
  if (!code) return dire('Sur le même ordinateur, la liaison est automatique.', false, true);
  if (!window.Peer) return dire('La liaison à distance est indisponible ici.');
  connecter();
}
function connecter() {
  clearTimeout(essai); if (conn?.open) return; dire('Connexion à l\'écran ' + code + '…', false, true);
  const appeler = () => {
    conn = pair.connect(ID_PAIR(code), { reliable: true }); Sync.brancher(conn); const c = conn;
    c.on('open', () => { ecrire('nuit-code-ecran', code); dire('Reliée à l\'écran ' + code + '.', true); });
    c.on('close', () => { if (c === conn) rater('Liaison coupée. Nouvel essai…'); });
  };
  if (pair && !pair.destroyed && !pair.disconnected) return (appeler(), veiller());
  pair?.destroy(); pair = new Peer(window.NUIT_PAIR || {}); pair.on('open', appeler);
  pair.on('error', e => rater(e.type === 'peer-unavailable' ? `Écran ${code} introuvable. Ouvre « Régie » sur l'écran.` : 'Pas de liaison. Vérifie la connexion internet.')); veiller();
}
function veiller() { clearTimeout(essai); essai = setTimeout(() => { if (!conn?.open) { pair?.destroy(); connecter(); } }, 12000); }
function rater(t) { dire(t, false, true); clearTimeout(essai); essai = setTimeout(connecter, 4000); }
document.addEventListener('visibilitychange', () => { if (MJ && code && !window.opener && document.visibilityState === 'visible' && !conn?.open) connecter(); });
$('#lien').onclick = e => {
  if (e.target.id !== 'saisir') return;
  const d = demander("Code de l'écran", "Il s'affiche sur l'écran quand on appuie sur « Régie ».", 'Relier', () => { const v = $('#cod').value.trim().toUpperCase(); if (v) { code = v; conn?.close(); pair?.destroy(); pair = null; connecter(); } });
  $('p', d).insertAdjacentHTML('afterend', `<input id="cod" maxlength="6" autocapitalize="characters" autocomplete="off" value="${h(code)}" aria-label="Code de l'écran">`);
};

Sync.ecouteurs.push(() => {
  if (!MJ) return; const actif = document.activeElement;
  if (actif?.dataset?.nom && $('#vue').contains(actif)) return entete(); // ne pas interrompre la saisie d'un prénom
  dessiner();
});
let garde; try { garde = sessionStorage.getItem('nuit-mdp'); } catch { /* rien */ }
if (garde) entrer(garde, true);
