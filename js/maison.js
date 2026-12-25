// Le décor : la maquette de l'Observatoire, dont les pièces s'éclairent, et le ciel qui tourne autour de l'étoile polaire.
const VUES = { accueil: 'nuit-3', 0: 'nuit-0', 1: 'nuit-1', 2: 'nuit-2', 3: 'nuit-3', aube: 'aube' };
const Decor = {
  vue: '', nuit: 0, cible: 0, trait: 0,
  montrer(cle) {
    if (cle === this.vue) return; this.vue = cle; const nom = VUES[cle], boite = document.querySelector('#vues');
    let img = boite.querySelector(`[data-n="${nom}"]`);
    if (!img) { img = new Image(); img.alt = ''; img.dataset.n = nom; img.src = `img/${nom}.webp`; boite.append(img); }
    // L'ancienne vue reste dessous le temps du fondu, pour ne jamais laisser voir le ciel à travers la maison.
    const finir = () => { if (VUES[this.vue] !== nom) return; boite.append(img); void img.offsetWidth; img.classList.add('la'); setTimeout(() => { if (VUES[this.vue] === nom) boite.querySelectorAll('img').forEach(i => { if (i !== img) i.classList.remove('la'); }); }, 3100); };
    img.complete && img.naturalWidth ? finir() : img.decode().then(finir, finir);
  },
};
{
  const c = document.querySelector('#ciel'), x = c.getContext('2d');
  // Tirage fixe : le même ciel à chaque ouverture.
  let g = 21121928; const hasard = () => ((g = (g * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const TEINTES = ['#dfe8ff', '#ffffff', '#ffe6c4', '#bcd0ff', '#ffd3a8'];
  const etoiles = [...Array(1100)].map(() => ({ r: .02 + 1.5 * Math.sqrt(hasard()), a: hasard() * 2 * Math.PI, e: .7 + 1.7 * hasard() ** 5, o: .35 + .65 * hasard() ** 1.4, t: TEINTES[Math.floor(hasard() * 5)] }));
  const CIEL = [[0, ['#080d28', '#141d52', '#33407e']], [.45, ['#070b24', '#10224f', '#2c4a7c']], [.8, ['#0f1a46', '#36427f', '#9a7197']], [1, ['#4c62a6', '#c08fae', '#ffc39a']]];
  const mel = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const teintes = p => { let i = 1; while (i < CIEL.length - 1 && p > CIEL[i][0]) i++; const [a, A] = CIEL[i - 1], [b, B] = CIEL[i], t = Math.min(1, Math.max(0, (p - a) / (b - a))); return A.map((v, k) => mel(v, B[k], t)); };
  function dessiner() {
    const L = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(L * d) || c.height !== Math.round(H * d)) { c.width = Math.round(L * d); c.height = Math.round(H * d); }
    x.setTransform(d, 0, 0, d, 0, 0);
    const p = Decor.nuit, T = teintes(p), m = document.querySelector('#carte'), b = Math.min(H, m.offsetTop + m.offsetHeight * .62);
    const gr = x.createLinearGradient(0, 0, 0, b); gr.addColorStop(0, T[0]); gr.addColorStop(.55, T[1]); gr.addColorStop(1, T[2]); x.fillStyle = gr; x.fillRect(0, 0, L, H);
    // Le pôle est dans l'axe de la lunette. Les traînées s'allongent avec la nuit.
    const cam = getComputedStyle(document.body).getPropertyValue('--cam'), dx = /translateX\(-11%\)|-9\.5%/.test(cam) && m.offsetTop <= 0 ? parseFloat(cam.match(/-[\d.]+/)[0]) / 100 * m.offsetWidth : 0;
    const X = m.offsetLeft + m.offsetWidth * .5545 + dx, Y = Math.max(m.offsetTop + m.offsetHeight * .02, 10), R = Math.max(L, H) * .8;
    const arc = (.09 + .85 * Math.min(p, .85)) * Decor.trait, tour = p * 1.6, vis = Math.max(0, 1 - Math.max(0, p - .78) / .2);
    x.lineCap = 'round';
    for (const s of etoiles) { const r = s.r * R, a = s.a - tour; x.globalAlpha = s.o * vis * (1 - .35 * Math.min(1, arc)); x.strokeStyle = s.t; x.lineWidth = s.e; x.beginPath(); x.arc(X, Y, r, a, a + Math.max(arc, .8 / r)); x.stroke(); }
    if (vis) { x.globalAlpha = vis; const h = x.createRadialGradient(X, Y, 0, X, Y, 16); h.addColorStop(0, '#fff'); h.addColorStop(.12, '#ffffffcc'); h.addColorStop(1, '#ffffff00'); x.fillStyle = h; x.beginPath(); x.arc(X, Y, 16, 0, 7); x.fill(); }
    x.globalAlpha = 1;
  }
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches; let avant = 0, prochain = 0, sale = true;
  const boucle = t => {
    const dt = Math.min(100, t - avant); avant = t;
    const loin = Math.abs(Decor.cible - Decor.nuit) > .0004 || Decor.trait < 1;
    if (calme) { Decor.nuit = Decor.cible; Decor.trait = 1; }
    else { Decor.trait = Math.min(1, Decor.trait + dt / 4500); Decor.nuit += (Decor.cible - Decor.nuit) * Math.min(1, dt / 1400); }
    if ((loin && t > prochain) || sale) { dessiner(); sale = false; prochain = t + 32; }
    requestAnimationFrame(boucle);
  };
  Decor.redessiner = () => { sale = true; }; addEventListener('resize', Decor.redessiner);
  requestAnimationFrame(boucle);
}
