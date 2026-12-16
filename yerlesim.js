/* Soy Ağacım · düz haritada yerleşimler (0.8.0): harita yakınlaştıkça önce şehir silüetleri, sonra üç boyutlu görünen
   sokaklar, evler, apartmanlar, camiler ve ağaçlar belirir. Hepsi kodla çizilir; indirilen harita ya da bina verisi yoktur,
   hiçbir yere bağlanmaz. Yerleşimler TEMSİLÎDİR: her yerin planı adından türetilir (hep aynı çıkar), gerçek sokak ve bina
   değildir. Ölçü harita birimidir (1 birim yaklaşık 1,85 km); yükseklik ekranda yukarı doğru çizilir. */
'use strict';
window.SoyYerlesim = (veri) => {
  const { yerler, karada, kok } = veri; // yerler: [{ ad, ilce, x, y }] · karada(x, y) · kok: Şambayat'ın sırası
  const TAU = Math.PI * 2, Q = 0.17, KAT = 0.027; // Q: bir yapı adası · KAT: bir katın yüksekliği
  const sinirla = (x, a, b) => Math.min(b, Math.max(a, x));
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tohum = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; return h; };
  const BUYUK = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 'Gaziantep', 'Kayseri', 'Mersin', 'Diyarbakır', 'Şanlıurfa', 'Samsun', 'Kocaeli', 'Eskişehir'];
  const boyu = (y, i) => (i === kok ? 'belde' : y.ilce ? 'ilce' : BUYUK.includes(y.ad) ? 'buyuk' : 'il');
  /* büyük bir şehrin içinde kalan ilçe (Ankara içinde Çankaya gibi) ayrı bir yerleşim olarak çizilmez: şehir bütündür */
  const ICTE = new Map();
  const icte = (i) => { let v = ICTE.get(i); if (v === undefined) { const a = yerler[i]; v = !!a.ilce && i !== kok && yerler.some((b) => !b.ilce && b !== a && Math.hypot(a.x - b.x, a.y - b.y) < CAP[boyu(b, -1)] * 0.95); ICTE.set(i, v); } return v; };
  const CAP = { buyuk: 2.9, il: 1.95, ilce: 1.15, belde: 0.95 };
  const STIL = {
    gun: {
      duvar: ['#fff1d6', '#ffdca6', '#ffc9b0', '#d4e9ff', '#ffe58a', '#f6b58f', '#d2ecc6', '#fff7ea'], kule: ['#4c9be6', '#37b1c4', '#f2f6ff', '#6f86e8', '#ffcf5c'], cati: ['#d9432a', '#e5652c', '#c5362b', '#ea7a35'], duz: ['#f3e4c8', '#e9d5b5', '#dfe6ee'],
      cam: 'rgba(40, 70, 130, .5)', zemin: '#ecd9a6', kir: '#dfd27a', parsel: ['#8fc95a', '#b9d65a', '#f0cf52', '#e3b04a', '#6db85a', '#d8dc74'], park: '#5fb94e', agac: ['#2f8f3c', '#43a845', '#6cbb48'], govde: '#7a4a21', yolK: '#b98a4a', yol: '#fff8e4', golge: 'rgba(70, 40, 10, .28)', kubbe: ['#8fd0d8', '#3f97a8'], tas: ['#fffaf0', '#dccfae'], alem: '#f2b41e', cizgi: 'rgba(90, 50, 15, .35)', ortu: null,
    },
  };
  /* rengi karartır ya da açar (k: -1 … 1) */
  const ton = (() => { const m = new Map(); return (r, k) => { const a = r + k; let s = m.get(a); if (!s) { const n = parseInt(r.slice(1), 16), f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); s = `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`; m.set(a, s); } return s; }; })();

  // ---- yerleşim planı: adından türetilir, ilk gerektiğinde bir kez kurulur
  const PLAN = new Map();
  function plan(i) {
    let p = PLAN.get(i);
    if (p) return p;
    const y = yerler[i], T = tohum(y.ad + (y.ilce ? '·' : '')), tur = boyu(y, i), R = CAP[tur] * (0.9 + 0.22 * hash(T, 1)), aci = (hash(T, 2) - 0.5) * 1.1, co = Math.cos(aci), si = Math.sin(aci);
    const D = (u, v) => [y.x + u * co - v * si, y.y + u * si + v * co], B = [], sokak = [], park = [], n = Math.ceil(R / Q), ADIM = tur === 'belde' ? 4 : 3;
    const kenar = (a) => R * (0.8 + 0.2 * Math.sin(a * 3 + T % 7) + 0.12 * Math.sin(a * 5 + T % 11)); // yerleşimin kıyısı düzgün bir daire değildir
    const ic = (u, v) => Math.hypot(u, v) < kenar(Math.atan2(v, u));
    const parkta = (u, v) => Math.sin(u * 2.3 + T % 5) * Math.sin(v * 2.1 + T % 3) > 0.83 && Math.hypot(u, v) > 0.25;
    for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) {
      const u = a * Q, v = b * Q, sa = ((a % ADIM) + ADIM) % ADIM === 0, sb = ((b % ADIM) + ADIM) % ADIM === 0, d = Math.hypot(u, v) / R, h1 = hash(a + T, b), h2 = hash(a, b + T), h3 = hash(a + 91 + T, b - 37);
      if (!ic(u, v)) continue;
      const m = D(u, v);
      if (!karada(m[0], m[1])) continue;
      if (sa) sokak.push([D(u, v - Q * 0.52), D(u, v + Q * 0.52), a === 0]);
      if (sb) sokak.push([D(u - Q * 0.52, v), D(u + Q * 0.52, v), b === 0]);
      if (sa || sb) { if (d > 0.35 && h1 < 0.1) B.push({ t: 'agac', x: m[0] + (h2 - 0.5) * 0.06, y: m[1] + 0.05, r: 0.032 + 0.02 * h3, n: h1 * 10 }); continue; }
      if (Math.hypot(u - Q * 1.5, v - Q * 1.5) < Q * 1.2) continue; // cami avlusu
      if (parkta(u, v)) { park.push([D(u - Q * 0.52, v - Q * 0.52), D(u + Q * 0.52, v - Q * 0.52), D(u + Q * 0.52, v + Q * 0.52), D(u - Q * 0.52, v + Q * 0.52)]); B.push({ t: 'agac', x: m[0] + (h1 - 0.5) * 0.1, y: m[1] + (h2 - 0.5) * 0.1, r: 0.045 + 0.03 * h3, n: h1 }); continue; }
      const bos = tur === 'belde' ? 0.34 : tur === 'ilce' ? 0.2 : 0.09;
      if (h1 < bos + d * 0.2) { if (h2 < 0.55) B.push({ t: 'agac', x: m[0], y: m[1], r: 0.036 + 0.025 * h3, n: h2 }); continue; }
      /* ortada yüksek yapılar, dışa doğru apartman ve bahçeli ev */
      const ev = tur === 'belde' ? h2 < 0.94 : tur === 'ilce' ? d > 0.42 || h2 < 0.35 : d > 0.7 || (d > 0.45 && h2 < 0.35);
      const kule = !ev && ((tur === 'buyuk' && d < 0.5 && h2 > 0.62) || (tur === 'il' && d < 0.3 && h2 > 0.78));
      const g = ev ? 0.105 + 0.03 * h3 : kule ? 0.1 + 0.02 * h3 : 0.125 + 0.02 * h3, e = ev ? 0.085 + 0.02 * h1 : kule ? 0.1 : 0.11 + 0.02 * h1;
      const kat = ev ? 1 + Math.floor(h3 * 2) : kule ? 9 + Math.floor(h3 * (tur === 'buyuk' ? 13 : 6)) : 3 + Math.floor(h3 * (tur === 'ilce' ? 3 : 5));
      const don = h1 > 0.5 ? aci : aci + Math.PI / 2;
      B.push(yapi(m[0], m[1], g, e, don, kat * KAT + 0.012, ev ? 'ev' : kule ? 'kule' : 'apt', Math.floor(h2 * 997), !ev && !kule && h1 > 0.62 ? 'kirma' : ''));
    }
    /* camiler: ortada büyük, kıyıda küçükleri */
    const cami = (u, v, k, min) => { const c = D(u, v); if (karada(c[0], c[1])) B.push({ t: 'cami', x: c[0], y: c[1], k, min }); };
    cami(Q * 1.5, Q * 1.5, tur === 'buyuk' ? 1.5 : tur === 'il' ? 1.25 : 0.95, tur === 'buyuk' ? 4 : tur === 'il' ? 2 : 1);
    if (tur === 'buyuk' || tur === 'il') for (let j = 0; j < 4; j++) { const a = j * 1.6 + (T % 6); cami(Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.55, 0.8, 1); }
    B.sort((p1, p2) => p1.y - p2.y);
    const kiyi = [];
    for (let j = 0; j < 40; j++) { const a = j / 40 * TAU, r = kenar(a) + Q * 0.7; kiyi.push(D(Math.cos(a) * r, Math.sin(a) * r)); }
    p = { tur, R, B, sokak, park, kiyi, x: y.x, y: y.y };
    PLAN.set(i, p);
    if (PLAN.size > 60) PLAN.delete(PLAN.keys().next().value);
    return p;
  }
  /* bir yapı: tabanının dört köşesi, yüksekliği, türü; gölgesi de hazır durur */
  function yapi(x, y, g, e, don, h, t, n, cati) {
    const c = Math.cos(don), s = Math.sin(don), K = [[-g / 2, -e / 2], [g / 2, -e / 2], [g / 2, e / 2], [-g / 2, e / 2]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
    return { t, x, y, g, e, c, s, h, n, K, cati };
  }

  // ---- çizim (X, Y: harita birimi → ekran; s: ölçek; yükseklik z ekranda z * s kadar yukarı)
  const yakinlik = (s) => sinirla((s - 21) / 12, 0, 1);
  const alan = (o) => { const x0 = -o.x / o.s, y0 = -o.y / o.s; return [x0, y0, x0 + o.W / o.s, y0 + o.H / o.s]; };
  /* alttaki katman: akşam örtüsü, tarlalar (ırmak ve göller bunun üstüne çizilir) */
  function zeminCiz(c, o) {
    const R = STIL.gun, yakin = yakinlik(o.s);
    if (R.ortu && o.s > 1.4) { c.fillStyle = `rgba(${R.ortu.join(', ')}, ${(0.94 * sinirla((o.s - 1.4) / 8, 0, 1)).toFixed(3)})`; c.fillRect(0, 0, o.W, o.H); }
    if (yakin > 0) { c.save(); o.kirp(c); c.globalAlpha = yakin; c.fillStyle = R.kir; c.fillRect(0, 0, o.W, o.H); kir(c, R, o.s, o.X, o.Y, ...alan(o), yakin); c.restore(); }
    return yakin;
  }
  function ust(c, o) {
    const { s, X, Y, W, H } = o, R = STIL.gun, [x0, y0, x1, y1] = alan(o), yakin = yakinlik(s), silA = sinirla((s - 2.1) / 0.9, 0, 1) * (1 - yakin);
    const gorunen = (p, pay) => p.x > x0 - pay && p.x < x1 + pay && p.y > y0 - pay && p.y < y1 + pay;
    const yolA = sinirla((s - 4.2) / 4, 0, 1);
    if (yolA > 0) yollar(c, R, s, X, Y, x0, y0, x1, y1, yolA);
    if (yakin > 0) {
      c.save(); c.globalAlpha = yakin;
      const L = [];
      yerler.forEach((y, i) => { const r = CAP[boyu(y, i)] * 1.6; if (gorunen(y, r) && !icte(i)) L.push(i); });
      for (const i of L) zemin(c, R, plan(i), s, X, Y);
      for (const i of L) binalar(c, R, plan(i), s, X, Y, W, H);
      c.restore();
    }
    if (silA > 0) {
      c.save(); c.globalAlpha = silA;
      const L = yerler.map((y, i) => [y, i]).filter(([y, i]) => gorunen(y, 40 / s) && (!y.ilce || s > 6.4) && !icte(i)).sort((a, b) => a[0].y - b[0].y);
      for (const [y, i] of L) siluet(c, R, y, i, X(y.x), Y(y.y), (y.ilce ? 0.62 * sinirla((s - 6.4) / 3 + 0.25, 0, 1) : 1) * sinirla(0.75 + s * 0.07, 0.9, 2.1));
      c.restore();
    }
  }
  /* kır: tarlalar ve ağaçlar; küçük karelerden, yalnız görünen yerde */
  function kir(c, R, s, X, Y, x0, y0, x1, y1, a) {
    const P = 0.82;
    c.save(); c.globalAlpha = a * 0.62;
    for (let i = Math.floor(x0 / P) - 1; i <= x1 / P + 1; i++) for (let j = Math.floor(y0 / P) - 1; j <= y1 / P + 1; j++) {
      const h = hash(i, j);
      if (h < 0.3) continue;
      const q = (u, v) => [X((i + u + 0.34 * (hash(i + u, j + v) - 0.5)) * P), Y((j + v + 0.34 * (hash(i + u + 50, j + v - 50) - 0.5)) * P)], K = [q(0, 0), q(1, 0), q(1, 1), q(0, 1)];
      c.beginPath(); K.forEach((k, n) => (n ? c.lineTo(k[0], k[1]) : c.moveTo(k[0], k[1]))); c.closePath();
      const renk = R.parsel[Math.floor(hash(i + 7, j - 9) * R.parsel.length)]; c.fillStyle = renk; c.fill();
      if (s > 60 && h > 0.55) { c.strokeStyle = ton(renk, -0.16); c.lineWidth = sinirla(s * 0.008, 0.6, 2); c.beginPath(); for (let t = 0.12; t < 1; t += 0.13) { const l = (A, B) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], u = l(K[0], K[1]), v = l(K[3], K[2]); c.moveTo(u[0], u[1]); c.lineTo(v[0], v[1]); } c.stroke(); }
    }
    c.globalAlpha = a;
    if (s > 34) for (let i = Math.floor(x0 / P) - 1; i <= x1 / P + 1; i++) for (let j = Math.floor(y0 / P) - 1; j <= y1 / P + 1; j++) for (let k = 0; k < 2; k++) if (hash(i * 3 + k, j) < 0.34) agac(c, R, X((i + hash(i + k, j + 3)) * P), Y((j + hash(i + 5, j + k)) * P), (0.035 + 0.03 * hash(i, j + k)) * s, hash(j, i));
    c.restore();
  }
  function agac(c, R, x, y, r, n) {
    if (r < 0.8) return;
    c.fillStyle = R.golge; c.beginPath(); c.ellipse(x + r * 0.5, y + r * 0.1, r * 1.1, r * 0.45, 0, 0, TAU); c.fill();
    c.fillStyle = R.govde; c.fillRect(x - r * 0.13, y - r * 0.8, r * 0.26, r * 0.85);
    const k = R.agac[Math.floor(n * 97) % R.agac.length];
    c.fillStyle = k; c.beginPath(); c.arc(x, y - r * 1.35, r * 0.92, 0, TAU); c.fill();
    if (r > 2.4) { c.fillStyle = ton(k, 0.24); c.beginPath(); c.arc(x - r * 0.28, y - r * 1.62, r * 0.48, 0, TAU); c.fill(); }
  }
  /* yollar: her yer en yakın komşularına bağlanır */
  let YOL = null;
  function yolKur() {
    const ad = new Set(); YOL = [];
    const bagla = (L, n) => { for (const i of L) { const y = yerler[i]; L.filter((j) => j !== i).map((j) => [Math.hypot(yerler[j].x - y.x, yerler[j].y - y.y), j]).sort((a, b) => a[0] - b[0]).slice(0, n).forEach(([u, j]) => { const k = Math.min(i, j) + '-' + Math.max(i, j); if (ad.has(k) || u < 0.4) return; ad.add(k); const b = yerler[j], e = (hash(i, j) - 0.5) * 0.3; YOL.push({ a: y, b, k: [(y.x + b.x) / 2 - (b.y - y.y) * e, (y.y + b.y) / 2 + (b.x - y.x) * e], ana: !y.ilce && !b.ilce }); }); } };
    const il = [], hep = yerler.map((y, i) => { if (!y.ilce) il.push(i); return i; });
    bagla(il, 3); bagla(hep, 2);
  }
  function yollar(c, R, s, X, Y, x0, y0, x1, y1, a) {
    if (!YOL) yolKur();
    const G = YOL.filter((y) => Math.max(y.a.x, y.b.x, y.k[0]) > x0 && Math.min(y.a.x, y.b.x, y.k[0]) < x1 && Math.max(y.a.y, y.b.y, y.k[1]) > y0 && Math.min(y.a.y, y.b.y, y.k[1]) < y1 && (y.ana || s > 7));
    c.save(); c.globalAlpha = a; c.lineCap = 'round';
    for (const [renk, f] of [[R.yolK, 1.5], [R.yol, 1]]) for (const y of G) { c.strokeStyle = renk; c.lineWidth = (y.ana ? 1.25 : 0.85) * sinirla(s * 0.05, 1.5, 11) * f; c.beginPath(); c.moveTo(X(y.a.x), Y(y.a.y)); c.quadraticCurveTo(X(y.k[0]), Y(y.k[1]), X(y.b.x), Y(y.b.y)); c.stroke(); }
    c.restore();
  }
  /* yerleşimin zemini, sokakları ve parkları */
  function zemin(c, R, p, s, X, Y) {
    c.beginPath(); p.kiyi.forEach((k, i) => (i ? c.lineTo(X(k[0]), Y(k[1])) : c.moveTo(X(k[0]), Y(k[1])))); c.closePath();
    c.fillStyle = R.zemin; c.fill();
    c.fillStyle = R.park;
    for (const q of p.park) { c.beginPath(); q.forEach((k, i) => (i ? c.lineTo(X(k[0]), Y(k[1])) : c.moveTo(X(k[0]), Y(k[1])))); c.closePath(); c.fill(); }
    c.lineCap = 'butt';
    for (const [renk, f] of [[R.yolK, 1.45], [R.yol, 1]]) for (const ana of [false, true]) {
      c.strokeStyle = renk; c.lineWidth = (ana ? 0.075 : 0.045) * s * (f > 1 ? 1 + 0.45 * sinirla(30 / s, 0.25, 1) : 1); c.beginPath();
      for (const [a, b, buyuk] of p.sokak) if (buyuk === ana) { c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); }
      c.stroke();
    }
  }
  function binalar(c, R, p, s, X, Y, W, H) {
    const ince = s > 52, cam = s > 74;
    c.lineJoin = 'round';
    const G = p.B.filter((b) => { const x = X(b.x), y = Y(b.y); return x > -60 && x < W + 60 && y > -30 && y < H + 30 + (b.h || 0.3) * s; });
    /* gölgeler bir kerede, üst üste koyulaşmadan */
    c.fillStyle = R.golge; c.beginPath();
    for (const b of G) if (b.K) { const gx = b.h * 0.6 * s, gy = b.h * 0.12 * s; for (let i = 0; i < 4; i++) { const A = b.K[i], B2 = b.K[(i + 1) % 4], ax = X(A[0]), ay = Y(A[1]), bx = X(B2[0]), by = Y(B2[1]); if ((bx - ax) * gy - (by - ay) * gx > 0) { c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(bx + gx, by + gy); c.lineTo(ax + gx, ay + gy); c.closePath(); } else { c.moveTo(bx, by); c.lineTo(ax, ay); c.lineTo(ax + gx, ay + gy); c.lineTo(bx + gx, by + gy); c.closePath(); } } }
    c.fill();
    for (const b of G) {
      if (b.t === 'agac') agac(c, R, X(b.x), Y(b.y), b.r * s, b.n);
      else if (b.t === 'cami') cami(c, R, X(b.x), Y(b.y), b.k * s, b.min);
      else blok(c, R, b, s, X, Y, ince, cam);
    }
  }
  const dort = (c, a, b, d, e) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); if (e) c.lineTo(e[0], e[1]); c.closePath(); c.fill(); };
  function blok(c, R, b, s, X, Y, ince, cam) {
    const P = b.K.map((k) => [X(k[0]), Y(k[1])]), z = b.h * s, U = P.map((p) => [p[0], p[1] - z]), duvar = b.t === 'kule' ? R.kule[b.n % R.kule.length] : R.duvar[b.n % R.duvar.length], kat = Math.round((b.h - 0.012) / KAT);
    /* görünen duvarlar: yüzü aşağı (bize) bakanlar */
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, nx = P[j][1] - P[i][1], ny = -(P[j][0] - P[i][0]);
      if (ny <= 0) continue;
      const g = nx / Math.hypot(nx, ny); // sağa bakan yüz gölgede
      c.fillStyle = ton(duvar, Math.round((-0.13 - 0.2 * g) * 20) / 20); dort(c, P[i], P[j], U[j], U[i]);
      if (cam) {
        const en = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]), n = Math.max(1, Math.round(en / (0.034 * s)));
        if (en > 5) { c.fillStyle = R.cam; c.beginPath(); for (let k = 0; k < kat; k++) for (let m = 0; m < n; m++) { if (R.ortu && hash(b.n + m * 7 + i, k) < 0.36) continue; const t0 = (m + 0.26) / n, t1 = (m + 0.74) / n, a = (k + 0.34) / kat * z * 0.96, h = z / kat * 0.46, p0 = [P[i][0] + (P[j][0] - P[i][0]) * t0, P[i][1] + (P[j][1] - P[i][1]) * t0 - a], p1 = [P[i][0] + (P[j][0] - P[i][0]) * t1, P[i][1] + (P[j][1] - P[i][1]) * t1 - a]; c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p1[0], p1[1] - h); c.lineTo(p0[0], p0[1] - h); c.closePath(); } c.fill(); }
      } else if (R.ortu && s > 30) { c.fillStyle = 'rgba(255, 214, 90, .75)'; for (let k = 0; k < kat; k += 2) if (hash(b.n + i, k) > 0.35) { const t = 0.2 + 0.6 * hash(b.n, k + i); c.fillRect(P[i][0] + (P[j][0] - P[i][0]) * t, P[i][1] + (P[j][1] - P[i][1]) * t - (k + 0.6) / kat * z, Math.max(1, s * 0.016), Math.max(1, s * 0.014)); } }
    }
    /* çatı: evde ve bazı apartmanlarda kiremit, ötekilerde düz */
    if (b.t === 'ev' || b.cati) {
      const r = (b.t === 'ev' ? 0.05 : 0.036) * s, iç = b.g * (b.t === 'ev' && !b.cati ? 0.5 : 0.26), m = (a) => [X(b.x + a * b.c), Y(b.y + a * b.s) - z - r], A = m(-iç), B2 = m(iç), renk = R.cati[b.n % R.cati.length];
      const S = P.map((p, i) => { const k = b.K[i]; return [X(b.x + (k[0] - b.x) * 1.12), Y(b.y + (k[1] - b.y) * 1.12) - z]; }); // saçak
      const yuz = [[[S[0], S[1], B2, A], -1], [[S[2], S[3], A, B2], 1], [[S[1], S[2], B2], 0], [[S[3], S[0], A], 0]].map(([k, y]) => { const ox = k.reduce((t, q) => t + q[0], 0) / k.length, oy = k.reduce((t, q) => t + q[1], 0) / k.length; return { k, oy, ox, y }; }).sort((p, q) => p.oy - q.oy);
      const ortaX = X(b.x);
      for (const f of yuz) { c.fillStyle = ton(renk, f.ox > ortaX + 0.5 ? -0.2 : f.oy < Y(b.y) - z - r * 0.4 ? -0.08 : 0.08); dort(c, f.k[0], f.k[1], f.k[2], f.k[3]); }
      if (ince) { c.strokeStyle = ton(renk, 0.35); c.lineWidth = Math.max(0.7, s * 0.007); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B2[0], B2[1]); c.stroke(); }
    } else {
      c.fillStyle = b.t === 'kule' ? ton(duvar, 0.32) : R.duz[b.n % R.duz.length]; dort(c, U[0], U[1], U[2], U[3]);
      if (ince) { c.strokeStyle = ton(duvar, -0.24); c.lineWidth = Math.max(0.6, s * 0.006); c.stroke(); if (b.n % 3 === 0) { const q = s * 0.02, x = (U[0][0] + U[2][0]) / 2, y = (U[0][1] + U[2][1]) / 2; c.fillStyle = ton(duvar, -0.2); c.fillRect(x - q, y - q * 1.5, q * 2, q * 1.7); } }
    }
  }
  function cami(c, R, x, y, k, minare) {
    const w = 0.12 * k, [a1, a2] = R.tas, [k1, k2] = R.kubbe, min = (mx, my, h) => { const g = c.createLinearGradient(mx - w * 0.07, 0, mx + w * 0.07, 0); g.addColorStop(0, a1); g.addColorStop(1, a2); c.fillStyle = g; c.fillRect(mx - w * 0.065, my - h, w * 0.13, h); c.fillStyle = a2; c.fillRect(mx - w * 0.11, my - h * 0.72, w * 0.22, w * 0.07); c.fillStyle = k2; c.beginPath(); c.moveTo(mx - w * 0.09, my - h); c.lineTo(mx, my - h - w * 0.42); c.lineTo(mx + w * 0.09, my - h); c.closePath(); c.fill(); };
    c.fillStyle = R.golge; c.beginPath(); c.ellipse(x + w * 0.8, y + w * 0.1, w * 1.5, w * 0.5, 0, 0, TAU); c.fill();
    if (minare > 1) min(x - w * 1.02, y - w * 0.35, w * 2.3); if (minare > 3) min(x + w * 1.02, y - w * 0.35, w * 2.3);
    c.fillStyle = a1; c.fillRect(x - w * 0.85, y - w * 0.75, w * 1.7, w * 0.8);
    c.fillStyle = a2; c.fillRect(x + w * 0.35, y - w * 0.75, w * 0.5, w * 0.8);
    c.fillStyle = R.cam; for (const t of [-0.6, -0.25, 0.1, 0.5]) c.fillRect(x + t * w, y - w * 0.5, w * 0.14, w * 0.32);
    const kub = (kx, ky, r) => { const g = c.createRadialGradient(kx - r * 0.35, ky - r * 0.5, r * 0.1, kx, ky, r * 1.1); g.addColorStop(0, ton('#ffffff', -0.02)); g.addColorStop(0.25, k1); g.addColorStop(1, k2); c.fillStyle = g; c.beginPath(); c.arc(kx, ky, r, Math.PI, 0); c.closePath(); c.fill(); };
    kub(x - w * 0.56, y - w * 0.75, w * 0.27); kub(x + w * 0.56, y - w * 0.75, w * 0.27);
    c.fillStyle = a1; c.fillRect(x - w * 0.5, y - w * 0.95, w, w * 0.22); kub(x, y - w * 0.95, w * 0.52);
    c.strokeStyle = c.fillStyle = R.alem; c.lineWidth = Math.max(0.8, w * 0.05); c.beginPath(); c.moveTo(x, y - w * 1.46); c.lineTo(x, y - w * 1.66); c.stroke(); c.beginPath(); c.arc(x, y - w * 1.7, w * 0.055, 0, TAU); c.fill();
    if (minare > 0) min(x + w * (minare > 1 ? 0.95 : 1.0), y + w * 0.02, w * 2.4); if (minare > 3) min(x - w * 0.95, y + w * 0.02, w * 2.4);
  }
  /* uzaktan silüet: yerin üstünde yükselen küçük bir şehir (ilçede birkaç ev) */
  function siluet(c, R, yer, i, x, y, f) {
    const T = tohum(yer.ad), tur = boyu(yer, i), n = { buyuk: 11, il: 8, ilce: 4, belde: 5 }[tur], en = { buyuk: 5, il: 4.6, ilce: 5.4, belde: 5.4 }[tur] * f, bas = x - n * en / 2;
    c.fillStyle = R.golge; c.beginPath(); c.ellipse(x + en, y + 0.6 * f, n * en * 0.58, 2.6 * f, 0, 0, TAU); c.fill();
    for (const sira of [0, 1]) for (let k = 0; k < n - sira; k++) {
      const h = hash(T + k * 13, sira * 7 + 1), or = 1 - Math.abs((k + 0.5 * sira + 0.5) / n - 0.5) * 1.5, alcak = tur === 'ilce' || tur === 'belde';
      const b = (alcak ? 3.2 + 2.4 * h : (sira ? 3.5 : 6) + (sira ? 5 : tur === 'buyuk' ? 19 : 12) * h * or) * f, bx = bas + (k + 0.5 * sira) * en, by = y + (sira ? 1.4 : -0.6) * f, r = alcak || (sira && h > 0.4) ? R.duvar[Math.floor(h * 97) % R.duvar.length] : R.kule[Math.floor(h * 89) % R.kule.length], g = en * 0.86, d = g * 0.34;
      c.fillStyle = ton(r, -0.05); c.fillRect(bx, by - b, g - d, b);
      c.fillStyle = ton(r, -0.3); c.beginPath(); c.moveTo(bx + g - d, by); c.lineTo(bx + g, by - d * 0.5); c.lineTo(bx + g, by - b - d * 0.5); c.lineTo(bx + g - d, by - b); c.closePath(); c.fill();
      if (alcak || (sira && h > 0.4)) { const q = R.cati[Math.floor(h * 71) % R.cati.length]; c.fillStyle = q; c.beginPath(); c.moveTo(bx - 0.4 * f, by - b); c.lineTo(bx + (g - d) / 2, by - b - 2.6 * f); c.lineTo(bx + g - d + 0.3 * f, by - b); c.closePath(); c.fill(); c.fillStyle = ton(q, -0.22); c.beginPath(); c.moveTo(bx + (g - d) / 2, by - b - 2.6 * f); c.lineTo(bx + g - d / 2, by - b - 2.6 * f - d * 0.3); c.lineTo(bx + g + 0.3 * f, by - b - d * 0.5); c.lineTo(bx + g - d + 0.3 * f, by - b); c.closePath(); c.fill(); }
      else { c.fillStyle = ton(r, 0.35); c.beginPath(); c.moveTo(bx, by - b); c.lineTo(bx + d, by - b - d * 0.5); c.lineTo(bx + g, by - b - d * 0.5); c.lineTo(bx + g - d, by - b); c.closePath(); c.fill(); }
      if (f > 0.8 && b > 6 * f) { c.fillStyle = R.cam; for (let m = 1.8 * f; m < b - 1.4 * f; m += 2.5 * f) if (hash(k + sira * 40, m | 0) > 0.25) c.fillRect(bx + 0.8 * f, by - b + m, g - d - 1.6 * f, 1.05 * f); }
      if (!sira && k === Math.floor(n / 2) && (tur !== 'ilce' || T % 2)) cami(c, R, x + (T % 5 - 2) * f, y + 1.5 * f, (alcak ? 48 : 62) * f, tur === 'buyuk' ? 2 : 1);
    }
  }
  return { zemin: zeminCiz, ust, sayi: (i) => plan(i).B.length };
};
