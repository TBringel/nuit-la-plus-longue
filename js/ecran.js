// L'écran des joueurs. Il affiche l'état partagé, et rien d'autre.
const O = ['nuit', 'plan', 'cercle', 'preuves', 'regles'];
const ROM = ['', 'I', 'II', 'III'];
const svgH = $('#horloge svg'); dessinerHorloge(svgH);
const parId = id => PERSOS.find(p => p.id === id);
const portrait = p => `<img src="img/p-${p.img}.webp" alt="${h(p.nom)}">`;
const nomJoueur = id => etat.noms?.[id] ? ` (${h(etat.noms[id])})` : '';

function carte() {
  const a = etat.acte, svg = $('#carte svg');
  svg.innerHTML = '<g class="pieces">' + PIECES.map(p => {
    const cls = p.acte > a ? 'verrou' : p.acte === a ? 'ouvre' : ''; if (!cls) return '';
    return p.forme ? `<path class="${cls}" d="${p.forme}"/>` : `<rect class="${cls}" x="${p.r[0]}" y="${p.r[1]}" width="${p.r[2]}" height="${p.r[3]}"/>`;
  }).join('') + LIEUX.map(l => {
    const [x, y] = l.xy;
    if (etat.jetons.includes(l.id)) return `<g class="jeton" transform="translate(${x} ${y})"><circle r="15"/><path d="M-5.5,-5.5L5.5,5.5M5.5,-5.5L-5.5,5.5"/></g>`;
    return l.acte <= a ? `<circle class="halo" cx="${x}" cy="${y}" r="16"/><circle class="libre" cx="${x}" cy="${y}" r="8"/>` : '';
  }).join('') + NOMS.map(([t, x, y]) => `<text x="${x}" y="${y}"${/vest|cuis|TSF|escal|terr/i.test(t) ? ' class="petit"' : ''}>${h(t)}</text>`).join('') + '</g><g class="pendule" transform="translate(711.9 650)"><path class="hh" d="M0,2V-8"/><path class="mm" d="M0,3V-12.5"/></g>';
  const nom = l => h(l.salle + (l.nom ? ', ' + l.nom : ''));
  $('#lieux').innerHTML = [1, 2, 3].map(n => {
    const lieux = LIEUX.filter(l => l.acte === n);
    if (n > a) return `<h3>Acte ${ROM[n]}, encore fermé</h3><p class="ferme">${h([...new Set(lieux.map(l => l.salle[0].toLowerCase() + l.salle.slice(1)))].join(', '))}</p>`;
    return `<h3>Acte ${ROM[n]}</h3>` + lieux.map(l => etat.jetons.includes(l.id) ? `<p><s>${nom(l)}</s><span>fouillé</span></p>` : `<p><b>${nom(l)}</b><span>libre</span></p>`).join('');
  }).join('');
}

const htmlPiece = p => `<b>${h(p.titre)}</b><i>${h(p.lieu)}</i>${h(p.texte)}`;
let cleScene = '';
function scene() {
  const s = etat.scene, el = $('#scene'), corps = $('#s-corps');
  el.hidden = !s; if (!s) { cleScene = ''; return; }
  const cle = JSON.stringify({ ...s, chrono: 0 }); if (cle === cleScene) return; const nouvelle = s.id !== (cleScene && JSON.parse(cleScene).id); cleScene = cle;
  const textes = (s.textes || []).map(t => `<p class="grand">${h(t)}</p>`).join(''), titre = s.titre ? `<h2>${h(s.titre)}</h2>` : '';
  const visages = (s.qui || []).map(parId).filter(Boolean).map(p => `<figure>${portrait(p)}<figcaption>${h(p.nom)}${nomJoueur(p.id)}</figcaption></figure>`);
  if (s.type === 'horloges') {
    corps.innerHTML = titre + `<div class="duo">${s.horloges.map(x => `<figure><svg viewBox="-110 -110 220 220" role="img" aria-label="${h(x.nom + ' : ' + x.h)}"></svg><figcaption>${h(x.nom)}</figcaption></figure>`).join('')}</div>` + textes;
    $$('svg', corps).forEach((v, i) => { dessinerHorloge(v); reglerHorloge(v, minutes(s.horloges[i].h)); });
  } else if (s.type === 'chrono') corps.innerHTML = titre + `<div class="duo">${visages[0] || ''}<div class="chrono"></div>${visages[1] || ''}</div>` + textes;
  else if (s.type === 'perso') { const p = parId(s.qui?.[0]); corps.innerHTML = p ? `<div class="perso">${portrait(p)}<div><p class="lieu">${h(p.astre)}${nomJoueur(p.id)}</p><h2>${h(p.nom)}</h2><p class="lieu">${h(p.role)}</p><br><p class="grand">${h(p.bio)}</p></div></div>` : ''; }
  else if (s.type === 'piece') corps.innerHTML = `<div class="piece">${htmlPiece(s.piece)}</div>`;
  else if (s.type === 'liste') corps.innerHTML = titre + `<ul class="voix">${(s.lignes || []).map(l => `<li><span>${h(l[0])}</span><b>${h(l[1])}</b></li>`).join('')}</ul><br>` + textes;
  else corps.innerHTML = titre + textes;
  el.scrollTop = 0; if (nouvelle && s.son) Sons.jouer(s.son);
}

let etapeVue = etat.etape;
function afficher() {
  const dehors = etat.etape === 0;
  document.body.classList.toggle('dehors', dehors && etat.onglet === 'nuit');
  document.body.dataset.cam = dehors && etat.onglet === 'nuit' ? 'accueil' : etat.onglet;
  Decor.montrer(dehors ? 'accueil' : etat.etape === 7 ? 'aube' : etat.acte); Decor.redessiner();
  $('#accueil').hidden = !dehors; $('#jeu').hidden = dehors;
  $('#j-acte').textContent = FRISE.find(f => f[1].includes(etat.etape))?.[0] || '';
  $('#j-acte').hidden = $('#j-acte').textContent === etat.titre;
  $('#j-titre').textContent = etat.titre; $('#j-question').textContent = etat.question;
  $('#j-consignes').innerHTML = (etat.consignes || []).map(c => `<li>${h(c)}</li>`).join('');
  $('#horloge figcaption').textContent = etat.pendule?.nom || '';
  $('#frise').innerHTML = FRISE.map(([n, e]) => `<li class="${Math.max(...e) < etat.etape ? 'fait' : e.includes(etat.etape) ? 'ici' : ''}">${n}</li>`).join('');
  O.forEach(o => { $('#o-' + o).hidden = etat.onglet !== o; $(`#onglets [data-o=${o}]`).toggleAttribute('aria-current', false); });
  $(`#onglets [data-o=${etat.onglet}]`)?.setAttribute('aria-current', 'page');
  $('#nb').textContent = etat.preuves.length || '';
  $('#table').innerHTML = etat.preuves.length ? etat.preuves.map(p => `<button class="piece" data-n="${h(p.n)}">${htmlPiece(p)}</button>`).join('') : '<p class="vide">La table est vide. Les pièces trouvées y seront posées à la fin de chaque acte.</p>';
  $('#cartes').innerHTML = PERSOS.map(p => `<button data-p="${p.id}"${p.pnj ? ' class="pnj"' : ''}>${portrait(p)}<div class="qui">${etat.noms?.[p.id] ? `<span>${h(etat.noms[p.id])}</span>` : ''}<b>${h(p.nom)}</b><i>${h(p.role)}</i></div></button>`).join('');
  carte(); scene(); tic();
  if (etat.etape !== etapeVue) { etapeVue = etat.etape; Sons.jouer('cloche'); programmer(); }
  if (etat.surprise && etat.surprise.id !== surpriseVue) { surpriseVue = etat.surprise.id; if (Date.now() - etat.surprise.id < 20000) montrerSurprise(etat.surprise.n); }
}

let salon = 1380;
function tic() {
  const m = heureDuJeu();
  $('#mini').textContent = m == null ? '' : `${Math.floor(m / 60)} h ${String(Math.floor(m % 60)).padStart(2, '0')}`;
  $('#mini').hidden = etat.onglet === 'nuit';
  if (m != null) reglerHorloge(svgH, m);
  // La pendule du salon tourne aussi dans la maquette, tant que c'est elle qui donne l'heure.
  if (m != null && /salon/.test(etat.pendule.nom)) salon = m;
  reglerHorloge($('#carte .pendule'), salon);
  Decor.cible = m == null ? 0 : Math.min(1, ((m + 60) % 1440) / 540);
  const reste = etat.duree * 60000 - ecoule(etat.chrono);
  $('#j-reste').textContent = etat.afficherReste && etat.duree ? (reste > 60000 ? `Encore ${Math.ceil(reste / 60000)} minutes` : 'La fin approche') : '';
  $('#frise .ici')?.style.setProperty('--p', Math.min(100, etat.duree ? 100 * ecoule(etat.chrono) / (etat.duree * 60000) : 0) + '%');
  const c = $('#s-corps .chrono'), s = etat.scene;
  if (c && s?.chrono) { const r = Math.max(0, s.duree * 1000 - ecoule(s.chrono)); c.textContent = mmss(r); if (!r && !c.classList.contains('fini')) { c.classList.add('fini'); if (ecoule(s.chrono) < s.duree * 1000 + 3000) Sons.jouer('gong'); } if (r) c.classList.remove('fini'); }
}
setInterval(tic, 500);

// Surprises au hasard, toutes les 5 à 9 minutes, pendant les trois actes seulement.
let surpriseVue = etat.surprise?.id, prochaine = 0, dernieres = [];
function programmer() { prochaine = Date.now() + (5 + Math.random() * 4) * 60000; }
programmer();
setInterval(() => {
  if (!etat.hasard || ![2, 4, 5].includes(etat.etape) || !enMarche(etat.chrono) || etat.scene) { if (prochaine < Date.now() + 60000) prochaine = Date.now() + 60000; return; }
  if (Date.now() < prochaine) return;
  const libres = SURPRISES.map((_, i) => i).filter(i => !dernieres.includes(i)), n = libres[Math.floor(Math.random() * libres.length)];
  dernieres = [...dernieres, n].slice(-6); programmer();
  Sync.maj(e => { e.surprise = { id: Date.now(), n }; });
}, 2000);
let minuteur;
function montrerSurprise(n) {
  const s = SURPRISES[n]; if (!s) return; const el = $('#surprise');
  el.innerHTML = `<b>${h(s.texte)}</b>${h(s.defi)}`; el.hidden = false; Sons.jouer(s.son);
  clearTimeout(minuteur); minuteur = setTimeout(() => { el.hidden = true; }, 25000);
}
$('#surprise').onclick = e => { e.currentTarget.hidden = true; };

// Commandes
const aller = o => Sync.maj(e => { e.onglet = o; });
const fermer = () => { if (etat.scene) Sync.maj(e => { e.scene = null; }); };
const plein = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); };
function son(on) { const a = Sons.basculer(on); $('#b-son').textContent = a ? 'Son activé' : 'Son coupé'; $('#b-son').setAttribute('aria-pressed', a); }
$('#onglets').onclick = e => { const b = e.target.closest('[data-o]'); if (b) aller(b.dataset.o); };
$('#cartes').onclick = e => { const b = e.target.closest('[data-p]'); if (b) Sync.maj(x => { x.scene = { id: Date.now(), type: 'perso', qui: [b.dataset.p] }; }); };
$('#table').onclick = e => { const b = e.target.closest('[data-n]'); const p = b && etat.preuves.find(x => String(x.n) === b.dataset.n); if (p) Sync.maj(x => { x.scene = { id: Date.now(), type: 'piece', piece: p }; }); };
$('#s-fermer').onclick = fermer;
$('#b-son').onclick = () => son();
$('#b-plein').onclick = plein;
$('#b-entrer').onclick = () => { son(true); Sons.jouer('cloche'); veille(); if (document.documentElement.requestFullscreen) plein(); $('#b-entrer').hidden = true; };
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || $('#d-regie').open) return;
  const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
  if (i >= 0) aller(O[i]); else if (e.key === 'Escape') fermer(); else if (e.key.toLowerCase() === 'f') plein(); else if (e.key.toLowerCase() === 'm') son();
});

// Liaison avec le téléphone du MJ
let pair, essai = 0;
const codeNeuf = () => [...crypto.getRandomValues(new Uint8Array(6))].map(v => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[v % 31]).join('');
let code = lire('nuit-code', null) || codeNeuf(); ecrire('nuit-code', code);
const dire = t => { $('#lien-etat').textContent = t; };
function ecouter() {
  if (!window.Peer) return dire('La liaison avec un téléphone est indisponible ici.');
  dire('Préparation de la liaison…');
  pair = new Peer(ID_PAIR(code), window.NUIT_PAIR || {});
  pair.on('open', () => { essai = 0; dire('En attente du téléphone.'); });
  pair.on('connection', c => { Sync.brancher(c); c.on('open', () => dire('Téléphone relié.')); c.on('close', () => dire('Téléphone déconnecté. Il se reliera tout seul.')); });
  pair.on('disconnected', () => setTimeout(() => { if (!pair.destroyed && pair.disconnected) pair.reconnect(); }, 3000));
  pair.on('error', e => {
    if (e.type === 'unavailable-id' && ++essai > 4) { code = codeNeuf(); ecrire('nuit-code', code); essai = 0; montrerCode(); }
    if (!['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) return;
    dire('Pas de liaison pour le moment. Vérifie la connexion internet.');
    if (e.type === 'unavailable-id' || pair.destroyed) { pair.destroy(); setTimeout(ecouter, 5000); }
  });
}
function montrerCode() {
  const url = new URL('regie.html#' + code, location.href).href; $('#code').textContent = code;
  if (location.protocol.startsWith('http') && window.qrcode) { const q = qrcode(0, 'M'); q.addData(url); q.make(); $('#qr').innerHTML = q.createSvgTag({ scalable: true, margin: 0 }); }
}
$('#b-regie').onclick = () => { if (!pair) ecouter(); montrerCode(); $('#d-regie').showModal(); };
$('#b-fenetre').onclick = () => { const f = open('regie.html', 'nuit-regie', 'width=1100,height=800'); if (f) { Sync.fenetres.add(f); $('#d-regie').close(); } };
if (lire('nuit-liaison', false)) ecouter();
Sync.ecouteurs.push(() => { if (Sync.pairs.size) ecrire('nuit-liaison', true); });

// Neige
{
  const c = $('#neige'), x = c.getContext('2d'); let f = [];
  const taille = () => { c.width = innerWidth; c.height = innerHeight; f = [...Array(Math.min(130, Math.round(innerWidth / 13)))].map(() => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: 1 + Math.random() * 2.4, v: .25 + Math.random() * .8 })); };
  addEventListener('resize', taille); taille();
  const tour = () => { x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#ffffffb0'; for (const p of f) { p.y += p.v; p.x += Math.sin(p.y / 60) * .3; if (p.y > c.height) { p.y = -4; p.x = Math.random() * c.width; } x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); } requestAnimationFrame(tour); };
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) tour();
}
Sync.ecouteurs.push(afficher);
try { Sync.canal?.postMessage({ nuit: 1, bonjour: 1 }); } catch { /* seul */ }
if (window.opener) Sync.ouvrir(window.opener);
afficher(); veille();
