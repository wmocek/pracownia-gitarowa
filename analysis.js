/* Silnik analizy nagrania gitarowego — czysty JS, bez zależności.
   Wejście: mono Float32Array próbkowany 22050 Hz + opis utworu P. */
const GA = (() => {
  const SR = 22050, N = 1024, HOP = 256;
  const median = a => { if (!a.length) return NaN; const s = Float64Array.from(a).sort(); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const pct = (a, p) => { if (!a.length) return NaN; const s = Float64Array.from(a).sort(); return s[Math.min(s.length - 1, Math.max(0, Math.round(p / 100 * (s.length - 1))))]; };
  const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1);
  const std = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
  const tmean = a => { const s = Float64Array.from(a).sort(), c = Math.floor(s.length * 0.2); let t = 0, n = 0; for (let i = c; i < s.length - c; i++) { t += s[i]; n++; } return n ? t / n : mean(a); };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const a = i + k, b = a + len / 2;
          const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
          const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
  }

  // YIN — wysokość dźwięku z ramki
  function yin(x, start, W = 1024, tauMin = 20, tauMax = 300) {
    if (start + W + tauMax >= x.length) return null;
    const d = new Float64Array(tauMax + 1);
    for (let tau = 1; tau <= tauMax; tau++) {
      let s = 0;
      for (let j = 0; j < W; j++) { const v = x[start + j] - x[start + j + tau]; s += v * v; }
      d[tau] = s;
    }
    let run = 0; const c = new Float64Array(tauMax + 1); c[0] = 1;
    for (let tau = 1; tau <= tauMax; tau++) { run += d[tau]; c[tau] = run ? d[tau] * tau / run : 1; }
    let best = -1;
    for (let tau = tauMin; tau < tauMax; tau++) {
      if (c[tau] < 0.12) { while (tau + 1 < tauMax && c[tau + 1] < c[tau]) tau++; best = tau; break; }
    }
    if (best < 0) {
      let mv = 1; for (let tau = tauMin; tau < tauMax; tau++) if (c[tau] < mv) { mv = c[tau]; best = tau; }
      if (mv > 0.2) return null;
    }
    const a = c[best - 1], b = c[best], cc = c[best + 1];
    const den = a - 2 * b + cc, shift = den ? 0.5 * (a - cc) / den : 0;
    return { f0: SR / (best + shift), conf: 1 - b };
  }

  async function analyze(x, P, opts = {}) {
    const tick = opts.tick || (async () => {});
    // normalizacja szczytowa
    let pk = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > pk) pk = v; }
    if (pk < 1e-4) throw new Error('Nagranie jest puste albo zbyt ciche.');
    const g = 0.9 / pk; const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * g;

    const nF = Math.floor((y.length - N) / HOP) + 1;
    if (nF < 200) throw new Error('Nagranie jest za krótkie — potrzeba co najmniej kilku sekund gry.');
    const win = new Float64Array(N).map((_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
    const re = new Float64Array(N), im = new Float64Array(N), H = N / 2;
    const db = new Float32Array(nF), flux = new Float32Array(nF), M = new Float32Array(nF * H);
    const kLo = 3, kHi = Math.round(8000 / SR * N);
    for (let f = 0; f < nF; f++) {
      const o = f * HOP; let e = 0;
      for (let i = 0; i < N; i++) { const v = y[o + i]; e += v * v; re[i] = v * win[i]; im[i] = 0; }
      fft(re, im);
      for (let k = 1; k < H; k++) M[f * H + k] = Math.hypot(re[k], im[k]);
      db[f] = 10 * Math.log10(e / N + 1e-12);
      if (f % 600 === 0) await tick(0.03 + 0.3 * f / nF);
    }
    // szum tła w każdym paśmie (20. percentyl) — odejmowany przed liczeniem strumienia widma
    const noise = new Float32Array(H), step = Math.max(1, Math.floor(nF / 600)), col = [];
    for (let k = kLo; k <= kHi; k++) { col.length = 0; for (let f = 0; f < nF; f += step) col.push(M[f * H + k]); noise[k] = pct(col, 10); }
    let prevL = new Float32Array(H);
    for (let f = 0; f < nF; f++) {
      let fl = 0;
      for (let k = kLo; k <= kHi; k++) {
        const Lk = Math.log1p(100 * Math.max(0, M[f * H + k] - 8 * noise[k]));
        if (f > 0) { const dl = Lk - prevL[k]; if (dl > 0) fl += dl; }
        prevL[k] = Lk;
      }
      flux[f] = fl;
      if (f % 1500 === 0) await tick(0.33 + 0.15 * f / nF);
    }
    const peakDb = pct(db, 99.5), floor = Math.max(pct(db, 1.5), peakDb - 65);

    // wykrywanie uderzeń (onsetów)
    const o = flux.map((v, i) => (v + (flux[i - 1] || v) * 0.5 + (flux[i + 1] || v) * 0.5) / 2);
    const delta = 0.07 * pct(o, 98);
    const on = [];
    for (let i = 4; i < nF - 4; i++) {
      let isMax = true;
      for (let j = i - 3; j <= i + 3; j++) if (o[j] > o[i]) { isMax = false; break; }
      if (!isMax) continue;
      const loc = []; for (let j = Math.max(0, i - 16); j <= Math.min(nF - 1, i + 16); j++) loc.push(o[j]);
      const th = median(loc) * 1.25 + delta;
      const lv = Math.max(db[i], db[i + 1], db[i + 2], db[i + 3]);
      if (o[i] > th && lv > Math.max(floor + 8, peakDb - 45)) {
        if (on.length && i - on[on.length - 1].f < 5) { if (o[i] > on[on.length - 1].s) on[on.length - 1] = { f: i, s: o[i] }; }
        else on.push({ f: i, s: o[i] });
      }
    }
    await tick(0.55);
    if (on.length < 12) throw new Error('Wykryto zbyt mało dźwięków. Sprawdź, czy nagranie zawiera grę i nie jest zbyt ciche lub zaszumione.');
    const T = on.map(v => (v.f * HOP + N / 2) / SR);
    const L = on.map(v => { let m = -200; for (let j = v.f; j < Math.min(nF, v.f + 7); j++) m = Math.max(m, db[j]); return m; });

    // ósemka globalna — gęstość odstępów (KDE w skali log)
    const ioi = []; for (let k = 1; k < T.length; k++) ioi.push(T[k] - T[k - 1]);
    const Et = 60 / (P.target * P.epb);
    const lo = Math.log(0.09), hi = Math.log(1.6), grid = [], dens = [];
    for (let gx = lo; gx <= hi; gx += 0.005) {
      let s = 0; for (const v of ioi) if (v > 0.08 && v < 1.8) s += Math.exp(-((gx - Math.log(v)) ** 2) / (2 * 0.05 ** 2));
      s *= Math.exp(-((gx - Math.log(Et * 1.25)) ** 2) / (2 * 0.75 ** 2));
      grid.push(gx); dens.push(s);
    }
    let mi = 0; dens.forEach((v, i) => { if (v > dens[mi]) mi = i; });
    let mode = grid[mi];
    const dAt = gx => { const i = Math.round((gx - lo) / 0.005); return i >= 0 && i < dens.length ? Math.max(...dens.slice(Math.max(0, i - 6), i + 7)) : 0; };
    if (dAt(mode - Math.LN2) > 0.3 * dens[mi]) mode -= Math.LN2;
    let E = Math.exp(mode);
    const near = ioi.filter(v => Math.abs(v / E - 1) < 0.2); if (near.length > 4) E = median(near);

    // lokalna ósemka (okno ±3 s), dwa przebiegi
    let El = T.map(() => E);
    for (let pass = 0; pass < 2; pass++) {
      const nxt = [];
      for (let k = 0; k < T.length; k++) {
        const vals = [];
        for (let j = 1; j < T.length; j++) {
          if (Math.abs(T[j] - T[k]) > 3) continue;
          const v = T[j] - T[j - 1], ref = El[j - 1], n = Math.round(v / ref);
          if (n >= 1 && n <= 3 && Math.abs(v / (n * ref) - 1) < 0.3) vals.push(v / n);
        }
        nxt.push(vals.length >= 3 ? tmean(vals) : El[k]);
      }
      El = nxt;
    }
    const bpm = El.map(e => 60 / (e * P.epb));
    const bpmMed = median(bpm);
    await tick(0.62);

    // stabilność tempa
    const t0 = T[0], t1 = T[T.length - 1], dur = t1 - t0;
    const samp = [];
    for (let t = t0 + 1.5; t <= t0 + dur * 0.92; t += 0.5) {
      let k = 0; while (k < T.length - 1 && T[k + 1] < t) k++;
      samp.push({ t, v: bpm[k] });
    }
    const sv = samp.map(s => s.v);
    const cv = sv.length > 4 ? std(sv) / mean(sv) * 100 : 0;
    let drift = 0;
    if (samp.length > 6) {
      const mt = mean(samp.map(s => s.t)), mv = mean(sv);
      let nu = 0, de = 0; for (const s of samp) { nu += (s.t - mt) * (s.v - mv); de += (s.t - mt) ** 2; }
      const slope = de ? nu / de : 0; drift = slope * (samp[samp.length - 1].t - samp[0].t) / mv * 100;
    }

    // pozycja w taktach (liczenie ósemek)
    const epbar = P.epbar, maxG = P.maxGap;
    const posE = [P.startPos]; const nq = [0];
    for (let k = 1; k < T.length; k++) {
      const n = clamp(Math.round((T[k] - T[k - 1]) / El[k - 1]), 1, maxG);
      nq.push(n); posE.push(posE[k - 1] + n);
    }
    const barIdx = posE.map(p => Math.floor(p / epbar));
    const labels = P.seq(opts.repeats);
    const lab = i => labels[clamp(i, 0, labels.length - 1)];
    const barsPlayed = barIdx[barIdx.length - 1] - Math.floor(P.startPos / epbar) + 1;

    // odcinki za szybko / za wolno
    const segs = []; let run = null;
    for (const s of samp) {
      const r = s.v / bpmMed - 1, dir = r > 0.08 ? 1 : r < -0.08 ? -1 : 0;
      if (dir && run && run.dir === dir) { run.t1 = s.t; run.dev.push(r); }
      else { if (run && run.t1 - run.t0 >= 2.5) segs.push(run); run = dir ? { dir, t0: s.t, t1: s.t, dev: [r] } : null; }
    }
    if (run && run.t1 - run.t0 >= 2.5) segs.push(run);
    const kAt = t => { let k = 0; while (k < T.length - 1 && T[k + 1] <= t) k++; return k; };
    const tempoSegs = segs.map(s => ({ t0: s.t0, t1: s.t1, dir: s.dir, pct: Math.round(mean(s.dev) * 100), from: lab(barIdx[kAt(s.t0)]), to: lab(barIdx[kAt(s.t1)]) }));

    // równość ósemek
    const devs = [], pairs = [];
    let lastD = null;
    for (let k = 1; k < T.length; k++) {
      const v = T[k] - T[k - 1], r = v / El[k - 1];
      if (r > 0.6 && r < 1.45) { const d = r - 1; devs.push(d); if (lastD !== null) pairs.push([lastD, d]); lastD = d; } else lastD = null;
    }
    const evenMAD = devs.length > 8 ? median(devs.map(Math.abs)) * 100 : NaN;
    let rho = 0;
    if (pairs.length > 10) {
      const a = pairs.map(p => p[0]), b = pairs.map(p => p[1]), ma = mean(a), mb = mean(b);
      let nu = 0, da = 0, dbb = 0; for (let i = 0; i < a.length; i++) { nu += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; dbb += (b[i] - mb) ** 2; }
      rho = da && dbb ? nu / Math.sqrt(da * dbb) : 0;
    }
    const gallop = rho < -0.3 && evenMAD > 6;
    // proporcja ćwierćnuta–ósemka (6/8)
    let longShort = NaN;
    if (P.longShort) {
      const rs = [];
      for (let k = 2; k < T.length; k++) if (nq[k - 1] === 2 && nq[k] === 1) rs.push((T[k - 1] - T[k - 2]) / (T[k] - T[k - 1]));
      if (rs.length >= 4) longShort = median(rs);
    }

    // zawahania i zatrzymania
    const hes = [];
    for (let k = 1; k < T.length; k++) {
      const v = T[k] - T[k - 1], lim = maxG * El[k - 1];
      if (v > lim * 1.35 && T[k] < t1 - 0.3) hes.push({ t: T[k - 1], len: v, type: v > lim * 2.5 ? 'stop' : 'hes', bar: lab(barIdx[k - 1]), barNo: P.num(lab(barIdx[k - 1])) });
    }
    await tick(0.7);

    // dynamika
    const dynRange = pct(L, 90) - pct(L, 10);
    const perBar = {};
    L.forEach((v, k) => { const b = barIdx[k]; (perBar[b] = perBar[b] || []).push(v); });
    const barLv = Object.keys(perBar).map(Number).sort((a, b) => a - b).map(b => ({ i: b, label: lab(b), no: P.num(lab(b)), db: mean(perBar[b]) }));
    let dynChecks = [], dynCorr = NaN;
    if (P.dyn && P.dyn.length > 1) {
      const lvlOf = no => { let lv = P.dyn[0][1]; for (const [b, l] of P.dyn) if (no >= b) lv = l; return lv; };
      const ex = barLv.map(b => lvlOf(b.no)), me = barLv.map(b => b.db);
      if (ex.length > 5 && std(ex) > 0) {
        const mx = mean(ex), mm = mean(me); let nu = 0, a = 0, c = 0;
        for (let i = 0; i < ex.length; i++) { nu += (ex[i] - mx) * (me[i] - mm); a += (ex[i] - mx) ** 2; c += (me[i] - mm) ** 2; }
        dynCorr = a && c ? nu / Math.sqrt(a * c) : NaN;
      }
      for (let r = 1; r < P.dyn.length; r++) {
        const [b0, l0] = P.dyn[r - 1], [b1, l1] = P.dyn[r], b2 = r + 1 < P.dyn.length ? P.dyn[r + 1][0] : 999;
        const A = barLv.filter(b => b.no >= b0 && b.no < b1).map(b => b.db), B = barLv.filter(b => b.no >= b1 && b.no < b2).map(b => b.db);
        if (A.length < 1 || B.length < 1) continue;
        const want = l1 - l0, got = mean(B) - mean(A);
        let ok = true;
        if (want >= 1 && got < 1.5) ok = false;
        if (want <= -1 && got > -1) ok = false;
        dynChecks.push({ bar: b1, mark: P.dynNames[l1], prevMark: P.dynNames[l0], want, got: Math.round(got * 10) / 10, ok });
      }
    }
    // przypadkowe akcenty
    const spikes = [];
    for (let k = 0; k < L.length; k++) {
      const nb = L.slice(Math.max(0, k - 6), k + 7); const md = median(nb);
      if (L[k] - md > 9) spikes.push({ t: T[k], bar: lab(barIdx[k]) });
    }
    // dziury w brzmieniu (dźwięk gaśnie przed kolejnym)
    let gaps = 0, gapN = 0;
    for (let k = 0; k < on.length - 1; k++) {
      const v = T[k + 1] - T[k]; if (v > maxG * El[k] * 1.35) continue;
      gapN++; const f = Math.max(on[k].f, on[k + 1].f - 3);
      if (db[f] < floor + 6) gaps++;
    }
    const gapPct = gapN ? gaps / gapN * 100 : 0;
    await tick(0.75);

    // wysokość: strój i dźwięki spoza skali
    const pitches = [];
    for (let k = 0; k < on.length; k++) {
      for (const off of [0.07, 0.16]) {
        const s = Math.round((T[k] + off) * SR - N / 2 + N / 2);
        if (k + 1 < on.length && T[k] + off + 0.06 > T[k + 1]) continue;
        const r = yin(y, s); if (!r || r.f0 < 75 || r.f0 > 1100) continue;
        const c = 1200 * Math.log2(r.f0 / 440), m = Math.round(c / 100);
        pitches.push({ t: T[k], bar: lab(barIdx[k]), dev: c - 100 * m, pc: ((69 + m) % 12 + 12) % 12, midi: 69 + m });
      }
      if (k % 40 === 0) await tick(0.75 + 0.2 * k / on.length);
    }
    let tuneOff = NaN, tuneSpread = NaN, oob = NaN, oobBars = [];
    if (pitches.length > 10) {
      tuneOff = median(pitches.map(p => p.dev));
      tuneSpread = median(pitches.map(p => Math.abs(p.dev - tuneOff)));
      const allow = new Set(P.pcs);
      const out = pitches.filter(p => !allow.has(p.pc));
      oob = out.length / pitches.length * 100;
      const byBar = {};
      pitches.forEach(p => { const b = byBar[p.bar] = byBar[p.bar] || { n: 0, o: 0 }; b.n++; if (!allow.has(p.pc)) b.o++; });
      oobBars = Object.entries(byBar).filter(([, v]) => v.o >= 2 && v.o / v.n > 0.4).map(([k]) => k);
    }
    await tick(0.97);

    // oceny cząstkowe 0–100
    const sStab = clamp(100 - (cv - 2.5) * 7, 0, 100);
    const sEven = isNaN(evenMAD) ? 70 : clamp(100 - (evenMAD - 4) * 4, 0, 100);
    let sRhythm = 0.5 * sStab + 0.5 * sEven;
    if (gallop) sRhythm -= 12;
    if (!isNaN(longShort)) sRhythm -= clamp((Math.abs(longShort - 2) - 0.2) * 25, 0, 15);
    const minutes = Math.max(dur / 60, 0.25);
    const hesW = hes.reduce((s, h) => s + (h.type === 'stop' ? 2 : 1), 0) / minutes;
    let sFlow = clamp(100 - hesW * 11 - Math.max(0, Math.abs(drift) - 5) * 2.5 - tempoSegs.length * 6, 0, 100);
    const sDyn = clamp(dynRange / P.dynTarget * 100, 30, 100) - dynChecks.filter(c => !c.ok).length * 6;
    const sClean = clamp(100 - spikes.length / minutes * 4 - Math.max(0, gapPct - P.gapOk) * 1.5, 0, 100);
    const sTune = isNaN(tuneOff) ? 75 : clamp(100 - Math.max(0, Math.abs(tuneOff) - 10) * 2 - Math.max(0, tuneSpread - 14) * 2 - Math.max(0, oob - 12) * 1.2, 0, 100);
    const sSound = (clamp(sDyn, 0, 100) + sClean + sTune) / 3;
    sRhythm = clamp(sRhythm, 0, 100);
    const total = Math.round(0.4 * sRhythm + 0.35 * sFlow + 0.25 * sSound);

    return {
      ok: true, duration: dur, onsets: T, levels: L, floor, peakDb, frames: { db, hop: HOP / SR },
      E, bpm: bpmMed, tempoPct: bpmMed / P.target * 100, curve: T.map((t, k) => [t, bpm[k]]),
      cv, drift, tempoSegs, evenMAD, rho, gallop, longShort, hes, barsPlayed, barsExpected: labels.length,
      dynRange, barLv, dynChecks, dynCorr, spikes, gapPct, pitches: pitches.length, tuneOff, tuneSpread, oob, oobBars,
      scores: { rhythm: Math.round(sRhythm), flow: Math.round(sFlow), sound: Math.round(sSound), stab: Math.round(sStab), even: Math.round(sEven), dyn: Math.round(clamp(sDyn, 0, 100)), clean: Math.round(sClean), tune: Math.round(sTune), total }
    };
  }
  return { analyze, SR, median, yin };
})();
if (typeof module !== 'undefined') module.exports = GA;
