// Dessine une horloge Art déco dans un <svg viewBox="-110 -110 220 220">.
let nHorloge = 0;
function dessinerHorloge(svg) {
  const id = 'h' + nHorloge++, R = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  const pol = (r, i, n) => { const a = i / n * 2 * Math.PI; return [r * Math.sin(a), -r * Math.cos(a)].map(v => v.toFixed(2)); };
  svg.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e2a6"/><stop offset=".5" stop-color="#c8a24b"/><stop offset="1" stop-color="#7a5c1e"/></linearGradient>
  <radialGradient id="${id}f"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#eadcc0"/></radialGradient></defs>
  <circle r="108" fill="url(#${id})"/><circle r="99" fill="#0e1a2b"/><circle r="95" fill="url(#${id}f)"/>
  ${[...Array(24)].map((_, i) => `<path d="M0,0L${pol(50, i * 2, 48)}L${pol(50, i * 2 + 1, 48)}Z" fill="#c8a24b" opacity=".2"/>`).join('')}
  <circle r="50" fill="none" stroke="#c8a24b"/>
  ${[...Array(60)].map((_, i) => { const g = i % 5 === 0, [a, b] = pol(g ? 84 : 88, i, 60), [c, d] = pol(92, i, 60); return `<path d="M${a},${b}L${c},${d}" stroke="#1a2230" stroke-width="${g ? 2.4 : .8}"/>`; }).join('')}
  ${R.map((t, i) => { const [x, y] = pol(71, i, 12); return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Limelight,serif" font-size="15" fill="#1a2230">${t}</text>`; }).join('')}
  <g class="hh"><path d="M-3.4,12L-4.4,-34L0,-52L4.4,-34L3.4,12Z" fill="#1a2230"/></g>
  <g class="mm"><path d="M-2.2,16L-2.8,-60L0,-83L2.8,-60L2.2,16Z" fill="#1a2230"/></g>
  <circle r="7" fill="url(#${id})" stroke="#1a2230"/>`;
}
function reglerHorloge(svg, min) {
  svg.querySelector('.hh')?.setAttribute('transform', `rotate(${(min / 2) % 360})`);
  svg.querySelector('.mm')?.setAttribute('transform', `rotate(${(min * 6) % 360})`);
}
