{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const X = lon => ((lon < 0 ? lon + 360 : lon) - 100) * 8;
const Y = lat => (45 - lat) * 8;

/* ── Real GEOG 178 Exam 2 topics + prerequisites (src/data/geog178Exam2.ts). Marks = preview state. ── */
const T = [
  ['g178-u1-food-greenrev', 1, 'Food security & the Green Revolution', 'Ch. 10 · 12 min', 'photos/center-pivot-farmland.jpg', 'ok', []],
  ['g178-u1-livestock-aquaculture', 1, 'The 10% rule, feedlots & aquaculture', 'Ch. 10 · 12 min', '', 'ok', [0]],
  ['g178-u1-pests-gmo-organic', 1, 'Pesticide resistance, IPM & GMOs', 'Ch. 10 · 14 min', '', 'miss', [0]],
  ['g178-u2-hazards-toxicology', 2, 'Four hazard categories & toxicants', 'Ch. 14 · 12 min', '', 'ok', []],
  ['g178-u2-endocrine-biomagnif', 2, 'Endocrine disruptors & biomagnification', 'Ch. 14 · 15 min', 'photos/osprey-with-fish.jpg', 'new', [3]],
  ['g178-u2-risk-policy', 2, 'Risk assessment, TSCA & REACH', 'Ch. 14 · 12 min', '', 'new', [4]],
  ['g178-u3-circulation-enso', 3, 'Gyres, upwelling & El Niño', 'Ch. 16 · 15 min', 'photos/big-sur-coastline.jpg', 'next', []],
  ['g178-u3-coastal-pollution', 3, 'Reefs, bleaching & red tides', 'Ch. 16 · 12 min', 'photos/coral-bleaching.jpg', 'new', [6]],
  ['g178-u3-fisheries-conservation', 3, 'Overfishing, bycatch & reserves', 'Ch. 16 · 13 min', '', 'new', [7]],
  ['g178-u4-fossil-eroi-rebound', 4, 'Fossil fuels, EROI & the rebound effect', 'Ch. 19 lectures · 18 min', 'photos/pumpjacks-dusk.jpg', 'new', []],
  ['g178-u5-current-events-visuals', 5, 'Spring 2026 satellite & news visuals', 'Image slides · 12 min', 'slides/geog178-exam2/apr30-p2-s11-krabi.jpg', 'new', [6, 9]],
];
const UNITS = ['', 'Agriculture · Ch. 10', 'Toxicology · Ch. 14', 'Oceans & coasts · Ch. 16', 'Energy · Ch. 19', 'Spring 2026 visuals'];
const sky = $('#sky');
function drawSky() {
  const W = sky.clientWidth || 1000, H = sky.clientHeight || 900;
  const P = [[.12,.2],[.06,.5],[.15,.79],[.36,.2],[.33,.5],[.38,.79],[.6,.2],[.57,.5],[.62,.79],[.83,.33],[.88,.68]];
  const pos = P.map(([fx, fy]) => [60 + fx * (W - 160), 40 + fy * (H - 80)]);
  const r = t => t[5] === 'next' ? 50 : t[4] ? 38 : 30;
  const col = u => 60 + [0, .1, .35, .6, .83, .88][u] * (W - 160);
  const wrap = (s, n = 22) => { const w = s.split(' '), L = ['']; w.forEach(x => { if ((L[L.length - 1] + ' ' + x).trim().length > n) L.push(x); else L[L.length - 1] = (L[L.length - 1] + ' ' + x).trim(); }); return L; };
  let s = `<defs>${T.map((t, i) => t[4] ? `<clipPath id="cp${i}"><circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="${r(t)}"/></clipPath>` : '').join('')}</defs>`;
  s += [[1, .2, 66], [2, .2, 66], [3, .2, 92], [4, .33, 66], [5, .68, 66]].map(([u, fy, d]) => `<text class="unitlbl" x="${col(u)}" y="${40 + fy * (H - 80) - d}" text-anchor="middle">${UNITS[u]}</text>`).join('');
  T.forEach((t, i) => t[6].forEach(j => { const [x1, y1] = pos[j], [x2, y2] = pos[i]; s += `<path class="edge" d="M${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}"/>`; }));
  T.forEach((t, i) => {
    const [x, y] = pos[i], R = r(t);
    const ring = t[5] === 'ok' ? css('--accent') : t[5] === 'miss' ? css('--warn') : t[5] === 'next' ? css('--ink') : css('--ink-4');
    s += `<g class="node" data-i="${i}" tabindex="0" role="button" aria-label="${t[2]}">
      ${t[4] ? `<image href="${t[4]}" x="${x - R}" y="${y - R}" width="${R * 2}" height="${R * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp${i})"/>` : `<circle cx="${x}" cy="${y}" r="${R}" fill="${t[5] === 'ok' ? css('--accent-soft') : css('--bg-2')}"/>`}
      <circle class="ring" cx="${x}" cy="${y}" r="${R + 3}" stroke="${ring}" ${t[5] === 'new' ? 'stroke-width="1"' : ''}/>
      ${t[5] === 'next' ? `<circle class="pulse" cx="${x}" cy="${y}" r="${R + 8}"/>` : ''}
      <text class="ttl" x="${x}" y="${y + R + 26}" text-anchor="middle">${wrap(t[2]).map((l, k) => `<tspan x="${x}" dy="${k ? 20 : 0}">${l}</tspan>`).join('')}</text>
      <text class="sub" x="${x}" y="${y + R + 26 + wrap(t[2]).length * 20}" text-anchor="middle">${t[3]}${t[5] === 'miss' ? ' · missed 2' : ''}</text></g>`;
  });
  sky.innerHTML = s;
}
sky.addEventListener('click', e => { const n = e.target.closest('.node'); if (n && +n.dataset.i === 6) zoomInto(n); });
sky.addEventListener('keydown', e => { if (e.key === 'Enter') { const n = e.target.closest('.node'); if (n && +n.dataset.i === 6) zoomInto(n); } });
$('#openEnso').onclick = () => zoomInto($('.node[data-i="6"]'));

/* Shared-element transition: the node's photograph grows into the lesson */
function zoomInto(node) {
  const c = node.querySelector('image'); if (!c) return go('lesson');
  const b = c.getBoundingClientRect(), z = document.createElement('div');
  z.className = 'zoomer'; z.innerHTML = '<img src="photos/big-sur-coastline.jpg" alt="">';
  Object.assign(z.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
  document.body.appendChild(z);
  requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(z.style, { left: 0, top: 0, width: '100vw', height: '100vh', borderRadius: 0 })));
  setTimeout(() => { go('lesson'); z.style.opacity = 0; z.style.transition = 'opacity .6s'; setTimeout(() => z.remove(), 700); }, 760);
}

/* ── Lesson content (from g178-u3-circulation-enso) ── */
const REGIONS = {
  pool: { lon: 140, lat: 2, name: 'Western Pacific warm pool', normal: 'Strong trade winds pile warm surface water up against Indonesia and Australia. Low air pressure sits over this warm water, bringing heavy rain.', nino: 'With the trade winds weakened, the warm water sloshes back east. Air pressure rises over the western Pacific, and Indonesia and Australia get drought.', nina: 'Extra-strong trade winds push warm water even farther west, so the warm pool deepens and rain intensifies.' },
  winds: { lon: 205, lat: 6, name: 'Equatorial trade winds', normal: 'Steady east-to-west trade winds drag surface water westward across the Pacific.', nino: 'Pressure flips (lower in the east, higher in the west), so the trade winds weaken or even reverse.', nina: 'Trade winds blow harder than normal.' },
  peru: { lon: -84, lat: -9, name: 'Peru coast upwelling', normal: 'As surface water is pushed away from the coast, cold, nutrient-rich deep water rises to replace it. That upwelling feeds Peru’s huge anchovy fishery.', nino: 'Warm water floods toward South America and caps the coast. Upwelling shuts down, nutrients vanish, and the fishery crashes, with heavy rain onshore.', nina: 'Upwelling strengthens: colder, more nutrient-rich water than normal.' },
};
const FLIPS = ['Air pressure drops in the eastern Pacific and rises in the western Pacific', 'Equatorial trade winds weaken or reverse', 'Warm surface water flows east toward South America', 'Peru’s cold upwelling and fisheries collapse; rain and floods in South America', 'Drought in Indonesia and Australia'];
let mode = 'normal', region = 'peru';
const map = $('#map'), xs = $('#xs');

function drawMap(mark) {
  const land = css('--bg-4'), ocean = css('--bg-2'), warm = css('--magma'), cold = css('--ocean');
  const warmX = mode === 'nino' ? X(-125) : mode === 'nina' ? X(135) : X(155);
  const warmW = mode === 'nino' ? 620 : mode === 'nina' ? 300 : 420;
  const coldOn = mode !== 'nino', coldW = mode === 'nina' ? 560 : 360, coldX = X(-100) - (mode === 'nina' ? 160 : 40);
  const wind = mode === 'nino' ? .25 : mode === 'nina' ? 1.35 : 1;
  const arrows = [];
  for (let lon = 255; lon >= 150; lon -= 21) {
    const x = X(lon > 180 ? lon - 360 : lon), L = 120 * wind;
    if (mode === 'nino' && lon < 185) { arrows.push(`<path class="wind" d="M${x - 30} ${Y(-2)} l60 0" marker-end="url(#wa)" style="animation-direction:reverse"/>`); continue; }
    [Y(8), Y(-6)].forEach(y => arrows.push(`<path class="wind" d="M${x} ${y} l${-L} 0" marker-end="url(#wa)" style="opacity:${.35 + .5 * Math.min(1, wind)}"/>`));
  }
  const hl = mode === 'nino' ? ['H', X(130), 'L', X(-110)] : ['L', X(130), 'H', X(-110)];
  map.innerHTML = `
  <defs>
    <radialGradient id="gw"><stop offset="0" stop-color="${warm}" stop-opacity=".62"/><stop offset=".55" stop-color="${warm}" stop-opacity=".22"/><stop offset="1" stop-color="${warm}" stop-opacity="0"/></radialGradient>
    <radialGradient id="gc"><stop offset="0" stop-color="${cold}" stop-opacity=".7"/><stop offset=".6" stop-color="${cold}" stop-opacity=".2"/><stop offset="1" stop-color="${cold}" stop-opacity="0"/></radialGradient>
    <marker id="wa" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${css('--ink')}"/></marker>
    <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80 0H0V80" fill="none" stroke="${css('--line')}" stroke-width="1"/></pattern>
  </defs>
  <rect width="1600" height="720" fill="${ocean}"/>
  <rect width="1600" height="720" fill="url(#grid)"/>
  <ellipse cx="${warmX}" cy="${Y(2)}" rx="${warmW}" ry="170" fill="url(#gw)" style="transition:all .9s"/>
  ${coldOn ? `<ellipse cx="${coldX}" cy="${Y(-4)}" rx="${coldW}" ry="110" fill="url(#gc)"/>` : ''}
  <line x1="0" x2="1600" y1="${Y(0)}" y2="${Y(0)}" stroke="${css('--line-2')}" stroke-dasharray="2 6"/>
  <text class="maplbl" x="${X(-170) + 6}" y="${Y(0) - 8}">Equator</text>
  <path d="${window.PACIFIC.d}" fill="${land}" stroke="${css('--line-2')}" stroke-width=".8"/>
  ${arrows.join('')}
  <text class="press" x="${hl[1]}" y="${Y(17)}" text-anchor="middle" fill="${hl[0] === 'H' ? css('--warn') : css('--ice')}">${hl[0]}</text>
  <text class="press" x="${hl[3]}" y="${Y(17)}" text-anchor="middle" fill="${hl[2] === 'H' ? css('--warn') : css('--ice')}">${hl[2]}</text>
  <text class="maplbl" x="${X(120)}" y="${Y(-12)}" text-anchor="middle">Indonesia</text>
  <text class="maplbl" x="${X(133)}" y="${Y(-27)}" text-anchor="middle">Australia</text>
  <text class="maplbl" x="${X(-70)}" y="${Y(-20)}" text-anchor="middle">South America</text>
  <text class="maplbl" x="${X(-77)}" y="${Y(-12)}" text-anchor="start">Peru</text>
  ${Object.entries(REGIONS).map(([k, r]) => `<g class="hot ${k === region ? 'sel' : ''}" data-r="${k}" tabindex="0" role="button" aria-label="${r.name}"><circle class="hr" cx="${X(r.lon)}" cy="${Y(r.lat)}" r="14"/><circle class="h" cx="${X(r.lon)}" cy="${Y(r.lat)}" r="7"/><text x="${X(r.lon) + (k === 'peru' ? -16 : 16)}" y="${Y(r.lat) + 5}" text-anchor="${k === 'peru' ? 'end' : 'start'}">${r.name}</text></g>`).join('')}
  ${mark || ''}
  <g transform="translate(${X(-178)}, ${Y(-34)})"><text class="maplbl" x="0" y="0">Sea surface, schematic</text>
    <rect x="0" y="10" width="180" height="8" rx="4" fill="url(#lg)"/><text class="maplbl" x="0" y="36">cold</text><text class="maplbl" x="180" y="36" text-anchor="end">warm</text></g>
  <defs><linearGradient id="lg"><stop offset="0" stop-color="${cold}"/><stop offset=".5" stop-color="${ocean}"/><stop offset="1" stop-color="${warm}"/></linearGradient></defs>`;
}
function drawXs() {
  const W = 1600, warm = css('--magma'), cold = css('--ocean');
  const dW = mode === 'nino' ? 78 : mode === 'nina' ? 140 : 118, dE = mode === 'nino' ? 66 : mode === 'nina' ? 14 : 26;
  const x0 = X(120), x1 = X(-82);
  const th = `M${x0} ${20 + dW} C ${x0 + 400} ${20 + dW}, ${x1 - 300} ${20 + dE}, ${x1} ${20 + dE}`;
  xs.innerHTML = `
    <rect width="${W}" height="190" fill="${css('--bg')}"/>
    <path d="M${x0} 20 L${x1} 20 L${x1} ${20 + dE} C ${x1 - 300} ${20 + dE}, ${x0 + 400} ${20 + dW}, ${x0} ${20 + dW} Z" fill="${warm}" fill-opacity=".28" style="transition:d .9s"/>
    <path d="M${x0} ${20 + dW} C ${x0 + 400} ${20 + dW}, ${x1 - 300} ${20 + dE}, ${x1} ${20 + dE} L${x1} 182 L${x0} 182Z" fill="${cold}" fill-opacity=".18"/>
    <path d="${th}" stroke="${css('--ink')}" stroke-width="1.6" fill="none" stroke-dasharray="5 5"/>
    <text class="maplbl" x="${x0 + 12}" y="${20 + dW + 22}">thermocline</text>
    <text class="maplbl" x="${x0 + 12}" y="40" style="fill:${css('--ink-2')}">Warm surface layer · west (Indonesia)</text>
    <text class="maplbl" x="${x1 - 110}" y="40" text-anchor="end" style="fill:${css('--ink-2')}">east (Peru)</text>
    ${mode !== 'nino' ? `<path d="M${x1 - 70} 170 C ${x1 - 70} 120, ${x1 - 40} 60, ${x1 - 20} 30" stroke="${cold}" stroke-width="2.4" fill="none" marker-end="url(#ua)"/><text class="maplbl" x="${x1 - 84}" y="160" text-anchor="end" style="fill:${cold}">cold upwelling${mode === 'nina' ? ', stronger' : ''}</text>` : `<text class="maplbl" x="${x1 - 30}" y="150" text-anchor="end" style="fill:${css('--warn')}">upwelling shut down</text>`}
    <defs><marker id="ua" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${cold}"/></marker></defs>
    <text class="maplbl" x="1550" y="26" text-anchor="end">Equatorial cross-section</text>`;
}
function drawHere() {
  const r = REGIONS[region];
  $('#here').innerHTML = `<h3>${r.name}${mode !== 'normal' ? ` · ${mode === 'nino' ? 'El Niño' : 'La Niña'}` : ''}</h3><p>${r[mode]}</p>${mode === 'nino' ? '' : '<div class="hint">Click another place on the map, or switch the state above.</div>'}`;
  const f = $('#flip'); f.hidden = mode !== 'nino'; f.innerHTML = FLIPS.map(x => `<li>${x}</li>`).join('');
}
function render(mark) { drawMap(mark); drawXs(); drawHere(); }
$$('.seg button').forEach(b => b.onclick = () => setMode(b.dataset.mode));
function setMode(m) { mode = m; $$('.seg button').forEach(x => x.setAttribute('aria-pressed', x.dataset.mode === m)); render(); }
map.addEventListener('click', e => {
  if (practicing) return answer(e);
  const h = e.target.closest('.hot'); if (h) { region = h.dataset.r; render(); }
});
map.addEventListener('keydown', e => { if (e.key === 'Enter') { const h = e.target.closest('.hot'); if (h) { region = h.dataset.r; render(); } } });

/* ── Practice tray: click-on-map answer ── */
let practicing = false, tries = 0;
function startPractice() { go('lesson', true); setMode('nino'); practicing = true; tries = 0; document.body.classList.add('practicing'); $('#tray').classList.add('on'); $('#tfb').classList.remove('on'); $('#tacts').hidden = true; $('#ins').hidden = false; }
function endPractice() { practicing = false; document.body.classList.remove('practicing'); $('#tray').classList.remove('on'); render(); }
function svgPoint(e) { const p = map.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(map.getScreenCTM().inverse()); }
function answer(e) {
  const p = svgPoint(e); tries++;
  const target = { x: X(-82), y: Y(-8) }, dx = p.x - target.x, dy = p.y - target.y, dist = Math.hypot(dx, dy);
  const youMark = `<g class="mark"><circle cx="${p.x}" cy="${p.y}" r="9" fill="none" stroke="${css('--ink')}" stroke-width="2"/><text x="${p.x + 14}" y="${p.y - 10}" font-family="Public Sans" font-size="13" font-weight="600" fill="${css('--ink')}" style="paint-order:stroke;stroke:${css('--bg')};stroke-width:4px">your click</text></g>`;
  const ok = dist < 110 && p.x > X(-100);
  const ans = `<ellipse cx="${X(-85)}" cy="${Y(-9)}" rx="70" ry="95" fill="none" stroke="${ok ? css('--ok') : css('--warn')}" stroke-width="2.5" stroke-dasharray="6 6"/>`;
  const fb = $('#tfb');
  if (ok) { fb.innerHTML = `<b>Yes: the Peru coast.</b> Weak trade winds let warm water slosh east and cap the coast, so the cold upwelling stops and the anchovy fishery collapses. ${tries === 1 ? 'Independent: first try.' : 'Assisted: it took more than one try.'}`; $('#tacts').hidden = false; $('#ins').hidden = true; drawMap(youMark + ans); }
  else if (p.x < X(170)) { fb.innerHTML = `<b>That’s the western Pacific.</b> During El Niño it gets <em>drier</em> (drought in Indonesia and Australia), but upwelling happens where winds push water <em>away</em> from a coast. Look east, where the cold tongue was in a normal year.`; drawMap(youMark); }
  else { fb.innerHTML = `<b>Close, but out in the open ocean.</b> Upwelling hugs the coast where trade winds push surface water offshore. The dashed outline shows the region. Try clicking inside it.`; drawMap(youMark + ans); }
  fb.classList.add('on');
}
$('#goPrac').onclick = startPractice;
$('#tBack').onclick = endPractice;
$('#tNext').onclick = endPractice;

/* ── Source drawer ── */
const SRC = { apr28: ['Apr 28 lecture · Ocean currents affect Earth’s climate', 'Slide 32 · PDF page 5 · 6-up handout', 'slides/geog178-exam2/apr28-p5-s32-oceancurr.jpg'], ch16: ['Ch. 16 · Marine and Coastal Systems', 'Printed p. 426 · PDF page 7 · Upwelling (Fig. 16.6) & El Niño', 'pages/ch16-p7.jpg'] };
function openSrc(k) { const s = SRC[k]; $('#dT').firstChild.textContent = s[0]; $('#dS').textContent = s[1]; $('#dI').src = s[2]; $('#dI').alt = s[0]; $('#drawer').classList.add('on'); }
document.addEventListener('click', e => { const s = e.target.closest('[data-src]'); if (s) openSrc(s.dataset.src); });
$('#dX').onclick = () => $('#drawer').classList.remove('on');
$('#srcBtn').onclick = () => $('#drawer').classList.contains('on') ? $('#drawer').classList.remove('on') : openSrc('apr28');

/* ── Command palette ── */
const ACTIONS = [['Concepts', T.map(t => [t[2], t[3], t[0] === 'g178-u3-circulation-enso' ? () => go('lesson') : null])], ['Actions', [['Practise this concept on the map', 'P', startPractice], ['Open Apr 28 · Slide 32', 'S', () => openSrc('apr28')], ['Switch to GEOG 104 · Lecture Exam 3', '', null], ['Start a timed exam', '', null], ['Toggle theme', 'T', toggleTheme]]]];
let palSel = 0;
function palRender(q = '') {
  const qq = q.toLowerCase(); let i = 0; const flat = [];
  $('#palList').innerHTML = ACTIONS.map(([g, items]) => { const f = items.filter(x => x[0].toLowerCase().includes(qq)); if (!f.length) return ''; return `<div class="grp">${g}</div>` + f.map(x => { flat.push(x); return `<li data-k="${i}" class="${i++ === palSel ? 'sel' : ''}"><span>${x[0]}</span><small>${x[1]}</small></li>`; }).join(''); }).join('');
  $('#palList').flat = flat;
}
function openPal() { $('#pal').classList.add('on'); palSel = 0; $('#palIn').value = ''; palRender(); $('#palIn').focus(); }
function closePal() { $('#pal').classList.remove('on'); }
$('#palBtn').onclick = openPal;
$('#palIn').addEventListener('input', e => { palSel = 0; palRender(e.target.value); });
$('#palIn').addEventListener('keydown', e => {
  const flat = $('#palList').flat;
  if (e.key === 'ArrowDown') { palSel = Math.min(flat.length - 1, palSel + 1); palRender(e.target.value); e.preventDefault(); }
  if (e.key === 'ArrowUp') { palSel = Math.max(0, palSel - 1); palRender(e.target.value); e.preventDefault(); }
  if (e.key === 'Enter') { const f = flat[palSel]; closePal(); f && f[2] && f[2](); }
});
$('#palList').addEventListener('click', e => { const li = e.target.closest('li'); if (!li) return; const f = $('#palList').flat[+li.dataset.k]; closePal(); f && f[2] && f[2](); });
$('#pal').addEventListener('click', e => { if (e.target.id === 'pal') closePal(); });

/* ── Router & theme ── */
function go(id, keep) {
  if (id === 'practice') return startPractice();
  $$('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  $$('.proto [data-go]').forEach(b => b.setAttribute('aria-current', b.dataset.go === id && !b.dataset.modeTo));
  const c = $('#crumb'); c.hidden = id !== 'lesson'; c.textContent = 'Gyres, upwelling & El Niño';
  if (!keep) { practicing = false; document.body.classList.remove('practicing'); $('#tray').classList.remove('on'); }
  if (id === 'overview') drawSky(); else render();
}
document.addEventListener('click', e => { const g = e.target.closest('.proto [data-go], .nav [data-go]'); if (!g) return; if (g.dataset.modeTo) { go('lesson'); setMode(g.dataset.modeTo); $$('.proto [data-go]').forEach(b => b.setAttribute('aria-current', b === g)); } else go(g.dataset.go); });
function toggleTheme() { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; drawSky(); render(); }
$('#themeBtn').onclick = toggleTheme;
addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); openPal(); return; }
  if (e.target.closest('input')) { if (e.key === 'Escape') closePal(); return; }
  if (e.key === 'Escape') { closePal(); $('#drawer').classList.remove('on'); if (practicing) endPractice(); }
  if (e.key === '1') setMode('normal'); if (e.key === '2') setMode('nino'); if (e.key === '3') setMode('nina');
});
addEventListener('resize', () => drawSky());
const q = new URLSearchParams(location.search); if (q.get('theme')) document.documentElement.dataset.theme = q.get('theme');
const h = location.hash.slice(1) || 'overview';
if (h === 'nino') { go('lesson'); setMode('nino'); } else go(h);
}
