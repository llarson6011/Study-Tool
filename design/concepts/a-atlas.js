{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';

/* ── Real GEOG 104 Lecture Exam 3 topics (src/data/geog104Lec3.ts). State is preview-only. ── */
const TOPICS = [
  { u: 'Unit 1 · Ch. 11 · Nov 12 & 17', t: 'Earth’s spheres, continental drift & seafloor spreading', img: 'photos/gulf-of-maine-modis.jpg', pos: 'center', d: 'How the four spheres interact, and the evidence (fossils, matching coasts, paleomagnetic stripes, crust ages) that turned continental drift into plate tectonics.', s: ['done', 'Studied'] },
  { u: 'Unit 1 · Ch. 11–12 · Nov 17', t: 'Plate boundaries, subduction, folds & faults', img: 'slides/geog104-lec3/nov17-p6-s46-boundaries.jpg', pos: '22% 50%', z: 1.7, d: 'Divergent, convergent and transform boundaries, and why the Cascades have explosive volcanoes but the San Andreas does not.', s: ['done', 'Studied'] },
  { u: 'Unit 2 · Ch. 12 · Nov 19', t: 'Seismic waves, magnitude, liquefaction & tsunamis', img: 'photos/alaska-1964-rail-damage.jpg', pos: 'center 70%', d: 'P, S and surface waves; why M8 releases about 1,000× the energy of M6; how shaking turns saturated sediment into a fluid.', s: ['miss', '2 missed · revisit'] },
  { u: 'Unit 3 · Ch. 14 · Nov 24, Dec 1 & 3', t: 'Drainage basins, channel patterns & knickpoints', img: 'photos/goosenecks-satellite.jpg', pos: 'center', d: 'Stream energy against sediment load decides braided, meandering or entrenched channels. The Goosenecks record a river that was rejuvenated.', s: ['done', 'Studied'] },
  { u: 'Unit 4 · Ch. 17 · Dec 3 & 8', t: 'Glacier formation, dynamics & erosional landforms', img: 'photos/kennicott-portrait.jpg', pos: 'center 30%', d: 'Accumulation against ablation, abrasion and plucking, and reading cirques, arêtes, horns and hanging valleys.', s: ['here', 'You are here · 40%'] },
  { u: 'Unit 4 · Ch. 17 & 16 · Dec 8 (Dec 10 pending)', t: 'Till, drift, moraines, the Driftless Area & coasts', img: 'photos/kennicott-terminus.jpg', pos: 'center', d: 'Unsorted till against sorted outwash, the moraine family, and Wisconsin’s Driftless Area. Coastal lecture not yet held.', s: ['new', 'Not started'] },
];

/* ── Router ── */
const bar = $('#bar'), ribbon = $('#ribbon');
let screen = 'overview';
function go(id) {
  screen = id;
  $$('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  $$('.proto [data-go]').forEach(b => b.setAttribute('aria-current', b.dataset.go === id));
  ribbon.hidden = id === 'overview';
  $('#crumb').innerHTML = id === 'overview'
    ? '<button data-go="overview">GEOG 104 · Lecture Exam 3</button>'
    : '<button data-go="overview">GEOG 104</button><span>/</span><span>Glacier formation &amp; erosion</span>';
  closeSheet();
  window.scrollTo({ top: 0, behavior: 'instant' });
  onScroll();
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); go(g.dataset.go); }
  const c = e.target.closest('[data-src]'); if (c) openSheet(c.dataset.src);
});

/* ── Plates ── */
$('#plates').innerHTML = TOPICS.map((p, i) => `
  <button class="plate ${i === 4 ? 'open' : ''}" data-i="${i}" ${i === 4 ? 'data-go="lesson"' : ''}>
    <img src="${p.img}" alt="" style="object-position:${p.pos};${p.z ? `scale:${p.z};transform-origin:${p.pos}` : ""}">
    <div class="t"><div class="u">${p.u}</div><h3>${p.t}</h3>
    <div class="more">${p.d}</div><div class="state ${p.s[0]}">${p.s[1]}</div></div>
  </button>`).join('');
const plates = $$('.plate');
plates.forEach(p => p.addEventListener('mouseenter', () => plates.forEach(q => q.classList.toggle('open', q === p))));
$('#plates').addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const i = plates.indexOf(document.activeElement); if (i < 0) return;
  const n = plates[(i + (e.key === 'ArrowRight' ? 1 : plates.length - 1)) % plates.length];
  n.focus(); plates.forEach(q => q.classList.toggle('open', q === n));
});

/* ── Ribbon ── */
ribbon.innerHTML = TOPICS.map((p, i) => `<button class="${p.s[0] === 'done' ? 'done' : ''}" aria-current="${i === 4}" aria-label="${p.t}" data-tip="${p.t}"></button>`).join('') + '<span class="tip" id="tip"></span>';
$$('#ribbon button').forEach(b => {
  b.addEventListener('mouseenter', () => { const t = $('#tip'); t.textContent = b.dataset.tip; t.style.left = b.offsetLeft + 'px'; t.style.opacity = 1; });
  b.addEventListener('mouseleave', () => $('#tip').style.opacity = 0);
});

/* ── Bar behaviour: transparent on photos, hides while reading down ── */
let lastY = 0;
function onScroll() {
  const y = scrollY, h = innerHeight;
  bar.classList.toggle('solid', screen === 'practice' || y > h * .7);
  bar.classList.toggle('hide', screen === 'lesson' && y > h && y > lastY + 2);
  if (y < lastY - 2) bar.classList.remove('hide');
  lastY = y;
  const max = document.documentElement.scrollHeight - h;
  $('#prog').style.width = screen === 'lesson' && max > 0 ? (y / max * 100) + '%' : 0;
}
addEventListener('scroll', onScroll, { passive: true });

/* ── Scrollytelling: the active step picks the stage frame ── */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$('.step').forEach(s => s.classList.toggle('active', s === e.target));
  const f = e.target.dataset.frame;
  $$('#stage .frame').forEach(x => x.classList.toggle('on', x.id === f));
  if (e.target.dataset.mode === 'check') { tIn.value = 100; drawValley(); }
}), { rootMargin: '-45% 0px -45% 0px' });
$$('.step').forEach(s => io.observe(s));

const el = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const setP = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');

/* ── Frame 1: mass budget ── */
const bud = $('#bud'), sB = $('#svgBudget');
function drawBudget() {
  setP(bud);
  const b = +bud.value, xt = 600 + b * 2.4;
  const bed = x => x < 150 ? 70 + (x - 60) * 1.7 : 223 + (x - 150) * .33;
  sB.innerHTML = '';
  const defs = el('defs', {}, sB);
  const mk = (id, c) => { const m = el('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs); el('path', { d: 'M0 0L10 5L0 10z', fill: c }, m); };
  mk('ah', '#0f2a33'); mk('ah2', css('--accent'));
  const g = el('g', {}, sB);
  const B = []; for (let x = 40; x <= 880; x += 6) B.push([x, bed(Math.max(60, x))]);
  el('path', { d: 'M' + B.map(p => p[0] + ' ' + p[1].toFixed(1)).join(' L') + ' L880 520 L40 520Z', fill: css('--bg-4') }, g);
  const top = []; for (let x = 88; x <= xt; x += 5) { const k = Math.max(0, (xt - x) / (xt - 88)); top.push([x, bed(x) - (x < 150 ? 40 + (x - 88) * .6 : 78 * Math.pow(k, .5))]); }
  const iceD = `M88 ${bed(88)} L` + top.map(p => p[0] + ' ' + p[1].toFixed(1)).join(' L') + ` L${xt} ${bed(xt)} ` + B.filter(p => p[0] < xt && p[0] > 88).reverse().map(p => `L${p[0]} ${p[1].toFixed(1)}`).join(' ') + 'Z';
  el('path', { d: iceD, fill: css('--ice'), 'fill-opacity': .82 }, g);
  const T = (x, y, s, o = {}) => { const n = el('text', Object.assign({ x, y, fill: css('--ink-2'), 'font-family': 'Public Sans', 'font-size': 15 }, o), g); n.textContent = s; return n; };
  const ela = 400, ey = bed(ela) - 70;
  el('line', { x1: ela, x2: ela, y1: 120, y2: bed(ela), stroke: css('--ink-3'), 'stroke-dasharray': '3 5' }, g);
  T(ela, 108, 'Equilibrium line', { 'text-anchor': 'middle', fill: css('--ink-3'), 'font-size': 13 });
  T(ela - 24, 150, 'Zone of accumulation', { 'text-anchor': 'end', 'font-weight': 600, fill: css('--ink') });
  T(ela - 24, 170, 'more snow survives than melts', { 'text-anchor': 'end', 'font-size': 13, fill: css('--ink-3') });
  T(ela + 24, 150, 'Zone of ablation', { 'font-weight': 600, fill: css('--ink') });
  T(ela + 24, 170, 'melting & calving win', { 'font-size': 13, fill: css('--ink-3') });
  for (let x = 170; x < xt - 70; x += 95) el('path', { d: `M${x} ${bed(x) - 26} L${x + 48} ${bed(x + 48) - 26}`, stroke: '#0f2a33', 'stroke-opacity': .7, 'stroke-width': 2.2, 'marker-end': 'url(#ah)' }, g);
  T(190, bed(190) - 44, 'ice flows downhill', { fill: '#0f2a33', 'font-size': 13, 'font-weight': 600, transform: `rotate(18.3 190 ${bed(190) - 44})` });
  const ty = bed(xt);
  el('circle', { cx: xt, cy: ty, r: 6, fill: css('--accent') }, g);
  const dir = b > 8 ? 'advances' : b < -8 ? 'retreats' : 'holds its position';
  T(xt, ty + 36, 'Terminus ' + dir, { 'text-anchor': 'middle', fill: css('--accent-ink'), 'font-weight': 600 });
  if (Math.abs(b) > 8) { const s = b > 0 ? 1 : -1; el('path', { d: `M${xt + s * 16} ${ty + 12} l${s * 30} ${s * 10}`, stroke: css('--accent'), 'stroke-width': 2.4, 'marker-end': 'url(#ah2)' }, g); }
  $('#budOut').textContent = b > 8 ? 'Accumulation > ablation' : b < -8 ? 'Ablation > accumulation' : 'In balance';
}
bud.addEventListener('input', drawBudget);

/* ── Frame 3: V → U cross-section ── */
const tIn = $('#t'), sV = $('#svgValley');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function drawValley(hl) {
  setP(tIn);
  const t = tIn.value / 100, m = clamp((t - .28) / .47), iceA = t < .25 ? 0 : t < .4 ? (t - .25) / .15 : t < .72 ? 1 : clamp(1 - (t - .72) / .12);
  const prof = x => { const u = clamp(Math.abs((x - 450) / 330)); const V = 150 + 250 * (1 - u); const U = 150 + 290 * (1 - Math.pow(u, 3.4)); return (1 - m) * V + m * U; };
  const P = []; for (let x = 120; x <= 780; x += 6) P.push([x, prof(x)]);
  const line = P.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1].toFixed(1)).join(' ');
  sV.innerHTML = '';
  const g = el('g', {}, sV);
  el('path', { d: `M40 150 L120 150 ${line.replace('M', 'L')} L860 150 L860 520 L40 520Z`, fill: css('--bg-4') }, g);
  el('path', { d: `M40 150 L120 150 ${line.replace('M', 'L')} L860 150`, fill: 'none', stroke: css('--ink-3'), 'stroke-width': 1.5 }, g);
  if (iceA > 0) {
    const yIce = 175;
    const ice = P.filter(p => p[1] > yIce);
    el('path', { d: `M${ice[0][0]} ${yIce} ` + ice.map(p => `L${p[0]} ${p[1].toFixed(1)}`).join(' ') + ` L${ice[ice.length - 1][0]} ${yIce}Z`, fill: css('--ice'), 'fill-opacity': .75 * iceA }, g);
  }
  const floor = prof(450);
  if (t < .3 || t > .82) el('path', { d: `M${450 - (t < .3 ? 10 : 22)} ${floor - 3} q${t < .3 ? 10 : 22} 7 ${t < .3 ? 20 : 44} 0`, fill: css('--ocean'), stroke: css('--ocean'), 'stroke-width': 2 }, g);
  const T = (x, y, s, o = {}) => { const n = el('text', Object.assign({ x, y, fill: css('--ink-2'), 'font-family': 'Public Sans', 'font-size': 15 }, o), g); n.textContent = s; };
  const phase = t < .28 ? 'River valley' : t < .76 ? 'Glacier occupies the valley' : 'After the ice: U-shaped trough';
  T(450, 110, phase, { 'text-anchor': 'middle', 'font-family': 'Newsreader', 'font-size': 26, fill: css('--ink') });
  if (t < .28) T(450, floor + 34, 'Narrow V: a river cuts down, mostly in one line', { 'text-anchor': 'middle', fill: css('--ink-3') });
  if (t >= .28) {
    const strong = hl ? css('--ok') : css('--accent-ink');
    T(450, floor + 34, 'Abrasion: striae, polish, rock flour', { 'text-anchor': 'middle', fill: strong, 'font-weight': 600 });
    const wx = 450 - 300 * Math.pow(.55, 1) , wy = prof(wx);
    T(wx - 110, wy + 6, 'Plucking ←', { fill: strong, 'font-weight': 600 });
    el('path', { d: `M${wx - 4} ${wy + 18} l-14 6 m14 -6 l-6 -12`, stroke: strong, 'stroke-width': 2, fill: 'none' }, g);
  }
  if (t > .76) T(450, floor - 24, 'misfit stream', { 'text-anchor': 'middle', fill: css('--ink-3'), 'font-size': 13 });
  $('#tOut').textContent = phase;
}
tIn.addEventListener('input', () => drawValley());

/* ── Frame 4: landforms ── */
const LF = {
  cirque: ['Cirque', 'Amphitheater-shaped bowl carved at the head of an alpine glacier by plucking and abrasion.'],
  tarn: ['Tarn', 'A lake sitting inside a cirque after the ice melts (Upper Thornton Lake, Dec 8 · Slide 58).'],
  arete: ['Arête', 'Knife-edge ridge left between two cirques or glacial valleys eroding toward each other.'],
  horn: ['Horn', 'Pyramid-shaped peak carved where three or more cirques meet, like the Matterhorn.'],
  col: ['Col', 'A low pass or saddle cut through an arête.'],
  hanging: ['Hanging valley', 'A tributary trough left perched above the deeper main trough; streams leave it as waterfalls (Yosemite, Dec 8 · Slide 53).'],
  trough: ['U-shaped trough', 'The main glacial valley: broad floor, steep walls. Flooded by the sea, it becomes a fjord.'],
};
const sL = $('#svgLand');
function drawLand(sel = 'cirque') {
  const ink = css('--ink-3'), r1 = css('--bg-4'), r2 = css('--bg-3'), snow = css('--ink');
  const dk = css('--bg-4'), mid = css('--bg-3'), lit = document.documentElement.dataset.theme === 'light' ? '#c9c3b2' : '#3a4239', hi = document.documentElement.dataset.theme === 'light' ? '#fbfaf5' : '#d9ddd2', water = css('--ocean');
  sL.innerHTML = `
  <path d="M0 300 L90 250 L170 262 L250 190 L330 150 L400 104 L450 40 L505 100 L560 140 L612 160 L660 150 L740 178 L820 140 L900 210 L900 520 L0 520Z" fill="${dk}"/>
  <path d="M450 40 L505 100 L560 140 L612 160 L660 150 L740 178 L820 140 L900 210 L900 300 L470 190Z" fill="${lit}" fill-opacity=".55"/>
  <path d="M450 40 L478 96 L470 150 L452 178 L436 130 L428 92Z" fill="${hi}" fill-opacity=".9"/>
  <path d="M450 40 L428 92 L436 130 L452 178 L420 160 L400 104Z" fill="${hi}" fill-opacity=".45"/>
  <path d="M450 40 L400 104 L330 150 L250 190 M450 40 L505 100 L560 140 L612 160 L660 150 L740 178" stroke="${hi}" stroke-opacity=".75" stroke-width="1.6" fill="none" stroke-linejoin="bevel"/>
  <path d="M230 270 C 228 210, 300 178, 352 190 C 392 200, 408 236, 396 270 C 370 292, 262 296, 230 270Z" fill="${mid}"/>
  <path d="M236 262 C 240 220, 296 196, 340 204 C 300 214, 266 236, 256 270Z" fill="${dk}" fill-opacity=".8"/>
  <ellipse cx="318" cy="270" rx="50" ry="11" fill="${water}" fill-opacity=".9"/>
  <path d="M640 232 C 680 214, 740 212, 772 222 L782 300 C 742 310, 688 312, 650 306Z" fill="${mid}"/>
  <path d="M712 306 C 714 340, 711 370, 714 402" stroke="${water}" stroke-width="2.4" stroke-dasharray="2 4" fill="none"/>
  <path d="M0 520 L0 352 C 130 334 176 384 206 470 C 246 508 626 508 676 470 C 716 404 770 330 900 336 L900 520Z" fill="${css('--bg-2')}"/>
  <path d="M206 470 C 246 508 626 508 676 470" stroke="${css('--line-2')}" fill="none"/>
  <path d="M330 494 C 400 488 500 500 560 492" stroke="${water}" stroke-width="2.4" fill="none"/>
  ${[['cirque', 312, 236, 92, 56, 312, 172], ['tarn', 318, 270, 58, 18, 382, 300, 'start'], ['arete', 320, 158, 70, 26, 300, 132, 'end'], ['horn', 450, 100, 44, 62, 450, 26], ['col', 612, 158, 34, 20, 612, 132], ['hanging', 710, 262, 78, 52, 710, 206], ['trough', 450, 478, 230, 34, 450, 462]]
    .map(([k, cx, cy, rx, ry, lx, ly, a]) => `<g class="hot ${k === sel ? 'sel' : ''}" data-k="${k}" tabindex="0" role="button" aria-label="${LF[k][0]}"><ellipse class="zone" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/><text class="lbl" x="${lx}" y="${ly}" text-anchor="${a || 'middle'}">${LF[k][0]}</text></g>`).join('')}`;
  const d = LF[sel]; $('#defn').innerHTML = `<h4>${d[0]}</h4><p>${d[1]}</p>`;
}
sL.addEventListener('click', e => { const h = e.target.closest('.hot'); if (h) drawLand(h.dataset.k); });
sL.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const h = e.target.closest('.hot'); if (h) { e.preventDefault(); drawLand(h.dataset.k); } } });

/* ── Inline checks ── */
function makeCheck(root, opts, correct, onRight, onWrong, fbRight, fbWrong) {
  const keys = 'ABCD';
  root.insertAdjacentHTML('beforeend', opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${keys[i]}</span><span>${o}</span></button>`).join('') + '<div class="fb" aria-live="polite"></div>');
  const fb = root.querySelector('.fb'); let tries = 0;
  root.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b || root.dataset.done) return;
    const i = +b.dataset.i; tries++;
    if (i === correct) { b.classList.add('right'); root.dataset.done = 1; fb.innerHTML = fbRight(tries); onRight && onRight(); }
    else { b.classList.add('wrong'); fb.innerHTML = fbWrong(i, tries); onWrong && onWrong(i, tries); }
    fb.classList.add('on');
  });
}
makeCheck($('#chk1'), ['Abrasion and plucking', 'Saltation and solution', 'Liquefaction and subduction', 'Eluviation and illuviation'], 0,
  () => drawValley(true), null,
  n => `<b>${n === 1 ? 'Right.' : 'Right, on a second look.'}</b> Rock-studded ice grinds and polishes bedrock (abrasion), and ice freezes onto blocks and quarries them away (plucking). Both are labelled on the cross-section now. <button class="cite" data-src="dec08">Dec 8 · Slide 25</button>`,
  i => `<b>Not quite.</b> ${['', 'Saltation and solution are how <em>rivers</em> move sediment.', 'Liquefaction and subduction belong to the earthquake and tectonics units.', 'Eluviation and illuviation are soil-horizon processes from Lab 7.'][i]} Think about what the ice does to the bedrock it slides over. Try again.`);

const PR = ['A cirque, holding a tarn', 'A horn, holding a paternoster lake', 'An arête, holding a fjord', 'A hanging valley, holding an oxbow lake'];
makeCheck($('#chk2'), PR, 0,
  () => { $('#bowl').classList.add('on'); $('#tarnO').classList.add('on'); $('#annB').classList.add('on'); $('#annT').classList.add('on'); },
  () => { $('#bowl').classList.add('on'); $('#annB').classList.add('on'); },
  n => `<b>Correct.</b> The amphitheater is a <b>cirque</b>; the lake that fills it after the ice melts is a <b>tarn</b>. ${n > 1 ? 'Because this took a second attempt, it counts as assisted, not independent.' : 'First try, so it counts toward independent mastery.'}
     <div class="after"><button class="btn">Next question →</button><button class="btn ghost">Try a variation</button><button class="btn ghost" data-go="lesson">Back to the lesson</button></div>`,
  i => `<b>Look at the shape of the basin, not the peaks.</b> ${['', 'A horn is a sharp pyramid peak; paternoster lakes are a chain of lakes down a trough.', 'An arête is a knife-edge ridge, and fjords are troughs flooded by the sea.', 'A hanging valley is a perched side trough, and oxbow lakes belong to meandering rivers.'][i]} The outline on the photo traces the bowl. What is a bowl at the head of a glacier called?`);

/* ── Source sheet ── */
const SRC = {
  dec03: ['Dec 3 lecture · Glacial formation & dynamics', 'Slide 51 · PDF page 7 · 6-up handout', 'pages/dec03-p7.jpg', 'geog104-dec03.pdf · page 7 of 16'],
  dec08: ['Dec 8 lecture · Glacial erosion & deposition', 'Slide 25 · PDF page 3 · 6-up handout', 'pages/dec08-p3.jpg', 'geog104-dec08.pdf · page 3'],
  dec08b: ['Dec 8 lecture · Glacial erosion & deposition', 'Slides 53–58 · PDF page 8 · 6-up handout', 'pages/dec08-p8.jpg', 'geog104-dec08.pdf · page 8'],
};
const sheet = $('#sheet');
function openSheet(k) { const s = SRC[k]; if (!s) return; $('#shTitle').firstChild.textContent = s[0]; $('#shSub').textContent = s[1]; $('#shImg').src = s[2]; $('#shImg').alt = s[0] + ', ' + s[1]; $('#shFoot').textContent = s[3]; sheet.classList.add('on'); $('#shClose').focus({ preventScroll: true }); }
function closeSheet() { sheet.classList.remove('on', 'wide'); }
$('#shClose').onclick = closeSheet;
$('#shWide').onclick = () => sheet.classList.toggle('wide');
$('#srcBtn').onclick = () => openSheet('dec03');

/* ── Theme & keys ── */
const theme = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; drawBudget(); drawValley(); drawLand($('#svgLand .sel')?.dataset.k); };
$('#themeBtn').onclick = theme;
addEventListener('keydown', e => {
  if (e.target.closest('input,textarea')) return;
  if (e.key === 'Escape') closeSheet();
  if (e.key === 't') theme();
  if (e.key === 's') sheet.classList.contains('on') ? closeSheet() : openSheet('dec03');
});
const q = new URLSearchParams(location.search);
if (q.get('theme')) document.documentElement.dataset.theme = q.get('theme');
drawBudget(); drawValley(); drawLand();
go(location.hash.slice(1) || 'overview');
}
