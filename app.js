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
  setupScope();
  $('dropInfo').textContent = `Utwór: ${P.title} (${P.composer})`;
  metForPiece();
  hideResults();
  renderHist();
  if (!P.abc) view = 'photo'; else if (view === 'photo' && !show.touched) view = 'clean';
  mem.level = store.get('gp.lvl', {})[P.id] || 0; mem.focus = -1; mem.chal = null; mem.peek = false; mem.edit = false; mem.quiz = null; $('chal').hidden = true;
  setupRef(); quizSetup(); renderMem(); showScore();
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
  ['Bez nut', 'Nut nie ma wcale, jest tylko mapa fraz. Całość grasz z pamięci.'],
  ['Własne', 'Sam wybierasz, co zakryć: pojedyncze nuty albo całe takty.']
];
const CUST = 5;
const mem = { level: 0, focus: -1, same: false, peek: false, chal: null, count: true, edit: false, pick: 'note', quiz: null };
/* własny wybór zakrytych nut: n = nuty "mm:v:n", b = całe takty (mm), r = prostokąty na zdjęciu [x,y,w,h] w ułamkach */
const maskAll = () => store.get('gp.mask', {});
const maskOf = () => { const a = maskAll()[P.id] || {}; return { n: a.n || [], b: a.b || [], r: a.r || [] }; };
const maskSave = m => { const a = maskAll(); a[P.id] = m; store.set('gp.mask', a); };
const noteKey = e => { const c = e.getAttribute('class') || '', g = r => (r.exec(c) || [])[1]; const m = g(/abcjs-mm(\d+)/), v = g(/abcjs-v(\d+)/), n = g(/abcjs-n(\d+)/); return m === undefined ? null : `${m}:${v || 0}:${n || 0}`; };
const mmOf = e => +(/abcjs-mm(\d+)/.exec(e.getAttribute('class') || '') || [])[1];
function maskBars() {
  const out = [], seen = {};
  P.mem.phrases.forEach(p => (p.mm || []).forEach((m, i) => { if (out.some(o => o.m === m)) return; let l = p.first + i; l = l === 0 ? 'P' : String(l); seen[l] = (seen[l] || 0) + 1; out.push({ m, l: seen[l] > 1 ? l + "'" : l }); }));
  return out.sort((a, b) => a.m - b.m);
}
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
  if (mem.quiz && mem.quiz.mode === 'bar') { if (!mem.quiz.show) bmTarget().forEach(m => H.add(m)); return { H, D }; }
  if (mem.quiz) { if (!mem.quiz.show) quizPh().forEach(j => (ph[j].mm || []).forEach(m => H.add(m))); return { H, D }; }
  if (mem.chal !== null) {
    ph.forEach((p, j) => (p.mm || []).forEach((m, i) => { if (j !== mem.chal || i >= (p.start || 1)) H.add(m); }));
    return { H, D };
  }
  ph.forEach((p, j) => (p.mm || []).forEach((m, i) => {
    const k = i - ((p.start || 1) - 1);
    if (mem.level === 1 && k > 0 && k % 2 === 1) H.add(m);
    if (mem.level === 2 && k > 0) H.add(m);
    if (mem.level === 3 || mem.level === 4) H.add(m);
    if (mem.level === CUST && maskOf().b.includes(m)) H.add(m);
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
  if (mem.quiz) {
    if (!mem.peek && !mem.quiz.show) [...new Set(mem.quiz.mode === 'bar' ? bmPhrases().map(sysOf) : quizPh().map(sysOf))].forEach(s => box(s, L, '', 'z pamięci'));
  } else if (!mem.peek) {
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
      else if (mem.level === 3 || mem.level === 4) box(s, L, '', 'z pamięci');
      else if (fs >= 0 && s !== fs) box(s, 0, 'dim', '');
    });
  }
  const own = mem.level === CUST && mem.chal === null && !mem.quiz, editing = own && mem.edit && el.id === 'scoreBox';
  if (own && (!mem.peek || editing)) maskOf().r.forEach(([x, y, w, h], i) => masks.push(`<div class="mask own${editing ? ' edit' : ''}" data-i="${i}" style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%">${editing ? '×' : ''}</div>`));
  el.innerHTML = `<div class="ph"><img src="${P.img}" alt="Nuty: ${esc(P.title)}, kopia z dopiskami nauczyciela">${masks.join('')}</div>`;
  el.querySelector('img').addEventListener('error', () => { el.innerHTML = `<p class="empty">Brak zdjęcia nut (plik ${esc(P.img)}).</p>`; });
  if (editing) return drawRects(el.querySelector('.ph'));
  el.querySelectorAll('.mask:not(.dim)').forEach(m => m.addEventListener('click', () => { m.classList.add('peek'); if (rec) recHints++; setTimeout(() => m.classList.remove('peek'), 2000); }));
}
const plural = n => n === 1 ? 'nuta' : (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14)) ? 'nuty' : 'nut';
function ghostCounts(el, H, NH) {
  const svg = el.querySelector('svg'); if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg', line = {}, cnt = {};
  const ln = e => +(/abcjs-l(\d+)/.exec(e.getAttribute('class')) || [0, 0])[1];
  el.querySelectorAll('.abcjs-bar').forEach(b => { const l = ln(b), bb = b.getBBox(); if (!line[l] || bb.height > line[l].h) line[l] = { top: bb.y, h: bb.height }; });
  el.querySelectorAll('.abcjs-note').forEach(g => {
    const m = +(/abcjs-mm(\d+)/.exec(g.getAttribute('class')) || [])[1]; if (!H.has(m) && !(NH && NH.has(noteKey(g)))) return;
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
  if (mem.level === 4 && !mem.peek && mem.chal === null && !mem.quiz) return memoView(el);
  const v = P.abc && window.ABCJS ? view : 'photo';
  if (v === 'photo') return photoView(el);
  const w = Math.max(260, el.clientWidth - 8), narrow = w < 640, scale = big ? (narrow ? 1.05 : 1.3) : (narrow ? 0.95 : 1.1);
  el.innerHTML = '';
  try {
    ABCJS.renderAbc(el, narrow ? P.abcNarrow : P.abc, { staffwidth: Math.floor(w / scale) - 30, responsive: 'resize', add_classes: true, paddingleft: 0, paddingright: 0, paddingtop: 4 });
    if (P.barLabels) el.querySelectorAll('text.abcjs-bar-number').forEach((t, i) => { const l = P.barLabels[i]; if (l === '') t.remove(); else if (l) t.textContent = l; });
    const { H, D } = hiddenSets(), col = {};
    const own = mem.level === CUST && mem.chal === null && !mem.quiz && !mem.peek, editing = own && mem.edit && el.id === 'scoreBox';
    if (mem.same && mem.level < 3 && !mem.chal && !mem.quiz) P.mem.same.forEach(g => g.mm.forEach(m => { col[m] = g.c; }));
    for (const e of el.querySelectorAll('[class*="abcjs-mm"]')) {
      if (e.matches('.abcjs-bar,.abcjs-bar-number,.abcjs-ending')) continue;
      const m = +(/abcjs-mm(\d+)/.exec(e.getAttribute('class')) || [])[1];
      if (H.has(m) && !editing) e.style.visibility = 'hidden';
      else if (D.has(m)) e.style.opacity = '.16';
      else if (col[m]) for (const c of [e, ...e.querySelectorAll('*')]) { c.style.fill = col[m]; if (c.getAttribute('stroke') && c.getAttribute('stroke') !== 'none') c.style.stroke = col[m]; }
    }
    let NH = null;
    if (own) {
      const M = maskOf(); NH = new Set(M.n); const B = new Set(M.b);
      el.querySelectorAll('.abcjs-note,.abcjs-rest').forEach(g => {
        const hid = NH.has(noteKey(g)) || B.has(mmOf(g));
        if (editing) { g.classList.add('pickable'); if (hid) g.classList.add('picked'); }
        else if (hid) g.style.visibility = 'hidden';
      });
      if (editing) { NH = null; el.querySelector('svg').addEventListener('click', pickClick); }
    }
    if (mem.quiz && mem.quiz.show && mem.quiz.res) for (const [m, st] of Object.entries(mem.quiz.res.mmSt)) el.querySelectorAll(`.abcjs-mm${m}`).forEach(e => { if (e.matches('.abcjs-note,.abcjs-rest') && mmOf(e) === +m) e.classList.add('q' + st); });
    if (mem.count && !editing && (H.size || (NH && NH.size))) ghostCounts(el, H, NH);
    if (refCur >= 0) markBar(refCur);
  } catch { photoView(el); }
}
function syncSeg() {
  for (const id of ['scoreSeg', 'recSeg']) $(id).querySelectorAll('button').forEach(b => {
    b.disabled = b.dataset.v === 'clean' && !P.abc;
    b.setAttribute('aria-pressed', String((P.abc ? view : 'photo') === b.dataset.v));
  });
  for (const id of ['lvlSeg', 'recLvl']) $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.l === mem.level && mem.chal === null && !mem.quiz)));
}
function showScore() {
  syncSeg(); renderScore($('scoreBox'), false);
  const clean = P.abc && view === 'clean';
  $('scoreNote').textContent = clean || !P.abc ? P.abcNote : 'Twoja kopia nut z dopiskami nauczyciela. Kliknij zakryty fragment, żeby na chwilę go podejrzeć.';
  $('lvlInfo').textContent = mem.quiz && mem.quiz.mode === 'bar' ? (mem.quiz.show ? 'Takt po takcie: nuty odkryte.' : `Takt po takcie: ${bmName()} jest zakryty. Zagraj go z pamięci.`) : mem.quiz ? (mem.quiz.show ? 'Sprawdzian: nuty odkryte. Zielone takty były dobrze, czerwone brzmiały inaczej, pomarańczowe z zatrzymaniem.' : `Sprawdzian: ${quizName()} jest zakryta. Graj z pamięci.`) : mem.chal !== null ? 'Losowy start: widać tylko pierwszy takt wybranej frazy.' : `${LV[mem.level][0]}: ${LV[mem.level][1]}${mem.focus >= 0 ? ` Ćwiczysz: ${P.mem.phrases[mem.focus].n.toLowerCase()} (${P.mem.phrases[mem.focus].bars}).` : ''}`;
  customUI();
  const cntOk = (mem.level >= 1 && mem.level <= 3) || mem.level === CUST || mem.chal !== null, cntData = !!P.abc;
  $('cntOn').disabled = !cntOk || !cntData; $('cntWrap').style.opacity = cntOk && cntData ? '' : '.45';
  $('cntWrap').title = cntData ? 'Szare kropki pokazują, ile nut jest w zakrytym takcie (bez wysokości dźwięku).' : 'Dla tego utworu nie ma czytelnych nut, więc nie da się policzyć zakrytych dźwięków.';
  const sameOk = clean && P.mem.same.length && mem.level < 3;
  $('sameOn').disabled = !sameOk; $('sameOn').closest('label').style.opacity = sameOk ? '' : '.45';
  $('sameList').innerHTML = sameOk && mem.same ? P.mem.same.map(g => `<div><i style="background:${g.c}"></i>${g.t}</div>`).join('') : '';
  if (!$('rec').hidden) { renderScore($('recScore'), true); if (fol && fol.cur >= 0) markBar(fol.cur, fol.S, [$('recScore')]); }
}
for (const id of ['scoreSeg', 'recSeg']) $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; view = b.dataset.v; show.touched = true; showScore(); });
for (const id of ['lvlSeg', 'recLvl']) {
  $(id).innerHTML = LV.map(([n], i) => `<button data-l="${i}" title="${LV[i][1]}">${n}</button>`).join('');
  $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setLevel(+b.dataset.l); });
}
function setLevel(l) { if (mem.quiz) quizEnd(true); mem.level = l; mem.edit = l === CUST && !(() => { const M = maskOf(); return M.n.length || M.b.length || M.r.length; })(); mem.chal = null; $('chal').hidden = true; const a = store.get('gp.lvl', {}); a[P.id] = l; store.set('gp.lvl', a); showScore(); }
$('sameOn').addEventListener('change', e => { mem.same = e.target.checked; showScore(); });
$('cntOn').addEventListener('change', e => { mem.count = e.target.checked; showScore(); });
$('focusSel').addEventListener('change', e => { mem.focus = +e.target.value; mem.chal = null; $('chal').hidden = true; showScore(); });
/* własny wybór: klikanie nut i taktów, prostokąty na zdjęciu */
function pickClick(e) {
  let g = e.target.closest('.abcjs-note,.abcjs-rest');
  if (!g) { /* kliknięcie obok nuty: weź najbliższą (palcem trudno trafić w samą główkę) */
    let best = null, bd = 22;
    $('scoreBox').querySelectorAll('.abcjs-note,.abcjs-rest').forEach(n => { const r = n.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = n; } });
    g = best;
  }
  if (!g) return;
  const M = maskOf(), m = mmOf(g), toggle = (a, v) => a.includes(v) ? a.filter(x => x !== v) : a.concat(v);
  if (mem.pick === 'bar') { M.b = toggle(M.b, m); M.n = M.n.filter(k => +k.split(':')[0] !== m); }
  else {
    const k = noteKey(g); if (!k) return;
    if (M.b.includes(m)) { /* takt był zakryty w całości: zostaw zakryte pozostałe nuty, odkryj klikniętą */
      M.b = M.b.filter(x => x !== m);
      $('scoreBox').querySelectorAll(`.abcjs-mm${m}`).forEach(x => { if (x.matches('.abcjs-note,.abcjs-rest') && mmOf(x) === m) { const kk = noteKey(x); if (kk !== k && !M.n.includes(kk)) M.n.push(kk); } });
    } else M.n = toggle(M.n, k);
  }
  maskSave(M); showScore();
}
function drawRects(box) {
  if (!box) return;
  box.classList.add('drawing');
  box.querySelectorAll('.mask.own').forEach(d => d.addEventListener('pointerdown', e => { e.stopPropagation(); }));
  box.querySelectorAll('.mask.own').forEach(d => d.addEventListener('click', e => { e.stopPropagation(); const M = maskOf(); M.r.splice(+d.dataset.i, 1); maskSave(M); showScore(); }));
  let st = null, cur = null;
  const pt = e => { const r = box.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  box.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); st = pt(e); cur = document.createElement('div'); cur.className = 'mask own edit'; box.appendChild(cur); box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { if (!st) return; const [x, y] = pt(e); Object.assign(cur.style, { left: Math.min(x, st[0]) * 100 + '%', top: Math.min(y, st[1]) * 100 + '%', width: Math.abs(x - st[0]) * 100 + '%', height: Math.abs(y - st[1]) * 100 + '%' }); });
  box.addEventListener('pointerup', e => {
    if (!st) return; const [x, y] = pt(e), w = Math.abs(x - st[0]), h = Math.abs(y - st[1]);
    if (w > 0.01 && h > 0.01) { const M = maskOf(); M.r.push([Math.min(x, st[0]), Math.min(y, st[1]), w, h].map(v => Math.round(v * 1e4) / 1e4)); maskSave(M); }
    st = null; showScore();
  });
}
function customUI() {
  const on = mem.level === CUST && mem.chal === null && !mem.quiz, box = $('custom'); box.hidden = !on; if (!on) return;
  const clean = P.abc && view === 'clean', M = maskOf();
  $('pickSeg').hidden = !clean || !mem.edit; $('barChips').hidden = !clean || !mem.edit;
  $('pickSeg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === mem.pick)));
  $('custEdit').textContent = mem.edit ? 'Gotowe, zakryj' : 'Zmień wybór';
  $('custEdit').classList.toggle('pri', mem.edit);
  const bars = maskBars(), B = new Set(M.b);
  if (clean && mem.edit) $('barChips').innerHTML = bars.map(b => `<button class="bchip${B.has(b.m) ? ' on' : ''}" data-m="${b.m}" aria-pressed="${B.has(b.m)}" title="${b.l === 'P' ? 'przedtakt' : 'takt ' + b.l}">${b.l}</button>`).join('');
  const nb = M.b.length, nn = M.n.length, nr = M.r.length;
  let t;
  if (clean) t = mem.edit
    ? (mem.pick === 'bar' ? 'Kliknij nutę w takcie albo numer poniżej, żeby zakryć cały takt. Kliknij jeszcze raz, żeby odkryć.' : 'Kliknij nutę, żeby ją zakryć. Zakryte są na czerwono. Kliknij jeszcze raz, żeby odkryć.')
    : 'Zakryte jest to, co wybrałeś. Ćwicz, a potem zakryj więcej.';
  else t = mem.edit ? 'Przeciągnij palcem albo myszką po zdjęciu, żeby zasłonić fragment. Kliknij zasłonę, żeby ją usunąć.' : 'Kliknij zasłonę, żeby na chwilę podejrzeć.';
  const sum = clean ? [nb ? `${nb} ${nb === 1 ? 'takt' : nb < 5 ? 'takty' : 'taktów'}` : '', nn ? `${nn} ${plural(nn)}` : ''].filter(Boolean).join(' i ') : (nr ? `${nr} ${nr === 1 ? 'zasłona' : nr < 5 ? 'zasłony' : 'zasłon'}` : '');
  $('custTxt').textContent = `${t}${sum ? ` Zakryte: ${sum}.` : ' Na razie nic nie jest zakryte.'}`;
  $('custClear').disabled = clean ? !(nb || nn) : !nr;
}
$('custEdit').addEventListener('click', () => { mem.edit = !mem.edit; showScore(); });
$('custClear').addEventListener('click', () => { const M = maskOf(); if (P.abc && view === 'clean') { M.n = []; M.b = []; } else M.r = []; maskSave(M); mem.edit = true; showScore(); });
$('pickSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; mem.pick = b.dataset.p; showScore(); });
$('barChips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const m = +b.dataset.m, M = maskOf(); M.b = M.b.includes(m) ? M.b.filter(x => x !== m) : M.b.concat(m); M.n = M.n.filter(k => +k.split(':')[0] !== m); maskSave(M); showScore(); });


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
function markBar(k, S = P.ref, els = [$('scoreBox'), $('recScore')]) {
  for (const el of els) {
    el.querySelectorAll('.cur').forEach(e => e.classList.remove('cur'));
    el.querySelectorAll('.sysmark').forEach(e => e.remove());
    if (k < 0 || !S) continue;
    const mm = S.mm ? S.mm(k) : null;
    if (mm !== null && el.querySelector('svg')) { el.querySelectorAll(`.abcjs-mm${mm}`).forEach(e => { if (!e.matches('.abcjs-bar,.abcjs-bar-number,.abcjs-ending')) e.classList.add('cur'); }); continue; }
    const ph = el.querySelector('.ph'); if (!ph) continue;
    const n = P.num(S.labels[k]), pi = P.mem.phrases.findIndex(p => n >= p.first && n <= p.last); if (pi < 0) continue;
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
  if (mem.quiz) quizEnd(true);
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


/* ---------- sprawdzian z pamięci: linia po linii ---------- */
async function decodeMono(file, maxSec) {
  const c = ac(); const raw = await file.arrayBuffer();
  const buf = await new Promise((res, rej) => { const p = c.decodeAudioData(raw.slice(0), res, rej); if (p && p.then) p.then(res, rej); });
  if (buf.duration > maxSec) throw new Error(maxSec > 60 ? 'Nagranie jest dłuższe niż 7 minut. Przytnij je do jednego wykonania utworu.' : 'To nagranie jest za długie jak na jedną linię. Nagraj tylko tę linię.');
  const off = new OfflineAudioContext(1, Math.ceil(buf.duration * GA.SR), GA.SR);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  return (await off.startRendering()).getChannelData(0);
}
const QSRC = () => P.ref ? { file: P.ref.file, bars: P.ref.bars, labels: P.ref.labels, order: P.ref.order(false), mm: P.ref.mm, teacher: true } : P.tpl ? { file: P.tpl.file, bars: P.tpl.bars, labels: P.tpl.labels, order: P.tpl.labels.map((_, i) => i), mm: i => P.tpl.mm[i], teacher: false } : null;
const qCache = {};
async function quizSrc() {
  const S = QSRC(); if (!S) return null;
  if (P.ref) S.ch = (await refData()).ch;
  else S.ch = qCache[P.id] || (qCache[P.id] = await GA.chroma(await decodeMono(new Blob([await (await fetch(S.file)).arrayBuffer()]), 600)));
  return S;
}
function quizLine(S, j) {
  const p = P.mem.phrases[j], L = S.labels;
  const o = S.order.filter(i => L[i] !== 'przedtakt' && P.num(L[i]) >= Math.max(1, p.first) && P.num(L[i]) <= p.last);
  if ((p.first === 0 || p.start === 2) && o.length && o[0] > 0 && L[o[0] - 1] === 'przedtakt') o.unshift(o[0] - 1);
  return o;
}
const quizPh = () => { const q = mem.quiz; if (!q) return []; const a = []; for (let j = q.a; j <= q.b; j++) a.push(j); return a; };
const quizName = () => { const q = mem.quiz, ph = P.mem.phrases; if (!q) return ''; return q.a === q.b ? ph[q.a].n.toLowerCase() : q.a === 0 && q.b === ph.length - 1 ? 'cały utwór' : `${ph[q.a].n.toLowerCase()} do ${ph[q.b].n.toLowerCase()}`; };
const quizBars = () => { const q = mem.quiz, ph = P.mem.phrases; return q.a === q.b ? ph[q.a].bars : `takty ${Math.max(1, ph[q.a].first)}–${ph[q.b].last}`; };
let qRecorder = null, qT0 = 0, qTimer = null, qHints = 0, qBlob = null;
const qMsg = t => { $('qMsg').textContent = t; };
function quizSetup() {
  const S = QSRC();
  $('qSrc').textContent = !S ? '' : S.teacher ? 'Wzorzec: nagranie nauczyciela' : 'Wzorzec: nuty zagrane przez komputer (ocena mniej pewna)';
  $('qRes').innerHTML = ''; $('qPlay').hidden = true; qMsg('');
  quizChips();
}
function quizChips() {
  const st = memOf().stars, ph = P.mem.phrases, q = mem.quiz && mem.quiz.mode !== 'bar' ? mem.quiz : null, all = q && q.a === 0 && q.b === ph.length - 1;
  $('qChips').innerHTML = ph.map((p, i) => `<button class="qchip" data-q="${i}" aria-pressed="${!!q && q.a === i && q.b === i}">${p.n} <span class="st">${'★'.repeat(st[i] || 0)}</span><small>${p.bars}</small></button>`).join('')
    + `<button class="qchip alt" data-q="bar" aria-pressed="${!!mem.quiz && mem.quiz.mode === 'bar'}">Takt po takcie<small>od początku do końca</small></button><button class="qchip alt" data-q="rnd">Losowa<small>strona wybierze</small></button><button class="qchip alt" data-q="all" aria-pressed="${!!all}">Cały utwór<small>wszystkie linie po kolei</small></button>`;
}
function quizStart(a, b = a) {
  if (qRecorder) return;
  bmStop(); $('qBar').hidden = true; $('qbFloat').hidden = true;
  mem.quiz = { a, b, show: false, res: null }; mem.chal = null; mem.peek = false; $('chal').hidden = true; qHints = 0; qBlob = null;
  $('qPlay').hidden = false; $('qRes').innerHTML = ''; qMsg('');
  $('qNow').innerHTML = `<b>Zagraj z pamięci: ${quizName()}</b> (${quizBars()}). ${a === b ? 'Tylko tę linię, od pierwszego do ostatniego taktu.' : 'Wszystkie te linie bez przerwy.'}`;
  quizChips(); showScore();
}
function quizEnd(silent) {
  if (qRecorder) { try { qRecorder.onstop = null; qRecorder.stop(); qRecorder.stream.getTracks().forEach(t => t.stop()); } catch {} qRecorder = null; clearInterval(qTimer); }
  bmStop(); $('qBar').hidden = true; $('qbFloat').hidden = true;
  mem.quiz = null; $('qPlay').hidden = true; $('qRes').innerHTML = ''; $('qRec').textContent = '● Nagraj z pamięci'; $('qRec').classList.remove('recon'); quizChips();
  if (!silent) showScore();
}
$('qChips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const v = b.dataset.q, ph = P.mem.phrases;
  if (v === 'bar') return bmStart();
  if (v === 'all') return quizStart(0, ph.length - 1);
  if (v === 'rnd') { const st = memOf().stars, pool = ph.map((_, i) => i).filter(i => (st[i] || 0) < 3 && !(mem.quiz && mem.quiz.a === i && mem.quiz.b === i)); const list = pool.length ? pool : ph.map((_, i) => i); return quizStart(list[Math.floor(Math.random() * list.length)]); }
  quizStart(+v);
});
$('qEnd').addEventListener('click', () => quizEnd());
$('qPeek').addEventListener('click', () => { if (mem.peek || !mem.quiz) return; mem.peek = true; qHints++; showScore(); setTimeout(() => { mem.peek = false; showScore(); }, 3000); });
$('qFile').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f && mem.quiz) quizCheck(f); });
$('qRec').addEventListener('click', async () => {
  if (qRecorder) { qRecorder.stop(); return; }
  if (!mem.quiz) return;
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ch = [], r = new MediaRecorder(st); r.stream = st;
    r.ondataavailable = e => { if (e.data.size) ch.push(e.data); };
    r.onstop = () => { st.getTracks().forEach(t => t.stop()); qRecorder = null; clearInterval(qTimer); $('qRec').textContent = '● Nagraj z pamięci'; $('qRec').classList.remove('recon'); quizCheck(new Blob(ch, { type: ch[0]?.type || 'audio/webm' })); };
    r.start(500); qRecorder = r; qT0 = Date.now(); $('qRes').innerHTML = '';
    $('qRec').textContent = '■ Skończyłem, sprawdź'; $('qRec').classList.add('recon');
    const tick = () => qMsg(`● Nagrywanie ${mmss((Date.now() - qT0) / 1000)}. Zagraj ${quizName()}, potem kliknij „Skończyłem”.`);
    tick(); qTimer = setInterval(tick, 500);
  } catch { qMsg('Mikrofon jest tu niedostępny (na przykład w podglądzie w Claude albo bez zgody przeglądarki). Nagraj linię telefonem i wgraj plik przyciskiem „Wgraj nagranie”.'); }
});
async function quizCheck(file) {
  const q = mem.quiz; if (!q) return;
  qMsg('Sprawdzam…'); qBlob = file;
  try {
    const mono = await decodeMono(file, 240), S = await quizSrc();
    if (mono.length / GA.SR < 1.5) throw new Error('To nagranie jest za krótkie. Zagraj całą linię.');
    if (!S) { q.res = { noRef: true }; qMsg(''); return quizShow(); }
    const lines = P.mem.phrases.map((_, j) => quizLine(S, j)), ti = quizPh();
    const r = await GA.quiz(mono, S, lines, ti, S.teacher ? {} : { floor: 0.6 });
    r.minSim = S.teacher ? 0.72 : 0.7; r.S = S; r.mmSt = {};
    r.bars.forEach(b => { const k = S.labels.indexOf(b.label), idx = ti.flatMap(j => lines[j])[b.k], mm = S.mm ? S.mm(idx) : null; b.idx = idx; if (mm !== null && mm !== undefined) r.mmSt[mm] = b.hes && b.st === 'ok' ? 'hes' : b.st; });
    q.res = r; qMsg(''); quizShow();
  } catch (e) {
    qMsg(e && e.message && /[ąęłóśżźćń]/i.test(e.message) ? e.message : e && /krótkie/.test(e.message || '') ? 'To nagranie jest za krótkie albo za ciche. Zagraj całą linię bliżej telefonu.' : 'Nie udało się sprawdzić tego nagrania. Spróbuj jeszcze raz, bliżej mikrofonu.');
  }
}
const bl = l => l === 'przedtakt' ? 'przedtakt' : `takt ${l}`;
function quizShow() {
  const q = mem.quiz, r = q.res, ph = P.mem.phrases, out = [];
  if (r.noRef) { $('qRes').innerHTML = `<p class="qverd mid">Nagrane</p><p>Dla tego utworu nie mam wzorca, więc nie sprawdzę nut. Porównaj sam: kliknij „Pokaż nuty” i posłuchaj siebie.</p>${quizBtns(false)}`; return; }
  const played = r.bars.filter(b => b.st !== 'miss'), bad = r.bars.filter(b => b.st === 'bad'), miss = r.bars.filter(b => b.st === 'miss'), hes = r.bars.filter(b => b.hes && b.st === 'ok');
  const wrongLine = r.other && q.a === q.b, unknown = r.sim < r.minSim || played.length < Math.ceil(r.bars.length / 2);
  let cls, head;
  if (wrongLine) { cls = 'no'; head = `To brzmi jak ${ph[r.other.j].n.toLowerCase()}, a nie ${ph[q.a].n.toLowerCase()}`; }
  else if (unknown) { cls = 'no'; head = 'Nie rozpoznaję tej linii'; }
  else if (!bad.length && !miss.length && !hes.length) { cls = 'ok'; head = qHints ? `Dobrze! Z ${qHints} ${qHints === 1 ? 'podpowiedzią' : 'podpowiedziami'}` : 'Brawo, dobrze z pamięci!'; }
  else if (bad.length + miss.length + hes.length <= 1) { cls = 'mid'; head = 'Prawie dobrze'; }
  else { cls = 'no'; head = 'Jeszcze nie'; }
  const pass = cls === 'ok' && !qHints;
  if (wrongLine) out.push('Sprawdź, od którego miejsca zaczynasz. Spójrz na pierwszy takt tej linii i spróbuj jeszcze raz.');
  else if (unknown) out.push('Nagranie nie pasuje do tej linii. Możliwe, że to inne dźwięki, za dużo hałasu albo za cicho. Graj bliżej mikrofonu i tylko tę linię.');
  else {
    if (bad.length) out.push(`${cap(bad.length === 1 ? bl(bad[0].label) : 'takty ' + bad.map(b => b.label).join(', '))} ${bad.length === 1 ? 'brzmi' : 'brzmią'} inaczej niż we wzorcu. Prawdopodobnie inne dźwięki albo coś pominięte. Odkryj nuty i porównaj.`);
    if (miss.length) {
      const fi = r.bars.indexOf(played[0]), li = r.bars.indexOf(played[played.length - 1]), list = miss.map(b => bl(b.label)).join(', ');
      out.push(miss.every(b => r.bars.indexOf(b) > li) ? `Nie słychać końca linii (${list}). Zagraj ją do ostatniego taktu.` : miss.every(b => r.bars.indexOf(b) < fi) ? `Nie słychać początku linii (${list}). Zacznij od pierwszego taktu albo sprawdź, czy to te same dźwięki.` : `Nie słychać: ${list}.`);
    }
    if (hes.length) out.push(`Zatrzymanie w ${hes.map(b => b.label === 'przedtakt' ? 'przedtakcie' : 'takcie ' + b.label).join(', ')} (ok. ${fmt(Math.max(...hes.map(b => b.hes)), 1)} s). Tam pamięć się zacina. Powtórz to przejście kilka razy z nut, potem bez.`);
    if (cls === 'ok') out.push(qHints ? 'Następnym razem spróbuj bez podglądania.' : 'Linia zaliczona: +1 gwiazdka.');
  }
  if (!r.S.teacher && cls !== 'ok') out.push('Wzorzec to nuty zagrane przez komputer, więc ocena może się mylić. W razie wątpliwości porównaj z nutami.');
  if (pass) { const m = memOf(); q.a === q.b ? (m.stars[q.a] = Math.min(3, (m.stars[q.a] || 0) + 1)) : quizPh().forEach(j => { m.stars[j] = Math.max(m.stars[j] || 0, 2); }); memSave(m); markDay(); renderMem(); quizChips(); }
  const chips = wrongLine || unknown ? '' : `<div class="qbars">${r.bars.map((b, i) => { const st = b.st === 'ok' && b.hes ? 'hes' : b.st; return `<button class="qbar ${st}" data-b="${i}" title="Posłuchaj tego taktu u wzorca">${b.label === 'przedtakt' ? 'P' : b.label}<small>${{ ok: 'dobrze', bad: 'inaczej', miss: 'brak', hes: 'stop' }[st]}</small></button>`; }).join('')}</div>`;
  $('qRes').innerHTML = `<p class="qverd ${cls}">${head}</p>${chips}<ul>${out.map(t => `<li>${t}</li>`).join('')}</ul>${quizBtns(cls === 'ok')}`;
  showScore();
}
function quizBtns(ok) {
  const q = mem.quiz, n = P.mem.phrases.length, next = q.b + 1 < n;
  return `<div class="row" style="gap:8px;flex-wrap:wrap">${next || q.a !== 0 || q.b !== n - 1 ? `<button class="pill${ok ? '' : ' ghost'}" data-qa="next">${next ? (ok ? 'Następna linia →' : 'Następna mimo to →') : 'Teraz cały utwór →'}</button>` : ''}<button class="pill${ok ? ' ghost' : ''}" data-qa="again">Jeszcze raz</button><button class="pill ghost" data-qa="show">${q.show ? 'Zakryj nuty' : 'Pokaż nuty'}</button>${q.res && q.res.S ? `<button class="pill ghost" data-qa="ref">▶ ${q.res.S.teacher ? 'Nauczyciel' : 'Wzorzec'}</button>` : ''}${qBlob ? '<button class="pill ghost" data-qa="me">▶ Ty</button>' : ''}</div>`;
}
let qAudio = null;
function qPlay(src, a, z) {
  if (qAudio) { qAudio.pause(); qAudio = null; }
  const au = new Audio(src); qAudio = au;
  au.addEventListener('loadedmetadata', () => { au.currentTime = a || 0; au.play().catch(() => {}); });
  if (z) au.addEventListener('timeupdate', () => { if (au.currentTime >= z) au.pause(); });
}
$('qRes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !mem.quiz) return; const q = mem.quiz, r = q.res, n = P.mem.phrases.length;
  if (b.dataset.b !== undefined && r && r.S) { const bb = r.bars[+b.dataset.b]; return qPlay(r.S.file, Math.max(0, r.S.bars[bb.idx] - 0.15), r.S.bars[bb.idx + 1] + 0.3); }
  const a = b.dataset.qa;
  if (a === 'next') return q.b + 1 < n ? quizStart(q.a === q.b ? q.b + 1 : q.b + 1) : quizStart(0, n - 1);
  if (a === 'again') return quizStart(q.a, q.b);
  if (a === 'show') { q.show = !q.show; showScore(); b.textContent = q.show ? 'Zakryj nuty' : 'Pokaż nuty'; if (q.show) $('scoreBox').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (a === 'ref' && r.S) { const ix = quizPh().flatMap(j => quizLine(r.S, j)); return qPlay(r.S.file, Math.max(0, r.S.bars[ix[0]] - 0.2), r.S.bars[ix[ix.length - 1] + 1] + 0.4); }
  if (a === 'me' && qBlob) return qPlay(URL.createObjectURL(qBlob), 0, 0);
});


/* ---------- mikrofon na żywo: próbki do śledzenia i do trybu „takt po takcie” ---------- */
class LiveIn {
  constructor(stream, onBlock) {
    const c = ac(); this.sr = c.sampleRate; this.chunks = []; this.len = 0; this.stream = stream;
    this.src = c.createMediaStreamSource(stream); this.proc = c.createScriptProcessor(4096, 1, 1);
    this.proc.onaudioprocess = e => {
      const d = new Float32Array(e.inputBuffer.getChannelData(0)); let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i];
      this.chunks.push(d); this.len += d.length;
      while (this.len - this.chunks[0].length > this.sr * 30) this.len -= this.chunks.shift().length; // trzymaj ostatnie 30 s
      onBlock && onBlock(d, 10 * Math.log10(s / d.length + 1e-12), d.length / this.sr);
    };
    this.src.connect(this.proc); this.proc.connect(c.destination);
  }
  tail(sec) { const n = Math.min(this.len, Math.round(sec * this.sr)), out = new Float32Array(n); let o = n; for (let i = this.chunks.length - 1; i >= 0 && o > 0; i--) { const c = this.chunks[i], k = Math.min(o, c.length); out.set(c.subarray(c.length - k), o - k); o -= k; } return toSR(out, this.sr); }
  stop() { try { this.proc.disconnect(); this.src.disconnect(); } catch {} this.proc.onaudioprocess = null; }
}
function toSR(x, sr) { // proste przepróbkowanie do GA.SR (dla chromy wystarczy)
  if (sr === GA.SR) return x;
  const r = sr / GA.SR, k = Math.max(1, Math.floor(r)), n = Math.floor(x.length / r), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = Math.floor(i * r); let s = 0; for (let j = 0; j < k; j++) s += x[p + j] || 0; y[i] = s / k; }
  return y;
}
function wavBlob(x, sr) {
  const b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
  return new Blob([b], { type: 'audio/wav' });
}
/* przewiń kontener tak, żeby podświetlony takt (albo linia na zdjęciu) był w górnej części ekranu */
function scrollToCur(box, scroller) {
  const els = [...box.querySelectorAll('.cur, .sysmark, .bmark')]; if (!els.length) return;
  let top = Infinity, bot = -Infinity; els.forEach(e => { const r = e.getBoundingClientRect(); if (r.height) { top = Math.min(top, r.top); bot = Math.max(bot, r.bottom); } });
  if (!isFinite(top)) return;
  if (scroller) {
    const sr = scroller.getBoundingClientRect(), y = top - sr.top, h = sr.height;
    if (y < h * 0.08 || bot - sr.top > h * 0.78) scroller.scrollTo({ top: scroller.scrollTop + y - h * 0.22, behavior: 'smooth' });
  } else {
    const h = innerHeight; if (top < 70 || bot > h * 0.8) scrollTo({ top: scrollY + top - h * 0.25, behavior: 'smooth' });
  }
}

/* ---------- nuty przewijają się same podczas nagrywania ---------- */
let fol = null;
async function followStart(stream) {
  followStop(); if (!$('recFollow').checked) return;
  const S = await quizSrc().catch(() => null); if (!S) return;
  const order = S.order, f = { live: new LiveIn(stream), cur: -1, busy: false, S, order };
  f.timer = setInterval(async () => {
    if (f.busy || f.live.len < f.live.sr * 2.2) return; f.busy = true;
    try { const r = await GA.follow(f.live.tail(5), S, order, f.cur); if (r && fol === f && r.idx !== f.cur) { f.cur = r.idx; markBar(f.cur, S, [$('recScore')]); scrollToCur($('recScore'), $('recScore').parentElement); const l = S.labels[f.cur]; $('recWhere').textContent = l === 'przedtakt' ? 'przedtakt' : `takt ${l}`; } } catch {}
    f.busy = false;
  }, 700);
  fol = f; $('recWhere').textContent = 'słucham…';
}
function followStop() { if (!fol) return; clearInterval(fol.timer); fol.live.stop(); fol = null; markBar(-1, P.ref, [$('recScore')]); $('recWhere').textContent = ''; }

/* ---------- takt po takcie z pamięci (bez rąk: strona sama słyszy początek i koniec gry) ---------- */
let BM = { live: null, state: 'idle', take: [], pre: [], floor: -60, peak: -100, quiet: 0, loud: 0, dur: 0, timer: null, S: null, seq: null, blob: null };
function bmSeq(S) { // takty po kolei (bez powtórek); przedtakt idzie razem z następnym taktem
  const o = S.order, out = [];
  o.forEach((i, j) => { if (S.labels[i] === 'przedtakt') return; const p = o[j - 1]; out.push(p !== undefined && S.labels[p] === 'przedtakt' ? [p, i] : [i]); });
  return out;
}
const bmLabel = (S, s) => S.labels[s[s.length - 1]];
const bmIdx = () => { const q = mem.quiz; return q.cum ? q.seq.slice(0, q.j + 1).map((_, i) => i) : [q.j]; };
function bmTarget() { const q = mem.quiz, S = q.S; return bmIdx().flatMap(i => q.seq[i]).map(i => S.mm ? S.mm(i) : null).filter(m => m !== null && m !== undefined); }
function bmPhrases() { const q = mem.quiz, S = q.S, set = new Set(); bmIdx().flatMap(i => q.seq[i]).forEach(i => { const n = P.num(S.labels[i]); const pi = P.mem.phrases.findIndex(p => n >= p.first && n <= p.last); if (pi >= 0) set.add(pi); }); return [...set]; }
function bmName() { const q = mem.quiz, l = bmLabel(q.S, q.seq[q.j]); return q.cum && q.j > 0 ? `początek do taktu ${l}` : `takt ${l}`; }
const bmDone = () => store.get('gp.bars', {})[P.id] || {};
function bmMark(i) { const a = store.get('gp.bars', {}), d = a[P.id] || {}; d[i] = (d[i] || 0) + 1; a[P.id] = d; store.set('gp.bars', a); }
function bmFloat(t, cls = '') { const f = $('qbFloat'); f.hidden = false; f.className = 'qbfloat ' + cls; f.textContent = t; }
async function bmStart(j) {
  if (qRecorder) return;
  const S = await quizSrc().catch(() => null);
  if (!S) { qMsg('Ten utwór nie ma wzorca, więc nie sprawdzę taktów.'); return; }
  const seq = bmSeq(S), done = bmDone();
  if (j === undefined) { j = seq.findIndex(s => !done[s[s.length - 1]]); if (j < 0) j = 0; }
  mem.quiz = { mode: 'bar', S, seq, j, cum: $('qbCum').checked, show: false, res: null }; mem.chal = null; mem.peek = false; $('chal').hidden = true;
  $('qPlay').hidden = true; $('qRes').innerHTML = ''; $('qBar').hidden = false; $('qbRes').innerHTML = '';
  quizChips(); bmView(); showScore(); bmScroll();
  if (BM.live) { BM.state = 'wait'; bmFloat(`Słucham: zagraj ${bmName()}`); }
}
function bmScroll() {
  requestAnimationFrame(() => {
    const q = mem.quiz, box = $('scoreBox'); box.querySelectorAll('.bmark').forEach(e => e.remove()); if (!q || q.mode !== 'bar') return;
    const mm = bmTarget();
    if (mm.length && box.querySelector('svg')) { // ramka wokół zakrytego taktu (każdy wiersz osobno)
      const br = box.getBoundingClientRect(), rows = [];
      mm.forEach(m => box.querySelectorAll(`.abcjs-mm${m}`).forEach(e => { const r = e.getBoundingClientRect(); if (!r.width && !r.height) return; let row = rows.find(w => Math.abs(w.t - r.top) < 60 || (r.top < w.b && r.bottom > w.t)); if (!row) rows.push(row = { l: r.left, r: r.right, t: r.top, b: r.bottom }); row.l = Math.min(row.l, r.left); row.r = Math.max(row.r, r.right); row.t = Math.min(row.t, r.top); row.b = Math.max(row.b, r.bottom); }));
      rows.forEach(w => { const d = document.createElement('div'); d.className = 'bmark'; Object.assign(d.style, { left: w.l - br.left - 6 + 'px', top: w.t - br.top - 6 + 'px', width: w.r - w.l + 12 + 'px', height: w.b - w.t + 12 + 'px' }); box.appendChild(d); });
    } else markBar(q.seq[q.j][q.seq[q.j].length - 1], q.S, [box]);
    scrollToCur(box);
  });
}
function bmView() {
  const q = mem.quiz, S = q.S, done = bmDone(), n = q.seq.length;
  $('qbNow').innerHTML = `<b>Zagraj z pamięci: ${bmName()}</b> <span class="mute">(${q.j + 1} z ${n})</span>`;
  $('qbProg').innerHTML = q.seq.map((s, i) => { const l = bmLabel(S, s); return `<button class="qbs${done[l] ? ' ok' : ''}${i === q.j ? ' cur' : ''}${q.cum && i < q.j ? ' in' : ''}" data-j="${i}" title="Takt ${l}">${l}</button>`; }).join('');
  $('qbGo').textContent = BM.live ? '■ Przestań słuchać' : '● Start: słuchaj mnie'; $('qbGo').classList.toggle('recon', !!BM.live);
  $('qbPrev').disabled = q.j === 0; $('qbNext').disabled = q.j === n - 1;
  $('qbShow').textContent = q.show ? 'Zakryj nuty' : 'Pokaż nuty';
}
function bmGo(j) { const q = mem.quiz; if (!q || q.mode !== 'bar') return; q.j = Math.max(0, Math.min(q.seq.length - 1, j)); q.show = false; q.res = null; $('qbRes').innerHTML = ''; bmView(); showScore(); bmScroll(); if (BM.live) { BM.state = 'wait'; bmFloat(`Słucham: zagraj ${bmName()}`); } }
async function bmListen() {
  if (BM.live) return bmStop(true);
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    BM.floor = -60; BM.state = 'wait'; BM.live = new LiveIn(st, bmBlock); bmView();
    bmFloat(`Słucham: zagraj ${bmName()}`); qbMsg('Graj, kiedy chcesz. Strona sama usłyszy początek i koniec. Po dobrym takcie przejdzie dalej.');
    try { wake = await navigator.wakeLock?.request('screen'); } catch {}
  } catch { qbMsg('Mikrofon jest tu niedostępny (na przykład w podglądzie w Claude albo bez zgody przeglądarki). Możesz nagrać takt telefonem i wgrać plik.'); }
}
function bmStop(keepFloat) {
  if (BM.live) { BM.live.stop(); BM.live.stream.getTracks().forEach(t => t.stop()); BM.live = null; }
  clearTimeout(BM.timer); BM.state = 'idle'; BM.take = []; $('qbLvl').style.width = '0';
  try { wake && $('rec').hidden && wake.release(); } catch {}
  if (mem.quiz && mem.quiz.mode === 'bar') { bmView(); if (keepFloat) $('qbFloat').hidden = true; }
}
const qbMsg = t => { $('qbMsg').textContent = t; };
function bmBlock(d, db, dt) {
  BM.floor = db < BM.floor ? db : Math.min(BM.floor + dt * 0.8, -35);
  $('qbLvl').style.width = Math.max(0, Math.min(100, (db + 70) * 1.6)) + '%';
  if (BM.state === 'wait') {
    BM.pre.push(d); if (BM.pre.length > 4) BM.pre.shift();
    if (db > Math.max(BM.floor + 14, -58)) { if (++BM.loud >= 2) { BM.state = 'take'; BM.take = BM.pre.slice(); BM.peak = db; BM.quiet = 0; BM.dur = 0; bmFloat(`● Gram: ${bmName()}`, 'recon'); } } else BM.loud = 0;
  } else if (BM.state === 'take') {
    BM.take.push(d); BM.dur += dt; BM.peak = Math.max(BM.peak, db);
    BM.quiet = db < Math.max(BM.floor + 9, BM.peak - 30) ? BM.quiet + dt : 0;
    const q = mem.quiz, exp = bmIdx().flatMap(i => q.seq[i]).reduce((s, i) => s + q.S.bars[i + 1] - q.S.bars[i], 0);
    if (BM.quiet >= (q.cum ? 1.5 : 1.1) || BM.dur > Math.min(60, exp * 2.5 + 4)) { const n = BM.take.reduce((s, c) => s + c.length, 0), x = new Float32Array(n); let o = 0; BM.take.forEach(c => { x.set(c, o); o += c.length; }); BM.take = []; BM.loud = 0; bmCheck(x, BM.live.sr); }
  }
}
async function bmCheck(x, sr) {
  const q = mem.quiz; if (!q || q.mode !== 'bar') return;
  BM.state = 'check'; bmFloat('Sprawdzam…');
  const mono = toSR(x, sr); BM.blob = wavBlob(mono, GA.SR);
  if (mono.length / GA.SR < 0.9) { BM.state = BM.live ? 'wait' : 'idle'; bmFloat(`Słucham: zagraj ${bmName()}`); return; }
  let r;
  try {
    const T = q.S.teacher, ti = bmIdx();
    r = await GA.quiz(mono, q.S, q.seq, ti, ti.length === 1 ? { floor: T ? 0.75 : 0.68, margin: 0.06, otherBelow: 0.85, minFrames: 10 } : { floor: T ? 0.65 : 0.6, minFrames: 12 });
  } catch { r = null; }
  bmShow(r);
}
function bmShow(r) {
  const q = mem.quiz, S = q.S, name = bmName(), out = [];
  let cls = 'no', head, pass = false;
  if (!r) { head = 'Za krótko'; out.push(`Zagraj cały ${name.startsWith('takt') ? 'takt' : 'fragment'}, od pierwszej do ostatniej nuty.`); }
  else {
    r.mmSt = {}; r.bars.forEach(b => { const idx = bmIdx().flatMap(i => q.seq[i])[b.k], mm = S.mm ? S.mm(idx) : null; b.idx = idx; if (mm !== null && mm !== undefined) r.mmSt[mm] = b.hes && b.st === 'ok' ? 'hes' : b.st; });
    const real = r.bars.filter(b => b.label !== 'przedtakt'), bad = real.filter(b => b.st === 'bad'), miss = real.filter(b => b.st === 'miss'), hes = real.filter(b => b.hes && b.st === 'ok');
    const minSim = S.teacher ? 0.72 : 0.68;
    if (r.other) { head = `To brzmi jak takt ${bmLabel(S, q.seq[r.other.j])}`; out.push(`A miał być ${name}. Spójrz na takt przed zakrytym i spróbuj jeszcze raz.`); }
    else if (r.sim < minSim) { head = 'Nie rozpoznaję'; out.push(`Zagraj tylko ${name}, bliżej mikrofonu.`); }
    else if (!bad.length && !miss.length && !hes.length) { cls = 'ok'; pass = true; head = `Dobrze: ${name}!`; }
    else {
      cls = bad.length + miss.length + hes.length <= 1 && real.length > 1 ? 'mid' : 'no'; head = real.length > 1 ? 'Jeszcze nie' : `${cap(name)} brzmi inaczej`;
      if (bad.length) out.push(real.length > 1 ? `Inaczej niż u ${S.teacher ? 'nauczyciela' : 'wzorca'}: ${bad.map(b => 'takt ' + b.label).join(', ')}.` : `Prawdopodobnie inne dźwięki albo coś pominięte. Odkryj nuty albo posłuchaj ${S.teacher ? 'nauczyciela' : 'wzorca'}.`);
      if (miss.length) out.push(`Nie słychać: ${miss.map(b => 'takt ' + b.label).join(', ')}.`);
      if (hes.length) out.push(`Zatrzymanie w ${hes.map(b => 'takcie ' + b.label).join(', ')}. To przejście powtórz kilka razy.`);
    }
  }
  q.res = r;
  const last = q.j === q.seq.length - 1, auto = $('qbAuto').checked;
  if (pass) { bmIdx().forEach(i => bmMark(bmLabel(S, q.seq[i]))); markDay(); out.push(last ? 'To był ostatni takt! Teraz spróbuj całego utworu w „Sprawdzianie z pamięci”.' : auto ? 'Za chwilę następny takt.' : 'Kliknij „Następny”, gdy chcesz iść dalej.'); }
  else if (!S.teacher) out.push('Wzorzec to nuty zagrane przez komputer, więc ocena może się mylić.');
  $('qbRes').innerHTML = `<p class="qverd ${cls}">${head}</p><ul>${out.map(t => `<li>${t}</li>`).join('')}</ul><div class="row" style="gap:8px;flex-wrap:wrap"><button class="pill ghost" data-bq="ref">▶ ${S.teacher ? 'Nauczyciel' : 'Wzorzec'}</button>${BM.blob ? '<button class="pill ghost" data-bq="me">▶ Ty</button>' : ''}</div>`;
  bmView(); showScore(); bmScroll();
  bmFloat(cls === 'ok' ? `✓ ${head}` : `✗ ${head}`, cls);
  if (!BM.live) return;
  BM.state = 'pause';
  BM.timer = setTimeout(() => {
    if (!BM.live || !mem.quiz || mem.quiz.mode !== 'bar') return;
    if (pass && auto && !last) bmGo(q.j + 1);
    else { BM.state = 'wait'; bmFloat(pass && last ? '✓ Koniec utworu!' : `Słucham: zagraj ${bmName()}`, pass && last ? 'ok' : ''); }
  }, pass ? 1300 : 1800);
}
$('qbGo').addEventListener('click', bmListen);
$('qbPrev').addEventListener('click', () => bmGo(mem.quiz.j - 1));
$('qbNext').addEventListener('click', () => bmGo(mem.quiz.j + 1));
$('qbProg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) bmGo(+b.dataset.j); });
$('qbEnd').addEventListener('click', () => quizEnd());
$('qbShow').addEventListener('click', () => { const q = mem.quiz; q.show = !q.show; bmView(); showScore(); bmScroll(); });
$('qbPeek').addEventListener('click', () => { if (mem.peek || !mem.quiz) return; mem.peek = true; showScore(); bmScroll(); setTimeout(() => { mem.peek = false; showScore(); bmScroll(); }, 3000); });
$('qbCum').addEventListener('change', e => { if (mem.quiz && mem.quiz.mode === 'bar') { mem.quiz.cum = e.target.checked; bmGo(mem.quiz.j); } });
$('qbFile').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f || !mem.quiz) return; try { const m = await decodeMono(f, 120); bmCheck(m, GA.SR); } catch { qbMsg('Nie udało się wczytać tego pliku.'); } });
$('qbRes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !mem.quiz) return; const q = mem.quiz, S = q.S;
  if (b.dataset.bq === 'ref') { const ix = bmIdx().flatMap(i => q.seq[i]); qPlay(S.file, Math.max(0, S.bars[ix[0]] - 0.15), S.bars[ix[ix.length - 1] + 1] + 0.3); }
  if (b.dataset.bq === 'me' && BM.blob) qPlay(URL.createObjectURL(BM.blob), 0, 0);
});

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
    const ch = []; rec = new MediaRecorder(st); followStart(st);
    rec.ondataavailable = e => { if (e.data.size) ch.push(e.data); };
    rec.onstop = () => {
      followStop(); st.getTracks().forEach(t => t.stop()); rec = null; clearInterval(recTimer);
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
    const mono = await decodeMono(file, 420);
    toast('Analizuję…');
    const tk = (a, b) => v => new Promise(ok => { prog(a + v * (b - a)); setTimeout(ok, 0); });
    const sc = scopeNow(), range = sc.range, rep = !range && P.hasRepeats && $('repeats').checked;
    const short = !!range || mono.length / GA.SR < 9;
    let cmp = null, order = null;
    if (P.ref) {
      try {
        toast('Porównuję z nagraniem nauczyciela…');
        const R = await refData(); order = P.ref.order(rep);
        if (range) {
          const L = P.ref.labels, sel = order.filter(i => L[i] !== 'przedtakt' && P.num(L[i]) >= range[0] && P.num(L[i]) <= range[1]);
          if (range[2] && sel.length && sel[0] > 0 && L[sel[0] - 1] === 'przedtakt') sel.unshift(sel[0] - 1);
          if (!sel.length) throw new Error('range');
          order = sel;
        }
        cmp = await GA.compare(mono, { ch: R.ch, bars: P.ref.bars, order, labels: order.map(i => P.ref.labels[i]), center: 0.7 }, tk(0.05, 0.45));
      } catch (e) { cmp = null; }
      toast('Analizuję…');
    }
    let labels = cmp ? cmp.labels : null, startPos;
    if (!cmp && range) {
      const seq = P.seq(false); let s = seq.findIndex(l => l !== 'przedtakt' && P.num(l) === range[0]), e = seq.findIndex(l => l !== 'przedtakt' && P.num(l) === range[1]);
      if (s >= 0 && e >= s) { if (range[2] && s > 0 && seq[s - 1] === 'przedtakt') s--; else startPos = 0; labels = seq.slice(s, e + 1); }
    }
    let r = await GA.analyze(mono, P, { repeats: rep, barOf: cmp ? cmp.barOf : null, labels, startPos, short, tick: tk(cmp ? 0.45 : 0.05, 1) });
    let frag = !!range;
    if (cmp && !range && cmp.coverage < 0.6 && cmp.sim >= 0.85) { frag = true; const pl = cmp.bars.filter(b => b.sim !== null && b.label !== 'przedtakt'); if (pl.length) sc.text = pl.length === 1 ? `takt ${pl[0].label} (rozpoznany)` : `takty ${pl[0].label}–${pl[pl.length - 1].label} (rozpoznane)`; }
    if (cmp) r = GA.rescore(r, cmp, P.ref.stats, P, frag);
    r.frag = frag ? sc : null; r.cmpOrder = order;
    r.file = file; r.meta = meta; last = r; if (meta && meta.level >= 2) markDay(); toast(''); $('prog').style.display = 'none';
    $('audio').src = URL.createObjectURL(file);
    render(r); saveHist(r);
  } catch (e) {
    $('prog').style.display = 'none';
    toast(e && e.message && /[ąęłóśżźćń]/i.test(e.message) ? e.message : 'Nie udało się odczytać tego pliku. Spróbuj formatu m4a, mp3 albo wav.');
  }
}
function hideResults() { $('res').classList.remove('show'); $('aiOut').textContent = ''; }


/* ---------- co nagrano: całość, fraza albo wybrane takty ---------- */
function lastBar() { return Math.max(...P.mem.phrases.map(p => p.last)); }
function setupScope() {
  const ph = P.mem.phrases;
  $('scope').innerHTML = `<option value="all">${P.ref ? 'Cały utwór albo fragment (rozpoznam sam)' : 'Cały utwór'}</option>` + ph.map((p, i) => `<option value="p${i}">${p.n} · ${p.bars}</option>`).join('') + '<option value="range">Wybrane takty, np. jeden takt</option>';
  $('fromBar').max = $('toBar').max = lastBar(); $('rangeWrap').hidden = true; $('repWrap').style.display = P.hasRepeats ? '' : 'none';
}
function scopeNow() {
  const v = $('scope').value;
  if (v.startsWith('p')) { const p = P.mem.phrases[+v.slice(1)]; return { range: [Math.max(1, p.first), p.last, p.first === 0 || p.start === 2], text: `${p.n.toLowerCase()} (${p.bars})` }; }
  if (v === 'range') {
    let a = Math.round(+$('fromBar').value || 1), b = Math.round(+$('toBar').value || a); if (b < a) [a, b] = [b, a];
    a = Math.max(1, Math.min(lastBar(), a)); b = Math.max(a, Math.min(lastBar(), b));
    return { range: [a, b, false], text: a === b ? `takt ${a}` : `takty ${a}–${b}` };
  }
  return { range: null, text: '' };
}
$('scope').addEventListener('change', () => { const v = $('scope').value; $('rangeWrap').hidden = v !== 'range'; $('repWrap').style.display = v === 'all' && P.hasRepeats ? '' : 'none'; });
$('fromBar').addEventListener('input', () => { if (+$('toBar').value < +$('fromBar').value) $('toBar').value = $('fromBar').value; });
for (const id of ['fromBar', 'toBar']) $(id).addEventListener('focus', e => e.target.select());

/* ---------- wskazówki ---------- */
const tipFor = no => { for (const b of P.bars) { const m = b.r.replace('przedtakt', '0').match(/(\d+)(?:\D+(\d+))?/); if (!m) continue; const a = +m[1], z = +(m[2] || m[1]); if (no >= a && no <= z) return b; } return no === 0 ? P.bars[0] : null; };
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const uniq = a => [...new Set(a)];
const barList = a => { const u = uniq(a).slice(0, 6); return u.length ? (u.length > 1 ? 'takty ' : 'takt ') + u.join(', ') : ''; };
function feedback(r) {
  const I = [], G = [];
  const add = (sev, h, p, tip) => I.push({ sev, h, p, tip });
  if (r.mismatch && r.frag && r.frag.range) add(3, `To nie brzmi jak ${r.frag.text} u nauczyciela`, `Zgodność dźwięków tylko ${fmt(r.cmp.sim * 100)}%. Albo w polu „Co nagrałeś” wybrany jest inny takt niż zagrany, albo są tu inne dźwięki niż w nutach.`, 'Sprawdź numer taktu. Jeśli się zgadza, posłuchaj tego miejsca u nauczyciela (mapa taktów poniżej) i porównaj z nutami.');
  else if (r.mismatch) add(3, 'To nagranie nie pasuje do wzorca nauczyciela', `Zgodność dźwięków tylko ${fmt(r.cmp.sim * 100)}%. Sprawdź, czy przełącznik w prawym górnym rogu pokazuje właściwy utwór i czy dobrze ustawione są powtórki. Jeśli to tylko fragment, wybierz go w polu „Co nagrałeś”.`, '');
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
  if (r.gapPct > P.gapOk && r.duration >= 10) add(1, `Dziury w brzmieniu (${fmt(r.gapPct)}% przejść)`, 'Dźwięk gaśnie do ciszy, zanim zabrzmi następny.', P.fix.gaps);
  if (!isNaN(r.tuneOff) && Math.abs(r.tuneOff) > 15) add(2, `Strój: ${r.tuneOff > 0 ? 'za wysoko' : 'za nisko'} o ok. ${fmt(Math.abs(r.tuneOff))} centów`, 'Cała gitara jest przesunięta względem A = 440 Hz.', 'Nastrój gitarę dźwiękami wzorcowymi w sekcji Metronom albo stroikiem w telefonie.');
  else if (!isNaN(r.tuneSpread) && r.tuneSpread > 16) add(1, 'Niektóre dźwięki są nieczyste', `Rozrzut wysokości ok. ±${fmt(r.tuneSpread)} centów.`, 'Sprawdź strój pojedynczych strun. Dociskaj struny tuż przy metalowym progu, nie na środku pola, i bez nadmiernej siły, która podciąga dźwięk w górę.');
  else if (!isNaN(r.tuneOff)) G.push(['Strój', `Odchylenie od A = 440 Hz ok. ${fmt(Math.abs(r.tuneOff))} centów.`]);
  if (r.oob > 18) add(1, `Możliwe fałszywe dźwięki (${fmt(r.oob)}% wykrytych)`, r.oobBars.length ? `Najwięcej około: ${barList(r.oobBars)}.` : 'Rozrzucone po całym utworze.', 'To pomiar przybliżony: brzęczenie, przydźwięk sąsiedniej struny lub niedociśnięty dźwięk też go podnoszą. Sprawdź te takty powoli z nutami.');
  if (r.frag && r.frag.range && r.cmp && r.cmp.coverage < 0.75) { const pl = r.cmp.bars.filter(b => b.sim !== null && b.label !== 'przedtakt').map(b => b.label); add(0, `Zagrane takty: ${pl.length ? pl[0] + (pl.length > 1 ? '–' + pl[pl.length - 1] : '') : 'nie rozpoznano'}`, `Wybrany zakres to ${r.frag.text}, ale nagranie obejmuje tylko część.`, 'Nagraj cały zakres albo zmień wybór w polu „Co nagrałeś”.'); }
  const ratio = r.barsPlayed / r.barsExpected;
  if (!r.frag && (ratio < 0.8 || ratio > 1.25)) add(0, `Liczba taktów: ok. ${Math.round(r.barsPlayed)} z ${r.barsExpected}`, ratio < 0.8 ? 'Wygląda na fragment albo grę bez powtórek.' : 'Wygląda na grę z dodatkowymi powtórkami.', P.hasRepeats ? 'Zaznacz lub odznacz „Grałem z powtórkami” i wgraj plik jeszcze raz, żeby numery taktów były trafniejsze.' : 'Numery taktów w ocenie traktuj wtedy orientacyjnie.');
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
  $('verdictSub').textContent = `${P.title}${r.frag ? ' · ' + r.frag.text : ''} · ${fmt(r.duration / 60, 1)} min · ${P.unit} ≈ ${fmt(r.bpm)}`;
  $('legend').innerHTML = vals.map((x, i) => `<div><i style="background:${RC[i]}"></i><div><div>${names[i]}</div><span>${subs[i]}</span></div><b>${x}</b></div>`).join('');
  $('chips').innerHTML = [r.cmp ? `${fmt(r.tempoPct)}% tempa nauczyciela` : `tempo ${fmt(r.tempoPct)}% celu`, `${r.onsets.length} wykrytych uderzeń`, `ok. ${Math.round(r.barsPlayed)} taktów`].concat(r.meta && r.meta.level ? [`z pamięci: ${LV[r.meta.level][0]}, podpowiedzi ${r.meta.hints || 0}`] : []).map(t => `<span class="chip">${t}</span>`).join('');
  const { I, G } = feedback(r);
  const col = ['var(--mute)', 'var(--warn)', 'var(--warn)', 'var(--bad)'];
  $('issues').innerHTML = I.length ? I.slice(0, 6).map(x => `<div class="iss"><div class="ic" style="background:${col[x.sev]}">!</div><div><h4>${esc(x.h)}</h4><p>${esc(x.p)}</p>${x.tip ? `<div class="tip">${esc(x.tip)}</div>` : ''}</div></div>`).join('') : (r.frag ? '<p class="empty">Ten fragment brzmi dobrze. Teraz połącz go z taktem przed i po nim, a potem nagraj całą frazę.</p>' : '<p class="empty">Nic istotnego do poprawy w mierzalnych parametrach. Teraz czas na nagranie dla nauczyciela.</p>');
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
  $('cmpStats').innerHTML = [['Zgodność dźwięków', `${fmt(c.sim * 100)}%`, 'jak bardzo brzmi jak u nauczyciela'], ['Tempo', `${fmt(c.ratio * 100)}%`, `tempa nauczyciela (${P.unit} ≈ ${P.ref.bpm})`], ['Kształt dynamiki', isNaN(c.dynCorr) ? '—' : `${fmt(Math.max(0, c.dynCorr) * 100)}%`, 'gdzie głośniej, gdzie ciszej'], r.frag ? ['Fragment', r.frag.text, 'porównany z tym samym miejscem u nauczyciela'] : ['Zagrane takty', `${c.bars.filter(b => b.t !== null).length} z ${c.bars.length}`, P.hasRepeats ? ($('repeats').checked ? 'z powtórkami' : 'bez powtórek') : 'całość']].map(([a, b, d]) => `<div><span>${a}</span><b>${b}</b><small>${d}</small></div>`).join('');
  const sims = c.bars.filter(b => b.sim !== null).map(b => b.sim).sort((x, y) => x - y), med = sims[sims.length >> 1] || 0;
  const edge = i => i === 0 || i === c.bars.length - 1;
  const colr = (b, i) => b.sim === null ? '#c7c7cc' : !edge(i) && r.odd.includes(b.label) && (b.sim < med - 0.18 || b.sim < 0.55) ? '#ff3b30' : b.sim < med - (edge(i) ? 0.2 : 0.08) ? '#ff9f0a' : '#34c759';
  $('bmap').innerHTML = c.bars.map((b, i) => r.frag && b.sim === null ? '' : `<button data-i="${i}" aria-pressed="false" style="background:${colr(b, i)}" title="Takt ${esc(b.label)}${b.sim !== null ? ': ' + fmt(b.sim * 100) + '%' : ''}">${b.label === 'przedtakt' ? 'p' : esc(b.label)}</button>`).join('');
  $('bsel').innerHTML = '<span class="mute">Wybierz takt, żeby go porównać.</span>';
}
$('bmap').addEventListener('click', e => {
  const btn = e.target.closest('button'); if (!btn || !last || !last.cmp) return;
  const c = last.cmp, i = +btn.dataset.i, b = c.bars[i];
  $('bmap').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
  const order = last.cmpOrder, ri = order[i];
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
function saveHist(r) { const h = store.get('gp.hist', {}); (h[P.id] = h[P.id] || []).push({ d: Date.now(), t: r.scores.total, r: r.scores.rhythm, f: r.scores.flow, s: r.scores.sound, b: Math.round(r.bpm), m: r.meta ? r.meta.level : 0, fr: r.frag ? r.frag.text : '' }); h[P.id] = h[P.id].slice(-60); store.set('gp.hist', h); renderHist(); }
function renderHist() {
  const h = (store.get('gp.hist', {})[P.id] || []);
  if (!h.length) { $('histFig').innerHTML = '<p class="empty" style="padding:70px 0;text-align:center">Tu pojawi się wykres po pierwszej ocenie.</p>'; $('histList').innerHTML = '<p class="empty">Brak ocen tego utworu. Nagraj się telefonem i wgraj plik w sekcji „Oceń nagranie”.</p>'; return; }
  const dt = d => new Date(d).toLocaleString('pl-PL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  $('histList').innerHTML = h.slice(-6).reverse().map(x => `<div><span>${dt(x.d)}</span><span class="mute">${P.unit} ${x.b}${x.m >= 2 ? ' · z pamięci' : ''}${x.fr ? ' · ' + esc(x.fr) : ''}</span><b>${x.t}</b></div>`).join('');
  chart($('histFig'), (W, H) => {
    const L = 30, B = 22, n = h.length, X = i => L + (n === 1 ? (W - L) / 2 : i / (n - 1) * (W - L - 12)), Y = v => 10 + (100 - v) / 100 * (H - B - 10);
    return [0, 50, 100].map(v => `<line x1="${L}" x2="${W - 8}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('') +
      `<polyline fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round" points="${h.map((x, i) => `${X(i)},${Y(x.t)}`).join(' ')}"/>` +
      h.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.t)}" r="4" fill="var(--acc)"><title>${dt(x.d)}: ${x.t}</title></circle>`).join('') +
      `<text x="${X(n - 1)}" y="${Y(h[n - 1].t) - 10}" text-anchor="${n === 1 ? 'middle' : 'end'}" style="fill:var(--ink);font-weight:600">${h[n - 1].t}</text><text x="${L}" y="${H - 4}">ocena w kolejnych nagraniach</text>`;
  });
}
/* ---------- trwałość danych i kopia postępów ---------- */
const KEYS = ['gp.plan', 'gp.hist', 'gp.mem', 'gp.lvl', 'gp.mask', 'gp.bars'];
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
  if (d['gp.mask']) store.set('gp.mask', Object.assign(cur('gp.mask'), d['gp.mask']));
  if (d['gp.bars']) { const a = cur('gp.bars'); for (const [k, v] of Object.entries(d['gp.bars'])) { a[k] = a[k] || {}; for (const [b, n] of Object.entries(v)) a[k][b] = Math.max(a[k][b] || 0, n); } store.set('gp.bars', a); }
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
