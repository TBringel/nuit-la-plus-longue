// Pendule d'observatoire (cadran émaillé, aiguilles bleuies) dans un <svg viewBox="-110 -110 220 220">.
let nHorloge = 0;
function dessinerHorloge(svg) {
  const id = 'h' + nHorloge++, R = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  const pol = (r, i, n) => { const a = i / n * 2 * Math.PI; return [r * Math.sin(a), -r * Math.cos(a)].map(v => v.toFixed(2)); };
  svg.innerHTML = `<defs><linearGradient id="${id}" x1=".1" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#ffe3ae"/><stop offset=".35" stop-color="#c98a3c"/><stop offset=".6" stop-color="#7a4718"/><stop offset="1" stop-color="#e2a95c"/></linearGradient>
  <radialGradient id="${id}f" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="#fffdf6"/><stop offset=".7" stop-color="#fbeed5"/><stop offset="1" stop-color="#e3c9a0"/></radialGradient>
  <linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="#3657a8"/><stop offset="1" stop-color="#141f4c"/></linearGradient></defs>
  <circle r="108" fill="url(#${id})"/><circle r="99.5" fill="#3a1f0c"/><circle r="97" fill="url(#${id}f)"/>
  <circle r="91" fill="none" stroke="#1b1a22" stroke-width=".6"/><circle r="85.5" fill="none" stroke="#1b1a22" stroke-width=".6"/>
  ${[...Array(60)].map((_, i) => { const g = i % 5 === 0, [a, b] = pol(85.5, i, 60), [c, d] = pol(91, i, 60); return `<path d="M${a},${b}L${c},${d}" stroke="#1b1a22" stroke-width="${g ? 2.6 : .8}"/>`; }).join('')}
  ${R.map((t, i) => { const [x, y] = pol(70, i, 12); return `<text x="${x}" y="${y}" transform="rotate(${i > 3 && i < 9 ? i * 30 + 180 : i * 30} ${x} ${y})" text-anchor="middle" dominant-baseline="central" font-family="Bellefair,serif" font-size="24" fill="#1b1a22">${t}</text>`; }).join('')}
  <g fill="url(#${id}b)" stroke="url(#${id}b)"><g class="hh"><path d="M-2.4,14L-2.4,-26L2.4,-26L2.4,14Z" stroke="none"/><circle cy="-32" r="6.4" fill="none" stroke-width="3"/><path d="M-3.2,-38.5L0,-55L3.2,-38.5Z" stroke="none"/></g>
  <g class="mm"><path d="M-1.7,20L-1.5,-52L1.5,-52L1.7,20Z" stroke="none"/><circle cy="-57" r="5" fill="none" stroke-width="2.4"/><path d="M-2.2,-62L0,-87L2.2,-62Z" stroke="none"/></g></g>
  <circle r="5" fill="url(#${id})"/>`;
}
function reglerHorloge(svg, min) {
  svg.querySelector('.hh')?.setAttribute('transform', `rotate(${(min / 2) % 360})`);
  svg.querySelector('.mm')?.setAttribute('transform', `rotate(${(min * 6) % 360})`);
}
