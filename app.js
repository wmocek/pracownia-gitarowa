{
const $ = id => document.getElementById(id);
const fmt = (v, d = 0) => (Math.round(v * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
for (const P of Object.values(PIECES)) { P.num = l => l === 'przedtakt' ? 0 : parseInt(l); P.dynNames = DYN; }
let P = PIECES.giuliani, last = null;

/* ---------- utwór ---------- */
$('seg').innerHTML = Object.values(PIECES).map(p => `<button data-id="${p.id}" aria-pressed="false">${p.tab}</button>`).join('');
$('seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !rec) { closeRec(); location.hash = b.dataset.id; } });
function show(id) {
  P = PIECES[id] || PIECES.giuliani;
  document.documentElement.style.setProperty('--acc', P.acc);
  document.querySelectorAll('#seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === P.id));
  $('subTitle').textContent = P.title;
  $('composer').textContent = `${P.composer} (${P.years}) · ${P.sub}`;
  $('title').textContent = P.title;
  $('lead').textContent = P.lead;
  $('facts').innerHTML = P.facts.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
  $('shot').classList.remove('noimg'); $('shot').querySelector('span').textContent = 'Powiększ nuty'; $('scoreImg').src = P.img; $('lbImg').src = P.img;
  $('keys').innerHTML = P.keys.map(([t, d], i) => `<div class="tile"><div class="n">${i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join('');
  $('bars').innerHTML = P.bars.map(b => `<div class="bar"><div class="r"><small>${/^\d|^8/.test(b.r) ? 'takty' : ''}</small>${b.r}</div><div><h3>${b.t}</h3><div class="tags">${b.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div><p>${b.d}</p></div></div>`).join('');
  $('marks').innerHTML = P.marks.map(([m, d]) => `<div class="mk"><b>${m}</b><span>${d}</span></div>`).join('');
  renderPlan();
  $('repWrap').style.display = P.hasRepeats ? '' : 'none';
  $('dropInfo').textContent = `Utwór: ${P.title} (${P.composer})`;
  metForPiece();
  hideResults();
  renderHist();
  if (!P.abc) view = 'photo'; else if (view === 'photo' && !show.touched) view = 'clean';
  mem.level = store.get('gp.lvl', {})[P.id] || 0; mem.focus = -1; mem.chal = null; mem.peek = false; $('chal').hidden = true;
  setupRef(); renderMem(); showScore();
}
function route() { show((location.hash || '').slice(1)); }
window.addEventListener('hashchange', () => { if (PIECES[location.hash.slice(1)]) route(); });
$('shot').addEventListener('click', () => { if ($('shot').classList.contains('noimg')) return; try { $('lb').showModal(); } catch {} });
$('scoreImg').addEventListener('error', () => { $('shot').querySelector('span').textContent = `Brak zdjęcia nut: dodaj plik ${P.img}`; });

/* ---------- plan ---------- */
function renderPlan() {
  const done = store.get('gp.plan', {})[P.id] || [];
  $('planList').innerHTML = P.plan.map((s, i) => `<div class="step${done[i] ? ' done' : ''}"><input type="checkbox" data-i="${i}" ${done[i] ? 'checked' : ''} aria-label="Etap ${i + 1} zrobiony"><div><h3>${i + 1}. ${s.n}</h3><p>${s.d}</p></div><button class="pill ghost" data-bpm="${s.bpm}">${P.unit} = ${s.bpm}</button></div>`).join('');
}
$('planList').addEventListener('change', e => {
  const i = +e.target.dataset.i; const all = store.get('gp.plan', {}); const d = all[P.id] || []; d[i] = e.target.checked; all[P.id] = d; store.set('gp.plan', all);
  e.target.closest('.step').classList.toggle('done', e.target.checked);
});
$('planList').addEventListener('click', e => { const b = e.target.closest('[data-bpm]'); if (b) { setBpm(+b.dataset.bpm); $('metronom').scrollIntoView({ behavior: 'smooth' }); } });

/* ---------- metronom ---------- */
let ctx = null;
const ac = () => { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
const M = { on: false, bpm: 60, next: 0, beat: 0, sub: 0, bar: 0, timer: null, q: [] };
function metForPiece() {
  setBpm(P.start);
  $('subOn').checked = P.met.subOn;
  $('trTarget').value = P.target;
  $('bpmUnit').textContent = `${P.unit} / min`;
  $('metInfo').textContent = `${P.title}: metrum ${P.facts[0][1]}, docelowo ${P.unit} = ${P.target}, start z ${P.unit} = ${P.start}.`;
  buildDots();
}
function buildDots() {
  const n = P.met.beats, s = $('subOn').checked ? P.met.sub : 1; let h = '';
  for (let b = 0; b < n; b++) for (let k = 0; k < s; k++) h += `<div class="dot${k ? ' s' : ''}${!b && !k ? ' first' : ''}" data-b="${b}" data-k="${k}"></div>`;
  $('dots').innerHTML = h;
}
function setBpm(v) { M.bpm = Math.max(30, Math.min(200, Math.round(v))); $('bpmVal').textContent = M.bpm; $('bpmRange').value = M.bpm; }
function click(t, kind) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = kind === 0 ? 1760 : kind === 1 ? 1180 : 880;
  const v = kind === 2 ? 0.18 : 0.5;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.05);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.06);
}
function sched() {
  const s = $('subOn').checked ? P.met.sub : 1;
  while (M.next < ctx.currentTime + 0.12) {
    const kind = M.sub ? 2 : M.beat ? 1 : 0;
    click(M.next, kind); M.q.push({ t: M.next, b: M.beat, k: M.sub });
    M.next += 60 / M.bpm / s;
    if (++M.sub >= s) { M.sub = 0; if (++M.beat >= P.met.beats) { M.beat = 0; M.bar++; trainer(); } }
  }
}
function trainer() {
  if (!$('trainOn').checked) return;
  const every = Math.max(1, +$('trEvery').value || 4), step = +$('trStep').value || 4, tgt = +$('trTarget').value || P.target;
  if (M.bar % every === 0 && M.bpm < tgt) setBpm(Math.min(tgt, M.bpm + step));
}
function draw() {
  if (!M.on) return;
  let cur = null; while (M.q.length && M.q[0].t <= ctx.currentTime) cur = M.q.shift();
  if (cur) document.querySelectorAll('.dot').forEach(d => d.classList.toggle('on', +d.dataset.b === cur.b && +d.dataset.k === cur.k));
  requestAnimationFrame(draw);
}
$('metToggle').addEventListener('click', () => {
  if (M.on) { M.on = false; clearInterval(M.timer); $('metToggle').textContent = 'Start'; document.querySelectorAll('.dot').forEach(d => d.classList.remove('on')); return; }
  try { ac(); } catch { $('metInfo').textContent = 'Ta przeglądarka nie odtwarza dźwięku z tej strony.'; return; }
  M.on = true; M.beat = 0; M.sub = 0; M.bar = 0; M.q = []; M.next = ctx.currentTime + 0.08;
  M.timer = setInterval(sched, 25); sched(); requestAnimationFrame(draw); $('metToggle').textContent = 'Stop';
});
$('minus').addEventListener('click', () => setBpm(M.bpm - 2));
$('plus').addEventListener('click', () => setBpm(M.bpm + 2));
$('bpmRange').addEventListener('input', e => setBpm(+e.target.value));
$('subOn').addEventListener('change', () => { buildDots(); M.sub = 0; });
let taps = [];
$('tap').addEventListener('click', () => { const t = performance.now(); taps = taps.filter(x => t - x < 3000); taps.push(t); if (taps.length > 2) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); setBpm(60000 / d); } });
const STR = [['E', 40], ['A', 45], ['D', 50], ['G', 55], ['H', 59], ['e', 64]];
$('tones').innerHTML = STR.map(([n, m], i) => `<button data-m="${m}" aria-label="Struna ${6 - i}: ${n}">${n}</button>`).join('');
$('tones').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const c = ac(); const f = 440 * 2 ** ((+b.dataset.m - 69) / 12);
  const sr = c.sampleRate, len = sr * 3, buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0), p = Math.round(sr / f), w = new Float32Array(p).map(() => Math.random() * 2 - 1);
  for (let i = 0; i < len; i++) { const j = i % p, v = w[j]; d[i] = v * 0.45; w[j] = 0.4985 * (v + w[(j + 1) % p]); }
  const s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); s.start();
});

/* ---------- wczytanie i analiza ---------- */
const toast = t => $('toast').textContent = t;
const drop = $('drop');
['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) run(f); });
$('file').addEventListener('change', e => { const f = e.target.files[0]; if (f) run(f); e.target.value = ''; });
/* ---------- nuty: czytelne (abcjs), oryginał i znikanie nut ---------- */
let view = 'clean';
const LV = [
  ['Wszystko', 'Widać wszystkie nuty. Zagraj frazę trzy razy dobrze, patrząc w nuty.'],
  ['Dziurawe', 'Co drugi takt znika. Brakujące takty grasz z pamięci.'],
  ['Początki', 'Widać tylko pierwszy takt każdej frazy, jako podpowiedź na start.'],
  ['Pusto', 'Zostają same pięciolinie z numerami taktów. Nuty grasz z pamięci.'],
  ['Bez nut', 'Nut nie ma wcale, jest tylko mapa fraz. Całość grasz z pamięci.']
];
const mem = { level: 0, focus: -1, same: false, peek: false, chal: null, count: true };
const memAll = () => store.get('gp.mem', {});
const memOf = () => { const a = memAll()[P.id] || {}; a.stars = a.stars || []; a.days = a.days || []; return a; };
const memSave = m => { const a = memAll(); a[P.id] = m; store.set('gp.mem', a); };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function markDay() { const m = memOf(); const k = dayKey(); if (!m.days.includes(k)) { m.days.push(k); m.days = m.days.slice(-120); memSave(m); } }
function streak() {
  const days = new Set(Object.values(memAll()).flatMap(x => x.days || [])); let n = 0; const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function hiddenSets() {
  const H = new Set(), D = new Set(), ph = P.mem.phrases;
  if (mem.peek) return { H, D };
  if (mem.chal !== null) {
    ph.forEach((p, j) => (p.mm || []).forEach((m, i) => { if (j !== mem.chal || i >= (p.start || 1)) H.add(m); }));
    return { H, D };
  }
  ph.forEach((p, j) => (p.mm || []).forEach((m, i) => {
    const k = i - ((p.start || 1) - 1);
    if (mem.level === 1 && k > 0 && k % 2 === 1) H.add(m);
    if (mem.level === 2 && k > 0) H.add(m);
    if (mem.level >= 3) H.add(m);
    if (mem.focus >= 0 && j !== mem.focus) D.add(m);
  }));
  return { H, D };
}
function memoView(el) {
  el.innerHTML = `<div class="memo">${P.mem.phrases.map((p, j) => `<div style="${mem.focus >= 0 && j !== mem.focus ? 'opacity:.35' : ''}"><b>${p.n}</b><span>${p.bars}</span></div>`).join('')}</div>`;
}
function photoView(el) {
  const ph = P.mem.photo, L = ph.left, masks = [], cut = s => Array.isArray(ph.cut) ? ph.cut[s] : ph.cut;
  const sysOf = i => { const p = P.mem.phrases[i]; return p && p.sys !== undefined ? p.sys : i; };
  const nc = mem.count ? noteCounts() : null;
  const sysMM = (s, cutMode) => { const ps = P.mem.phrases.filter((p, i) => (p.sys !== undefined ? p.sys : i) === s); let out = []; ps.forEach((p, j) => (p.mm || []).forEach((m, i) => { if (!(cutMode && j === 0 && i < (p.start || 1))) out.push(m); })); return out; };
  const box = (s, x0, cls, label) => {
    const [y0, y1] = ph.sys[s];
    if (nc && label && cls !== 'dim') { const n = sysMM(s, x0 > L + 0.01).reduce((t, m) => t + (nc[m] || 0), 0); if (n) label += ` · ${n} ${plural(n)}`; }
    masks.push(`<div class="mask ${cls}" data-s="${s}" style="left:${x0 * 100}%;right:0;top:${y0 / ph.H * 100}%;height:${(y1 - y0) / ph.H * 100}%">${label}</div>`);
  };
  if (!mem.peek) {
    const cs = mem.chal !== null ? sysOf(mem.chal) : -1, fs = mem.focus >= 0 ? sysOf(mem.focus) : -1;
    ph.sys.forEach((_, s) => {
      if (mem.chal !== null) {
        const half = P.mem.phrases[mem.chal].half;
        if (s === cs && !half) box(s, cut(s), '', 'dalej z pamięci');
        else box(s, L, '', s === cs ? `zacznij od taktu ${P.mem.phrases[mem.chal].first}` : '');
        return;
      }
      if (mem.level === 1 && s % 2 === 1) box(s, L, '', 'z pamięci');
      else if (mem.level === 2) box(s, cut(s), '', 'z pamięci');
      else if (mem.level >= 3) box(s, L, '', 'z pamięci');
      else if (fs >= 0 && s !== fs) box(s, 0, 'dim', '');
    });
  }
  el.innerHTML = `<div class="ph"><img src="${P.img}" alt="Nuty: ${esc(P.title)}, kopia z dopiskami nauczyciela">${masks.join('')}</div>`;
  el.querySelector('img').addEventListener('error', () => { el.innerHTML = `<p class="empty">Brak zdjęcia nut (plik ${esc(P.img)}).</p>`; });
  el.querySelectorAll('.mask:not(.dim)').forEach(m => m.addEventListener('click', () => { m.classList.add('peek'); if (rec) recHints++; setTimeout(() => m.classList.remove('peek'), 2000); }));
}
const plural = n => n === 1 ? 'nuta' : (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14)) ? 'nuty' : 'nut';
function ghostCounts(el, H) {
  const svg = el.querySelector('svg'); if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg', line = {}, cnt = {};
  const ln = e => +(/abcjs-l(\d+)/.exec(e.getAttribute('class')) || [0, 0])[1];
  el.querySelectorAll('.abcjs-bar').forEach(b => { const l = ln(b), bb = b.getBBox(); if (!line[l] || bb.height > line[l].h) line[l] = { top: bb.y, h: bb.height }; });
  el.querySelectorAll('.abcjs-note').forEach(g => {
    const m = +(/abcjs-mm(\d+)/.exec(g.getAttribute('class')) || [])[1]; if (!H.has(m)) return;
    const l = ln(g), L = line[l]; if (!L) return;
    const heads = [...g.querySelectorAll('.abcjs-notehead')];
    heads.forEach((h, j) => {
      const bb = h.getBBox(), c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', bb.x + bb.width / 2); c.setAttribute('cy', L.top + L.h / 2 + (j - (heads.length - 1) / 2) * 9); c.setAttribute('r', 4.2); c.setAttribute('class', 'gdot'); svg.appendChild(c);
      const k = m + ':' + l; (cnt[k] = cnt[k] || { n: 0, x0: 1e9, x1: -1e9, top: L.top }); cnt[k].n++; cnt[k].x0 = Math.min(cnt[k].x0, bb.x); cnt[k].x1 = Math.max(cnt[k].x1, bb.x + bb.width);
    });
  });
  for (const k in cnt) { const c = cnt[k], t = document.createElementNS(NS, 'text'); t.setAttribute('x', (c.x0 + c.x1) / 2); t.setAttribute('y', c.top - 6); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'gcount'); t.textContent = `${c.n} ${plural(c.n)}`; svg.appendChild(t); }
}
function noteCounts() {
  if (P._nc || !P.abc || !window.ABCJS) return P._nc || null;
  const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-9999px;top:0;width:1000px'; document.body.appendChild(d);
  try { ABCJS.renderAbc(d, P.abc, { add_classes: true }); } catch { d.remove(); return null; }
  const nc = {}; d.querySelectorAll('.abcjs-note').forEach(g => { const m = +(/abcjs-mm(\d+)/.exec(g.getAttribute('class')) || [])[1]; nc[m] = (nc[m] || 0) + g.querySelectorAll('.abcjs-notehead').length; });
  d.remove(); return (P._nc = nc);
}
function renderScore(el, big) {
  el.removeAttribute('style'); el.className = el.className.replace(/\s*abcjs-container/g, '');
  if (mem.level >= 4 && !mem.peek && mem.chal === null) return memoView(el);
  const v = P.abc && window.ABCJS ? view : 'photo';
  if (v === 'photo') return photoView(el);
  const w = Math.max(260, el.clientWidth - 8), narrow = w < 640, scale = big ? (narrow ? 1.05 : 1.3) : (narrow ? 0.95 : 1.1);
  el.innerHTML = '';
  try {
    ABCJS.renderAbc(el, narrow ? P.abcNarrow : P.abc, { staffwidth: Math.floor(w / scale) - 30, responsive: 'resize', add_classes: true, paddingleft: 0, paddingright: 0, paddingtop: 4 });
    if (P.barLabels) el.querySelectorAll('text.abcjs-bar-number').forEach((t, i) => { const l = P.barLabels[i]; if (l === '') t.remove(); else if (l) t.textContent = l; });
    const { H, D } = hiddenSets(), col = {};
    if (mem.same && mem.level < 3 && !mem.chal) P.mem.same.forEach(g => g.mm.forEach(m => { col[m] = g.c; }));
    for (const e of el.querySelectorAll('[class*="abcjs-mm"]')) {
      if (e.matches('.abcjs-bar,.abcjs-bar-number,.abcjs-ending')) continue;
      const m = +(/abcjs-mm(\d+)/.exec(e.getAttribute('class')) || [])[1];
      if (H.has(m)) e.style.visibility = 'hidden';
      else if (D.has(m)) e.style.opacity = '.16';
      else if (col[m]) for (const c of [e, ...e.querySelectorAll('*')]) { c.style.fill = col[m]; if (c.getAttribute('stroke') && c.getAttribute('stroke') !== 'none') c.style.stroke = col[m]; }
    }
    if (mem.count && H.size) ghostCounts(el, H);
    if (refCur >= 0) markBar(refCur);
  } catch { photoView(el); }
}
function syncSeg() {
  for (const id of ['scoreSeg', 'recSeg']) $(id).querySelectorAll('button').forEach(b => {
    b.disabled = b.dataset.v === 'clean' && !P.abc;
    b.setAttribute('aria-pressed', String((P.abc ? view : 'photo') === b.dataset.v));
  });
  for (const id of ['lvlSeg', 'recLvl']) $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.l === mem.level && mem.chal === null)));
}
function showScore() {
  syncSeg(); renderScore($('scoreBox'), false);
  const clean = P.abc && view === 'clean';
  $('scoreNote').textContent = clean || !P.abc ? P.abcNote : 'Twoja kopia nut z dopiskami nauczyciela. Kliknij zakryty fragment, żeby na chwilę go podejrzeć.';
  $('lvlInfo').textContent = mem.chal !== null ? 'Losowy start: widać tylko pierwszy takt wybranej frazy.' : `${LV[mem.level][0]}: ${LV[mem.level][1]}${mem.focus >= 0 ? ` Ćwiczysz: ${P.mem.phrases[mem.focus].n.toLowerCase()} (${P.mem.phrases[mem.focus].bars}).` : ''}`;
  const cntOk = (mem.level >= 1 && mem.level <= 3) || mem.chal !== null, cntData = !!P.abc;
  $('cntOn').disabled = !cntOk || !cntData; $('cntWrap').style.opacity = cntOk && cntData ? '' : '.45';
  $('cntWrap').title = cntData ? 'Szare kropki pokazują, ile nut jest w zakrytym takcie (bez wysokości dźwięku).' : 'Dla tego utworu nie ma czytelnych nut, więc nie da się policzyć zakrytych dźwięków.';
  const sameOk = clean && P.mem.same.length && mem.level < 3;
  $('sameOn').disabled = !sameOk; $('sameOn').closest('label').style.opacity = sameOk ? '' : '.45';
  $('sameList').innerHTML = sameOk && mem.same ? P.mem.same.map(g => `<div><i style="background:${g.c}"></i>${g.t}</div>`).join('') : '';
  if (!$('rec').hidden) renderScore($('recScore'), true);
}
for (const id of ['scoreSeg', 'recSeg']) $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; view = b.dataset.v; show.touched = true; showScore(); });
for (const id of ['lvlSeg', 'recLvl']) {
  $(id).innerHTML = LV.map(([n], i) => `<button data-l="${i}" title="${LV[i][1]}">${n}</button>`).join('');
  $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setLevel(+b.dataset.l); });
}
function setLevel(l) { mem.level = l; mem.chal = null; $('chal').hidden = true; const a = store.get('gp.lvl', {}); a[P.id] = l; store.set('gp.lvl', a); showScore(); }
$('sameOn').addEventListener('change', e => { mem.same = e.target.checked; showScore(); });
$('cntOn').addEventListener('change', e => { mem.count = e.target.checked; showScore(); });
$('focusSel').addEventListener('change', e => { mem.focus = +e.target.value; mem.chal = null; $('chal').hidden = true; showScore(); });


/* ---------- wzorzec: nagranie nauczyciela ---------- */
let refCur = -1;
const refCache = {};
async function refData() {
  if (!P.ref) return null;
  if (refCache[P.id]) return refCache[P.id];
  const raw = await (await fetch(P.ref.file)).arrayBuffer();
  const c = ac(); const buf = await new Promise((res, rej) => { const p = c.decodeAudioData(raw, res, rej); if (p && p.then) p.then(res, rej); });
  const off = new OfflineAudioContext(1, Math.ceil(buf.duration * GA.SR), GA.SR);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  const mono = (await off.startRendering()).getChannelData(0);
  return (refCache[P.id] = { ch: await GA.chroma(mono) });
}
function refRange(i) {
  const R = P.ref, n = R.labels.length;
  if (i < 0) return [0, R.bars[n] + 1.5];
  const ph = P.mem.phrases[i];
  const idx = R.labels.map((l, k) => k).filter(k => R.labels[k] !== 'przedtakt' && P.num(R.labels[k]) >= ph.first && P.num(R.labels[k]) <= ph.last);
  if (!idx.length) return [0, R.bars[n]];
  let s = Math.min(...idx); const z = Math.max(...idx);
  if ((ph.first === 0 || ph.start === 2) && s > 0 && R.labels[s - 1] === 'przedtakt') s--;
  return [Math.max(0, R.bars[s] - 0.2), R.bars[z + 1]];
}
function refBarAt(t) { const b = P.ref.bars; let k = -1; for (let i = 0; i < b.length - 1; i++) if (t >= b[i] - 0.05) k = i; return t > b[b.length - 1] ? -1 : k; }
function markBar(k) {
  for (const el of [$('scoreBox'), $('recScore')]) {
    el.querySelectorAll('.cur').forEach(e => e.classList.remove('cur'));
    el.querySelectorAll('.sysmark').forEach(e => e.remove());
    if (k < 0 || !P.ref) continue;
    const mm = P.ref.mm ? P.ref.mm(k) : null;
    if (mm !== null && el.querySelector('svg')) { el.querySelectorAll(`.abcjs-mm${mm}`).forEach(e => { if (!e.matches('.abcjs-bar,.abcjs-bar-number,.abcjs-ending')) e.classList.add('cur'); }); continue; }
    const ph = el.querySelector('.ph'); if (!ph) continue;
    const n = P.num(P.ref.labels[k]), pi = P.mem.phrases.findIndex(p => n >= p.first && n <= p.last); if (pi < 0) continue;
    const s = P.mem.phrases[pi].sys !== undefined ? P.mem.phrases[pi].sys : pi, [y0, y1] = P.mem.photo.sys[s], H = P.mem.photo.H;
    const d = document.createElement('div'); d.className = 'sysmark'; d.style.top = (y0 / H * 100) + '%'; d.style.height = ((y1 - y0) / H * 100) + '%'; ph.appendChild(d);
  }
}
function setupRef() {
  const a = $('refAudio'); a.pause(); refCur = -1; markBar(-1);
  $('refBar').hidden = !P.ref;
  if (!P.ref) { $('refNote').textContent = ''; a.removeAttribute('src'); return; }
  a.src = P.ref.file; a.playbackRate = +$('refSpeed').value; a.preservesPitch = true;
  $('refPhrase').innerHTML = '<option value="-1">Cały utwór</option>' + P.mem.phrases.map((p, i) => `<option value="${i}">${p.n} · ${p.bars}</option>`).join('');
  $('refTime').textContent = '0:00'; $('refNo').textContent = 'takt –'; $('refPlay').textContent = '▶';
  $('refNote').textContent = `${P.ref.note} Podświetlony takt w nutach pokazuje, gdzie nauczyciel właśnie gra. To nagranie jest też wzorcem przy ocenie Twoich nagrań.`;
}
function refTick() {
  const a = $('refAudio'); if (a.paused) return;
  const [s, z] = refRange(+$('refPhrase').value);
  if (a.currentTime >= z) { if ($('refLoop').checked) a.currentTime = s; else { a.pause(); return; } }
  $('refTime').textContent = `${mmss(a.currentTime)} / ${mmss(a.duration || 0)}`;
  const k = refBarAt(a.currentTime);
  if (k !== refCur) { refCur = k; markBar(k); $('refNo').textContent = k < 0 ? 'takt –' : (P.ref.labels[k] === 'przedtakt' ? 'przedtakt' : `takt ${P.ref.labels[k]}`); }
  requestAnimationFrame(refTick);
}
$('refPlay').addEventListener('click', () => {
  const a = $('refAudio');
  if (!a.paused) { a.pause(); return; }
  const [s, z] = refRange(+$('refPhrase').value);
  if (a.currentTime < s - 0.3 || a.currentTime >= z - 0.1) a.currentTime = s;
  a.playbackRate = +$('refSpeed').value; a.preservesPitch = true; a.webkitPreservesPitch = true;
  a.play().then(() => requestAnimationFrame(refTick)).catch(() => { $('refNote').textContent = 'Nie udało się odtworzyć nagrania nauczyciela w tej przeglądarce.'; });
});
$('refAudio').addEventListener('play', () => { $('refPlay').textContent = '❚❚'; });
$('refAudio').addEventListener('pause', () => { $('refPlay').textContent = '▶'; refCur = -1; markBar(-1); });
$('refPhrase').addEventListener('change', () => { const a = $('refAudio'); a.currentTime = refRange(+$('refPhrase').value)[0]; });
$('refSpeed').addEventListener('change', e => { const a = $('refAudio'); a.playbackRate = +e.target.value; a.preservesPitch = true; a.webkitPreservesPitch = true; });
function playRefSpan(t0, t1) { const a = $('refAudio'); a.pause(); a.currentTime = t0; a.playbackRate = +$('refSpeed').value; a.play().then(() => { const stop = () => { if (a.currentTime >= t1) a.pause(); else if (!a.paused) requestAnimationFrame(stop); }; requestAnimationFrame(stop); requestAnimationFrame(refTick); }).catch(() => {}); }
function playMineSpan(t0, t1) { const a = $('audio'); a.pause(); a.currentTime = t0; a.play().then(() => { const stop = () => { if (a.currentTime >= t1) a.pause(); else if (!a.paused) requestAnimationFrame(stop); }; requestAnimationFrame(stop); }).catch(() => {}); }

/* ---------- mapa pamięci, plan na dziś, losowy start ---------- */
const STEPS = ['Nowa fraza. Zagraj ją trzy razy z nut (poziom „Wszystko”), potem przełącz na „Dziurawe”.', 'Poziom „Początki”: widać tylko pierwszy takt frazy, a resztę grasz z pamięci.', 'Poziom „Pusto”, a potem zagraj od tej frazy aż do końca utworu.'];
function todayIdx() {
  const st = memOf().stars, all = P.mem.phrases.map((_, i) => i), tg = P.mem.target || all;
  for (const set of [tg, all]) for (let k = set.length - 1; k >= 0; k--) if ((st[set[k]] || 0) < 3) return set[k];
  return -1;
}
function renderMem() {
  const m = memOf(), ph = P.mem.phrases, t = todayIdx(), n = streak();
  $('streak').textContent = n ? `${n} ${n === 1 ? 'dzień' : 'dni'} z rzędu` : 'Zacznij serię dziś';
  if (t >= 0) {
    $('todayTxt').textContent = `${ph[t].n}: ${ph[t].bars}`;
    const tg = P.mem.target, inT = tg && tg.includes(t), lastOf = inT ? tg[tg.length - 1] : ph.length - 1;
    $('todayWhy').textContent = `${inT ? P.mem.targetTxt + ' ' : ''}${STEPS[m.stars[t] || 0]} ${t < lastOf ? 'Uczysz się od końca, więc każda nowa fraza prowadzi do tego, co już umiesz.' : 'Zaczynamy od końca: zakończenie będziesz znać najlepiej.'}`;
    $('todayGo').textContent = 'Ćwicz tę frazę';
  } else {
    $('todayTxt').textContent = 'Cały utwór z pamięci!';
    $('todayWhy').textContent = 'Poziom „Bez nut”: nagraj całość w trybie nagrywania i sprawdź ocenę. Co kilka dni powtórz „Losowy start”, żeby pamięć się nie zatarła.';
    $('todayGo').textContent = 'Graj bez nut';
  }
  $('focusSel').innerHTML = `<option value="-1">Wszystkie frazy</option>` + ph.map((p, i) => `<option value="${i}">${p.n} · ${p.bars}</option>`).join('');
  $('focusSel').value = String(mem.focus);
  $('phrList').innerHTML = ph.map((p, i) => { const s = m.stars[i] || 0; return `<div class="pc${i === t ? ' rec1' : ''}"><div class="row" style="justify-content:space-between"><h4>${p.n}</h4><span class="stars" aria-label="${s} z 3 gwiazdek">${'<b>★</b>'.repeat(s)}${'★'.repeat(3 - s)}</span></div><span class="pb">${p.bars}</span><p>${p.hook}</p>${s >= 3 ? '<span class="done">Umiesz z pamięci</span>' : ''}<div class="row" style="gap:8px"><button class="pill" data-up="${i}">Zagrałem z pamięci ✓</button><button class="pill ghost" data-down="${i}">Jeszcze z nut</button><button class="pill ghost" data-go="${i}">Ćwicz</button></div></div>`; }).join('');
}
$('phrList').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const m = memOf();
  if (b.dataset.up) { const i = +b.dataset.up; m.stars[i] = Math.min(3, (m.stars[i] || 0) + 1); memSave(m); markDay(); }
  if (b.dataset.down) { const i = +b.dataset.down; m.stars[i] = Math.max(0, (m.stars[i] || 0) - 1); memSave(m); }
  if (b.dataset.go) practice(+b.dataset.go);
  renderMem();
});
function practice(i) {
  const s = i >= 0 ? memOf().stars[i] || 0 : 3;
  mem.focus = i; mem.chal = null; $('chal').hidden = true;
  setLevel(i < 0 ? 4 : [0, 2, 3, 3][s]); renderMem();
  $('scoreBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('todayGo').addEventListener('click', () => practice(todayIdx()));
function chalStart() {
  const ph = P.mem.phrases, st = memOf().stars, pool = ph.map((_, i) => i).filter(i => (st[i] || 0) >= 1);
  const list = pool.length ? pool : ph.map((_, i) => i);
  let i = list[Math.floor(Math.random() * list.length)]; if (list.length > 1 && i === mem.chal) i = list[(list.indexOf(i) + 1) % list.length];
  mem.chal = i; mem.focus = -1; mem.peek = false;
  $('chal').hidden = false;
  $('chal').innerHTML = `<b>Zacznij od: ${ph[i].n.toLowerCase()}</b><p class="mute" style="margin:6px 0 12px">${ph[i].bars}. Widać tylko pierwszy takt. Graj od tego miejsca aż do końca utworu.</p><div class="row" style="gap:8px"><button class="pill" data-c="ok">Udało się ✓</button><button class="pill ghost" data-c="peek">Podejrzyj nuty</button><button class="pill ghost" data-c="next">Inny start</button><button class="pill ghost" data-c="end">Koniec</button></div>`;
  showScore(); $('scoreBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('chalGo').addEventListener('click', chalStart);
$('chal').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const c = b.dataset.c;
  if (c === 'ok') { const m = memOf(); m.stars[mem.chal] = Math.min(3, (m.stars[mem.chal] || 0) + 1); memSave(m); markDay(); renderMem(); chalStart(); }
  if (c === 'next') chalStart();
  if (c === 'peek') { mem.peek = true; showScore(); setTimeout(() => { mem.peek = false; showScore(); }, 4000); }
  if (c === 'end') { mem.chal = null; $('chal').hidden = true; showScore(); }
});
const phraseOfBar = no => P.mem.phrases.findIndex(p => no >= p.first && no <= p.last);

/* ---------- tryb nagrywania: nuty na cały ekran ---------- */
let rec = null, recT0 = 0, recTimer = null, wake = null, recHints = 0, recMeta = null;
const recMsg = t => { $('recMsg').textContent = t; };
async function openRec() {
  $('rec').hidden = false; document.body.style.overflow = 'hidden';
  $('recTitle').textContent = `${P.title} · ${P.composer}`;
  recMsg(''); syncSeg(); renderScore($('recScore'), true); $('recScore').parentElement.scrollTop = 0;
  try { wake = await navigator.wakeLock?.request('screen'); } catch { wake = null; }
}
function closeRec() {
  if (rec) return;
  $('rec').hidden = true; document.body.style.overflow = '';
  try { wake && wake.release(); } catch {} wake = null;
}
async function toggleRec() {
  if (rec) { rec.stop(); return; }
  recMsg('');
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ch = []; rec = new MediaRecorder(st);
    rec.ondataavailable = e => { if (e.data.size) ch.push(e.data); };
    rec.onstop = () => {
      st.getTracks().forEach(t => t.stop()); rec = null; clearInterval(recTimer);
      $('rec').classList.remove('on'); $('recGo').textContent = '● Nagrywaj'; $('recClose').disabled = false;
      closeRec(); $('ocena').scrollIntoView();
      recMeta.hints = recHints; run(new Blob(ch, { type: ch[0]?.type || 'audio/webm' }), recMeta);
    };
    rec.start(1000); recT0 = Date.now(); recHints = 0; recMeta = { level: mem.chal !== null ? 3 : mem.level };
    $('rec').classList.add('on'); $('recGo').textContent = '■ Zakończ i oceń'; $('recClose').disabled = true;
    const tick = () => { $('recStatus').textContent = `● Nagrywanie ${mmss((Date.now() - recT0) / 1000)}`; };
    tick(); recTimer = setInterval(tick, 500);
  } catch {
    recMsg('Mikrofon jest tu niedostępny (na przykład w podglądzie w Claude albo bez zgody przeglądarki). Nagraj się telefonem, a nuty zostaną na ekranie. Potem wgraj plik w sekcji „Oceń nagranie”.');
  }
}
document.querySelectorAll('[data-rec]').forEach(b => b.addEventListener('click', openRec));
$('recGo').addEventListener('click', toggleRec);
$('recClose').addEventListener('click', closeRec);
$('hintBtn').addEventListener('click', () => { if (mem.peek) return; mem.peek = true; if (rec) recHints++; showScore(); setTimeout(() => { mem.peek = false; showScore(); }, 3000); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('rec').hidden) closeRec(); });
document.addEventListener('visibilitychange', async () => { if (!$('rec').hidden && document.visibilityState === 'visible' && !wake) { try { wake = await navigator.wakeLock?.request('screen'); } catch {} } });
const prog = v => { $('prog').style.display = 'block'; $('prog').firstElementChild.style.width = Math.round(v * 100) + '%'; };
async function run(file, meta = null) {
  toast('Wczytuję nagranie…'); prog(0.02); hideResults();
  try {
    const c = ac(); const raw = await file.arrayBuffer();
    const buf = await new Promise((res, rej) => { const p = c.decodeAudioData(raw.slice(0), res, rej); if (p && p.then) p.then(res, rej); });
    if (buf.duration > 420) throw new Error('Nagranie jest dłuższe niż 7 minut. Przytnij je do jednego wykonania utworu.');
    const off = new OfflineAudioContext(1, Math.ceil(buf.duration * GA.SR), GA.SR);
    const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
    const mono = (await off.startRendering()).getChannelData(0);
    toast('Analizuję…');
    const rep = P.hasRepeats && $('repeats').checked, tk = (a, b) => v => new Promise(ok => { prog(a + v * (b - a)); setTimeout(ok, 0); });
    let cmp = null;
    if (P.ref) {
      try {
        toast('Porównuję z nagraniem nauczyciela…');
        const R = await refData(), order = P.ref.order(rep);
        cmp = await GA.compare(mono, { ch: R.ch, bars: P.ref.bars, order, labels: order.map(i => P.ref.labels[i]), center: 0.7 }, tk(0.05, 0.45));
      } catch (e) { cmp = null; }
      toast('Analizuję…');
    }
    let r = await GA.analyze(mono, P, { repeats: rep, barOf: cmp ? cmp.barOf : null, labels: cmp ? cmp.labels : null, tick: tk(cmp ? 0.45 : 0.05, 1) });
    if (cmp) r = GA.rescore(r, cmp, P.ref.stats, P);
    r.file = file; r.meta = meta; last = r; if (meta && meta.level >= 2) markDay(); toast(''); $('prog').style.display = 'none';
    $('audio').src = URL.createObjectURL(file);
    render(r); saveHist(r);
  } catch (e) {
    $('prog').style.display = 'none';
    toast(e && e.message && /[ąęłóśżźćń]/i.test(e.message) ? e.message : 'Nie udało się odczytać tego pliku. Spróbuj formatu m4a, mp3 albo wav.');
  }
}
function hideResults() { $('res').classList.remove('show'); $('aiOut').textContent = ''; }

/* ---------- wskazówki ---------- */
const tipFor = no => { for (const b of P.bars) { const m = b.r.replace('przedtakt', '0').match(/(\d+)(?:\D+(\d+))?/); if (!m) continue; const a = +m[1], z = +(m[2] || m[1]); if (no >= a && no <= z) return b; } return no === 0 ? P.bars[0] : null; };
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const uniq = a => [...new Set(a)];
const barList = a => { const u = uniq(a).slice(0, 6); return u.length ? (u.length > 1 ? 'takty ' : 'takt ') + u.join(', ') : ''; };
function feedback(r) {
  const I = [], G = [];
  const add = (sev, h, p, tip) => I.push({ sev, h, p, tip });
  if (r.mismatch) add(3, 'To nagranie nie pasuje do wzorca nauczyciela', `Zgodność dźwięków tylko ${fmt(r.cmp.sim * 100)}%. Sprawdź, czy przełącznik w prawym górnym rogu pokazuje właściwy utwór i czy dobrze ustawione są powtórki. Jeśli zagrany był tylko fragment, ocena jest przybliżona.`, '');
  if (r.cmp) {
    if (r.odd.length) add(3, `Te takty brzmią inaczej niż u nauczyciela: ${r.odd.slice(0, 6).join(', ')}`, 'Najczęściej to inny albo brakujący dźwięk, brzęcząca struna albo pomylony bas.', 'Kliknij te takty na mapie w „Porównaniu z nauczycielem”, posłuchaj obu wersji i sprawdź nuty. Potem zagraj każdy takt trzy razy powoli.');
    else G.push(['Dźwięki jak u nauczyciela', `Zgodność ${fmt(r.cmp.sim * 100)}%, żaden takt wyraźnie nie odstaje.`]);
    if (r.louder.length) add(2, 'Dynamika inna niż u nauczyciela', `U nauczyciela wyraźnie głośniej (w porównaniu z resztą utworu) w taktach: ${r.louder.join(', ')}.`, 'Posłuchaj tych taktów u nauczyciela i zagraj je pełniejszym dźwiękiem. Pozostałe takty możesz zagrać trochę ciszej, żeby kontrast był słyszalny.');
    else if (r.cmp.stRange < 0.6 * r.cmp.refRange) add(1, 'Za mało różnic w głośności', `U nauczyciela różnica między cichymi a głośnymi taktami to ok. ${fmt(r.cmp.refRange)} dB, u Ciebie ${fmt(r.cmp.stRange)} dB.`, P.fix.dyn);
    else G.push(['Dynamika jak u nauczyciela', `Kształt głośności zgodny w ${fmt(Math.max(0, r.cmp.dynCorr) * 100)}%.`]);
  }
  const tp = r.tempoPct, tName = r.cmp ? 'tempa nauczyciela' : 'docelowego';
  if (tp < 70) add(1, `Tempo: ${fmt(tp)}% ${tName}`, `Grasz około ${P.unit} = ${fmt(r.bpm * (r.cmp ? 1 : 1))}${r.cmp ? `, a nauczyciel ok. ${P.ref.bpm}` : ''}. To dobry etap nauki, o ile wszystko jest równe.`, `Podnoś tempo o 4 dopiero wtedy, gdy ocena ma co najmniej 85. Ustaw trener tempa od ${Math.round(r.bpm)} do ${Math.min(P.target, Math.round(r.bpm) + 12)}.`);
  else if (tp > 110) add(2, `Za szybko: ${fmt(tp)}% ${tName}`, `Około ${P.unit} = ${fmt(r.bpm)}, a docelowo ${P.target}. W szybkim tempie najpierw gubi się równość i dynamika.`, `Zwolnij do ${P.unit} = ${P.target} i zagraj z metronomem.`);
  else G.push(['Tempo', `Około ${fmt(tp)}% ${tName}.`]);
  const stops = r.hes.filter(h => h.type === 'stop'), hes = r.hes.filter(h => h.type === 'hes');
  if (r.hes.length) {
    const bars = r.hes.map(h => h.bar === 'przedtakt' ? 'przedtakt' : h.bar);
    const t = tipFor(r.hes[0].barNo);
    add(stops.length ? 3 : 2, cap(`${stops.length ? `Zatrzymania (${stops.length})` : ''}${stops.length && hes.length ? ' i ' : ''}${hes.length ? `zawahania (${hes.length})` : ''}`), `Około: ${barList(bars)}. Puls się przerywa, a słuchacz traci wątek.`, `Zrób pętlę: takt przed, takt z zawahaniem i takt po, pięć razy w ${P.unit} = ${Math.max(P.start - 6, 36)}.${t ? ' Wskazówka do tego miejsca: ' + t.d : ''}`);
  } else G.push(['Płynność', 'Bez zatrzymań i zawahań od początku do końca.']);
  if (r.meta && r.meta.level >= 2) {
    const ps = uniq(r.hes.map(h => phraseOfBar(h.barNo)).filter(i => i >= 0));
    if (ps.length) add(3, `Pamięć gubi się: ${ps.map(i => P.mem.phrases[i].n.toLowerCase()).join(', ')}`, 'Zawahanie przy grze z pamięci prawie zawsze pokazuje miejsce, którego pamięć nie jest jeszcze pewna.', 'Wróć do tej frazy na poziomie „Początki” i zagraj ją trzy razy, a potem od niej do końca utworu. W mapie pamięci daj jej o jedną gwiazdkę mniej.');
    else G.push(['Z pamięci', `Bez zawahań na poziomie „${LV[r.meta.level][0]}”${r.meta.hints ? `, podpowiedzi: ${r.meta.hints}` : ', bez podpowiedzi'}.`]);
  }
  if ((!r.cmp && (r.cv > 5 || Math.abs(r.drift) > 8)) || (r.cmp && (r.scores.stab < 85 || r.tempoSegs.length))) {
    const dir = r.drift > 8 ? 'przyspieszasz' : r.drift < -8 ? 'zwalniasz' : '';
    add(r.cv > 8 ? 3 : 2, dir ? `W trakcie utworu ${dir} (o ${fmt(Math.abs(r.drift))}%)` : `Tempo faluje (wahania ${fmt(r.cv, 1)}%)`, r.tempoSegs.length ? r.tempoSegs.map(s => `${s.phrase ? s.phrase.toLowerCase() + ' (' : ''}takty ${s.from}–${s.to}${s.phrase ? ')' : ''}: ${s.dir > 0 ? 'szybciej' : 'wolniej'} o ${Math.abs(s.pct)}%${s.phrase ? ' niż reszta, w porównaniu z nauczycielem' : ''}`).join('; ') + '.' : 'Tempo zmienia się stopniowo przez cały utwór.', `Zagraj z metronomem na ${P.unit} = ${Math.round(r.bpm)}. Potem wyłączaj go co drugą frazę i sprawdzaj, czy po włączeniu jesteś nadal razem.`);
  } else G.push(['Stałe tempo', `Wahania tylko ${fmt(r.cv, 1)}%, bez dryfu.`]);
  if (r.gallop) add(2, 'Ósemki „galopują”', 'Na zmianę długa i krótka zamiast równych.', P.fix.gallop);
  else if (r.evenMAD > 9) add(2, `Nierówne ósemki (średnio ±${fmt(r.evenMAD)}%)`, 'Ósemki różnią się długością bardziej, niż słychać to przy uważnym słuchaniu.', P.fix.even);
  else if (!isNaN(r.evenMAD)) G.push(['Równe ósemki', `Średnie odchylenie ±${fmt(r.evenMAD)}%.`]);
  if (!isNaN(r.longShort) && Math.abs(r.longShort - 2) > 0.3) add(2, `Proporcja ćwierćnuta–ósemka ${fmt(r.longShort, 1)} : 1 zamiast 2 : 1`, r.longShort < 2 ? 'Długa nuta jest za krótka i 6/8 zaczyna brzmieć jak triola albo walc.' : 'Długa nuta jest za długa i rytm robi się punktowany, marszowy.', 'Metronom na ósemki i licz „RAZ-i-a”: długa nuta trwa dwa kliki, krótka jeden. Klaszcz rytm taktów 1–2, potem zagraj.');
  else if (!isNaN(r.longShort)) G.push(['Kołysanie 6/8', `Proporcja długa–krótka ${fmt(r.longShort, 1)} : 1.`]);
  const failed = r.cmp ? [] : r.dynChecks.filter(c => !c.ok);
  if (failed.length) add(2, 'Plan dynamiki słabo słyszalny', failed.slice(0, 4).map(c => `t. ${c.bar} (${c.mark} po ${c.prevMark}): ${c.got > 0 ? '+' : ''}${fmt(c.got, 1)} dB`).join('; ') + '.', `${c0(failed[0])} ${P.fix.dyn}`);
  else if (r.cmp) {}
  else if (r.dynChecks.length) G.push(['Plan dynamiki', `Zmiany ${r.dynChecks.map(c => c.mark).join(', ')} są słyszalne we właściwych miejscach.`]);
  else if (r.dynRange < P.dynTarget * 0.7) add(1, `Mała rozpiętość dynamiki (${fmt(r.dynRange)} dB)`, 'Dźwięki są prawie jednakowo głośne.', P.fix.dyn);
  else G.push(['Dynamika', `Rozpiętość ${fmt(r.dynRange)} dB między cichszymi a głośniejszymi dźwiękami.`]);
  if (r.spikes.length > 2) add(1, `Przypadkowe akcenty (${r.spikes.length})`, `Pojedyncze dźwięki wyskakują ponad otoczenie, około: ${barList(r.spikes.map(s => s.bar))}.`, 'Zwykle winny jest palec, który uderza z większej wysokości albo „szarpie”. Graj blisko strun, ruch z kłykcia, nie z całej dłoni.');
  if (r.gapPct > P.gapOk) add(1, `Dziury w brzmieniu (${fmt(r.gapPct)}% przejść)`, 'Dźwięk gaśnie do ciszy, zanim zabrzmi następny.', P.fix.gaps);
  if (!isNaN(r.tuneOff) && Math.abs(r.tuneOff) > 15) add(2, `Strój: ${r.tuneOff > 0 ? 'za wysoko' : 'za nisko'} o ok. ${fmt(Math.abs(r.tuneOff))} centów`, 'Cała gitara jest przesunięta względem A = 440 Hz.', 'Nastrój gitarę dźwiękami wzorcowymi w sekcji Metronom albo stroikiem w telefonie.');
  else if (!isNaN(r.tuneSpread) && r.tuneSpread > 16) add(1, 'Niektóre dźwięki są nieczyste', `Rozrzut wysokości ok. ±${fmt(r.tuneSpread)} centów.`, 'Sprawdź strój pojedynczych strun. Dociskaj struny tuż przy metalowym progu, nie na środku pola, i bez nadmiernej siły, która podciąga dźwięk w górę.');
  else if (!isNaN(r.tuneOff)) G.push(['Strój', `Odchylenie od A = 440 Hz ok. ${fmt(Math.abs(r.tuneOff))} centów.`]);
  if (r.oob > 18) add(1, `Możliwe fałszywe dźwięki (${fmt(r.oob)}% wykrytych)`, r.oobBars.length ? `Najwięcej około: ${barList(r.oobBars)}.` : 'Rozrzucone po całym utworze.', 'To pomiar przybliżony: brzęczenie, przydźwięk sąsiedniej struny lub niedociśnięty dźwięk też go podnoszą. Sprawdź te takty powoli z nutami.');
  const ratio = r.barsPlayed / r.barsExpected;
  if (ratio < 0.8 || ratio > 1.25) add(0, `Liczba taktów: ok. ${Math.round(r.barsPlayed)} z ${r.barsExpected}`, ratio < 0.8 ? 'Wygląda na fragment albo grę bez powtórek.' : 'Wygląda na grę z dodatkowymi powtórkami.', P.hasRepeats ? 'Zaznacz lub odznacz „Grałem z powtórkami” i wgraj plik jeszcze raz, żeby numery taktów były trafniejsze.' : 'Numery taktów w ocenie traktuj wtedy orientacyjnie.');
  I.sort((a, b) => b.sev - a.sev);
  return { I, G };
}
const c0 = c => c ? (c.want > 0 ? `W takcie ${c.bar} ma być wyraźnie głośniej (${c.mark}), o około ${3 * c.want} dB.` : `W takcie ${c.bar} ma być ciszej (${c.mark}).`) : '';

/* ---------- wyniki ---------- */
const RC = ['#fa114f', '#a6ff00', '#00d8f0', '#bf5af2'];
function render(r) {
  $('res').classList.add('show');
  const s = r.scores, vals = [s.rhythm, s.flow, s.sound], names = ['Rytm', 'Płynność', 'Brzmienie'], subs = ['tempo stałe, ósemki równe', 'bez zatrzymań i zawahań', 'dynamika, czystość, strój'];
  if (r.cmp) { vals.push(s.match); names.push('Jak u nauczyciela'); subs.push('te same dźwięki w tych samych taktach'); }
  const sw = r.cmp ? 13 : 18, gap = r.cmp ? 16 : 22; document.querySelector('.rings').classList.toggle('r4', !!r.cmp);
  $('ringsSvg').innerHTML = vals.map((v, i) => { const rr = 88 - i * gap, C = 2 * Math.PI * rr; return `<circle cx="100" cy="100" r="${rr}" fill="none" stroke="${RC[i]}" stroke-opacity=".22" stroke-width="${sw}"/><circle cx="100" cy="100" r="${rr}" fill="none" stroke="${RC[i]}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${C * Math.max(v, 1) / 100} ${C}" transform="rotate(-90 100 100)"/>`; }).join('');
  $('total').textContent = s.total;
  const v = s.total >= 90 && !(r.hes.length || (r.odd && r.odd.length)) ? 'Gotowe na lekcję' : s.total >= 90 ? 'Bardzo dobrze' : s.total >= 75 ? 'Bardzo dobrze' : s.total >= 60 ? 'Dobry kierunek' : 'Wolniej i fragmentami';
  $('verdict').textContent = v;
  $('verdictSub').textContent = `${P.title} · ${fmt(r.duration / 60, 1)} min · ${P.unit} ≈ ${fmt(r.bpm)}`;
  $('legend').innerHTML = vals.map((x, i) => `<div><i style="background:${RC[i]}"></i><div><div>${names[i]}</div><span>${subs[i]}</span></div><b>${x}</b></div>`).join('');
  $('chips').innerHTML = [r.cmp ? `${fmt(r.tempoPct)}% tempa nauczyciela` : `tempo ${fmt(r.tempoPct)}% celu`, `${r.onsets.length} wykrytych uderzeń`, `ok. ${Math.round(r.barsPlayed)} taktów`].concat(r.meta && r.meta.level ? [`z pamięci: ${LV[r.meta.level][0]}, podpowiedzi ${r.meta.hints || 0}`] : []).map(t => `<span class="chip">${t}</span>`).join('');
  const { I, G } = feedback(r);
  const col = ['var(--mute)', 'var(--warn)', 'var(--warn)', 'var(--bad)'];
  $('issues').innerHTML = I.length ? I.slice(0, 6).map(x => `<div class="iss"><div class="ic" style="background:${col[x.sev]}">!</div><div><h4>${esc(x.h)}</h4><p>${esc(x.p)}</p>${x.tip ? `<div class="tip">${esc(x.tip)}</div>` : ''}</div></div>`).join('') : '<p class="empty">Nic istotnego do poprawy w mierzalnych parametrach. Teraz czas na nagranie dla nauczyciela.</p>';
  $('goods').innerHTML = G.length ? G.map(([h, p]) => `<div class="iss"><div class="ic" style="background:var(--good)">✓</div><div><h4>${esc(h)}</h4><p>${esc(p)}</p></div></div>`).join('') : '<p class="empty">Jeszcze nic na zielono. Zwolnij i zagraj fragmentami.</p>';
  const m = [
    ['Tempo', `${P.unit} ${fmt(r.bpm)}`, `cel ${P.target}`], ['Wahania tempa', `${fmt(r.cv, 1)}%`, 'dobrze < 4%'], ['Dryf tempa', `${r.drift > 0 ? '+' : ''}${fmt(r.drift)}%`, 'od początku do końca'],
    ['Równość ósemek', isNaN(r.evenMAD) ? '—' : `±${fmt(r.evenMAD)}%`, 'dobrze < 7%'], ['Zawahania', `${r.hes.length}`, 'przerwy w pulsie'], ['Rozpiętość dynamiki', `${fmt(r.dynRange)} dB`, `cel ≥ ${P.dynTarget} dB`],
    ['Strój', isNaN(r.tuneOff) ? '—' : `${r.tuneOff > 0 ? '+' : ''}${fmt(r.tuneOff)} ct`, 'względem A = 440 Hz'], ['Dźwięki spoza tonacji', isNaN(r.oob) ? '—' : `${fmt(r.oob)}%`, 'przybliżone'], ['Czas', `${Math.floor(r.duration / 60)}:${String(Math.round(r.duration % 60)).padStart(2, '0')}`, `ok. ${Math.round(r.barsPlayed)} taktów`]
  ];
  if (!isNaN(r.longShort)) m.splice(4, 0, ['Długa : krótka', `${fmt(r.longShort, 2)} : 1`, 'cel 2 : 1']);
  $('metrics').innerHTML = m.map(([a, b, c]) => `<div><span>${a}</span><b>${b}</b><small>${c}</small></div>`).join('');
  drawWave(); drawTempo(); drawDyn(); renderCmp(r);
  sampleReady.then(s => { $('aiCard').hidden = !s; });
}
const colorOf = v => { const e = document.createElement('i'); e.style.color = `var(${v})`; $('wave').appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; };

function renderCmp(r) {
  const c = r.cmp; $('cmpCard').hidden = !c; if (!c) return;
  $('cmpStats').innerHTML = [['Zgodność dźwięków', `${fmt(c.sim * 100)}%`, 'jak bardzo brzmi jak u nauczyciela'], ['Tempo', `${fmt(c.ratio * 100)}%`, `tempa nauczyciela (${P.unit} ≈ ${P.ref.bpm})`], ['Kształt dynamiki', isNaN(c.dynCorr) ? '—' : `${fmt(Math.max(0, c.dynCorr) * 100)}%`, 'gdzie głośniej, gdzie ciszej'], ['Zagrane takty', `${c.bars.filter(b => b.t !== null).length} z ${c.bars.length}`, P.hasRepeats ? ($('repeats').checked ? 'z powtórkami' : 'bez powtórek') : 'całość']].map(([a, b, d]) => `<div><span>${a}</span><b>${b}</b><small>${d}</small></div>`).join('');
  const sims = c.bars.filter(b => b.sim !== null).map(b => b.sim).sort((x, y) => x - y), med = sims[sims.length >> 1] || 0;
  const edge = i => i === 0 || i === c.bars.length - 1;
  const colr = (b, i) => b.sim === null ? '#c7c7cc' : !edge(i) && r.odd.includes(b.label) && (b.sim < med - 0.18 || b.sim < 0.55) ? '#ff3b30' : b.sim < med - (edge(i) ? 0.2 : 0.08) ? '#ff9f0a' : '#34c759';
  $('bmap').innerHTML = c.bars.map((b, i) => `<button data-i="${i}" aria-pressed="false" style="background:${colr(b, i)}" title="Takt ${esc(b.label)}${b.sim !== null ? ': ' + fmt(b.sim * 100) + '%' : ''}">${b.label === 'przedtakt' ? 'p' : esc(b.label)}</button>`).join('');
  $('bsel').innerHTML = '<span class="mute">Wybierz takt, żeby go porównać.</span>';
}
$('bmap').addEventListener('click', e => {
  const btn = e.target.closest('button'); if (!btn || !last || !last.cmp) return;
  const c = last.cmp, i = +btn.dataset.i, b = c.bars[i];
  $('bmap').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
  const order = P.ref.order(P.hasRepeats && $('repeats').checked), ri = order[i];
  const r0 = P.ref.bars[ri], r1 = P.ref.bars[ri + 1];
  $('bsel').innerHTML = `<b>${b.label === 'przedtakt' ? 'Przedtakt' : 'Takt ' + esc(b.label)}</b><span class="mute">${b.sim !== null ? 'zgodność ' + fmt(b.sim * 100) + '%' : 'nie zagrany'}${b.dur && b.rdur ? ` · u Ciebie ${fmt(b.dur, 1)} s, u nauczyciela ${fmt(b.rdur, 1)} s` : ''}</span>${b.t !== null ? '<button class="pill" data-p="me">▶ Ty</button>' : ''}<button class="pill ghost" data-p="ref">▶ Nauczyciel</button>`;
  $('bsel').querySelector('[data-p="ref"]').addEventListener('click', () => playRefSpan(Math.max(0, r0 - 0.1), r1 + 0.15));
  const me = $('bsel').querySelector('[data-p="me"]'); if (me) me.addEventListener('click', () => playMineSpan(Math.max(0, b.t - 0.1), b.t + (b.dur || 3) + 0.15));
});
function drawWave() {
  const r = last; if (!r) return; const cv = $('waveC'), W = cv.clientWidth, H = cv.clientHeight, dpr = devicePixelRatio || 1;
  cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const acc = P.acc, bad = colorOf('--bad'), warn = colorOf('--warn'), ink = colorOf('--ink');
  const db = r.frames.db, n = db.length, T = n * r.frames.hop, x = t => t / T * W;
  for (const s of r.tempoSegs) { g.fillStyle = acc + '33'; g.fillRect(x(s.t0), 0, Math.max(2, x(s.t1) - x(s.t0)), H); }
  g.fillStyle = acc;
  for (let px = 0; px < W; px++) {
    const a = Math.floor(px / W * n), b = Math.max(a + 1, Math.floor((px + 1) / W * n)); let mx = -120; for (let i = a; i < b; i++) mx = Math.max(mx, db[i]);
    const q = Math.max(0, Math.min(1, (mx - r.floor) / (r.peakDb - r.floor + 1e-9))); const hh = Math.max(0.5, q * q * H * 0.46);
    g.globalAlpha = 0.85; g.fillRect(px, H / 2 - hh, 1, hh * 2);
  }
  g.globalAlpha = 1;
  for (const s of r.spikes) { g.fillStyle = warn; g.fillRect(x(s.t) - 1, 4, 3, 12); }
  for (const h of r.hes) { g.fillStyle = bad; g.fillRect(x(h.t), H - 10, Math.max(3, x(h.t + h.len) - x(h.t)), 6); g.fillRect(x(h.t) - 1, 0, 2, H); }
  const a = $('audio'); if (a.duration) { g.fillStyle = ink; g.fillRect(x(a.currentTime) - 1, 0, 2, H); }
}
$('wave').addEventListener('click', e => { const a = $('audio'), b = $('wave').getBoundingClientRect(); if (!last) return; const T = last.frames.db.length * last.frames.hop; a.currentTime = (e.clientX - b.left) / b.width * T; drawWave(); });
$('play').addEventListener('click', () => { const a = $('audio'); a.paused ? a.play().catch(() => {}) : a.pause(); });
$('audio').addEventListener('play', () => { $('play').textContent = '❚❚'; (function tk() { if ($('audio').paused) return; drawWave(); $('ptime').textContent = mmss($('audio').currentTime); requestAnimationFrame(tk); })(); });
$('audio').addEventListener('pause', () => { $('play').textContent = '▶'; });
$('rate').addEventListener('change', e => { const a = $('audio'); a.playbackRate = +e.target.value; a.preservesPitch = true; a.webkitPreservesPitch = true; });
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function chart(el, build) { el.innerHTML = '<svg></svg>'; const s = el.firstChild; const d = () => { const W = s.clientWidth, H = s.clientHeight; if (W) s.innerHTML = build(W, H); }; d(); return d; }

function cmpLines(el, rows, keyA, keyB, unit, lo0, hi0) {
  const vs = rows.flatMap(x => [x[keyA], x[keyB]]).filter(v => isFinite(v)); if (!vs.length) { el.innerHTML = ''; return; }
  const lo = lo0 ?? Math.floor(Math.min(...vs) - 2), hi = hi0 ?? Math.ceil(Math.max(...vs) + 2);
  chart(el, (W, H) => {
    const L = 36, B = 22, n = rows.length, X = i => L + (n < 2 ? 0 : i / (n - 1)) * (W - L - 10), Y = v => 10 + (hi - v) / (hi - lo || 1) * (H - B - 10);
    const pl = k => rows.map((x, i) => isFinite(x[k]) ? `${X(i)},${Y(x[k])}` : '').filter(Boolean).join(' ');
    const step = Math.ceil(n / Math.max(4, Math.floor(W / 44)));
    return [lo, Math.round((lo + hi) / 2), hi].map(v => `<line x1="${L}" x2="${W - 8}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('') +
      `<polyline fill="none" stroke="#bf5af2" stroke-width="2" stroke-dasharray="5 4" points="${pl(keyB)}"/><polyline fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round" points="${pl(keyA)}"/>` +
      rows.map((x, i) => i % step ? '' : `<text x="${X(i)}" y="${H - 5}" text-anchor="middle">${x.label === 'przedtakt' ? 'p' : esc(x.label)}</text>`).join('') +
      `<text x="${W - 10}" y="16" text-anchor="end" style="fill:var(--acc);font-weight:600">Ty</text><text x="${W - 34}" y="16" text-anchor="end" style="fill:#bf5af2;font-weight:600">nauczyciel</text>`;
  });
}
function drawTempoCmp() {
  const c = last.cmp, beats = P.met.beats, ok = c.bars.filter((b, i) => b.label !== 'przedtakt' && b.dur > 0 && b.rdur > 0 && i > 0 && i < c.bars.length - 1);
  const rows = ok.map(b => ({ label: b.label, a: 60 * beats / b.dur, b: 60 * beats / b.rdur }));
  document.querySelector('#tempoFig').closest('.card').querySelector('h3').textContent = 'Tempo w taktach: Ty i nauczyciel';
  cmpLines($('tempoFig'), rows, 'a', 'b');
  $('tempoNote').textContent = `${P.unit} na minutę w każdym takcie. Gdy obie linie mają podobny kształt, zwalniasz i przyspieszasz w tych samych miejscach co nauczyciel.`;
}
function drawDynCmp() {
  const c = last.cmp, ok = c.bars.filter(b => b.db !== null && b.rdb !== null);
  const ma = ok.reduce((s, b) => s + b.db, 0) / (ok.length || 1), mb = ok.reduce((s, b) => s + b.rdb, 0) / (ok.length || 1);
  const rows = ok.map(b => ({ label: b.label, a: b.db - ma, b: b.rdb - mb }));
  $('dynTitle').textContent = 'Dynamika w taktach: Ty i nauczyciel';
  cmpLines($('dynFig'), rows, 'a', 'b');
  $('dynNote').textContent = 'Głośność taktu względem średniej całego nagrania (w dB). Linie powinny iść w górę i w dół razem.';
}
function drawTempo() {
  if (last && last.cmp) return drawTempoCmp();
  document.querySelector('#tempoFig').closest('.card').querySelector('h3').textContent = 'Tempo w czasie';
  const r = last, pts = r.curve.filter((_, i) => i % 2 === 0);
  const vs = pts.map(p => p[1]).concat([P.target]), lo = Math.floor(Math.min(...vs) * 0.92), hi = Math.ceil(Math.max(...vs) * 1.06), t0 = pts[0][0], t1 = pts[pts.length - 1][0] || t0 + 1;
  chart($('tempoFig'), (W, H) => {
    const L = 36, B = 22, X = t => L + (t - t0) / (t1 - t0 || 1) * (W - L - 8), Y = v => 8 + (hi - v) / (hi - lo || 1) * (H - B - 8);
    const ticks = [lo, Math.round((lo + hi) / 2), hi];
    return ticks.map(v => `<line x1="${L}" x2="${W - 8}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('') +
      `<line x1="${L}" x2="${W - 8}" y1="${Y(P.target)}" y2="${Y(P.target)}" stroke="var(--acc)" stroke-dasharray="4 4"/><text x="${W - 10}" y="${Y(P.target) - 6}" text-anchor="end" style="fill:var(--acc)">cel ${P.target}</text>` +
      `<polyline fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" points="${pts.map(p => `${X(p[0])},${Y(p[1])}`).join(' ')}"/>` +
      `<text x="${L}" y="${H - 4}">${mmss(t0)}</text><text x="${W - 8}" y="${H - 4}" text-anchor="end">${mmss(t1)}</text>`;
  });
  $('tempoNote').textContent = `Linia przerywana to tempo docelowe. Płaska linia oznacza stałe tempo, a linia wznosząca się przyspieszanie.`;
}
function drawDyn() {
  if (last && last.cmp) return drawDynCmp();
  const r = last, bl = r.barLv; if (!bl.length) { $('dynFig').innerHTML = ''; return; }
  const lvl = no => { if (!P.dyn) return null; let lv = P.dyn[0][1]; for (const [b, l] of P.dyn) if (no >= b) lv = l; return lv; };
  const lo = Math.min(...bl.map(b => b.db)) - 2, hi = Math.max(...bl.map(b => b.db)) + 1;
  $('dynTitle').textContent = P.dyn ? 'Dynamika: zagrana i zapisana' : 'Głośność w taktach';
  chart($('dynFig'), (W, H) => {
    const L = 8, B = 22, n = bl.length, bw = (W - L - 8) / n, Y = v => 8 + (hi - v) / (hi - lo || 1) * (H - B - 8);
    let out = bl.map((b, i) => `<rect x="${L + i * bw + 1}" y="${Y(b.db)}" width="${Math.max(1, bw - 2)}" height="${H - B - Y(b.db)}" rx="2" fill="var(--acc)" opacity=".75"><title>Takt ${b.label}: ${fmt(b.db, 1)} dB</title></rect>`).join('');
    if (P.dyn) {
      const ys = bl.map(b => lvl(b.no)), mn = Math.min(...ys), mx = Math.max(...ys);
      const Ye = v => 24 + (1 - (v - mn) / (mx - mn || 1)) * (H - B - 44);
      out += `<polyline fill="none" stroke="var(--ink)" stroke-width="2" points="${bl.map((b, i) => `${L + i * bw},${Ye(ys[i])} ${L + (i + 1) * bw},${Ye(ys[i])}`).join(' ')}"/>`;
      let prev = null; bl.forEach((b, i) => { const lv = ys[i]; if (lv !== prev && bw * 3 > 22) out += `<text x="${L + i * bw + 2}" y="${Ye(lv) - 5}" style="fill:var(--ink);font-style:italic;font-weight:600">${DYN[lv]}</text>`; prev = lv; });
    }
    const step = Math.ceil(n / Math.max(4, Math.floor(W / 40)));
    out += bl.map((b, i) => i % step ? '' : `<text x="${L + i * bw + bw / 2}" y="${H - 5}" text-anchor="middle">${b.no || 'p'}</text>`).join('');
    return out;
  });
  $('dynNote').textContent = P.dyn ? `Słupki to średnia głośność dźwięków w takcie, linia to dynamika z nut (p, mp, mf, f). Dobrze, gdy słupki idą w górę i w dół razem z linią.${isNaN(r.dynCorr) ? '' : ' Zgodność: ' + fmt(Math.max(0, r.dynCorr) * 100) + '%.'}` : 'Średnia głośność dźwięków w kolejnych taktach (wraz z powtórkami). Gwałtowne skoki to zwykle przypadkowe akcenty.';
}
let rz = null; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (last && $('res').classList.contains('show')) { drawWave(); drawTempo(); drawDyn(); } renderHist(); showScore(); }, 150); });

/* ---------- AI ---------- */
const sampleReady = (window.claude && window.claude.use) ? window.claude.use('sample').catch(() => null) : Promise.resolve(null);
$('aiBtn').addEventListener('click', async () => {
  const s = await sampleReady; if (!s || !last) return;
  const r = last, { I, G } = feedback(r);
  const data = { utwor: `${P.composer} — ${P.title} (${P.sub})`, metrum: P.facts[0][1], tempo_docelowe: P.target, wynik: r.scores, tempo: Math.round(r.bpm), procent_celu: Math.round(r.tempoPct), wahania_tempa_proc: +r.cv.toFixed(1), dryf_proc: +r.drift.toFixed(1), odcinki_tempa: r.tempoSegs, rownosc_osemek_proc: +(r.evenMAD || 0).toFixed(1), galop: r.gallop, proporcja_dluga_krotka: isNaN(r.longShort) ? null : +r.longShort.toFixed(2), zawahania: r.hes.map(h => ({ takt: h.bar, typ: h.type, s: +h.len.toFixed(2) })), dynamika_rozpietosc_db: +r.dynRange.toFixed(1), kontrole_dynamiki: r.dynChecks, akcenty: r.spikes.map(x => x.bar), stroj_centy: isNaN(r.tuneOff) ? null : Math.round(r.tuneOff), poza_tonacja_proc: isNaN(r.oob) ? null : Math.round(r.oob), problemy: I.map(x => x.h), mocne_strony: G.map(x => x[0]), porownanie_z_nauczycielem: r.cmp ? { zgodnosc_proc: Math.round(r.cmp.sim * 100), tempo_wzgledem_nauczyciela_proc: Math.round(r.cmp.ratio * 100), takty_inne_niz_u_nauczyciela: r.odd, takty_gdzie_nauczyciel_glosniej: r.louder } : null };
  const prompt = `Jesteś wybitnym nauczycielem gitary klasycznej. Uczeń (dorosły) ćwiczy utwór i wgrał nagranie. Poniżej pomiary z automatycznej analizy (przybliżone, numery taktów szacowane), opis utworu i dopiski jego nauczyciela.\n\nOPIS UTWORU: ${P.lead}\nKLUCZOWE ZASADY: ${P.keys.map(k => k[0] + ': ' + k[1]).join(' | ')}\nDOPISKI NAUCZYCIELA: ${P.marks.map(m => m[0] + ' = ' + m[1]).join(' | ')}\nWSKAZÓWKI DO TAKTÓW: ${P.bars.map(b => b.r + ': ' + b.d).join(' | ')}\n\nPOMIARY (JSON): ${JSON.stringify(data)}\n\nNapisz po polsku, zwracając się do ucznia na „ty”, maksymalnie 180 słów, zwykłym tekstem bez nagłówków i bez markdown: 1) jedno zdanie, co brzmi dobrze; 2) dwie najważniejsze rzeczy do poprawy z konkretnym ćwiczeniem na najbliższe 15 minut (tempo metronomu, które takty, ile powtórzeń), powiązane z dopiskami nauczyciela; 3) jedno zdanie, kiedy podnieść tempo. Nie wymyślaj nut, których nie znasz. Pamiętaj, że pomiary są przybliżone.`;
  $('aiBtn').disabled = true; $('aiOut').textContent = 'Myślę…';
  try { const out = await s(prompt, { modelTier: 'default', onText: ({ text }) => { $('aiOut').textContent = text; } }); $('aiOut').textContent = out.text; }
  catch (e) { $('aiOut').textContent = e && e.code === 'rate_limited' ? 'Za dużo zapytań. Spróbuj za chwilę.' : e && e.code === 'not_granted' ? 'Brak zgody na użycie Claude na tej stronie.' : 'Nie udało się uzyskać komentarza.'; if (e && e.code === 'not_granted') $('aiCard').hidden = true; }
  $('aiBtn').disabled = false;
});

/* ---------- historia ---------- */
function saveHist(r) { const h = store.get('gp.hist', {}); (h[P.id] = h[P.id] || []).push({ d: Date.now(), t: r.scores.total, r: r.scores.rhythm, f: r.scores.flow, s: r.scores.sound, b: Math.round(r.bpm), m: r.meta ? r.meta.level : 0 }); h[P.id] = h[P.id].slice(-60); store.set('gp.hist', h); renderHist(); }
function renderHist() {
  const h = (store.get('gp.hist', {})[P.id] || []);
  if (!h.length) { $('histFig').innerHTML = '<p class="empty" style="padding:70px 0;text-align:center">Tu pojawi się wykres po pierwszej ocenie.</p>'; $('histList').innerHTML = '<p class="empty">Brak ocen tego utworu. Nagraj się telefonem i wgraj plik w sekcji „Oceń nagranie”.</p>'; return; }
  const dt = d => new Date(d).toLocaleString('pl-PL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  $('histList').innerHTML = h.slice(-6).reverse().map(x => `<div><span>${dt(x.d)}</span><span class="mute">${P.unit} ${x.b}${x.m >= 2 ? ' · z pamięci' : ''}</span><b>${x.t}</b></div>`).join('');
  chart($('histFig'), (W, H) => {
    const L = 30, B = 22, n = h.length, X = i => L + (n === 1 ? (W - L) / 2 : i / (n - 1) * (W - L - 12)), Y = v => 10 + (100 - v) / 100 * (H - B - 10);
    return [0, 50, 100].map(v => `<line x1="${L}" x2="${W - 8}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('') +
      `<polyline fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round" points="${h.map((x, i) => `${X(i)},${Y(x.t)}`).join(' ')}"/>` +
      h.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.t)}" r="4" fill="var(--acc)"><title>${dt(x.d)}: ${x.t}</title></circle>`).join('') +
      `<text x="${X(n - 1)}" y="${Y(h[n - 1].t) - 10}" text-anchor="${n === 1 ? 'middle' : 'end'}" style="fill:var(--ink);font-weight:600">${h[n - 1].t}</text><text x="${L}" y="${H - 4}">ocena w kolejnych nagraniach</text>`;
  });
}
/* ---------- trwałość danych i kopia postępów ---------- */
const KEYS = ['gp.plan', 'gp.hist', 'gp.mem', 'gp.lvl'];
const bkMsg = t => { $('bkStatus').textContent = t; };
async function persistInfo(ask, extra = '') {
  const s = navigator.storage;
  if (!s || !s.persisted) return bkMsg('Postępy zapisują się w tej przeglądarce. Zrób kopię do pliku, żeby mieć je też poza nią.');
  let ok = await s.persisted().catch(() => false);
  if (!ok && ask && s.persist) ok = await s.persist().catch(() => false);
  const last = store.get('gp.backupAt', 0);
  bkMsg(extra + (ok ? 'Pamięć trwała włączona: przeglądarka nie usunie postępów sama z siebie.' : 'Przeglądarka może kiedyś wyczyścić postępy (np. Safari po kilku dniach bez wizyty), więc zrób kopię do pliku.') + (last ? ` Ostatnia kopia: ${new Date(last).toLocaleDateString('pl-PL')}.` : ' Nie ma jeszcze kopii.'));
}
function backupText() { const data = {}; for (const k of KEYS) data[k] = store.get(k, null); return JSON.stringify({ app: 'pracownia-gitarowa', v: 1, date: new Date().toISOString(), data }); }
function mergeIn(txt) {
  let o; try { o = JSON.parse(txt); } catch { return bkMsg('To nie jest poprawna kopia postępów.'); }
  if (!o || o.app !== 'pracownia-gitarowa' || !o.data) return bkMsg('To nie jest kopia z tej strony.');
  const d = o.data, cur = k => store.get(k, {}) || {};
  if (d['gp.hist']) { const h = cur('gp.hist'); for (const [id, arr] of Object.entries(d['gp.hist'] || {})) { const seen = new Set((h[id] || []).map(x => x.d)); h[id] = (h[id] || []).concat(arr.filter(x => !seen.has(x.d))).sort((a, b) => a.d - b.d).slice(-60); } store.set('gp.hist', h); }
  if (d['gp.mem']) { const m = cur('gp.mem'); for (const [id, v] of Object.entries(d['gp.mem'] || {})) { const c = m[id] || {}; const n = Math.max((c.stars || []).length, (v.stars || []).length); c.stars = Array.from({ length: n }, (_, i) => Math.max((c.stars || [])[i] || 0, (v.stars || [])[i] || 0)); c.days = [...new Set((c.days || []).concat(v.days || []))].sort().slice(-120); m[id] = c; } store.set('gp.mem', m); }
  if (d['gp.plan']) { const p = cur('gp.plan'); for (const [id, arr] of Object.entries(d['gp.plan'] || {})) { const c = p[id] || []; p[id] = Array.from({ length: Math.max(c.length, arr.length) }, (_, i) => !!(c[i] || arr[i])); } store.set('gp.plan', p); }
  if (d['gp.lvl']) store.set('gp.lvl', Object.assign(cur('gp.lvl'), d['gp.lvl']));
  route(); persistInfo(true, `Wczytano kopię z ${new Date(o.date).toLocaleDateString('pl-PL')} i połączono ją z tym, co już było. `);
}
$('bkSave').addEventListener('click', () => {
  const t = backupText(), name = `pracownia-gitarowa-kopia-${dayKey()}.json`;
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); store.set('gp.backupAt', Date.now()); persistInfo(true, `Zapisano plik ${name} (zwykle w folderze Pobrane). Jeśli się nie pojawił, użyj „Kopiuj jako tekst”. `); }
  catch { bkMsg('Ta przeglądarka nie pozwala tu pobrać pliku. Użyj „Kopiuj jako tekst”.'); }
});
$('bkCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(backupText()); store.set('gp.backupAt', Date.now()); persistInfo(false, 'Skopiowano. Wklej tekst np. do notatek albo maila do siebie. '); } catch { $('bkText').value = backupText(); $('bkText').closest('details').open = true; bkMsg('Skopiuj ręcznie tekst z pola poniżej.'); } });
$('bkFile').addEventListener('change', async e => { const f = e.target.files[0]; if (f) mergeIn(await f.text()); e.target.value = ''; });
$('bkPaste').addEventListener('click', () => mergeIn($('bkText').value.trim()));
const _set = store.set; store.set = (k, v) => { _set(k, v); if (!store._asked && KEYS.includes(k)) { store._asked = true; persistInfo(true); } };
route();
persistInfo(false);
}
