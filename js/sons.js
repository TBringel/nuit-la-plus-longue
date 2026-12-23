// Tous les sons sont fabriqués par le navigateur : aucun fichier à charger.
const Sons = {
  ctx: null, actif: false, fond: null,
  basculer(on = !this.actif) {
    if (on && !this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; this.ctx = new C(); }
    this.actif = on; if (on) { this.ctx.resume(); this.ambiance(); } else if (this.fond) { this.fond.gain.setTargetAtTime(0, this.ctx.currentTime, .3); }
    return this.actif;
  },
  bruit(duree) {
    const b = this.ctx.createBuffer(1, this.ctx.sampleRate * duree, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = this.ctx.createBufferSource(); s.buffer = b; return s;
  },
  filtre(type, f, q = 1) { const n = this.ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; },
  gain(v) { const g = this.ctx.createGain(); g.gain.value = v; g.connect(this.ctx.destination); return g; },
  ambiance() {
    if (!this.fond) {
      const s = this.bruit(6), f = this.filtre('bandpass', 320, .8), o = this.ctx.createOscillator(), og = this.ctx.createGain();
      this.fond = this.gain(0); s.loop = true; o.frequency.value = .07; og.gain.value = 160; o.connect(og).connect(f.frequency);
      s.connect(f).connect(this.fond); s.start(); o.start();
    }
    this.fond.gain.setTargetAtTime(.035, this.ctx.currentTime, 1.5);
  },
  note(f, t, d, v, type = 'sine', f2) {
    const o = this.ctx.createOscillator(), g = this.gain(0), a = this.ctx.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, a);
    if (f2) o.frequency.linearRampToValueAtTime(f2, a + d * .4);
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + Math.min(.03, d / 4)); g.gain.exponentialRampToValueAtTime(.0005, a + d);
    o.connect(g); o.start(a); o.stop(a + d + .05);
  },
  jouer(nom) {
    if (!this.actif || !this.ctx) return;
    const t = this.ctx.currentTime;
    if (nom === 'vent') { const s = this.bruit(6), f = this.filtre('bandpass', 300, 1.4), g = this.gain(0); f.frequency.linearRampToValueAtTime(900, t + 2.5); f.frequency.linearRampToValueAtTime(260, t + 6); g.gain.linearRampToValueAtTime(.3, t + 2.2); g.gain.linearRampToValueAtTime(0, t + 6); s.connect(f).connect(g); s.start(); }
    if (nom === 'feu') for (let i = 0; i < 26; i++) { const s = this.bruit(.05), f = this.filtre('highpass', 900 + Math.random() * 2500), g = this.gain(0), a = t + Math.random() * 3; g.gain.setValueAtTime(.12 + Math.random() * .3, a); g.gain.exponentialRampToValueAtTime(.001, a + .05); s.connect(f).connect(g); s.start(a); }
    if (nom === 'loup') { this.note(310, 0, 3.4, .13, 'triangle', 470); this.note(290, 1.6, 3.2, .06, 'triangle', 430); }
    if (nom === 'cloche') [1, 2.4, 3.9].forEach((k, i) => this.note(262 * k, 0, 4 - i, .14 / (i + 1)));
    if (nom === 'minuit') for (let n = 0; n < 3; n++) [1, 2.4].forEach(k => this.note(196 * k, n * 1.6, 3, .16 / k));
    if (nom === 'radio') {
      const s = this.bruit(9), f = this.filtre('bandpass', 1800, .6), g = this.gain(.09); g.gain.setValueAtTime(.09, t + 7.5); g.gain.linearRampToValueAtTime(0, t + 9);
      s.connect(f).connect(g); s.start(); [2, 3, 4, 5].forEach(a => this.note(1000, a, .12, .16)); this.note(1000, 6, .7, .18);
    }
    if (nom === 'gong') [1, 1.5, 2.76].forEach(k => this.note(110 * k, 0, 5, .2 / k));
  },
};
