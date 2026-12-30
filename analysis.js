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
    if (nF < (opts.short ? 60 : 200)) throw new Error(opts.short ? 'Nagranie jest za krótkie — zagraj co najmniej jeden pełny takt.' : 'Nagranie jest za krótkie — potrzeba co najmniej kilku sekund gry. Jeśli to jeden takt, wybierz „Wybrane takty” w polu „Co nagrałeś”.');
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
    if (on.length < (opts.short ? 3 : 12)) throw new Error('Wykryto zbyt mało dźwięków. Sprawdź, czy nagranie zawiera grę i nie jest zbyt ciche lub zaszumione.');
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
    const posE = [opts.startPos ?? P.startPos]; const nq = [0];
    for (let k = 1; k < T.length; k++) {
      const n = clamp(Math.round((T[k] - T[k - 1]) / El[k - 1]), 1, maxG);
      nq.push(n); posE.push(posE[k - 1] + n);
    }
    const labels = opts.labels || P.seq(opts.repeats);
    const barIdx = opts.barOf ? T.map(t => opts.barOf(t)) : posE.map(p => Math.floor(p / epbar));
    const lab = i => labels[clamp(i, 0, labels.length - 1)];
    const barsPlayed = opts.barOf ? new Set(barIdx).size : barIdx[barIdx.length - 1] - Math.floor(P.startPos / epbar) + 1;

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
    const sClean = dur < 10 ? 90 : clamp(100 - spikes.length / minutes * 4 - Math.max(0, gapPct - P.gapOk) * 1.5, 0, 100);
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

  /* ---------- porównanie z nagraniem nauczyciela (chroma + DTW) ---------- */
  const CN = 8192, CH = 2048;
  async function chroma(x, tick = async () => {}) {
    let pk = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > pk) pk = v; }
    const g = pk > 0 ? 0.9 / pk : 1;
    const n = Math.max(1, Math.floor((x.length - CN) / CH) + 1), C = new Float32Array(n * 12), E = new Float32Array(n);
    const win = new Float64Array(CN).map((_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (CN - 1)));
    const re = new Float64Array(CN), im = new Float64Array(CN), pcOf = new Int8Array(CN / 2).fill(-1);
    for (let k = 1; k < CN / 2; k++) { const f = k * SR / CN; if (f >= 70 && f <= 2100) pcOf[k] = ((Math.round(12 * Math.log2(f / 440)) + 69) % 12 + 12) % 12; }
    for (let f = 0; f < n; f++) {
      const o = f * CH; let e = 0;
      for (let i = 0; i < CN; i++) { const v = (x[o + i] || 0) * g; e += v * v; re[i] = v * win[i]; im[i] = 0; }
      fft(re, im);
      const c = new Float64Array(12);
      for (let k = 1; k < CN / 2; k++) if (pcOf[k] >= 0) c[pcOf[k]] += Math.log1p(10 * Math.hypot(re[k], im[k]));
      let nn = 0; for (let p = 0; p < 12; p++) { c[p] = c[p] * c[p]; nn += c[p] * c[p]; }
      nn = Math.sqrt(nn) || 1; for (let p = 0; p < 12; p++) C[f * 12 + p] = c[p] / nn;
      E[f] = 10 * Math.log10(e / CN + 1e-12);
      if (f % 150 === 0) await tick(f / n);
    }
    return { C, E, n, hop: CH / SR };
  }
  function dtwSub(A, nA, B, nB, pen = 0.12) {
    const D = new Float32Array(nA * nB), Pth = new Uint8Array(nA * nB);
    const d = (i, j) => { let s = 0; for (let p = 0; p < 12; p++) s += A[i * 12 + p] * B[j * 12 + p]; return 1 - s; };
    for (let j = 0; j < nB; j++) { D[j] = d(0, j); Pth[j] = 3; }
    for (let i = 1; i < nA; i++) {
      const r = i * nB, q = (i - 1) * nB;
      D[r] = D[q] + d(i, 0) + pen; Pth[r] = 1;
      for (let j = 1; j < nB; j++) {
        const a = D[q + j - 1], b = D[q + j] + pen, c = D[r + j - 1] + pen;
        let m = a, w = 0; if (b < m) { m = b; w = 1; } if (c < m) { m = c; w = 2; }
        D[r + j] = m + d(i, j); Pth[r + j] = w;
      }
    }
    let j = 0, best = Infinity; const L = (nA - 1) * nB;
    for (let k = 0; k < nB; k++) if (D[L + k] < best) { best = D[L + k]; j = k; }
    const path = []; let i = nA - 1;
    while (true) {
      path.push([i, j, 1 - d(i, j)]);
      const w = Pth[i * nB + j];
      if (w === 3 || (i === 0 && j === 0)) break;
      if (w === 0) { i--; j--; } else if (w === 1) i--; else j--;
      if (i < 0 || j < 0) break;
    }
    return path.reverse();
  }
  // ref: { ch (chroma of reference), bars: [t...], order: [refBarIdx...], labels: [...] }
  async function compare(x, ref, tick = async () => {}) {
    const S = ref.S || await chroma(x, v => tick(0.5 * v));
    // przytnij ciszę na początku i końcu
    let mx = -200; for (let f = 0; f < S.n; f++) mx = Math.max(mx, S.E[f]);
    let s0 = 0, s1 = S.n - 1; while (s0 < S.n - 1 && S.E[s0] < mx - 35) s0++; while (s1 > s0 && S.E[s1] < mx - 35) s1--;
    const nA = s1 - s0 + 1; if (nA < (ref.minFrames || 20)) throw new Error('Za krótkie nagranie do porównania.');
    const A = S.C.subarray(s0 * 12, (s1 + 1) * 12);
    // sklej wzorzec w kolejności taktów wykonania
    const R = ref.ch, hop = R.hop, rf = t => Math.max(0, Math.min(R.n - 1, Math.round(t / hop)));
    const segs = [], parts = []; let tot = 0;
    ref.order.forEach((b, k) => { const a = rf(ref.bars[b]), z = Math.max(a + 1, rf(ref.bars[b + 1])); segs.push({ k, a, z, off: tot }); tot += z - a; parts.push([a, z]); });
    const B = new Float32Array(tot * 12), BE = new Float32Array(tot), barOfB = new Int16Array(tot);
    segs.forEach(sg => { B.set(R.C.subarray(sg.a * 12, sg.z * 12), sg.off * 12); BE.set(R.E.subarray(sg.a, sg.z), sg.off); barOfB.fill(sg.k, sg.off, sg.off + sg.z - sg.a); });
    await tick(0.6);
    const center = (X, n, E, thr, w) => {
      const m = new Float64Array(12); let c = 0;
      for (let f = 0; f < n; f++) if (!E || E[f] > thr) { for (let p = 0; p < 12; p++) m[p] += X[f * 12 + p]; c++; }
      const Y = new Float32Array(n * 12);
      for (let f = 0; f < n; f++) { let nn = 0; for (let p = 0; p < 12; p++) { const v = Math.max(0, X[f * 12 + p] - w * m[p] / (c || 1)); Y[f * 12 + p] = v; nn += v * v; } nn = Math.sqrt(nn) || 1; for (let p = 0; p < 12; p++) Y[f * 12 + p] /= nn; }
      return Y;
    };
    const W = ref.center ?? 0.7;
    const A2 = center(A, nA, S.E.subarray(s0, s1 + 1), mx - 45, W), B2 = center(B, tot, null, 0, W);
    const path = dtwSub(A2, nA, B2, tot);
    await tick(0.9);
    // student frame -> bar (kolejność wykonania) i podobieństwo
    const fr = new Int32Array(nA).fill(-1), sim = new Float32Array(nA);
    for (const [i, j, s] of path) { if (fr[i] < 0) fr[i] = j; sim[i] = Math.max(sim[i], s); }
    const nb = ref.order.length, bStart = new Array(nb).fill(null), bSim = Array.from({ length: nb }, () => []), bDb = Array.from({ length: nb }, () => []), rDb = Array.from({ length: nb }, () => []);
    for (let i = 0; i < nA; i++) { const k = barOfB[fr[i]]; if (bStart[k] === null) bStart[k] = (s0 + i) * S.hop; if (S.E[s0 + i] > mx - 45) { bSim[k].push(sim[i]); bDb[k].push(S.E[s0 + i]); rDb[k].push(BE[fr[i]]); } }
    const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1);
    const bars = ref.order.map((b, k) => ({ k, label: ref.labels[k], t: bStart[k], sim: bSim[k].length ? mean(bSim[k]) : null, db: bDb[k].length ? mean(bDb[k]) : null, rdb: rDb[k].length ? mean(rDb[k]) : null, rdur: ref.bars[b + 1] - ref.bars[b] }));
    const played = bars.filter(b => b.t !== null && b.sim !== null);
    for (let k = 0; k < nb; k++) if (bars[k].t !== null) { let n = k + 1; while (n < nb && bars[n].t === null) n++; bars[k].dur = (n < nb ? bars[n].t : (s1 + 1) * S.hop) - bars[k].t; }
    const simAll = mean(played.map(b => b.sim));
    // dynamika: kształt (po odjęciu średniej) student vs nauczyciel
    const ds = played.filter(b => b.db !== null), ms = mean(ds.map(b => b.db)), mr = mean(ds.map(b => b.rdb));
    let nu = 0, va = 0, vb = 0; for (const b of ds) { nu += (b.db - ms) * (b.rdb - mr); va += (b.db - ms) ** 2; vb += (b.rdb - mr) ** 2; }
    const dynCorr = va && vb ? nu / Math.sqrt(va * vb) : NaN;
    const refRange = Math.max(...ds.map(b => b.rdb)) - Math.min(...ds.map(b => b.rdb)), stRange = Math.max(...ds.map(b => b.db)) - Math.min(...ds.map(b => b.db));
    // tempo względem nauczyciela
    const pd = played.filter(b => b.dur > 0 && b.rdur > 0);
    const ratio = pd.reduce((s, b) => s + b.rdur, 0) / (pd.reduce((s, b) => s + b.dur, 0) || 1);
    const barOf = t => { const i = Math.max(0, Math.min(nA - 1, Math.round(t / S.hop) - s0)); return barOfB[fr[i]]; };
    return { sim: simAll, bars, dynCorr, refRange, stRange, ratio, barOf, labels: ref.labels, coverage: played.length / nb };
  }

  /* Sprawdzian z pamięci: czy zagrano wybraną linię i które takty brzmią inaczej.
     src = { ch, bars, labels }, lines = indeksy taktów wzorca dla każdej linii, ti = linie do sprawdzenia (kolejne). */
  async function quiz(x, src, lines, ti, opt = {}) {
    const S = await chroma(x), mf = opt.minFrames || 20;
    const mk = o => ({ ch: src.ch, bars: src.bars, order: o, labels: o.map(i => src.labels[i]), center: 0.7, S, minFrames: mf });
    const c = await compare(x, mk(ti.flatMap(i => lines[i]))), margin = opt.margin ?? 0.02, oMax = opt.otherBelow ?? 2;
    let other = null;
    if (ti.length === 1 && c.sim < oMax) for (let j = 0; j < lines.length; j++) {
      if (j === ti[0] || lines[j].join() === lines[ti[0]].join()) continue;
      try { const d = await compare(x, mk(lines[j])); if (d.sim > c.sim + margin && (!other || d.sim > other.sim)) other = { j, sim: d.sim }; } catch (e) {}
    }
    const played = c.bars.filter(b => b.t !== null && b.sim !== null), sims = played.map(b => b.sim).sort((a, b) => a - b), med = sims[sims.length >> 1] || 0;
    const floor = opt.floor ?? 0.65, drop = opt.drop ?? 0.12;
    const bars = c.bars.map(b => Object.assign({}, b, { st: b.t === null || b.sim === null ? 'miss' : b.sim < Math.max(floor, med - drop) ? 'bad' : 'ok' }));
    const tm = bars.filter(b => b.st !== 'miss' && b.dur > 0 && b.rdur > 0), rs = tm.map(b => b.rdur / b.dur).sort((a, b) => a - b), ratio = rs[rs.length >> 1] || 1;
    tm.forEach((b, i) => { if (i === tm.length - 1) return; const exp = b.rdur / ratio, d = b.dur - exp; if (i === 0 ? d > Math.max(1.5, exp * 0.6) : d > Math.max(0.8, exp * 0.4)) b.hes = d; });
    return { sim: c.sim, cov: c.coverage, bars, other, ratio, med };
  }

  /* Śledzenie na żywo: gdzie w utworze jest grający (ostatnie sekundy nagrania vs wzorzec).
     Najpierw szuka blisko poprzedniej pozycji, a gdy tam nie pasuje, w całym utworze (np. po powtórce). */
  async function follow(x, src, order, cur) {
    const S = await chroma(x);
    let mx = -200; for (let f = 0; f < S.n; f++) mx = Math.max(mx, S.E[f]);
    let z = S.n - 1; while (z > 0 && S.E[z] < mx - 30) z--;
    if (mx < -62 || (S.n - 1 - z) * S.hop > 1.6) return null; // cisza: zostaw pozycję
    const run = async o => { const c = await compare(x, { ch: src.ch, bars: src.bars, order: o, labels: o.map(i => src.labels[i]), center: 0.7, S, minFrames: 12 }); let k = -1, t = -1; c.bars.forEach((b, i) => { if (b.t !== null && b.t >= t) { t = b.t; k = i; } }); return k < 0 ? null : { idx: o[k], sim: c.sim }; };
    try {
      { const p = Math.max(0, order.indexOf(cur)); { const w = order.slice(Math.max(0, p - 2), p + 5); const r = await run(w); if (r && r.sim >= 0.74) return r; } }
      const r = await run(order); return r && r.sim >= 0.78 ? r : null;
    } catch (e) { return null; }
  }

  /* Ocena względem nauczyciela: progi z jego nagrania, zawahania i tempo fraz z dopasowania takt po takcie. */
  function rescore(r, c, st, P, frag = false) {
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1);
    const bars = c.bars.filter(b => b.t !== null && b.dur > 0 && b.rdur > 0);
    // zawahania: takt trwa dużo dłużej, niż wynika z tempa ucznia i proporcji nauczyciela
    const hes = [], T = r.onsets, iois = T.slice(1).map((t, i) => t - T[i]).sort((a, b) => a - b), medI = iois[iois.length >> 1] || 0.4;
    if (frag && bars.length <= 2) hes.push(...r.hes);
    else bars.forEach((b, i) => {
      if (i === 0 || i === bars.length - 1) return;
      const exp = b.rdur / c.ratio;
      let gap = 0, gt = b.t;
      for (let k = 1; k < T.length; k++) if (T[k - 1] >= b.t - 0.05 && T[k - 1] < b.t + b.dur) { const v = T[k] - T[k - 1]; if (v > gap) { gap = v; gt = T[k - 1]; } }
      if (b.dur - exp > 0.6 && gap > Math.max(1.0, medI * 2.5)) hes.push({ t: gt, len: gap, type: gap > Math.max(2.0, medI * 4) ? 'stop' : 'hes', bar: b.label, barNo: P.num(b.label) });
    });
    // tempo fraz względem ucznia jako całości
    const segs = [];
    (P.mem ? P.mem.phrases : []).forEach(ph => {
      const bs = bars.filter(b => { const n = P.num(b.label); return n >= ph.first && n <= ph.last; });
      if (bs.length < 2) return;
      const rr = bs.reduce((s, b) => s + b.rdur, 0) / bs.reduce((s, b) => s + b.dur, 0), dev = rr / c.ratio - 1;
      if (Math.abs(dev) > 0.25) segs.push({ dir: dev > 0 ? 1 : -1, pct: Math.round(dev * 100), from: bs[0].label, to: bs[bs.length - 1].label, phrase: ph.n });
    });
    // takty brzmiące inaczej
    const sims = bars.filter(b => b.sim !== null).map(b => b.sim).sort((a, b) => a - b), med = sims.length ? sims[sims.length >> 1] : 0;
    const odd = frag ? bars.filter((b, i) => b.sim !== null && ((i > 0 && i < bars.length - 1) || bars.length <= 3) && b.sim < 0.75).map(b => b.label)
      : bars.filter((b, i) => b.sim !== null && i > 0 && i < bars.length - 1 && (b.sim < med - 0.18 || b.sim < 0.55)).map(b => b.label);
    // dynamika względem nauczyciela: najwięcej brakuje tam, gdzie nauczyciel jest głośniej
    const ds = bars.filter((b, i) => b.db !== null && b.rdb !== null && i > 0 && i < bars.length - 1), ms = mean(ds.map(b => b.db)), mr = mean(ds.map(b => b.rdb));
    const louder = ds.map(b => ({ label: b.label, d: (b.rdb - mr) - (b.db - ms) })).filter(x => x.d > 4).sort((a, b) => b.d - a.d).slice(0, 4).map(x => x.label);
    const minutes = Math.max(r.duration / 60, 0.25);
    const sStab = clamp(100 - Math.max(0, r.cv - Math.max(3, st.cv * 1.15)) * 7, 0, 100);
    const sEven = isNaN(r.evenMAD) ? 75 : clamp(100 - Math.max(0, r.evenMAD - Math.max(5, st.even * 1.15)) * 4, 0, 100) - (r.gallop && !st.gallop ? 12 : 0);
    const sRhythm = clamp((sStab + sEven) / 2, 0, 100);
    const hesW = hes.reduce((s, h) => s + (h.type === 'stop' ? 2 : 1), 0) / minutes;
    const sFlow = clamp(100 - hesW * 16 - segs.length * 6 - Math.max(0, Math.abs(r.drift - st.drift) - 8) * 2, 0, 100);
    const sShape = isNaN(c.dynCorr) ? 60 : clamp((c.dynCorr - 0.1) / 0.6 * 100, 0, 100);
    const sRange = clamp(c.stRange / Math.max(3, 0.7 * c.refRange) * 100, 0, 100);
    const sDyn = (sShape + sRange) / 2;
    const sClean = clamp(100 - Math.max(0, r.spikes.length / minutes - (st.spm * 1.5 + 2)) * (r.duration < 10 ? 0 : 4) - (r.duration < 10 ? 0 : Math.max(0, r.gapPct - Math.max(P.gapOk, st.gap + 10)) * 1.5), 0, 100);
    const sTune = r.scores.tune;
    const sSound = (sDyn + sClean + sTune) / 3;
    const sMatch = clamp((c.sim - 0.70) / 0.22 * 100 - odd.length * 12, 0, 100);
    let total = Math.round(0.28 * sRhythm + 0.22 * sFlow + 0.2 * sSound + 0.3 * sMatch);
    r.mismatch = c.sim < 0.8 || (!frag && c.coverage < 0.25);
    if (r.mismatch) total = Math.min(total, 40);
    r.hes = hes; r.tempoSegs = frag ? [] : segs; r.odd = odd; r.louder = frag ? [] : louder; r.cmp = c;
    r.tempoPct = frag ? r.bpm / (P.ref ? P.ref.bpm : P.target) * 100 : c.ratio * 100;
    if (frag) c.ratio = r.tempoPct / 100;
    r.scores = Object.assign(r.scores, { rhythm: Math.round(sRhythm), flow: Math.round(sFlow), sound: Math.round(sSound), stab: Math.round(sStab), even: Math.round(sEven), dyn: Math.round(sDyn), clean: Math.round(sClean), match: Math.round(sMatch), total });
    return r;
  }
  return { analyze, SR, median, yin, chroma, compare, rescore, quiz, follow };
})();
if (typeof module !== 'undefined') module.exports = GA;
