/* Soy Ağacım · kabartma arazi (0.2.0): üç boyutlu harita görünümleri ve haritada anlatılan hikâye için.
   Tarayıcıda, kodla çizilir; indirilen harita ya da yükseklik verisi yoktur, hiçbir yere bağlanmaz.
   Kabartma YAKLAŞIKTIR: dağ sıraları ve ovalar elle tarif edilip gürültüyle dokulandırılır; gerçek yükseklik verisi değildir.
   Kıyı çizgisi soy.js içindeki sadeleştirilmiş çizimdir; soy.js onu buraya verir. */
'use strict';
window.SoyArazi = (veri) => {
  const { ANADOLU, TRAKYA, GOL, NEHIR } = veri;
  const LON0 = 25.0, LON1 = 45.4, LAT0 = 35.2, LAT1 = 42.8, NX = 600, NY = 224, KX = 0.777, LONC = 35.2, LATC = 39;
  const sinirla = (x, a, b) => Math.min(b, Math.max(a, x));
  const sm = (a, b, x) => { const t = sinirla((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => { const x0 = Math.floor(x), y0 = Math.floor(y), u = x - x0, v = y - y0, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(x0, y0) * (1 - a) + hash(x0 + 1, y0) * a) * (1 - b) + (hash(x0, y0 + 1) * (1 - a) + hash(x0 + 1, y0 + 1) * a) * b; };
  const fbm = (x, y, o = 5) => { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x * f + 13 * i, y * f - 7 * i); n += a; a *= 0.5; f *= 2.03; } return s / n; };
  const ridged = (x, y, o = 5) => { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { const v = 1 - Math.abs(2 * vn(x * f + 31 * i, y * f - 17 * i) - 1); s += a * v * v; n += a; a *= 0.5; f *= 2.1; } return s / n; };
  const cift = (p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
  const POLI = [cift(ANADOLU), cift(TRAKYA)];
  const icinde = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  /* noktanın bir doğru parçasına uzaklığının karesi (karekök en sonda bir kez alınır: ızgara kurulurken milyonlarca kez çağrılır) */
  const parcaK = (x, y, a, b) => { const ax = a[0] * KX, ay = a[1], dx = b[0] * KX - ax, dy = b[1] - ay, px = x * KX, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (y - ay) * dy) / l : 0; if (t < 0) t = 0; else if (t > 1) t = 1; const ux = px - ax - t * dx, uy = y - ay - t * dy; return ux * ux + uy * uy; };
  const cizgiU = (x, y, L) => { let m = 1e18; for (let i = 0; i + 1 < L.length; i++) { const v = parcaK(x, y, L[i], L[i + 1]); if (v < m) m = v; } return Math.sqrt(m); };
  const kiyiU = (x, y) => { let m = 1e18; for (const P of POLI) for (let i = 0, n = P.length; i < n; i++) { const v = parcaK(x, y, P[i], P[i + 1 < n ? i + 1 : 0]); if (v < m) m = v; } return Math.sqrt(m); };
  const g = (d, w) => Math.exp(-d * d / (2 * w * w));
  const TOROS = [[28.8, 36.9], [30.4, 37.25], [32.3, 36.95], [34.2, 37.25], [35.6, 37.75], [37.0, 38.0], [38.6, 38.15], [40.5, 38.4], [42.5, 38.2], [44.2, 37.6]];
  const KUZEY = [[30.5, 40.85], [32.5, 41.2], [34.5, 41.3], [36.5, 40.75], [38.5, 40.5], [40.5, 40.6], [42.0, 40.9]];
  const ICBATI = [[27.9, 39.4], [29.5, 39.2], [31, 38.9]], DOGU = [[39, 39.4], [41, 39.6], [43, 39.4]];
  const TEPE = [[44.3, 39.7, 2700, 0.18], [35.45, 38.53, 2400, 0.15], [42.83, 38.92, 2000, 0.15], [41.16, 40.83, 1500, 0.22], [29.22, 40.07, 1500, 0.15], [34.17, 38.13, 1700, 0.13], [38.74, 37.98, 600, 0.1]];
  const CUKUR = [[35.4, 36.95, -1100, 0.55], [39.6, 36.95, -650, 0.9], [33.4, 38.7, -250, 0.5], [32.8, 37.8, -220, 0.6], [27.9, 38.4, -450, 0.7], [27.2, 41.3, -500, 0.8], [36.3, 41.3, -500, 0.3]];
  function yuk(lon, lat, d) {
    let h = 120 + 880 * sm(0, 1.0, d) + 620 * sm(33.5, 42.5, lon) * sm(0, 0.8, d);
    h += 1350 * g(cizgiU(lon, lat, TOROS), 0.36) + 1150 * g(cizgiU(lon, lat, KUZEY), 0.33) + 450 * g(cizgiU(lon, lat, ICBATI), 0.5) + 500 * g(cizgiU(lon, lat, DOGU), 0.6);
    for (const [x, y, a, w] of TEPE) h += a * g(Math.hypot((lon - x) * KX, lat - y), w);
    for (const [x, y, a, w] of CUKUR) h += a * g(Math.hypot((lon - x) * KX, lat - y), w);
    const r = ridged(lon * 1.7, lat * 2.2), f = fbm(lon * 0.9 + 7, lat * 0.9 + 3);
    h *= 0.62 + 0.75 * r * (0.6 + 0.8 * f);
    h += (fbm(lon * 6, lat * 6) - 0.5) * 220;
    h *= sm(-0.02, 0.22, d) * 0.9 + 0.1;
    return Math.max(2, h);
  }
  const disKara = (lon, lat) => (lon > 36.2 && lat < 37.6) || (lon > 35.95 && lat < 36.0) || lon > 42.6 || (lon > 41.6 && lat > 41.3) || (lon < 26.35 && lat > 40.85) || (lat > 42.05 && lon < 28.0);
  const disYuk = (lon, lat) => Math.max(40, (300 + 650 * fbm(lon * 0.8, lat * 0.8) + 900 * sm(40, 45, lon) + 500 * sm(38.2, 39.5, lat) * sm(41, 44, lon)) * (0.55 + 0.8 * ridged(lon * 1.5, lat * 1.9)));
  const lonOf = (i) => LON0 + (LON1 - LON0) * i / (NX - 1), latOf = (j) => LAT0 + (LAT1 - LAT0) * j / (NY - 1);
  const wx = (lon) => (lon - LONC) * KX, wz = (lat) => lat - LATC;
  const H = new Float32Array(NX * NY), T = new Uint8Array(NX * NY), D = new Float32Array(NX * NY); // T: 0 deniz, 1 Türkiye, 2 komşu kara, 3 göl
  let hazir = false;
  /* yükseklik ızgarası bir kez kurulur; uzun sürdüğü için satır satır, araya nefes koyarak */
  function* kurAdim() {
    if (hazir) return;
    for (let j = 0; j < NY; j++) { for (let i = 0; i < NX; i++) {
      const lon = lonOf(i), lat = latOf(j), k = j * NX + i, tr = POLI.some((P) => icinde(P, lon, lat)), d = kiyiU(lon, lat);
      D[k] = d;
      if (tr) { T[k] = 1; H[k] = yuk(lon, lat, d); for (const [, gx, gy, rx, ry] of GOL) if (((lon - gx) / rx) ** 2 + ((lat - gy) / ry) ** 2 < 1) T[k] = 3; }
      else if (disKara(lon, lat)) { T[k] = 2; H[k] = disYuk(lon, lat) * sm(0, 0.25, d); }
      else { T[k] = 0; H[k] = 0; }
    } if (j % 3 === 2) yield null; }
    hazir = true;
  }
  /* (lon, lat) noktasında yükseklik, metre */
  function yukseklik(lon, lat) {
    const fi = sinirla((lon - LON0) / (LON1 - LON0) * (NX - 1), 0, NX - 1.001), fj = sinirla((lat - LAT0) / (LAT1 - LAT0) * (NY - 1), 0, NY - 1.001), i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j, k = j * NX + i;
    return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + NX] * (1 - u) + H[k + NX + 1] * u) * v;
  }
  const birim = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function kamera(goz, hedef, fov, W, Hh) {
    const f = birim([hedef[0] - goz[0], hedef[1] - goz[1], hedef[2] - goz[2]]), r = birim(carp([0, 1, 0], f)), u = carp(f, r), F = (Hh / 2) / Math.tan(fov * Math.PI / 360);
    return (x, y, z) => { const dx = x - goz[0], dy = y - goz[1], dz = z - goz[2], cz = dx * f[0] + dy * f[1] + dz * f[2]; return [W / 2 + F * (dx * r[0] + dy * r[1] + dz * r[2]) / cz, Hh / 2 - F * (dx * u[0] + dy * u[1] + dz * u[2]) / cz, cz]; };
  }
  const kar = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const basamak = (S, h) => { let p = S.length - 1; for (let q = 1; q < S.length; q++) if (h <= S[q][0]) { p = q; break; } const t = sinirla((h - S[p - 1][0]) / (S[p][0] - S[p - 1][0]), 0, 1); return kar(S[p - 1][1], S[p][1], t); };
  const TEMA = {
    gun: { isik: [-0.52, 0.66, 0.54], renk: [[0, [44, 168, 76]], [380, [100, 198, 66]], [850, [192, 212, 82]], [1300, [240, 190, 70]], [1850, [218, 136, 62]], [2450, [168, 110, 92]], [3050, [196, 186, 186]], [3550, [252, 252, 254]]], deniz: [[88, 208, 214], [24, 104, 196], [10, 52, 138]], kum: [240, 220, 150], gol: [52, 150, 222], dis: [150, 150, 140], disKat: 0.62, ortam: 0.34 },
    safak: { isik: [0.74, 0.34, -0.3], renk: [[0, [70, 150, 78]], [220, [128, 172, 74]], [650, [210, 186, 96]], [1150, [236, 160, 84]], [1750, [204, 116, 82]], [2500, [168, 124, 126]], [3300, [255, 236, 226]]], deniz: [[250, 170, 120], [60, 96, 190], [24, 40, 120]], kum: [248, 206, 150], gol: [150, 170, 236], dis: [160, 140, 130], disKat: 0.5, ortam: 0.3 },
    gece: { isik: [-0.5, 0.62, 0.6], renk: [[0, [20, 34, 84]], [600, [30, 44, 104]], [1500, [52, 60, 132]], [2600, [92, 96, 170]], [3300, [170, 180, 230]]], deniz: [[16, 60, 96], [6, 14, 40], [3, 6, 22]], kum: [30, 150, 160], gol: [14, 50, 90], dis: [14, 18, 40], disKat: 0.75, ortam: 0.5 },
  };
  /* o: { goz, hedef, fov, tema, abart, sis: [yakın, uzak, [r,g,b]] | null, duvar: true|false } → nokta(lon, lat, ekYukseklik) */
  /* üreteç: önce bakış (S) verilir, sonra arazi uzaktan yakına parça parça boyanır; bittiğinde S döner */
  function* uret(c, W, Hh, o) {
    yield* kurAdim();
    const tm = TEMA[o.tema], pr = kamera(o.goz, o.hedef, o.fov, W, Hh), EX = o.abart / 111000, L = birim(tm.isik);
    const PX = new Float32Array(NX * NY), PY = new Float32Array(NX * NY), PZ = new Float32Array(NX * NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, p = pr(wx(lonOf(i)), H[k] * EX, wz(latOf(j))); PX[k] = p[0]; PY[k] = p[1]; PZ[k] = p[2]; }
    const nokta = (lon, lat, ek = 0) => pr(wx(lon), yukseklik(lon, lat) * EX + ek, wz(lat));
    const S = { nokta, yerY: (lon, lat) => yukseklik(lon, lat) * EX, dunya: (lon, lat, y) => pr(wx(lon), y, wz(lat)), pr, EX, F: (Hh / 2) / Math.tan(o.fov * Math.PI / 360) };
    yield S;
    const hx = (LON1 - LON0) / (NX - 1) * KX * 111000, hz = (LAT1 - LAT0) / (NY - 1) * 111000, sEX = o.abart * 0.55;
    const n = (NX - 1) * (NY - 1), sira = new Array(n), derin = new Float32Array(n);
    for (let q = 0; q < n; q++) { const i = q % (NX - 1), j = (q / (NX - 1)) | 0, k = j * NX + i; derin[q] = (PZ[k] + PZ[k + 1] + PZ[k + NX] + PZ[k + NX + 1]) / 4; sira[q] = q; }
    sira.sort((a, b) => derin[b] - derin[a]);
    yield null;
    /* 1. geçiş: her dörtgenin rengi (yükseklik basamağı, ışık, doku, kıyı kumu, sis) */
    const QR = new Float32Array(n), QG = new Float32Array(n), QB = new Float32Array(n);
    for (let q = 0; q < n; q++) {
      if (q % 9000 === 8999) yield null;
      const i = q % (NX - 1), j = (q / (NX - 1)) | 0, k = j * NX + i, a = k, b = k + 1, d = k + NX + 1, e = k + NX;
      const tt = [T[a], T[b], T[d], T[e]], tr = tt.filter((x) => x === 1).length, su = tt.filter((x) => x === 0).length, lon = lonOf(i), lat = latOf(j);
      let r;
      if (tr === 0 && su === 4) { const dd = D[k], t1 = sm(0, 0.32, dd), t2 = sm(0.32, 1.7, dd); r = kar(kar(tm.deniz[0], tm.deniz[1], t1), tm.deniz[2], t2); const dal = 0.94 + 0.12 * fbm(lon * 9, lat * 14, 3); r = [r[0] * dal, r[1] * dal, r[2] * dal]; }
      else if (tt.includes(3) && su === 0) { r = tm.gol; }
      else {
        const h = (H[a] + H[b] + H[d] + H[e]) / 4, i1 = Math.min(NX - 1, i + 1), i0 = Math.max(0, i - 1), j1 = Math.min(NY - 1, j + 1), j0 = Math.max(0, j - 1);
        const gx = (H[j * NX + i1] - H[j * NX + i0]) / ((i1 - i0) * hx) * sEX, gz = (H[j1 * NX + i] - H[j0 * NX + i]) / ((j1 - j0) * hz) * sEX;
        const nn = birim([-gx, 1, -gz]), isik = sinirla((nn[0] * L[0] + nn[1] * L[1] + nn[2] * L[2]) / L[1], 0.2, 1.7);
        r = basamak(tm.renk, h);
        if (tr > 0 && su > 0) r = kar(r, tm.kum, 0.75);
        const doku = 0.94 + 0.12 * fbm(lon * 11, lat * 11, 3), ton = (tm.ortam + (1 - tm.ortam) * isik) * doku;
        r = [r[0] * ton, r[1] * ton, r[2] * ton];
        if (tr === 0) r = kar(r, tm.dis, tm.disKat); // komşu ülkeler soluk kalır, Türkiye öne çıkar
        if (o.tema === 'gece' && tr > 0 && D[k] < 0.09) r = kar(r, [40, 220, 220], 0.45 * (1 - D[k] / 0.09)); // kıyı ışıltısı
      }
      if (o.sis) { const s = sm(o.sis[0], o.sis[1], derin[q]); r = kar(r, o.sis[2], s); }
      QR[q] = sinirla(r[0], 0, 255); QG[q] = sinirla(r[1], 0, 255); QB[q] = sinirla(r[2], 0, 255);
    }
    /* köşe renkleri: köşeyi paylaşan dörtgenlerin ortalaması. Boyarken köşeden köşeye yumuşak geçilir;
       böylece yakındaki büyük dörtgenler kare kare görünmez. */
    const VR = new Float32Array(NX * NY), VG = new Float32Array(NX * NY), VB = new Float32Array(NX * NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      let r = 0, g2 = 0, b = 0, m = 0;
      for (let dj = -1; dj <= 0; dj++) for (let di = -1; di <= 0; di++) { const qi = i + di, qj = j + dj; if (qi < 0 || qj < 0 || qi >= NX - 1 || qj >= NY - 1) continue; const q = qj * (NX - 1) + qi; r += QR[q]; g2 += QG[q]; b += QB[q]; m++; }
      const k = j * NX + i; VR[k] = r / m; VG[k] = g2 / m; VB[k] = b / m;
    }
    yield null;
    /* 2. geçiş, boyama: üçgenler tuvalin yol çizimiyle değil, doğrudan bir piksel dizisine doldurulur (çok daha hızlı);
       dizi ara ara tuvale basılır, böylece arazi uzaktan yakına belirir. Altındaki gök ya da zemin korunur. */
    const bw = c.canvas.width, bh = c.canvas.height, kx = bw / W, ky = bh / Hh, gecici = document.createElement('canvas');
    gecici.width = bw; gecici.height = bh;
    const gc = gecici.getContext('2d'), im = gc.createImageData(bw, bh), px = new Uint32Array(im.data.buffer);
    let y0b = bh, y1b = -1; // son basımdan beri değişen satırlar
    const bas = () => {
      if (y1b < y0b) return;
      gc.putImageData(im, 0, 0, 0, y0b, bw, y1b - y0b + 1);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(gecici, 0, y0b, bw, y1b - y0b + 1, 0, y0b, bw, y1b - y0b + 1); c.restore();
      y0b = bh; y1b = -1;
    };
    const ucgen = (ka, kb, kd) => {
      let ax = PX[ka] * kx, ay = PY[ka] * ky, bx = PX[kb] * kx, by = PY[kb] * ky, dx = PX[kd] * kx, dy = PY[kd] * ky;
      let alan = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
      if (alan === 0) return;
      if (alan < 0) { const tx = bx, ty = by, tk = kb; bx = dx; by = dy; kb = kd; dx = tx; dy = ty; kd = tk; alan = -alan; }
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, dx))), x1 = Math.min(bw - 1, Math.ceil(Math.max(ax, bx, dx))), ya = Math.max(0, Math.floor(Math.min(ay, by, dy))), yb = Math.min(bh - 1, Math.ceil(Math.max(ay, by, dy)));
      if (x1 < x0 || yb < ya) return;
      if (ya < y0b) y0b = ya; if (yb > y1b) y1b = yb;
      const e0x = by - dy, e0y = dx - bx, e1x = dy - ay, e1y = ax - dx, e2x = ay - by, e2y = bx - ax;
      const p0 = -0.55 * Math.hypot(e0x, e0y), p1 = -0.55 * Math.hypot(e1x, e1y), p2 = -0.55 * Math.hypot(e2x, e2y); // kenarlarda yarım piksel pay: komşular arasında boşluk kalmaz
      const ra = VR[ka], ga = VG[ka], ba = VB[ka], rb = VR[kb], gb = VG[kb], bb = VB[kb], rd = VR[kd], gd = VG[kd], bd = VB[kd], ters = 1 / alan;
      if (x1 - x0 < 3 && yb - ya < 3) { // küçük üçgen: tek renk yeter
        const renk = (255 << 24 | ((ba + bb + bd) / 3 | 0) << 16 | ((ga + gb + gd) / 3 | 0) << 8 | ((ra + rb + rd) / 3 | 0)) >>> 0;
        for (let y = ya; y <= yb; y++) {
          const cy = y + 0.5, satir = y * bw;
          let w0 = e0x * (x0 + 0.5 - bx) + e0y * (cy - by), w1 = e1x * (x0 + 0.5 - dx) + e1y * (cy - dy), w2 = e2x * (x0 + 0.5 - ax) + e2y * (cy - ay);
          for (let x = x0; x <= x1; x++) { if (w0 >= p0 && w1 >= p1 && w2 >= p2) px[satir + x] = renk; w0 += e0x; w1 += e1x; w2 += e2x; }
        }
        return;
      }
      for (let y = ya; y <= yb; y++) {
        const cy = y + 0.5, satir = y * bw;
        let w0 = e0x * (x0 + 0.5 - bx) + e0y * (cy - by), w1 = e1x * (x0 + 0.5 - dx) + e1y * (cy - dy), w2 = e2x * (x0 + 0.5 - ax) + e2y * (cy - ay);
        for (let x = x0; x <= x1; x++) {
          if (w0 >= p0 && w1 >= p1 && w2 >= p2) {
            const u = (w0 > 0 ? w0 : 0) * ters, v = (w1 > 0 ? w1 : 0) * ters, w = (w2 > 0 ? w2 : 0) * ters, t = 1 / (u + v + w || 1);
            px[satir + x] = (255 << 24 | ((ba * u + bb * v + bd * w) * t | 0) << 16 | ((ga * u + gb * v + gd * w) * t | 0) << 8 | ((ra * u + rb * v + rd * w) * t | 0)) >>> 0; // bellekte sıra: kırmızı, yeşil, mavi, saydamlık
          }
          w0 += e0x; w1 += e1x; w2 += e2x;
        }
      }
    };
    let say = 0;
    for (const q of sira) {
      if (++say % 5000 === 0) { bas(); yield null; }
      const i = q % (NX - 1), j = (q / (NX - 1)) | 0, k = j * NX + i, a = k, b = k + 1, d = k + NX + 1, e = k + NX;
      if (PZ[a] < 0.15 || PZ[b] < 0.15 || PZ[d] < 0.15 || PZ[e] < 0.15) continue;
      if (Math.max(PX[a], PX[b], PX[d], PX[e]) < -4 || Math.min(PX[a], PX[b], PX[d], PX[e]) > W + 4 || Math.max(PY[a], PY[b], PY[d], PY[e]) < -4 || Math.min(PY[a], PY[b], PY[d], PY[e]) > Hh + 4) continue;
      ucgen(a, b, d); ucgen(a, d, e);
    }
    bas();
    /* maketin kalınlığı: kameraya bakan kenarlarda toprak kesiti */
    if (o.duvar) {
      const kenar = (L2) => {
        c.beginPath();
        L2.forEach((k, s) => (s ? c.lineTo(PX[k], PY[k]) : c.moveTo(PX[k], PY[k])));
        for (let s = L2.length - 1; s >= 0; s--) { const k = L2[s], i = k % NX, j = (k / NX) | 0, p = pr(wx(lonOf(i)), -0.45, wz(latOf(j))); c.lineTo(p[0], p[1]); }
        c.closePath();
        const gr = c.createLinearGradient(0, Hh * 0.55, 0, Hh); gr.addColorStop(0, '#5a3a22'); gr.addColorStop(1, '#1c1230');
        c.fillStyle = gr; c.fill();
      };
      const gx = o.goz[0], gz = o.goz[2], d = [], b = [], gn = [], kz = [];
      for (let i = 0; i < NX; i++) { gn.push(i); kz.push((NY - 1) * NX + i); }
      for (let j = 0; j < NY; j++) { b.push(j * NX); d.push(j * NX + NX - 1); }
      if (gz < wz(LAT0)) kenar(gn); if (gz > wz(LAT1)) kenar(kz); if (gx > wx(LON1)) kenar(d); if (gx < wx(LON0)) kenar(b);
    }
    return S;
  }
  /* iki yer arasında havada yükselen yay: ekran noktaları */
  function yay(S, a, b, tepe0, N = 40) {
    const d = Math.hypot((b[0] - a[0]) * KX, b[1] - a[1]), tepe = (tepe0 || 0.22) + 0.16 * d, P = [], ya = S.yerY(a[0], a[1]), yb = S.yerY(b[0], b[1]);
    for (let i = 0; i <= N; i++) { const t = i / N, p = S.dunya(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, ya + (yb - ya) * t + 4 * tepe * t * (1 - t) + 0.01); P.push([p[0], p[1], p[2]]); }
    return P;
  }
  /* sınır ve ırmaklar */
  function cizgiler(c, S, o) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    if (o.irmak) for (const [, P] of NEHIR) { c.beginPath(); for (let i = 0; i < P.length; i += 2) { const p = S.nokta(P[i], P[i + 1], 0.004); (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); } c.strokeStyle = o.irmak; c.lineWidth = 1.5; c.stroke(); }
    if (o.sinir) for (const P of POLI) {
      c.beginPath();
      P.forEach((a, i) => { const b = P[(i + 1) % P.length]; for (let t = 0; t < 1; t += 0.25) { const p = S.nokta(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.006); (i || t ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); } });
      c.closePath(); c.strokeStyle = o.sinir; c.lineWidth = o.sinirKalin || 1.2; if (o.kesik) c.setLineDash(o.kesik); c.stroke(); c.setLineDash([]);
    }
    c.restore();
  }
  function yuvarlak(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  return { uret, cizgiler, yay, yuvarlak, sm, fbm, hash, KX, X: wx, Z: wz };
};
