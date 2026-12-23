// État partagé entre l'écran et la régie. Il ne contient que ce que les joueurs ont le droit de voir.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage bloqué : on continue sans */ } };

const CLE = 'nuit-etat';
const NEUF = () => ({
  cree: 0, rev: 0, etape: 0, titre: '', question: '', consignes: [], acte: 0,
  duree: 0, chrono: { cumul: 0, depuis: 0 }, pendule: null, afficherReste: false,
  onglet: 'nuit', scene: null, jetons: [], preuves: [], hasard: true, surprise: null, noms: {},
});
let etat = { ...NEUF(), ...lire(CLE, {}) };

// Chronomètres : { cumul: ms déjà écoulées, depuis: horodatage du dernier départ, ou 0 en pause }
const ecoule = c => c.cumul + (c.depuis ? Date.now() - c.depuis : 0);
const enMarche = c => !!c.depuis;
const basculer = c => { c.cumul = ecoule(c); c.depuis = c.depuis ? 0 : Date.now(); };
const mmss = ms => { const s = Math.round(Math.abs(ms) / 1000); return (ms < -500 ? '+' : '') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const minutes = t => { const [a, b] = t.split(':').map(Number); return a * 60 + b; };

// L'heure du jeu avance avec l'acte, ralentit s'il déborde, et n'atteint jamais l'heure de fin.
function heureDuJeu(e = etat) {
  if (!e.pendule) return null;
  const de = minutes(e.pendule.de); let a = minutes(e.pendule.a); if (a < de) a += 1440;
  const t = e.duree ? ecoule(e.chrono) / (e.duree * 60000) : 0;
  const p = t < .8 ? t : .8 + .2 * (1 - Math.exp(-(t - .8) / .2));
  return (de + (a - de) * Math.max(0, p)) % 1440;
}

const Sync = {
  ecouteurs: [], fenetres: new Set(), pairs: new Set(),
  canal: typeof BroadcastChannel === 'function' ? new BroadcastChannel('nuit') : null,
  message() { return { nuit: 1, t: Date.now(), etat }; },
  diffuser() {
    const m = this.message();
    try { this.canal?.postMessage(m); } catch { /* canal indisponible */ }
    for (const f of this.fenetres) { try { f.closed ? this.fenetres.delete(f) : f.postMessage(m, '*'); } catch { this.fenetres.delete(f); } }
    for (const c of this.pairs) if (c.open) c.send(m);
  },
  prevenir() { ecrire(CLE, etat); this.ecouteurs.forEach(f => f(etat)); },
  recevoir(m) {
    if (!m || m.nuit !== 1) return;
    if (m.bonjour) return this.diffuser();
    const n = m.etat; if (!n || typeof n.rev !== 'number' || typeof n.cree !== 'number') return;
    if (n.cree < etat.cree || (n.cree === etat.cree && n.rev <= etat.rev)) return;
    const decalage = Date.now() - m.t; // les deux appareils n'ont pas forcément la même heure
    for (const c of [n.chrono, n.scene?.chrono]) if (c?.depuis) c.depuis += decalage;
    etat = { ...NEUF(), ...n };
    this.prevenir(); this.diffuser();
  },
  maj(f) { f(etat); if (!etat.cree) etat.cree = Date.now(); etat.rev++; this.prevenir(); this.diffuser(); },
  ouvrir(f) { this.fenetres.add(f); try { f.postMessage({ nuit: 1, bonjour: 1 }, '*'); } catch { /* fenêtre fermée */ } },
  brancher(conn) {
    conn.on('open', () => { this.pairs.add(conn); conn.send(this.message()); });
    conn.on('data', m => this.recevoir(m));
    const fin = () => this.pairs.delete(conn);
    conn.on('close', fin); conn.on('error', fin);
  },
};
if (Sync.canal) Sync.canal.onmessage = e => Sync.recevoir(e.data);
addEventListener('message', e => {
  if (e.data?.nuit !== 1 || !(e.source === window.opener || Sync.fenetres.has(e.source))) return;
  Sync.recevoir(e.data);
});
addEventListener('storage', e => { if (e.key === CLE && e.newValue) { try { Sync.recevoir({ nuit: 1, t: Date.now(), etat: JSON.parse(e.newValue) }); } catch { /* ignoré */ } } });

// Empêche l'appareil de se mettre en veille pendant la partie.
async function veille() { try { if (document.visibilityState === 'visible') await navigator.wakeLock?.request('screen'); } catch { /* non pris en charge */ } }
document.addEventListener('visibilitychange', veille);
const ID_PAIR = code => 'nuit-pic-de-l-ourse-' + code.toLowerCase();
