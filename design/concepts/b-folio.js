{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const setP = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');

/* Real GEOG 104 topics; marks are preview-only example state. */
const TOC = [
  ['Earth’s spheres, continental drift & seafloor spreading', 'Ch. 11 · Nov 12 & 17 · 12 min', 'Read', 'done', 'photos/gulf-of-maine-modis.jpg'],
  ['Plate boundaries, subduction, folds & faults', 'Ch. 11–12 · Nov 17 · 14 min', 'Read', 'done', 'photos/big-sur-coastline.jpg'],
  ['Seismic waves, logarithmic magnitude, liquefaction & tsunamis', 'Ch. 12 · Nov 19 · 14 min', 'Reading · 2 missed', 'cur miss', 'photos/alaska-1964-rail-damage.jpg'],
  ['Drainage basins, work of streams, channel patterns & knickpoints', 'Ch. 14 · Nov 24, Dec 1 & 3 · 14 min', 'Read', 'done', 'photos/goosenecks-satellite.jpg'],
  ['Glacier formation, dynamics & erosional landforms', 'Ch. 17 · Dec 3 & 8 · 16 min', 'Not started', '', 'photos/kennicott-portrait.jpg'],
  ['Till vs. drift, moraines, the Driftless Area & coastal preview', 'Ch. 17 & 16 · Dec 8 · Dec 10 pending', 'Not started', '', 'photos/kennicott-terminus.jpg'],
];
$('#toc').innerHTML = TOC.map((t, i) => `<li class="${t[3]}" tabindex="0" data-i="${i}" ${i === 2 ? 'data-go="essay"' : ''}><div><h3>${t[0]}</h3><div class="m">${t[1]}</div></div><span class="st">${t[2]}</span></li>`).join('');
$$('#toc li').forEach(li => li.addEventListener('mouseenter', () => { const im = $('#tocImg'); im.style.opacity = 0; setTimeout(() => { im.src = TOC[li.dataset.i][4]; im.style.opacity = 1; }, 180); }));

/* Router */
let cur = 'contents';
function go(id, to) {
  cur = id;
  $$('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  $$('.proto button').forEach(b => b.setAttribute('aria-current', b.dataset.go === id && (b.dataset.to || '') === (to || '')));
  $('#here').textContent = id === 'contents' ? 'GEOG 104 · Lecture Exam 3' : 'GEOG 104 / Seismic waves & magnitude';
  if (to) { const j = () => document.getElementById(to).scrollIntoView({ behavior: 'instant', block: to === 's-mag' ? 'start' : 'center' }); requestAnimationFrame(j); document.fonts.ready.then(() => setTimeout(j, 60)); }
  else scrollTo({ top: 0, behavior: 'instant' });
  draw();
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); go(g.dataset.go, g.dataset.to); return; }
  const l = e.target.closest('[data-lb]'); if (l) openLb(l.dataset.lb);
});

/* Spine */
const SECTIONS = [['s-intro', 'Elastic rebound'], ['s-waves', 'P, S and surface waves'], ['s-mag', 'Magnitude'], ['s-try', 'Try it'], ['s-liq', 'Liquefaction & tsunamis']];
$('#spine').innerHTML = SECTIONS.map(([id, t]) => `<a href="#${id}" data-s="${id}"><i></i><span>${t}</span></a>`).join('');
$('#spine').addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); document.getElementById(a.dataset.s).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('#spine a').forEach(a => a.classList.toggle('on', a.dataset.s === e.target.id)); }), { rootMargin: '-30% 0px -60% 0px' });
SECTIONS.forEach(([id]) => spy.observe(document.getElementById(id)));
addEventListener('scroll', () => $('#top').classList.toggle('solid', scrollY > 80), { passive: true });

/* Figure 1: seismogram */
const dist = $('#dist'), seis = $('#seis');
function drawSeis() {
  setP(dist);
  const d = +dist.value, W = seis.clientWidth || 900, H = seis.clientHeight || 380;
  const tP = d / 6, tS = d / 3.5, tR = d / 3.0, tMax = 320;
  const x = t => 60 + (t / tMax) * (W - 80);
  const mid = H / 2 - 10;
  let path = `M60 ${mid}`;
  for (let t = 0; t <= tMax; t += .25) {
    let a = 0;
    if (t > tP) a += 14 * Math.exp(-(t - tP) / 22) * Math.sin((t - tP) * 2.4);
    if (t > tS) a += 38 * Math.exp(-(t - tS) / 30) * Math.sin((t - tS) * 1.5);
    if (t > tR) a += 92 * Math.exp(-(t - tR) / 40) * Math.sin((t - tR) * .8);
    a += .9 * Math.sin(t * 7.1) * Math.sin(t * 1.3);
    path += ` L${x(t).toFixed(1)} ${(mid - Math.max(-140, Math.min(140, a))).toFixed(1)}`;
  }
  const lbl = (t, s, c, y) => `<line x1="${x(t)}" x2="${x(t)}" y1="${mid - 160}" y2="${mid + 150}" stroke="${c}" stroke-dasharray="3 5" opacity=".8"/><text x="${x(t) + 6}" y="${y}" fill="${c}" font-family="Public Sans" font-size="14" font-weight="600">${s}</text>`;
  const ticks = [0, 60, 120, 180, 240, 300].map(t => `<text x="${x(t)}" y="${H - 6}" fill="${css('--ink-4')}" font-family="Public Sans" font-size="12" text-anchor="middle">${t}s</text>`).join('');
  const lag = tS - tP;
  seis.innerHTML = `<line x1="60" x2="${W - 20}" y1="${mid}" y2="${mid}" stroke="${css('--line-2')}"/>
    <path d="${path}" fill="none" stroke="${css('--ink')}" stroke-width="1.3" stroke-linejoin="round"/>
    ${lbl(tP, 'P arrives', css('--ice'), mid - 140)}${lbl(tS, 'S arrives', css('--warn'), mid - 118)}${lbl(tR, 'Surface waves', css('--magma'), mid - 96)}
    <path d="M${x(tP)} ${mid + 124} L${x(tS)} ${mid + 124}" stroke="${css('--accent')}" stroke-width="2"/>
    <text x="${(x(tP) + x(tS)) / 2}" y="${mid + 146}" text-anchor="middle" fill="${css('--accent-ink')}" font-family="Public Sans" font-size="14" font-weight="600">S−P lag ≈ ${lag.toFixed(0)} s</text>
    ${ticks}`;
  $('#distOut').textContent = d + ' km';
}
dist.addEventListener('input', drawSeis);

/* Figure 2: magnitude — same math as computeEarthquakeScaleRatio in courseRegistry.ts */
function ratio(a, b) {
  const deltaMag = Math.round((b - a) * 10) / 10;
  return { deltaMag, amplitudeRatio: Math.round(Math.pow(10, deltaMag) * 10) / 10, energyRatio: Math.round(Math.pow(31.6227766, deltaMag)) };
}
const mA = $('#mA'), mB = $('#mB'), mag = $('#mag');
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' million' : n.toLocaleString('en-US');
function drawMag() {
  if (+mB.value < +mA.value) { const t = mA.value; mA.value = mB.value; mB.value = t; }
  [mA, mB].forEach(setP);
  const a = +mA.value, b = +mB.value, r = ratio(a, b);
  $('#mAo').textContent = 'M' + a.toFixed(1); $('#mBo').textContent = 'M' + b.toFixed(1);
  const W = mag.clientWidth || 900, H = mag.clientHeight || 420;
  // Energy as area: the small square is M_A, the large square has area × energyRatio.
  const maxSide = H - 40, side = Math.sqrt(r.energyRatio), unit = Math.max(maxSide / Math.max(side, 1), .0001);
  const sB = Math.min(maxSide, unit * side), sA = Math.max(unit, .5);
  const ox = W * .52, oy = 10;
  // Amplitude traces on the left
  const ampW = W * .42, mid = H / 2, amp = Math.log10(r.amplitudeRatio + 1);
  const trace = (k, scale, y0) => { let p = `M0 ${y0}`; for (let i = 0; i <= ampW; i += 3) p += ` L${i} ${(y0 - scale * Math.sin(i / 9) * Math.exp(-Math.pow((i - ampW / 2) / (ampW / 4), 2))).toFixed(1)}`; return p; };
  const bigAmp = Math.min(150, 12 * r.amplitudeRatio), smallAmp = Math.max(1.2, bigAmp / r.amplitudeRatio);
  mag.innerHTML = `
    <text x="0" y="18" fill="${css('--ink-3')}" font-family="Public Sans" font-size="13">Seismograph amplitude (same vertical scale)</text>
    <path d="${trace(0, smallAmp, H * .3)}" fill="none" stroke="${css('--ice')}" stroke-width="1.6"/>
    <text x="0" y="${H * .3 + 34}" fill="${css('--ice')}" font-family="Public Sans" font-size="13" font-weight="600">M${a.toFixed(1)}</text>
    <path d="${trace(0, bigAmp * .9, H * .72)}" fill="none" stroke="${css('--magma')}" stroke-width="1.6"/>
    <text x="0" y="${H - 6}" fill="${css('--magma')}" font-family="Public Sans" font-size="13" font-weight="600">M${b.toFixed(1)} · ${r.amplitudeRatio.toLocaleString('en-US')}× taller${bigAmp >= 150 ? ' (clipped)' : ''}</text>
    <text x="${ox}" y="18" fill="${css('--ink-3')}" font-family="Public Sans" font-size="13">Energy released, drawn as area</text>
    <rect x="${ox}" y="${oy + 22}" width="${sB}" height="${sB}" fill="${css('--magma')}" fill-opacity=".22" stroke="${css('--magma')}" stroke-width="1.2"/>
    <rect x="${ox}" y="${oy + 22}" width="${sA}" height="${sA}" fill="${css('--ice')}"/>
    ${sA < 6 ? `<path d="M${ox + sA + 4} ${oy + 26 + sA} l40 30" stroke="${css('--ice')}"/><text x="${ox + sA + 48}" y="${oy + 66 + sA}" fill="${css('--ice')}" font-family="Public Sans" font-size="13" font-weight="600">M${a.toFixed(1)} is this speck</text>` : ''}
    <text x="${ox + sB - 10}" y="${oy + 22 + sB - 14}" text-anchor="end" fill="${css('--magma')}" font-family="Newsreader" font-size="${Math.max(20, Math.min(54, sB / 6))}">${fmt(r.energyRatio)}×</text>`;
  $('#rD').textContent = '+' + r.deltaMag.toFixed(1);
  $('#rA').textContent = r.amplitudeRatio.toLocaleString('en-US') + '×';
  $('#rE').textContent = '≈ ' + fmt(r.energyRatio) + '×';
  $('#rEq').textContent = `amplitude 10^${r.deltaMag.toFixed(1)} · energy 31.6^${r.deltaMag.toFixed(1)}`;
}
[mA, mB].forEach(i => i.addEventListener('input', drawMag));

/* Try it: calculation with diagnosis of the common wrong answers */
const fb = $('#fb'); let tries = 0, hint = 0;
const H = ['First find the magnitude difference: 8.0 − 6.0 = 2.0 steps.', 'Each +1.0 step releases ~31.6× more energy. Multiply 31.6 × 31.6 (don’t add 31.6 + 31.6).'];
$('#ansForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = parseFloat($('#ans').value.replace(/[, ×x]/g, '')); if (isNaN(v)) return;
  tries++;
  let html;
  if (Math.abs(v - 1000) <= 50) html = `<b>Right: about 1,000×.</b> 8.0 − 6.0 = 2 steps, and 31.6 × 31.6 ≈ 1,000. ${tries === 1 && hint === 0 ? 'Solved on your own, so it counts toward independent mastery.' : 'You used a hint or a retry, so this counts as assisted. One more independent solve will clear it.'}`;
  else if (Math.abs(v - 63.2) < 1.5 || Math.abs(v - 63) < 1) html = `<b>You added the steps.</b> 31.6 + 31.6 treats the scale as linear. Each step <em>multiplies</em>: 31.6 × 31.6.`;
  else if (Math.abs(v - 100) < 3) html = `<b>That’s the amplitude, not the energy.</b> Amplitude grows 10× per step (100× for two). Energy grows ~31.6× per step.`;
  else if (Math.abs(v - 2) < .2 || Math.abs(v - 20) < 1) html = `<b>That treats magnitude as linear.</b> The scale is logarithmic: each whole step multiplies energy by ~31.6.`;
  else if (Math.abs(v - 31.6) < 1.5 || Math.abs(v - 32) < 1) html = `<b>That’s one step.</b> M6 to M8 is two steps, so multiply by 31.6 twice.`;
  else html = `<b>Not quite.</b> Start from the magnitude difference, then apply ~31.6× per step.`;
  fb.className = 'fb on ' + (html.startsWith('<b>Right') ? 'ok' : 'no'); fb.innerHTML = html;
  if (!html.startsWith('<b>Right')) setFigure();
});
$('#h1').addEventListener('click', () => {
  if (hint < H.length) { hint++; $('#ladder').querySelector('ol')?.remove(); $('#ladder').insertAdjacentHTML('beforeend', `<ol>${H.slice(0, hint).map(h => `<li>${h}</li>`).join('')}</ol>`); $('#h1').textContent = hint < H.length ? 'Show the next hint' : 'Show the full walkthrough'; }
  else { $('#ladder').querySelector('ol').insertAdjacentHTML('beforeend', '<li>Two steps = 31.6² ≈ 1,000× more energy (and 10² = 100× larger wave amplitude).</li>'); $('#h1').remove(); }
});
function setFigure() { mA.value = 6; mB.value = 8; drawMag(); }
$('#setFig').addEventListener('click', () => { setFigure(); document.getElementById('figMag').scrollIntoView({ behavior: 'smooth', block: 'center' }); });

/* Lightbox for sources */
const LB = { 'nov19-s34': ['slides/geog104-lec3/nov19-p4-s34-seismic.jpg', 'Nov 19 · Slide 34 · Seismic waves and seismograph'], 'nov19-p4': ['slides/geog104-lec3/nov19-p4-s34-seismic.jpg', 'Nov 19 · Slide 34 (PDF p. 4)'], 'nov19-p5': ['pages/nov19-p5.jpg', 'Nov 19 lecture · PDF page 5 · Slides 38–41'], 'nov19-p6': ['pages/nov19-p6.jpg', 'Nov 19 lecture · PDF page 6 · Slides 46–51'] };
function openLb(k) { const v = LB[k]; if (!v) return; $('#lbImg').src = v[0]; $('#lbImg').alt = v[1]; $('#lbCap').textContent = v[1] + ' · your place in the essay is kept'; $('#lb').classList.add('on'); }
const closeLb = () => $('#lb').classList.remove('on');
$('#lbX').onclick = closeLb; $('#lb').addEventListener('click', e => { if (e.target.id === 'lb') closeLb(); });
$('#srcAll').onclick = () => openLb('nov19-p5');

function draw() { drawSeis(); drawMag(); }
$('#themeBtn').onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; draw(); };
addEventListener('keydown', e => {
  if (e.target.closest('input')) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'j' || e.key === 'k') { const ids = SECTIONS.map(s => s[0]); const i = ids.findIndex(id => document.getElementById(id).getBoundingClientRect().top > 120); const n = e.key === 'j' ? Math.max(0, i) : Math.max(0, i - 2); document.getElementById(ids[n]).scrollIntoView({ behavior: 'smooth' }); }
});
addEventListener('resize', draw);
const q = new URLSearchParams(location.search); if (q.get('theme')) document.documentElement.dataset.theme = q.get('theme');
const [h, t] = (location.hash.slice(1) || 'contents').split(':');
go(h, t);
}
