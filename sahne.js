/* Soy Ağacım · hikâye sahneleri (0.2.0): Şambayat'ın hikâyesinin (0–7) ve Bayat boyunun (8–14, 0.7.0; 15–16, 0.8.0) resimleri.
   Hepsi tarayıcıda, kodla boyanır: gök, hava perspektifiyle dağ sıraları, siluetler, ateş ve ışık.
   İndirilen görsel yoktur; hiçbir yere bağlanmaz. Çizimler 375 piksel genişliğe göre ölçeklenir. */
'use strict';
window.SoySahne = (() => {
  const sinirla = (x, a, b) => Math.min(b, Math.max(a, x));
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => { const x0 = Math.floor(x), y0 = Math.floor(y), u = x - x0, v = y - y0, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(x0, y0) * (1 - a) + hash(x0 + 1, y0) * a) * (1 - b) + (hash(x0, y0 + 1) * (1 - a) + hash(x0 + 1, y0 + 1) * a) * b; };
  const fbm = (x, y, o = 5) => { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x * f + 13 * i, y * f - 7 * i); n += a; a *= 0.5; f *= 2.03; } return s / n; };
  const RENKLER = ['#ff5a4a', '#ffc21a', '#4fd06a', '#ff9a2a', '#c77dff', '#35d0d6', '#ff6fb0', '#ffe08a', '#7ab8ff'];

  function ciz(cv, no, W, H, ek = {}) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), B = W / 375;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.lineCap = 'round'; c.lineJoin = 'round';
    let KOYU = '#150c2c', atesYeri = null;

    // ---- gök ve ışık
    const gok = (D, y1) => { const g = c.createLinearGradient(0, 0, 0, y1); for (const [t, r] of D) g.addColorStop(t, r); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    const yildiz = (n, yMax, th) => { for (let i = 0; i < n; i++) { const x = hash(i, th) * W, y = hash(i, th + 1) * yMax, r = (0.3 + hash(i, th + 2) * 1.0) * B; c.globalAlpha = (0.3 + hash(i, th + 3) * 0.7) * (1 - 0.8 * y / yMax); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fff'; c.fill(); } c.globalAlpha = 1; };
    const isilti = (x, y, r, D) => { const g = c.createRadialGradient(x, y, 0, x, y, r); for (const [t, renk] of D) g.addColorStop(t, renk); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    const gunes = (x, y, r, sicak) => {
      isilti(x, y, 260 * B, [[0, 'rgba(255, 252, 226, 1)'], [0.09, `rgba(${sicak[0]}, .95)`], [0.3, `rgba(${sicak[1]}, .5)`], [1, `rgba(${sicak[1]}, 0)`]]);
      c.beginPath(); c.arc(x, y, r * B, 0, 7); c.fillStyle = '#fffbe6'; c.fill();
    };
    const ay = (x, y, r, hilal, golge) => {
      c.save(); c.shadowColor = '#fff2c0'; c.shadowBlur = 16 * B; c.beginPath(); c.arc(x, y, r * B, 0, 7); c.fillStyle = '#fff4cf'; c.fill(); c.restore();
      if (hilal) { c.beginPath(); c.arc(x + r * 0.46 * B, y - r * 0.22 * B, r * 0.93 * B, 0, 7); c.fillStyle = golge; c.fill(); }
    };
    /* ince bulut şeritleri: alttan ışık alır */
    const bulut = (n, y0, y1, renk, th) => {
      for (let i = 0; i < n; i++) {
        const x = hash(i, th) * W * 1.2 - W * 0.1, t = hash(i, th + 1), y = y0 + t * (y1 - y0), w = (60 + hash(i, th + 2) * 170) * B, h = (3 + hash(i, th + 3) * 9) * B, r = renk(t);
        const g = c.createRadialGradient(x, y, 0, x, y, w); g.addColorStop(0, `rgba(${r[0]}, ${r[1]})`); g.addColorStop(1, `rgba(${r[0]}, 0)`);
        c.save(); c.translate(x, y); c.scale(1, h / w); c.translate(-x, -y); c.fillStyle = g; c.fillRect(x - w, y - w, 2 * w, 2 * w); c.restore();
      }
    };
    /* yığın bulut: gündüz sahnelerinde */
    const kume = (x, y, s, alfa) => { for (const [dx, dy, r] of [[0, 0, 22], [-24, 6, 16], [24, 7, 17], [10, -9, 15], [-10, -7, 13]]) isilti(x + dx * s * B, y + dy * s * B, r * s * B, [[0, `rgba(255, 255, 255, ${alfa})`], [0.6, `rgba(255, 255, 255, ${alfa * 0.7})`], [1, 'rgba(255, 255, 255, 0)']]); };

    // ---- yeryüzü
    const sirt = (taban, boy, sik, th) => (x) => taban - boy * B * (0.25 + 1.5 * Math.pow(fbm(x / B * sik + th, th * 3.1, 5), 1.6));
    const katman = (f, r1, r2) => { c.beginPath(); c.moveTo(0, H * 1.2); for (let x = 0; x <= W; x += 1.5) c.lineTo(x, f(x)); c.lineTo(W, H * 1.2); c.closePath(); const g = c.createLinearGradient(0, H * 0.3, 0, H * 0.85); g.addColorStop(0, r1); g.addColorStop(1, r2 || r1); c.fillStyle = g; c.fill(); };
    const pus = (y0, y1, rgb, a) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${rgb}, 0)`); g.addColorStop(1, `rgba(${rgb}, ${a})`); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); };
    const irmak = (y, D) => {
      c.save(); c.beginPath(); c.moveTo(W * 0.02, y); c.bezierCurveTo(W * 0.3, y - H * 0.028, W * 0.52, y + H * 0.01, W * 0.98, y - H * 0.024); c.lineTo(W * 0.98, y - H * 0.01); c.bezierCurveTo(W * 0.55, y + H * 0.025, W * 0.3, y - H * 0.01, W * 0.02, y + H * 0.016); c.closePath();
      const g = c.createLinearGradient(0, 0, W, 0); for (const [t, r] of D) g.addColorStop(t, r); c.fillStyle = g; c.shadowColor = D[1][1]; c.shadowBlur = 12 * B; c.fill(); c.restore();
    };
    const otlar = (n, y0, renk, th) => { c.strokeStyle = renk; for (let i = 0; i < n; i++) { const x = hash(i, th) * W, y = H * (y0 + hash(i, th + 1) * (1 - y0)), h = (6 + hash(i, th + 2) * 16) * B, e = (hash(i, th + 3) - 0.5) * 9 * B; c.lineWidth = (0.7 + hash(i, th + 4)) * B; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + e * 0.3, y - h * 0.6, x + e, y - h); c.stroke(); } };
    const kuslar = (L, renk) => { c.strokeStyle = renk; c.lineWidth = 1.1 * B; for (const [fx, fy, s0] of L) { const x = W * fx, y = H * fy, s = s0 * B; c.beginPath(); c.moveTo(x - 6 * s, y - 2 * s); c.quadraticCurveTo(x - 3 * s, y - 5 * s, x, y); c.quadraticCurveTo(x + 3 * s, y - 5 * s, x + 6 * s, y - 2 * s); c.stroke(); } };

    // ---- siluetler (k: çizilecek bağlam; yon: 1 sola, -1 sağa bakar)
    const basla = (k, x, y, s, yon) => { k.save(); k.translate(x, y); k.scale(s * B * (yon || 1), s * B); k.fillStyle = KOYU; k.strokeStyle = KOYU; k.lineCap = 'round'; };
    function at(k, x, y, s, binici, yon, mizrak) {
      basla(k, x, y, s, yon);
      k.beginPath(); k.ellipse(0, -9, 8, 3.7, 0, 0, 7); k.fill();
      k.beginPath(); k.moveTo(-5, -12.5); k.lineTo(-11.5, -19); k.lineTo(-9, -20); k.lineTo(-2.5, -11); k.closePath(); k.fill();
      k.beginPath(); k.ellipse(-12.6, -18.2, 3.1, 1.55, 0.55, 0, 7); k.fill();
      k.beginPath(); k.moveTo(-10.4, -20.4); k.lineTo(-9.8, -22.2); k.lineTo(-9, -20.2); k.fill();
      k.lineWidth = 1.35; k.beginPath(); for (const [a, b, d, e] of [[-6, -7, -7.6, 0], [-4.2, -7, -3.2, 0], [4, -7, 3, 0], [6.2, -7, 8, 0]]) { k.moveTo(a, b); k.lineTo(d, e); } k.stroke();
      k.lineWidth = 1.2; k.beginPath(); k.moveTo(7.6, -10.5); k.quadraticCurveTo(11.5, -9, 10.5, -3.5); k.stroke();
      if (binici) {
        k.beginPath(); k.moveTo(-2.6, -11.5); k.lineTo(-2, -20); k.lineTo(1.6, -20); k.lineTo(2.4, -11.5); k.closePath(); k.fill();
        k.beginPath(); k.arc(-0.2, -22.3, 2.1, 0, 7); k.fill(); k.beginPath(); k.moveTo(-2.4, -23.2); k.lineTo(-0.2, -26.4); k.lineTo(2, -23.2); k.fill();
        k.lineWidth = 1.5; k.beginPath(); k.moveTo(0.2, -12); k.lineTo(-0.6, -5.5); k.stroke();
        if (mizrak) { k.lineWidth = 0.9; k.beginPath(); k.moveTo(2.6, -8); k.lineTo(4.2, -36); k.stroke(); if (mizrak !== 1) { k.fillStyle = mizrak; k.beginPath(); k.moveTo(4.1, -36); k.lineTo(13, -33.5); k.lineTo(4, -30.5); k.closePath(); k.fill(); } }
      }
      k.restore();
    }
    function otlayanAt(k, x, y, s, yon) {
      basla(k, x, y, s, yon);
      k.beginPath(); k.ellipse(0, -9, 8, 3.8, 0, 0, 7); k.fill(); k.beginPath(); k.moveTo(-5, -11.5); k.lineTo(-11.5, -5.5); k.lineTo(-9.6, -3.6); k.lineTo(-2.5, -8.2); k.closePath(); k.fill(); k.beginPath(); k.ellipse(-12, -3.4, 3, 1.5, -0.7, 0, 7); k.fill();
      k.lineWidth = 1.4; k.beginPath(); for (const [a, b, d, e] of [[-6, -7, -6.6, 0], [-4, -7, -3.6, 0], [4, -7, 3.6, 0], [6.2, -7, 7, 0]]) { k.moveTo(a, b); k.lineTo(d, e); } k.stroke();
      k.lineWidth = 1.3; k.beginPath(); k.moveTo(7.6, -10.5); k.quadraticCurveTo(11.5, -8, 10, -2.5); k.stroke(); k.restore();
    }
    function deve(k, x, y, s, yon) {
      basla(k, x, y, s, yon);
      k.beginPath(); k.ellipse(0, -12, 9, 4, 0, 0, 7); k.fill(); k.beginPath(); k.ellipse(1, -16.6, 4.6, 3.4, 0, 0, 7); k.fill();
      k.fillRect(-4.5, -22.4, 10, 4.2); k.fillRect(-5.6, -19.2, 2.2, 6); k.fillRect(4.4, -19.2, 2.2, 6);
      k.lineWidth = 2.7; k.beginPath(); k.moveTo(-7.4, -12.6); k.quadraticCurveTo(-13.2, -11, -13.2, -22.6); k.stroke();
      k.beginPath(); k.ellipse(-15, -23.4, 3.1, 1.6, 0.2, 0, 7); k.fill();
      k.lineWidth = 1.45; k.beginPath(); for (const [a, b, d, e] of [[-6.5, -9.5, -7.8, 0], [-4.6, -9.5, -3.8, 0], [4.4, -9.5, 3.4, 0], [6.6, -9.5, 8.2, 0]]) { k.moveTo(a, b); k.lineTo(d, e); } k.stroke();
      k.lineWidth = 1; k.beginPath(); k.moveTo(8.6, -13); k.lineTo(10.2, -7.5); k.stroke(); k.restore();
    }
    function yaya(k, x, y, s, degnek, yon) {
      basla(k, x, y, s, yon);
      k.beginPath(); k.moveTo(-2.3, 0); k.lineTo(-1.5, -9.4); k.lineTo(1.5, -9.4); k.lineTo(2.3, 0); k.closePath(); k.fill();
      k.beginPath(); k.arc(0, -11.4, 1.9, 0, 7); k.fill(); k.beginPath(); k.moveTo(-2, -12.2); k.lineTo(0, -15); k.lineTo(2, -12.2); k.fill();
      if (degnek) { k.lineWidth = 0.9; k.beginPath(); k.moveTo(-3.6, 0); k.lineTo(-3, -12.6); k.stroke(); }
      k.restore();
    }
    function koyun(k, x, y, s, yon) { basla(k, x, y, s, yon); k.beginPath(); k.ellipse(0, -3.2, 3.3, 2.1, 0, 0, 7); k.fill(); k.beginPath(); k.arc(-3.5, -3.9, 1.15, 0, 7); k.fill(); k.lineWidth = 0.8; k.beginPath(); k.moveTo(-1.8, -1.6); k.lineTo(-1.8, 0); k.moveTo(1.8, -1.6); k.lineTo(1.8, 0); k.stroke(); k.restore(); }
    function insan(k, x, y, s, oturan, yon, kisa) {
      basla(k, x, y, s * (kisa ? 0.62 : 1), yon);
      if (oturan) { k.beginPath(); k.moveTo(-7, 0); k.quadraticCurveTo(-8, -9, -3, -13); k.lineTo(2.5, -13); k.quadraticCurveTo(7, -7, 9, 0); k.closePath(); k.fill(); k.beginPath(); k.arc(0, -16.4, 3.1, 0, 7); k.fill(); k.beginPath(); k.moveTo(-3.3, -17.8); k.lineTo(0, -22.6); k.lineTo(3.3, -17.8); k.fill(); }
      else { k.beginPath(); k.moveTo(-5, 0); k.lineTo(-3.4, -21); k.lineTo(3.4, -21); k.lineTo(5.6, 0); k.closePath(); k.fill(); k.beginPath(); k.arc(0, -24.6, 3.2, 0, 7); k.fill(); if (!kisa) { k.beginPath(); k.moveTo(-3.4, -26); k.lineTo(0, -31); k.lineTo(3.4, -26); k.fill(); } }
      k.restore();
    }
    const kervan = (f, L, s, yon) => { for (const [t, tur] of L) { const x = W * t, y = f(x) + 1.2 * B; if (tur === 'k') koyun(c, x, y, s, yon); else if (tur === 'd') deve(c, x, y, s, yon); else if (tur[0] === 'a') at(c, x, y, s, tur !== 'a', yon, tur === 'am' ? 1 : tur === 'ab' ? '#e0392f' : 0); else yaya(c, x, y, s, tur === 'y1', yon); } };

    // ---- yapılar
    /* kara çadır: keçi kılından, alçak ve geniş; direkleri ve gergi ipleriyle */
    function cadir(x, y, w0, h0, isik) {
      const w = w0 * B, h = h0 * B, P = [[-w, 0], [-w * 0.62, -h * 0.78], [-w * 0.2, -h], [w * 0.24, -h * 0.93], [w * 0.64, -h * 0.74], [w, 0]];
      c.save(); c.translate(x, y); c.strokeStyle = 'rgba(8, 4, 16, .9)'; c.lineWidth = 0.8 * B;
      c.beginPath(); for (const [px, py, ex] of [[-w * 0.62, -h * 0.78, -w * 1.5], [-w * 0.2, -h, -w * 1.2], [w * 0.24, -h * 0.93, w * 1.3], [w * 0.64, -h * 0.74, w * 1.55]]) { c.moveTo(px, py); c.lineTo(ex, 3 * B); } c.stroke();
      c.beginPath(); P.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath();
      const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#0a0614'); g.addColorStop(0.5, isik > 0 ? '#3a1c1a' : '#140b1c'); g.addColorStop(1, isik < 0 ? '#4a2416' : '#0a0614'); c.fillStyle = g; c.fill();
      c.lineWidth = 1.2 * B; c.beginPath(); for (const [px, py] of P.slice(1, 5)) { c.moveTo(px, py); c.lineTo(px, py - 5 * B); } c.stroke();
      c.beginPath(); c.moveTo(w * 0.05, 0); c.lineTo(w * 0.12, -h * 0.5); c.lineTo(w * 0.36, -h * 0.5); c.lineTo(w * 0.42, 0); c.closePath(); const ic = c.createLinearGradient(0, -h * 0.5, 0, 0); ic.addColorStop(0, '#ffb14a'); ic.addColorStop(1, '#e2571e'); c.fillStyle = ic; c.shadowColor = '#ff9a3a'; c.shadowBlur = 10 * B; c.fill();
      c.restore();
    }
    /* topak ev: keçe kubbe, kuşak, kapıda sıcak ışık, tepede duman deliği */
    function topak(x, y, w0, h0, kusak, yon) {
      const w = w0 * B, h = h0 * B;
      c.save(); c.translate(x, y);
      c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.42); c.quadraticCurveTo(-w * 0.92, -h * 0.92, 0, -h); c.quadraticCurveTo(w * 0.92, -h * 0.92, w, -h * 0.42); c.lineTo(w, 0); c.closePath();
      const g = c.createLinearGradient(-w * yon, 0, w * yon, 0); g.addColorStop(0, '#5a3a2a'); g.addColorStop(0.5, '#2a1a26'); g.addColorStop(1, '#120b1c'); c.fillStyle = g; c.fill();
      c.strokeStyle = kusak; c.lineWidth = 2.2 * B; c.beginPath(); c.moveTo(-w, -h * 0.42); c.lineTo(w, -h * 0.42); c.stroke();
      c.strokeStyle = 'rgba(255, 220, 170, .22)'; c.lineWidth = 0.7 * B; c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(i * w * 0.27, -h * 0.42); c.quadraticCurveTo(i * w * 0.2, -h * 0.85, 0, -h); } c.stroke();
      c.beginPath(); c.moveTo(-w * 0.2, 0); c.lineTo(-w * 0.2, -h * 0.36); c.quadraticCurveTo(0, -h * 0.47, w * 0.2, -h * 0.36); c.lineTo(w * 0.2, 0); c.closePath(); const ic = c.createLinearGradient(0, -h * 0.4, 0, 0); ic.addColorStop(0, '#ffc45a'); ic.addColorStop(1, '#e2571e'); c.fillStyle = ic; c.shadowColor = '#ff9a3a'; c.shadowBlur = 12 * B; c.fill();
      c.restore();
    }
    function kale(x, y, w0, h0, renk, bayrak) {
      const w = w0 * B, h = h0 * B, dis = (bx, by, bw) => { const a = bw / 5; for (let i = 0; i < 3; i++) c.fillRect(bx + i * 2 * a, by - a * 0.9, a, a); };
      c.save(); c.translate(x, y); c.fillStyle = renk;
      c.fillRect(-w, -h * 0.55, 2 * w, h * 0.55 + 2); for (let i = 0; i < 9; i++) c.fillRect(-w + i * w * 0.235, -h * 0.55 - w * 0.07, w * 0.12, w * 0.08);
      for (const [tx, tw, th] of [[-w, w * 0.3, h * 0.82], [w - w * 0.3, w * 0.3, h * 0.82], [-w * 0.2, w * 0.4, h]]) { c.fillRect(tx, -th, tw, th); dis(tx, -th, tw); }
      c.fillStyle = 'rgba(255, 190, 90, .9)'; c.shadowColor = '#ffb040'; c.shadowBlur = 8 * B;
      c.beginPath(); c.moveTo(-w * 0.09, 0); c.lineTo(-w * 0.09, -h * 0.22); c.quadraticCurveTo(0, -h * 0.34, w * 0.09, -h * 0.22); c.lineTo(w * 0.09, 0); c.closePath(); c.fill();
      c.fillRect(-w * 0.04, -h * 0.78, w * 0.08, h * 0.1); c.shadowBlur = 0;
      if (bayrak) { c.strokeStyle = renk; c.lineWidth = 1.2 * B; c.beginPath(); c.moveTo(0, -h); c.lineTo(0, -h * 1.5); c.stroke(); c.fillStyle = bayrak; c.beginPath(); c.moveTo(0, -h * 1.5); c.lineTo(w * 0.42, -h * 1.42); c.lineTo(w * 0.3, -h * 1.33); c.lineTo(w * 0.42, -h * 1.24); c.lineTo(0, -h * 1.24); c.closePath(); c.fill(); }
      c.restore();
    }
    function ev(x, y, s0, duvar, dam, isikli) {
      const s = s0 * B;
      c.fillStyle = duvar; c.fillRect(x - 13 * s, y - 14 * s, 26 * s, 14 * s + 1);
      c.fillStyle = dam; c.fillRect(x - 15 * s, y - 17 * s, 30 * s, 4 * s);
      c.fillStyle = 'rgba(40, 20, 10, .75)'; c.fillRect(x - 9 * s, y - 8 * s, 5 * s, 8 * s);
      c.save(); c.fillStyle = isikli ? '#ffd27a' : 'rgba(40, 30, 60, .7)'; if (isikli) { c.shadowColor = '#ffb040'; c.shadowBlur = 7 * B; } c.fillRect(x + 2 * s, y - 10 * s, 5 * s, 4.5 * s); c.restore();
    }
    function minare(x, y, h0, govde, kulah) {
      const h = h0 * B, w = 3.2 * B;
      c.fillStyle = govde; c.fillRect(x - w, y - h, 2 * w, h); c.fillRect(x - w * 1.7, y - h * 0.74, w * 3.4, 3 * B);
      c.fillStyle = kulah; c.beginPath(); c.moveTo(x - w * 1.15, y - h); c.lineTo(x, y - h - 13 * B); c.lineTo(x + w * 1.15, y - h); c.closePath(); c.fill();
    }
    function kavak(x, y, h0, renk, govde) { const h = h0 * B; c.fillStyle = govde || '#2a1a10'; c.fillRect(x - 1 * B, y - h * 0.3, 2 * B, h * 0.3); c.fillStyle = renk; c.beginPath(); c.ellipse(x, y - h * 0.62, h * 0.13, h * 0.42, 0, 0, 7); c.fill(); }
    function yuvarlakAgac(x, y, h0, renk, govde) { const h = h0 * B; c.fillStyle = govde || '#2a1a10'; c.fillRect(x - 1.3 * B, y - h * 0.45, 2.6 * B, h * 0.45); c.fillStyle = renk; for (const [dx, dy, r] of [[0, -0.72, 0.3], [-0.2, -0.56, 0.24], [0.21, -0.58, 0.25]]) { c.beginPath(); c.arc(x + dx * h, y + dy * h, r * h, 0, 7); c.fill(); } }

    // ---- ateş ve ateşin aydınlattıkları
    function ates(ax, ay, s) {
      atesYeri = [ax / W, (ay - 10 * B) / H];
      isilti(ax, ay - 6 * B, 150 * s * B, [[0, 'rgba(255, 190, 80, .85)'], [0.18, 'rgba(255, 130, 40, .42)'], [1, 'rgba(255, 110, 30, 0)']]);
      for (let i = 0; i < 16; i++) { const t = i / 15, x = ax + (26 * t * t + Math.sin(i * 1.3) * 5) * B, y = ay - (18 + 150 * t) * B, r = (6 + 26 * t) * B; isilti(x, y, r, [[0, `rgba(226, 190, 200, ${0.2 * (1 - t)})`], [1, 'rgba(226, 190, 200, 0)']]); }
      c.save(); c.translate(ax, ay); c.scale(s * B, s * B); c.shadowColor = '#ffb040'; c.shadowBlur = 18 * B;
      for (const [dx, h, w, renk] of [[0, 30, 9, '#ff7a1c'], [-5, 20, 6, '#ff9a2a'], [5, 23, 6, '#ff8a22'], [0, 18, 5, '#ffe08a'], [1, 9, 3, '#fff8d8']]) { c.beginPath(); c.moveTo(dx - w, 0); c.quadraticCurveTo(dx - w * 0.9, -h * 0.5, dx + w * 0.15, -h); c.quadraticCurveTo(dx + w * 1.1, -h * 0.45, dx + w, 0); c.closePath(); c.fillStyle = renk; c.fill(); }
      c.shadowBlur = 0; c.strokeStyle = '#1a0c10'; c.lineWidth = 3; c.beginPath(); c.moveTo(-13, 2); c.lineTo(10, -2); c.moveTo(-9, -3); c.lineTo(13, 2); c.stroke(); c.restore();
      for (let i = 0; i < 22; i++) { const x = ax + (hash(i, 51) - 0.4) * 46 * B, y = ay - (26 + hash(i, 52) * 110) * B; c.globalAlpha = sinirla(0.9 - (ay - y) / (160 * B), 0, 1); c.beginPath(); c.arc(x, y, (0.6 + hash(i, 53) * 0.9) * B, 0, 7); c.fillStyle = '#ffd27a'; c.fill(); } c.globalAlpha = 1;
    }
    /* siluetler ayrı bir katmana çizilir; ışığa bakan yanları sıcak renk alır */
    function isikli(cizim, ix, iy, R, renk, guc = 1) {
      const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height;
      const k = t.getContext('2d'); k.setTransform(dpr, 0, 0, dpr, 0, 0);
      cizim(k);
      k.globalCompositeOperation = 'source-atop';
      const g = k.createRadialGradient(ix, iy, 4 * B, ix, iy, R * B); g.addColorStop(0, `rgba(${renk || '255, 170, 70'}, ${0.95 * guc})`); g.addColorStop(0.5, `rgba(${renk || '255, 120, 40'}, ${0.35 * guc})`); g.addColorStop(1, `rgba(${renk || '255, 120, 40'}, 0)`); k.fillStyle = g; k.fillRect(0, 0, W, H);
      c.drawImage(t, 0, 0, W, H);
    }
    const bitir = (koyuluk) => {
      const g = c.createRadialGradient(W / 2, H * 0.42, H * 0.3, W / 2, H * 0.42, H * 0.8); g.addColorStop(0, 'rgba(0, 0, 0, 0)'); g.addColorStop(1, `rgba(6, 2, 20, ${koyuluk})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
      try { const im = c.getImageData(0, 0, cv.width, cv.height), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (hash(i, 7) - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; } c.putImageData(im, 0, 0); } catch { /* gren atlanır */ }
    };

    // ---- Bayat boyu sahnelerinin parçaları (0.7.0)
    const DAMGA = 'M0 0C-26 0-48-10-60-28C-66-38-74-46-86-46C-94-46-102-44-108-50C-112-70-102-94-80-98C-66-101-54-98-46-90C-48-122-28-150-1-150C26-150 46-122 44-90C52-98 64-101 78-98C102-94 114-72 110-50C104-44 96-46 88-46C76-46 68-38 62-28C48-10 26 0 0 0Z';
    /* dörtnala at: gövde gergin, bacaklar açık, yele ve kuyruk savrulur */
    function kosanAt(k, x, y, s, yon, renk, faz) {
      basla(k, x, y, s, yon); if (renk) { k.fillStyle = renk; k.strokeStyle = renk; }
      k.rotate(faz ? 0.05 : -0.05);
      k.beginPath(); k.moveTo(8.5, -13); k.quadraticCurveTo(2, -15.2, -5, -13.6); k.quadraticCurveTo(-9, -16.5, -13, -20.6); k.lineTo(-17.6, -17.6); k.quadraticCurveTo(-18.4, -16.2, -16.6, -15.9); k.lineTo(-13.4, -16.6); k.quadraticCurveTo(-11, -12.5, -8, -9.2); k.quadraticCurveTo(0, -7.2, 7.6, -8.2); k.quadraticCurveTo(10, -10, 8.5, -13); k.closePath(); k.fill();
      k.beginPath(); k.moveTo(-13.6, -20); k.lineTo(-13.4, -22.8); k.lineTo(-11.8, -20); k.fill();
      k.lineWidth = 1.5; k.beginPath();
      for (const P of faz ? [[-7, -9.5, -11, -6, -7.6, -2.6], [-5, -9, -5.4, -4.6, -2.2, -2.2], [6, -9, 3.6, -5, 0.4, -3], [7.6, -9.5, 6.6, -4.6, 3, -1.8]] : [[-7.4, -10, -13.6, -8.6, -17.4, -4.6], [-6, -9.5, -10.4, -5.8, -15.4, -3], [6.4, -9.5, 11.6, -7, 15, -2.8], [7.6, -10, 13.6, -8.4, 17.6, -5.4]]) { k.moveTo(P[0], P[1]); k.lineTo(P[2], P[3]); k.lineTo(P[4], P[5]); }
      k.stroke();
      k.lineWidth = 1.7; k.beginPath(); k.moveTo(8.4, -12.4); k.quadraticCurveTo(13, -16, 18.5, -13.4); k.stroke();
      k.lineWidth = 1.1; k.beginPath(); for (let i = 0; i < 4; i++) { k.moveTo(-12 + i * 1.9, -20 + i * 1.7); k.quadraticCurveTo(-8.6 + i * 1.9, -22.6 + i * 1.7, -5.8 + i * 1.8, -19.6 + i * 1.6); } k.stroke();
      k.restore();
    }
    /* kanat açmış şahin */
    function sahin(x, y, s0, renk) {
      const s = s0 * B; c.save(); c.translate(x, y); c.rotate(-0.16); c.scale(s, s); c.fillStyle = renk;
      c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(-12, -13, -27, -10.5); c.lineTo(-33, -5.5); c.lineTo(-27.5, -6); c.lineTo(-30, -1.6); c.lineTo(-24, -3.4); c.lineTo(-25, 0.8); c.quadraticCurveTo(-14, -3.4, -3.4, 2.4); c.lineTo(-5.4, 13.5); c.lineTo(0, 11); c.lineTo(5.4, 13.5); c.lineTo(3.4, 2.4); c.quadraticCurveTo(14, -3.4, 25, 0.8); c.lineTo(24, -3.4); c.lineTo(30, -1.6); c.lineTo(27.5, -6); c.lineTo(33, -5.5); c.lineTo(27, -10.5); c.quadraticCurveTo(12, -13, 0, -5); c.fill();
      c.beginPath(); c.arc(0, -6.4, 3.1, 0, 7); c.fill(); c.beginPath(); c.moveTo(1.4, -9); c.lineTo(5.4, -7); c.lineTo(1.8, -5.6); c.fill(); c.restore();
    }
    /* oturan ozan: renkli kaftan, kuşak, yüz, börk; sazı, kolu ve sakalı saz() ile üstüne çizilir. isik: ışığın geldiği yan (-1 sol, 1 sağ) */
    function ozan(x, y, s, yon, kaftan, golge, bork, isik) {
      basla(c, x, y, s, yon);
      const g = c.createLinearGradient(-13 * isik * yon, 0, 13 * isik * yon, 0); g.addColorStop(0, golge); g.addColorStop(1, kaftan); c.fillStyle = g;
      c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-14, -5, -7, -8); c.quadraticCurveTo(-7.4, -17, -3.4, -21.5); c.lineTo(3.2, -21.5); c.quadraticCurveTo(7.6, -15, 7.6, -7.5); c.quadraticCurveTo(14, -5, 14, 0); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(20, 6, 20, .4)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-7, -7.6); c.quadraticCurveTo(0, -3.4, 12, -2.4); c.moveTo(7.4, -7.2); c.quadraticCurveTo(0, -3, -12, -2.2); c.stroke();
      c.fillStyle = '#f2c14e'; c.beginPath(); c.moveTo(-7.2, -10.4); c.lineTo(7.4, -10.4); c.lineTo(7.4, -8.4); c.lineTo(-7.2, -8.4); c.fill();
      c.fillStyle = '#d99a6a'; c.beginPath(); c.arc(-0.4, -25, 3.6, 0, 7); c.fill();
      c.fillStyle = '#2a1420'; c.beginPath(); c.arc(-2.3, -25.4, 0.45, 0, 7); c.arc(0.2, -25.4, 0.45, 0, 7); c.fill();
      c.fillStyle = bork; c.beginPath(); c.moveTo(-4.6, -26.8); c.lineTo(-2.6, -33.5); c.quadraticCurveTo(0, -35.5, 2.2, -33.5); c.lineTo(4, -26.8); c.closePath(); c.fill();
      c.strokeStyle = '#fff0d0'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-4.6, -26.9); c.lineTo(4, -26.9); c.stroke();
      c.restore();
    }
    function saz(x, y, s0, yon, sakal, kol) {
      c.save(); c.translate(x, y); c.scale(s0 * B * yon, s0 * B); c.lineCap = 'round';
      if (sakal) { c.fillStyle = '#f4ead8'; c.beginPath(); c.moveTo(-3.7, -25); c.quadraticCurveTo(-4.6, -18, -1.6, -14.4); c.quadraticCurveTo(2.6, -18, 2.8, -24.6); c.quadraticCurveTo(-0.4, -22, -3.7, -25); c.fill(); }
      c.save(); c.translate(0.5, -10.5); c.rotate(0.42);
      c.strokeStyle = '#7a3c16'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-25, 0); c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-23, 0); c.lineTo(-26, 0); c.stroke();
      const g = c.createLinearGradient(0, -5, 0, 5); g.addColorStop(0, '#ffc766'); g.addColorStop(1, '#a8541c'); c.fillStyle = g; c.beginPath(); c.moveTo(-6.4, 0); c.quadraticCurveTo(-1, -5.6, 5, -4.4); c.quadraticCurveTo(10, 0, 5, 4.4); c.quadraticCurveTo(-1, 5.6, -6.4, 0); c.fill();
      c.strokeStyle = 'rgba(60, 24, 8, .75)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(5.5, -0.7); c.lineTo(-24, -0.7); c.moveTo(5.5, 0.7); c.lineTo(-24, 0.7); c.stroke(); c.restore();
      c.strokeStyle = kol; c.lineWidth = 3; c.beginPath(); c.moveTo(5.4, -18.5); c.quadraticCurveTo(10, -12, 4, -10.4); c.moveTo(-4.6, -19); c.quadraticCurveTo(-10.5, -13.4, -13.6, -15.8); c.stroke();
      c.fillStyle = '#d99a6a'; for (const [a, b] of [[2.8, -10.1], [-14.6, -16.6]]) { c.beginPath(); c.arc(a, b, 1.5, 0, 7); c.fill(); }
      c.restore();
    }
    function servi(x, y, h0, r1, r2) { const h = h0 * B, g = c.createLinearGradient(x - h * 0.1, 0, x + h * 0.1, 0); g.addColorStop(0, r1); g.addColorStop(1, r2); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + h * 0.17, y - h * 0.35, x + h * 0.06, y); c.lineTo(x - h * 0.06, y); c.quadraticCurveTo(x - h * 0.17, y - h * 0.35, x, y - h); c.fill(); }
    /* firuze kubbeli yapı ve iki minare */
    function kubbe(x, y, s0) {
      const s = s0 * B; c.save(); c.translate(x, y); c.scale(s, s);
      const d = c.createLinearGradient(-30, 0, 30, 0); d.addColorStop(0, '#e8b878'); d.addColorStop(1, '#a8683c'); c.fillStyle = d;
      c.fillRect(-34, -22, 68, 23); c.fillRect(-13, -32, 26, 33); c.fillRect(-25, -58, 4.4, 40); c.fillRect(20.6, -58, 4.4, 40);
      c.fillStyle = '#0f8f9a'; c.fillRect(-26, -60, 6.4, 3); c.fillRect(19.6, -60, 6.4, 3); for (const q of [-22.8, 22.8]) { c.beginPath(); c.arc(q, -61, 2.6, Math.PI, 0); c.fill(); } c.fillRect(-13, -32, 26, 2.2);
      const g = c.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, '#5ef0e4'); g.addColorStop(0.5, '#17a9b4'); g.addColorStop(1, '#0a5f7a'); c.fillStyle = g; c.fillRect(-11, -38, 22, 7);
      c.beginPath(); c.moveTo(-13.5, -38); c.quadraticCurveTo(-18, -52, 0, -64); c.quadraticCurveTo(18, -52, 13.5, -38); c.closePath(); c.fill(); c.fillStyle = '#f2c14e'; c.fillRect(-0.6, -70, 1.2, 7);
      c.fillStyle = '#3a1c28'; for (const [a, w, h] of [[0, 8, 20], [-23.5, 5, 13], [23.5, 5, 13]]) { c.beginPath(); c.moveTo(a - w, 1); c.lineTo(a - w, -h * 0.6); c.quadraticCurveTo(a - w * 0.8, -h, a, -h * 1.2); c.quadraticCurveTo(a + w * 0.8, -h, a + w, -h * 0.6); c.lineTo(a + w, 1); c.fill(); }
      c.restore();
    }
    /* göğe yükselen duman */
    const sutun = (x, y, boy, gen, rgb, a) => { for (let i = 0; i < 26; i++) { const t = i / 25; isilti(x + (46 * t * t + Math.sin(i * 1.1 + x) * 6) * B, y - boy * t * B, gen * (0.35 + t) * B, [[0, `rgba(${rgb}, ${a * (1 - t * 0.8)})`], [1, `rgba(${rgb}, 0)`]]); } };
    const turna = (x, y, s0) => { const s = s0 * B; c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, -14, 7, 3.6, -0.2, 0, 7); c.fill(); c.beginPath(); c.moveTo(-5.5, -15.5); c.quadraticCurveTo(-11, -20, -8, -26); c.stroke(); c.fillStyle = '#e0392f'; c.beginPath(); c.arc(-8, -27, 1.9, 0, 7); c.fill(); c.strokeStyle = '#2a2230'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-9.5, -27); c.lineTo(-14.5, -25.8); c.moveTo(-1, -10.5); c.lineTo(-1.6, 0); c.moveTo(2, -10.5); c.lineTo(2.4, 0); c.moveTo(6, -14); c.lineTo(11, -10.4); c.stroke(); c.restore(); };

    // ================================================================ sahneler
    if (no === 0) {
      /* Destan çağı: bozkır gecesi. Gökte yirmi dört yıldız bir yay çizer; biri altın gibi parlar: Bayat. */
      gok([[0, '#05061e'], [0.4, '#141050'], [0.75, '#3a1f6e'], [1, '#9a4a7c']], H * 0.44);
      c.save(); c.translate(W * 0.5, H * 0.17); c.rotate(-0.42); c.scale(1, 0.16); isilti(0, 0, W * 0.75, [[0, 'rgba(170, 150, 255, .34)'], [1, 'rgba(170, 150, 255, 0)']]); c.restore();
      yildiz(300, H * 0.42, 1);
      ay(W * 0.83, H * 0.095, 12, false);
      for (let i = 0; i < 24; i++) {
        const a = Math.PI * (1.1 + 0.8 * i / 23), x = W * 0.5 + W * 0.43 * Math.cos(a), y = H * 0.33 + H * 0.19 * Math.sin(a), bayat = i === 5;
        isilti(x, y, (bayat ? 22 : 9) * B, [[0, bayat ? 'rgba(255, 214, 90, .95)' : 'rgba(255, 255, 255, .8)'], [1, bayat ? 'rgba(255, 190, 60, 0)' : 'rgba(200, 210, 255, 0)']]);
        c.beginPath(); c.arc(x, y, (bayat ? 3.6 : 1.7) * B, 0, 7); c.fillStyle = bayat ? '#ffe08a' : '#fff'; c.fill();
        if (bayat) { c.strokeStyle = 'rgba(255, 224, 138, .9)'; c.lineWidth = 0.9 * B; c.beginPath(); c.moveTo(x - 11 * B, y); c.lineTo(x + 11 * B, y); c.moveTo(x, y - 11 * B); c.lineTo(x, y + 11 * B); c.stroke(); c.font = `700 ${Math.round(13 * B)}px Georgia, serif`; c.textAlign = 'center'; c.fillStyle = '#ffe08a'; c.shadowColor = 'rgba(0, 0, 0, .7)'; c.shadowBlur = 5; c.fillText('Bayat', x, y + 27 * B); c.shadowBlur = 0; }
      }
      katman(sirt(H * 0.47, 42, 0.01, 5), '#3a2a6e', '#2e2262'); pus(H * 0.4, H * 0.5, '150, 90, 150', 0.4);
      katman(sirt(H * 0.515, 34, 0.013, 13), '#261a52', '#1c1444');
      katman(sirt(H * 0.57, 22, 0.008, 23), '#170f36', '#100a28');
      const ON = (x) => H * 0.665 - 16 * B * Math.pow(fbm(x / B * 0.007 + 31, 2.2, 4), 1.3);
      pus(H * 0.56, H * 0.67, '90, 50, 120', 0.5);
      katman(ON, '#0c0720', '#05030c');
      const ax = W * 0.5, ay0 = ON(ax) + 12 * B;
      ates(ax, ay0, 1.15);
      topak(W * 0.15, ON(W * 0.15) + 8 * B, 40, 36, '#e0392f', 1);
      topak(W * 0.86, ON(W * 0.86) + 9 * B, 44, 40, '#f2c14e', -1);
      topak(W * 0.69, ON(W * 0.69) + 3 * B, 22, 21, '#35d0d6', -1);
      isikli((k) => {
        insan(k, ax - 36 * B, ay0 + 3 * B, 1.15, true, 1); insan(k, ax - 60 * B, ay0 + 5 * B, 1.1, true, 1); insan(k, ax + 34 * B, ay0 + 4 * B, 1.1, true, -1); insan(k, ax + 58 * B, ay0 + 2 * B, 1.15, true, -1);
        insan(k, ax + 6 * B, ay0 - 16 * B, 1.0, false, 1); /* ozan: ateşin ardında ayakta */
        otlayanAt(k, W * 0.3, ON(W * 0.3) + 9 * B, 1.5, 1); otlayanAt(k, W * 0.93, ON(W * 0.93) + 22 * B, 1.8, -1);
      }, ax, ay0 - 8 * B, 130);
      otlar(240, 0.9, '#05030c', 71);
      bitir(0.5);
    } else if (no === 1) {
      /* Batıya göç: gün doğarken uzun bir kervan batıya (sola) yürür; güneş arkalarında, doğuda yükselir. */
      gok([[0, '#1a2f86'], [0.3, '#4a6ad0'], [0.58, '#c87ab0'], [0.8, '#f59a4a'], [1, '#ffe6a0']], H * 0.46);
      yildiz(40, H * 0.14, 3);
      gunes(W * 0.8, H * 0.415, 24, ['255, 236, 160', '255, 160, 70']);
      bulut(40, H * 0.14, H * 0.4, (t) => [`255, ${170 + 60 * t | 0}, ${150 - 40 * t | 0}`, 0.16 + 0.24 * t], 21);
      katman(sirt(H * 0.47, 70, 0.011, 4), '#c98aa8', '#c07aa0'); pus(H * 0.4, H * 0.52, '255, 200, 140', 0.55);
      katman(sirt(H * 0.51, 60, 0.015, 11), '#9a6a9a', '#8c5c92'); pus(H * 0.45, H * 0.56, '255, 180, 130', 0.5);
      katman(sirt(H * 0.545, 44, 0.018, 19), '#6a4a80', '#5c3e76'); pus(H * 0.5, H * 0.61, '255, 170, 120', 0.6);
      const S4 = sirt(H * 0.6, 26, 0.009, 37);
      katman(S4, '#3a2456', '#2c1a48');
      KOYU = '#1c1036';
      kervan(S4, [[0.95, 'k'], [0.925, 'k'], [0.9, 'k'], [0.86, 'y1'], [0.8, 'd'], [0.74, 'd'], [0.685, 'a1'], [0.63, 'd'], [0.57, 'y'], [0.53, 'k'], [0.505, 'k'], [0.46, 'd'], [0.4, 'a1'], [0.345, 'd'], [0.29, 'y1'], [0.24, 'a1'], [0.18, 'd'], [0.12, 'y'], [0.07, 'a1']], 0.8, 1);
      pus(H * 0.57, H * 0.7, '255, 190, 120', 0.55); /* toz */
      const ON = (x) => H * 0.7 - 26 * B * Math.pow(fbm(x / B * 0.008 + 61, 5.2, 4), 1.3) - 16 * B * Math.exp(-((x - W * 0.3) ** 2) / (2 * (90 * B) ** 2));
      katman(ON, '#170c26', '#08040f');
      KOYU = '#0c0718';
      isikli((k) => { /* öncüler: mızraklı ve bayraklı atlılar, yanlarında yürüyenler */
        for (const [t, s, m] of [[0.14, 1.9, '#e0392f'], [0.3, 1.75, 1], [0.45, 1.6, 1], [0.6, 1.55, 0], [0.76, 1.45, 1]]) at(k, W * t, ON(W * t) + 9 * B, s, true, 1, m);
        insan(k, W * 0.22, ON(W * 0.22) + 12 * B, 1.1, false, 1); insan(k, W * 0.53, ON(W * 0.53) + 12 * B, 1.0, false, 1); insan(k, W * 0.56, ON(W * 0.56) + 13 * B, 1.0, false, 1, true); insan(k, W * 0.88, ON(W * 0.88) + 10 * B, 1.05, false, 1);
      }, W * 0.8, H * 0.43, 330, '255, 190, 110', 0.42);
      otlar(220, 0.9, '#05030c', 81);
      kuslar([[0.3, 0.2, 1], [0.25, 0.215, 0.85], [0.35, 0.215, 0.85], [0.2, 0.23, 0.7], [0.4, 0.23, 0.7], [0.15, 0.245, 0.6]], 'rgba(30, 14, 50, .85)');
      bitir(0.45);
    } else if (no === 2) {
      /* Şam Bayadı: alacakaranlıkta kışlak. Sırtta kervan, vadide ırmak, önde kara çadırlar ve ateş. */
      gok([[0, '#120d3a'], [0.28, '#33186a'], [0.5, '#7a2470'], [0.7, '#d2483e'], [0.86, '#f58a2c'], [1, '#ffd470']], H * 0.47);
      yildiz(130, H * 0.3, 1);
      ay(W * 0.2, H * 0.1, 13, true, '#1a1046');
      c.save(); c.translate(0, -H * 0.115);
      gunes(W * 0.67, H * 0.505, 27, ['255, 232, 150', '255, 150, 60']);
      bulut(46, H * 0.2, H * 0.47, (t) => [`255, ${150 + 70 * t | 0}, ${150 - 60 * t | 0}`, 0.16 + 0.22 * t], 21);
      katman(sirt(H * 0.545, 78, 0.012, 3), '#e08f86', '#d97f86'); pus(H * 0.47, H * 0.6, '255, 190, 130', 0.55);
      katman(sirt(H * 0.575, 70, 0.016, 9), '#b0607e', '#a8567c'); pus(H * 0.52, H * 0.63, '255, 170, 130', 0.5);
      katman(sirt(H * 0.61, 62, 0.02, 17), '#7a3f7c', '#6c3676'); pus(H * 0.56, H * 0.67, '250, 150, 130', 0.5);
      katman(sirt(H * 0.655, 46, 0.014, 29), '#4a2a68', '#3e2260');
      irmak(H * 0.7, [[0, '#b85a7a'], [0.55, '#ffb65a'], [0.72, '#fff0b0'], [1, '#f58a4a']]);
      pus(H * 0.6, H * 0.735, '255, 176, 112', 0.78);
      const S5 = sirt(H * 0.72, 30, 0.01, 41);
      katman(S5, '#2a1a4c', '#1c1238');
      kervan(S5, [[0.9, 'k'], [0.87, 'k'], [0.845, 'k'], [0.81, 'y1'], [0.75, 'a1'], [0.69, 'd'], [0.63, 'd'], [0.575, 'y'], [0.52, 'a1'], [0.46, 'd'], [0.4, 'a'], [0.345, 'y1'], [0.3, 'k'], [0.275, 'k'], [0.25, 'k'], [0.225, 'k'], [0.17, 'a1'], [0.11, 'y']], 0.86, 1);
      const ON = (x) => H * 0.845 - 34 * B * Math.pow(fbm(x / B * 0.008 + 61, 5.2, 4), 1.3) - 26 * B * Math.exp(-((x - W * 0.82) ** 2) / (2 * (90 * B) ** 2));
      pus(H * 0.7, H * 0.83, '120, 60, 120', 0.5);
      katman(ON, '#110a24', '#07040f');
      const ax = W * 0.4, ay0 = ON(ax) + 9 * B;
      ates(ax, ay0, 1);
      cadir(W * 0.15, ON(W * 0.15) + 7 * B, 46, 27, -1); cadir(W * 0.8, ON(W * 0.8) + 6 * B, 54, 31, 1); cadir(W * 0.6, ON(W * 0.6) + 3 * B, 28, 17, 1);
      KOYU = '#0c0718';
      isikli((k) => {
        insan(k, ax - 34 * B, ay0 + 3 * B, 1.15, true, 1); insan(k, ax + 33 * B, ay0 + 4 * B, 1.1, true, -1); insan(k, ax + 58 * B, ay0 + 2 * B, 1.2, false, -1); insan(k, ax - 62 * B, ay0 + 1 * B, 1.05, false, 1);
        otlayanAt(k, W * 0.9, ON(W * 0.9) + 12 * B, 1.7, 1); otlayanAt(k, W * 0.73, ON(W * 0.73) + 12 * B, 1.35, 1);
      }, ax, ay0 - 8 * B, 120);
      otlar(260, 1.015, '#05030c', 71);
      kuslar([[0.3, 0.33, 1], [0.36, 0.315, 0.8], [0.26, 0.35, 0.7], [0.42, 0.345, 0.6]], 'rgba(30, 14, 50, .85)');
      c.restore();
      atesYeri[1] -= 0.115;
      bitir(0.55);
    } else if (no === 3) {
      /* Dulkadir çağı: gün batımında tepede bir beylik kalesi; önde sancaklı atlılar geçer. */
      gok([[0, '#1c0a3a'], [0.3, '#5a1450'], [0.56, '#b8283e'], [0.8, '#f0642a'], [1, '#ffc45a']], H * 0.46);
      yildiz(70, H * 0.2, 5);
      gunes(W * 0.36, H * 0.43, 30, ['255, 220, 130', '255, 120, 50']);
      bulut(44, H * 0.14, H * 0.42, (t) => [`255, ${120 + 90 * t | 0}, ${110 - 40 * t | 0}`, 0.18 + 0.26 * t], 33);
      katman(sirt(H * 0.475, 72, 0.011, 7), '#c8607a', '#bc5274'); pus(H * 0.4, H * 0.52, '255, 170, 110', 0.55);
      katman(sirt(H * 0.515, 60, 0.015, 15), '#963e6c', '#883466'); pus(H * 0.45, H * 0.57, '255, 150, 110', 0.5);
      const tepe = (x) => H * 0.59 - 20 * B * fbm(x / B * 0.012 + 3, 9, 4) - 66 * B * Math.exp(-((x - W * 0.62) ** 2) / (2 * (64 * B) ** 2));
      katman(tepe, '#5a2458', '#481c4c');
      isilti(W * 0.62, tepe(W * 0.62) - 30 * B, 110 * B, [[0, 'rgba(255, 190, 110, .5)'], [1, 'rgba(255, 150, 90, 0)']]);
      kale(W * 0.62, tepe(W * 0.62) + 5 * B, 44, 46, '#2a1238', '#e0392f');
      for (const [t, s] of [[0.38, 0.8], [0.45, 0.7], [0.82, 0.75], [0.88, 0.85]]) { c.save(); cadir(W * t, tepe(W * t) + 5 * B, 16 * s, 10 * s, 1); c.restore(); }
      pus(H * 0.55, H * 0.68, '255, 150, 100', 0.6);
      const ON = (x) => H * 0.69 - 24 * B * Math.pow(fbm(x / B * 0.008 + 91, 3.2, 4), 1.3);
      katman(ON, '#160a24', '#07040f');
      KOYU = '#0c0718';
      isikli((k) => {
        for (const [t, s, m] of [[0.12, 1.5, 1], [0.27, 1.7, 1], [0.44, 1.95, '#f2c14e'], [0.62, 1.75, 1], [0.78, 1.6, 1], [0.92, 1.45, 0]]) at(k, W * t, ON(W * t) + 10 * B, s, true, -1, m);
      }, W * 0.36, H * 0.45, 360, '255, 170, 90', 0.42);
      otlar(220, 0.9, '#05030c', 91);
      kuslar([[0.7, 0.24, 1], [0.76, 0.225, 0.8], [0.66, 0.255, 0.7]], 'rgba(40, 10, 40, .85)');
      bitir(0.5);
    } else if (no === 4) {
      /* Behisni Kalesi: sarp kayanın tepesinde kale, eteğinde şehir; önde İpek Yolu'nun kervanı. */
      gok([[0, '#0a1f4a'], [0.34, '#1f5a86'], [0.62, '#5aa0a8'], [0.84, '#f2b45a'], [1, '#fff0b8']], H * 0.47);
      yildiz(30, H * 0.12, 9);
      const gx = W * 0.56, gy = H * 0.4;
      gunes(gx, gy, 26, ['255, 240, 170', '255, 190, 90']);
      c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.27; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(a) * H, gy + Math.sin(a) * H); c.lineTo(gx + Math.cos(a + 0.09) * H, gy + Math.sin(a + 0.09) * H); c.closePath(); c.fillStyle = 'rgba(255, 220, 140, .07)'; c.fill(); } c.restore();
      bulut(38, H * 0.12, H * 0.4, (t) => [`${200 + 55 * t | 0}, ${210 + 20 * t | 0}, ${220 - 70 * t | 0}`, 0.14 + 0.24 * t], 45);
      katman(sirt(H * 0.48, 66, 0.011, 6), '#7ab0b0', '#70a4a8'); pus(H * 0.4, H * 0.53, '255, 220, 150', 0.5);
      katman(sirt(H * 0.52, 52, 0.015, 14), '#4a808c', '#3e7282'); pus(H * 0.46, H * 0.58, '255, 200, 130', 0.5);
      /* sarp kaya */
      const kx = W * 0.56, ky = H * 0.63;
      c.beginPath(); c.moveTo(kx - 120 * B, ky); c.lineTo(kx - 62 * B, ky - 56 * B); c.lineTo(kx - 46 * B, ky - 122 * B); c.lineTo(kx - 30 * B, ky - 150 * B); c.lineTo(kx + 30 * B, ky - 153 * B); c.lineTo(kx + 44 * B, ky - 118 * B); c.lineTo(kx + 72 * B, ky - 50 * B); c.lineTo(kx + 130 * B, ky); c.closePath();
      let g = c.createLinearGradient(kx - 60 * B, 0, kx + 70 * B, 0); g.addColorStop(0, '#5a4a52'); g.addColorStop(0.45, '#33283c'); g.addColorStop(1, '#1c1428'); c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(255, 220, 160, .25)'; c.lineWidth = 1 * B; c.beginPath(); for (const [a, b, d, e] of [[-40, -110, -52, -60], [-18, -140, -24, -70], [8, -146, 14, -84], [30, -120, 44, -58]]) { c.moveTo(kx + a * B, ky + b * B); c.lineTo(kx + d * B, ky + e * B); } c.stroke();
      kale(kx, ky - 150 * B, 30, 34, '#241a30', '#e0392f');
      /* etekteki şehir: yamaca dizilmiş düz damlı evler */
      const S4 = (x) => H * 0.635 - 12 * B * fbm(x / B * 0.012 + 12, 4, 4);
      katman(S4, '#2a2238', '#1c1628');
      for (let i = 0; i < 15; i++) { const x = W * (0.1 + 0.8 * hash(i, 61)), ust = hash(i, 62), y = S4(x) + 2 * B - ust * 22 * B * Math.exp(-((x - kx) ** 2) / (2 * (70 * B) ** 2)); ev(x, y, 0.5 + hash(i, 63) * 0.25, i % 2 ? '#4a3a48' : '#3c2e40', '#1c1422', hash(i, 64) > 0.35); }
      minare(W * 0.3, S4(W * 0.3) + 2 * B, 40, '#3c2e40', '#1f8f9a'); minare(W * 0.79, S4(W * 0.79) + 2 * B, 32, '#3c2e40', '#1f8f9a');
      for (const t of [0.12, 0.18, 0.86, 0.92]) kavak(W * t, S4(W * t) + 3 * B, 30, '#16202a');
      pus(H * 0.58, H * 0.7, '255, 200, 130', 0.5);
      const ON = (x) => H * 0.7 - 16 * B * Math.pow(fbm(x / B * 0.007 + 71, 6.2, 4), 1.3);
      katman(ON, '#13101e', '#06040c');
      c.strokeStyle = 'rgba(255, 226, 170, .55)'; c.lineWidth = 2 * B; c.setLineDash([2 * B, 7 * B]); c.beginPath(); for (let x = 0; x <= W; x += 6) { const y = ON(x) + 22 * B + 5 * B * Math.sin(x / (60 * B)); if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); c.setLineDash([]);
      KOYU = '#0a0612';
      isikli((k) => { for (const [t, tur, s] of [[0.1, 'y', 1.6], [0.22, 'd', 1.7], [0.37, 'd', 1.8], [0.52, 'a', 1.75], [0.66, 'd', 1.7], [0.8, 'd', 1.6], [0.92, 'y', 1.5]]) { const x = W * t, y = ON(x) + 12 * B; if (tur === 'd') deve(k, x, y, s, -1); else if (tur === 'a') at(k, x, y, s, true, -1, 0); else { k.save(); yaya(k, x, y, s * 1.6, true, -1); k.restore(); } } }, gx, gy, 420, '255, 210, 130', 0.4);
      otlar(200, 0.9, '#04030a', 101);
      bitir(0.45);
    } else if (no === 5) {
      /* Göçten köye: sabah. Çadırın yanında ilk evler yükselir; ırmak boyunda tarlalar ekilir. */
      gok([[0, '#1556c0'], [0.4, '#4a9ae8'], [0.75, '#9ed4f5'], [1, '#fff0c0']], H * 0.46);
      gunes(W * 0.78, H * 0.16, 22, ['255, 248, 200', '255, 230, 150']);
      kume(W * 0.24, H * 0.13, 1.2, 0.9); kume(W * 0.55, H * 0.24, 0.9, 0.8); kume(W * 0.9, H * 0.3, 1.0, 0.75); kume(W * 0.08, H * 0.3, 0.7, 0.7);
      katman(sirt(H * 0.475, 66, 0.011, 8), '#7fa8d8', '#86b0d8'); pus(H * 0.4, H * 0.52, '230, 244, 255', 0.5);
      katman(sirt(H * 0.515, 52, 0.014, 18), '#5f98a8', '#58909c'); pus(H * 0.46, H * 0.57, '220, 244, 230', 0.45);
      katman(sirt(H * 0.555, 36, 0.012, 27), '#4f9a5a', '#3f8a4c');
      const S4 = (x) => H * 0.6 - 12 * B * fbm(x / B * 0.01 + 5, 7, 4);
      katman(S4, '#5ab04a', '#3f8f3c');
      irmak(H * 0.64, [[0, '#1f7ad0'], [0.5, '#6ac4ff'], [0.7, '#e0f6ff'], [1, '#2a8ae0']]);
      /* tarlalar: ırmağın berisinde şerit şerit */
      const ON = (x) => H * 0.675 - 8 * B * fbm(x / B * 0.006 + 81, 2, 3);
      katman(ON, '#2f7a30', '#12381a');
      c.save(); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 4) c.lineTo(x, ON(x)); c.lineTo(W, H); c.closePath(); c.clip();
      for (let i = 0; i < 11; i++) { const x0 = W * (-0.2 + i * 0.14), u = ON(W * 0.5); c.beginPath(); c.moveTo(x0, u); c.lineTo(x0 + W * 0.075, u); c.lineTo(x0 + W * 0.075 + (x0 + W * 0.04 - W * 0.5) * 1.6, H); c.lineTo(x0 + (x0 - W * 0.5) * 1.6, H); c.closePath(); const gr = c.createLinearGradient(0, u, 0, H * 0.86); gr.addColorStop(0, i % 2 ? '#f2c14e' : '#57a548'); gr.addColorStop(1, i % 2 ? '#6a4a10' : '#12381a'); c.fillStyle = gr; c.fill(); }
      c.restore();
      /* köy: düz damlı evler, kavaklar, bacadan duman; solda son kara çadır */
      const yk = (x) => S4(x) + 3 * B;
      cadir(W * 0.12, yk(W * 0.12) + 2 * B, 30, 18, 1);
      for (const [t, h, r] of [[0.3, 46, '#1f7a34'], [0.36, 38, '#2f9e44'], [0.62, 44, '#1f7a34'], [0.93, 40, '#2f9e44'], [0.98, 34, '#1f7a34']]) kavak(W * t, yk(W * t), h, r, '#5a3413');
      for (const [t, s, d] of [[0.45, 1.0, '#f4e3c1'], [0.54, 0.85, '#ead2a4'], [0.7, 1.05, '#f4e3c1'], [0.8, 0.9, '#f1dbb0'], [0.87, 0.8, '#ead2a4']]) { ev(W * t, yk(W * t), s, d, '#9a6a3a', false); }
      for (const t of [0.45, 0.7]) { const x = W * t + 8 * B, y = yk(W * t) - 17 * B; for (let i = 0; i < 7; i++) { const q = i / 6; isilti(x + (10 * q * q + Math.sin(i) * 2) * B, y - (6 + 40 * q) * B, (4 + 10 * q) * B, [[0, `rgba(255, 255, 255, ${0.5 * (1 - q)})`], [1, 'rgba(255, 255, 255, 0)']]); } }
      yuvarlakAgac(W * 0.22, yk(W * 0.22), 30, '#2f9e44', '#5a3413');
      KOYU = '#2a1a10';
      for (const [t, k2] of [[0.2, 0], [0.24, 0], [0.27, 0], [0.58, 0]]) koyun(c, W * t, yk(W * t) + 9 * B + k2, 1.3, 1);
      insan(c, W * 0.34, yk(W * 0.34) + 10 * B, 0.75, false, 1); insan(c, W * 0.64, yk(W * 0.64) + 9 * B, 0.7, false, -1); insan(c, W * 0.66, yk(W * 0.66) + 10 * B, 0.7, false, -1, true);
      kuslar([[0.4, 0.2, 0.9], [0.45, 0.19, 0.7], [0.36, 0.215, 0.6]], 'rgba(20, 40, 90, .7)');
      otlar(200, 0.9, '#0a2410', 111);
      bitir(0.38);
    } else if (no === 6) {
      /* 1968 · Belde: belediye binasında bayrak, cami, yol boyu evler ve kavaklar; önde buğday tarlası. */
      gok([[0, '#134aa8'], [0.42, '#3f8fe0'], [0.78, '#9fd0f0'], [1, '#ffe8b0']], H * 0.46);
      gunes(W * 0.2, H * 0.2, 22, ['255, 244, 190', '255, 220, 140']);
      kume(W * 0.62, H * 0.12, 1.2, 0.9); kume(W * 0.9, H * 0.22, 0.9, 0.8); kume(W * 0.4, H * 0.28, 0.8, 0.75);
      katman(sirt(H * 0.48, 60, 0.011, 10), '#86a8d0', '#8cb0d4'); pus(H * 0.4, H * 0.53, '236, 244, 255', 0.5);
      katman(sirt(H * 0.52, 44, 0.014, 20), '#6a9a8a', '#5f8f80');
      const S4 = (x) => H * 0.585 - 10 * B * fbm(x / B * 0.01 + 15, 3, 4);
      katman(S4, '#5aa848', '#3f8a3c');
      const yk = (x) => S4(x) + 12 * B;
      /* cami: kubbe ve minare */
      const cx = W * 0.2, cy = yk(cx);
      c.fillStyle = '#f1e2ba'; c.fillRect(cx - 24 * B, cy - 20 * B, 48 * B, 20 * B); c.fillStyle = '#1f8f9a'; c.beginPath(); c.arc(cx, cy - 20 * B, 17 * B, Math.PI, 0); c.fill(); c.fillStyle = '#7a4a21'; c.fillRect(cx - 4 * B, cy - 11 * B, 8 * B, 11 * B);
      minare(cx + 32 * B, cy, 62, '#f6ebcb', '#1f8f9a');
      /* belediye binası: sütunlu, kırmızı çatılı; önünde bayrak */
      const bx = W * 0.55, by = yk(bx);
      c.fillStyle = '#f4e3c1'; c.fillRect(bx - 40 * B, by - 34 * B, 80 * B, 34 * B); c.fillStyle = '#c8322b'; c.beginPath(); c.moveTo(bx - 46 * B, by - 34 * B); c.lineTo(bx, by - 54 * B); c.lineTo(bx + 46 * B, by - 34 * B); c.closePath(); c.fill();
      c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) c.fillRect(bx - 34 * B + i * 15.5 * B, by - 30 * B, 6 * B, 30 * B); c.fillStyle = '#7a4a21'; c.fillRect(bx - 6 * B, by - 18 * B, 12 * B, 18 * B);
      c.strokeStyle = '#3a2410'; c.lineWidth = 1.6 * B; c.beginPath(); c.moveTo(bx, by - 54 * B); c.lineTo(bx, by - 84 * B); c.stroke();
      c.fillStyle = '#e30a17'; c.fillRect(bx, by - 84 * B, 26 * B, 16 * B); c.fillStyle = '#fff'; c.beginPath(); c.arc(bx + 9.5 * B, by - 76 * B, 4.4 * B, 0, 7); c.fill(); c.fillStyle = '#e30a17'; c.beginPath(); c.arc(bx + 11 * B, by - 76 * B, 3.5 * B, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(bx + 15.5 * B, by - 76 * B, 1.5 * B, 0, 7); c.fill();
      for (const [t, s, d] of [[0.36, 0.95, '#ead2a4'], [0.76, 1.05, '#f4e3c1'], [0.86, 0.9, '#ead2a4'], [0.95, 1.0, '#f1dbb0'], [0.05, 0.9, '#f4e3c1']]) ev(W * t, yk(W * t), s, d, '#9a6a3a', false);
      for (const [t, h, r] of [[0.11, 44, '#1f7a34'], [0.42, 48, '#2f9e44'], [0.69, 46, '#1f7a34'], [0.81, 38, '#2f9e44'], [0.99, 42, '#1f7a34']]) kavak(W * t, yk(W * t), h, r, '#5a3413');
      /* yol ve eski bir otobüs */
      const yy = H * 0.635;
      c.fillStyle = '#4a4652'; c.fillRect(0, yy, W, 15 * B); c.strokeStyle = '#fff'; c.lineWidth = 1.6 * B; c.setLineDash([12 * B, 10 * B]); c.beginPath(); c.moveTo(0, yy + 7.5 * B); c.lineTo(W, yy + 7.5 * B); c.stroke(); c.setLineDash([]);
      const ox = W * 0.74, oy = yy + 9 * B;
      c.fillStyle = '#e0392f'; c.beginPath(); c.moveTo(ox - 30 * B, oy); c.lineTo(ox - 30 * B, oy - 15 * B); c.quadraticCurveTo(ox - 28 * B, oy - 23 * B, ox - 18 * B, oy - 23 * B); c.lineTo(ox + 24 * B, oy - 23 * B); c.quadraticCurveTo(ox + 30 * B, oy - 22 * B, ox + 30 * B, oy - 12 * B); c.lineTo(ox + 30 * B, oy); c.closePath(); c.fill();
      c.fillStyle = '#fff4dc'; c.fillRect(ox - 30 * B, oy - 9 * B, 60 * B, 3 * B); c.fillStyle = '#bfe3f5'; for (let i = 0; i < 5; i++) c.fillRect(ox - 25 * B + i * 10.5 * B, oy - 20 * B, 8 * B, 8 * B);
      c.fillStyle = '#1a1420'; for (const dx of [-18, 18]) { c.beginPath(); c.arc(ox + dx * B, oy, 5 * B, 0, 7); c.fill(); }
      /* buğday tarlası */
      const ON = (x) => H * 0.675 - 6 * B * fbm(x / B * 0.006 + 41, 2, 3);
      katman(ON, '#e0a83a', '#4a2f0a');
      otlar(520, 0.69, 'rgba(255, 214, 110, .55)', 121); otlar(240, 0.86, '#3a2408', 131);
      KOYU = '#2a1a10';
      insan(c, W * 0.44, yy + 2 * B, 0.7, false, 1); insan(c, W * 0.47, yy + 3 * B, 0.7, false, -1, true); insan(c, W * 0.28, yy + 2 * B, 0.72, false, -1);
      kuslar([[0.8, 0.3, 0.9], [0.85, 0.29, 0.7]], 'rgba(20, 40, 90, .7)');
      bitir(0.36);
    } else if (no === 8) {
      /* Bayat · Adı ve damgası: gece bozkırında dikili taş, üstünde altın gibi yanan damga; ayın önünden şahin geçer. */
      gok([[0, '#04061f'], [0.35, '#15125a'], [0.65, '#5a2184'], [0.86, '#c23a6a'], [1, '#ff9a4a']], H * 0.52);
      c.save(); c.translate(W * 0.4, H * 0.2); c.rotate(-0.5); c.scale(1, 0.15); isilti(0, 0, W * 0.85, [[0, 'rgba(160, 160, 255, .4)'], [1, 'rgba(160, 160, 255, 0)']]); c.restore();
      yildiz(340, H * 0.46, 1);
      ay(W * 0.78, H * 0.235, 25, false); isilti(W * 0.78, H * 0.235, 90 * B, [[0, 'rgba(255, 240, 200, .35)'], [1, 'rgba(255, 240, 200, 0)']]);
      sahin(W * 0.76, H * 0.238, 1.25, '#170c2e');
      katman(sirt(H * 0.53, 58, 0.011, 5), '#7a2f74', '#5a2468'); pus(H * 0.45, H * 0.56, '255, 130, 110', 0.4);
      katman(sirt(H * 0.57, 40, 0.014, 13), '#3c1c58', '#2a144a'); pus(H * 0.52, H * 0.69, '190, 70, 130', 0.35);
      const ON = (x) => H * 0.665 - 12 * B * Math.pow(fbm(x / B * 0.007 + 31, 2.2, 4), 1.3) - 16 * B * Math.exp(-((x - W * 0.4) ** 2) / (2 * (85 * B) ** 2));
      katman(ON, '#120a28', '#05030c');
      topak(W * 0.87, ON(W * 0.87) + 4 * B, 24, 22, '#e0392f', -1); topak(W * 0.74, ON(W * 0.74) + 2 * B, 16, 15, '#35d0d6', -1);
      const tx = W * 0.4, ty = ON(tx) + 8 * B;
      isilti(tx, ty - 108 * B, 190 * B, [[0, 'rgba(255, 190, 70, .55)'], [0.4, 'rgba(255, 130, 50, .22)'], [1, 'rgba(255, 120, 40, 0)']]);
      const P = [[-58, 4], [-61, -70], [-55, -142], [-44, -184], [-16, -204], [18, -207], [43, -190], [54, -146], [60, -74], [57, 4]];
      c.save(); c.translate(tx, ty); c.scale(B, B); c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
      const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, '#33264c'); g.addColorStop(0.5, '#6a5878'); g.addColorStop(1, '#94788a'); c.fillStyle = g; c.fill(); c.clip();
      for (let i = 0; i < 260; i++) { const x = -62 + hash(i, 301) * 124, y = -208 + hash(i, 302) * 212, r = 1 + hash(i, 303) * 5; c.fillStyle = hash(i, 304) > 0.5 ? 'rgba(255, 230, 210, .06)' : 'rgba(10, 4, 24, .12)'; c.beginPath(); c.ellipse(x, y, r * 1.6, r, hash(i, 305) * 3, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(14, 6, 30, .5)'; c.lineWidth = 1; c.beginPath(); for (const L of [[-58, -60, -40, -48, -34, -20], [52, -150, 36, -164, 30, -190], [57, -40, 44, -30, 40, -6]]) { c.moveTo(L[0], L[1]); c.lineTo(L[2], L[3]); c.lineTo(L[4], L[5]); } c.stroke(); c.restore();
      /* damga: önce oyuk, sonra içinden taşan altın ışık */
      const D = new Path2D(DAMGA); c.save(); c.translate(tx, ty - 102 * B); c.scale(0.43 * B, 0.43 * B); c.lineCap = 'round';
      c.translate(3, 4); c.fillStyle = '#1c0f24'; c.strokeStyle = '#1c0f24'; c.lineWidth = 34; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 120); c.stroke(); c.lineWidth = 14; c.stroke(D); c.fill(D); c.translate(-3, -4);
      const gg = c.createLinearGradient(0, -150, 0, 126); gg.addColorStop(0, '#fff8cf'); gg.addColorStop(0.45, '#ffd45a'); gg.addColorStop(1, '#f08a24'); c.fillStyle = gg; c.strokeStyle = gg; c.shadowColor = '#ffb030'; c.shadowBlur = 26 * B; c.lineWidth = 19; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 120); c.stroke(); c.fill(D); c.restore();
      atesYeri = [tx / W, (ty - 118 * B) / H]; // ışık burada da hafifçe soluklanır
      isikli((k) => { insan(k, W * 0.13, ON(W * 0.13) + 12 * B, 1.5, false, -1); insan(k, W * 0.19, ON(W * 0.19) + 13 * B, 1.45, false, -1, true); otlayanAt(k, W * 0.66, ON(W * 0.66) + 12 * B, 1.9, 1); }, tx, ty - 90 * B, 190);
      otlar(260, 0.9, '#05030c', 71);
      bitir(0.45);
    } else if (no === 9) {
      /* Bayat · Dede Korkut: oba meydanında ateş, ak sakallı ozan kopuzunu çalar; beyler ve çocuklar dinler. */
      gok([[0, '#03122e'], [0.4, '#0c3a66'], [0.72, '#1f7a86'], [1, '#f2a85a']], H * 0.5);
      yildiz(320, H * 0.46, 11); ay(W * 0.2, H * 0.215, 15, true, '#072444');
      katman(sirt(H * 0.51, 60, 0.011, 8), '#2a5a74', '#1f4460'); pus(H * 0.44, H * 0.55, '255, 170, 100', 0.35);
      katman(sirt(H * 0.55, 36, 0.013, 16), '#16304c', '#10223c');
      const ON = (x) => H * 0.6 - 10 * B * Math.pow(fbm(x / B * 0.007 + 41, 4.2, 4), 1.3);
      katman(ON, '#120f22', '#05030c');
      topak(W * 0.12, ON(W * 0.12) + 8 * B, 48, 46, '#f2c14e', 1); topak(W * 0.9, ON(W * 0.9) + 9 * B, 52, 50, '#e0392f', -1); topak(W * 0.35, ON(W * 0.35) + 3 * B, 25, 24, '#35d0d6', 1); topak(W * 0.67, ON(W * 0.67) + 2 * B, 22, 21, '#4fd06a', -1);
      const ax = W * 0.42, ay0 = H * 0.655;
      KOYU = '#0e0716';
      isikli((k) => { for (const [dx, dy, s, y2] of [[-58, -30, 1.1, 1], [-30, -36, 1.05, 1], [2, -38, 1.0, 1], [30, -36, 1.05, -1]]) insan(k, ax + dx * B, ay0 + dy * B, s * 1.15, true, y2); }, ax, ay0 - 14 * B, 150, '255, 150, 60', 0.55);
      ates(ax, ay0, 1.35);
      isikli((k) => {
        insan(k, ax - 88 * B, ay0 + 4 * B, 1.7, true, 1); insan(k, ax - 120 * B, ay0 + 10 * B, 1.8, true, 1); insan(k, ax - 62 * B, ay0 + 14 * B, 1.5, true, 1, true); insan(k, ax - 44 * B, ay0 + 20 * B, 1.5, true, 1, true);
        insan(k, W * 0.94, ay0 + 8 * B, 1.8, true, -1);
      }, ax, ay0 - 14 * B, 260, '255, 170, 80', 0.95);
      ozan(W * 0.73, ay0 + 10 * B, 3.1, 1, '#1fa3b4', '#0c3050', '#c8322b', -1); saz(W * 0.73, ay0 + 10 * B, 3.1, 1, true, '#16788c');
      otlar(220, 0.9, '#05030c', 72);
      bitir(0.5);
    } else if (no === 10) {
      /* Bayat · Anadolu'yu yurt tutanlar: gün doğarken göç Fırat'a iner; beri yakada ilk çadırlar kurulur. */
      gok([[0, '#0f4aa8'], [0.35, '#3f96dc'], [0.65, '#ffb86a'], [0.85, '#ffdc7a'], [1, '#fff4c4']], H * 0.45);
      const gx = W * 0.76, gy = H * 0.345;
      gunes(gx, gy, 25, ['255, 244, 180', '255, 180, 80']);
      c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const a = -2.95 + i * 0.36 + 0.14 * hash(i, 15); c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(a) * H, gy + Math.sin(a) * H); c.lineTo(gx + Math.cos(a + 0.1) * H, gy + Math.sin(a + 0.1) * H); c.fillStyle = 'rgba(255, 226, 150, .035)'; c.fill(); } c.restore();
      bulut(34, H * 0.17, H * 0.36, (t) => ['255, 240, 220', 0.14 + 0.24 * t], 23);
      katman(sirt(H * 0.43, 74, 0.011, 4), '#8a86c8', '#9a7ab0'); pus(H * 0.36, H * 0.47, '255, 220, 150', 0.6);
      katman(sirt(H * 0.465, 52, 0.014, 12), '#5a7aa8', '#5f8a88'); pus(H * 0.42, H * 0.5, '255, 214, 140', 0.55);
      const S3 = sirt(H * 0.5, 30, 0.01, 22); katman(S3, '#3f8a5a', '#2f7a44');
      KOYU = '#143a2c'; kervan(S3, [[0.95, 'k'], [0.92, 'k'], [0.86, 'd'], [0.79, 'a1'], [0.72, 'd'], [0.65, 'd'], [0.59, 'y1'], [0.53, 'a1'], [0.46, 'd'], [0.39, 'y']], 0.72, 1);
      const S4 = (x) => H * 0.525 - 6 * B * fbm(x / B * 0.01 + 5, 7, 4); katman(S4, '#58a84a', '#2c7a3a');
      /* ırmak: ufuktan öne doğru genişleyen büyük kıvrım */
      c.save(); c.beginPath(); c.moveTo(W * 0.7, H * 0.522); c.bezierCurveTo(W * 0.3, H * 0.535, W * 0.28, H * 0.555, W * 0.62, H * 0.575); c.bezierCurveTo(W * 1.02, H * 0.6, W * 0.9, H * 0.63, W * 0.5, H * 0.67); c.lineTo(W * 1.1, H * 0.7); c.bezierCurveTo(W * 1.3, H * 0.62, W * 1.1, H * 0.585, W * 0.72, H * 0.566); c.bezierCurveTo(W * 0.48, H * 0.552, W * 0.5, H * 0.537, W * 0.78, H * 0.522); c.closePath();
      const g = c.createLinearGradient(0, H * 0.52, 0, H * 0.69); g.addColorStop(0, '#fff2c0'); g.addColorStop(0.35, '#6ad0ff'); g.addColorStop(1, '#1468c0'); c.fillStyle = g; c.shadowColor = '#fff0b0'; c.shadowBlur = 10 * B; c.fill(); c.shadowBlur = 0; c.clip();
      for (let i = 0; i < 90; i++) { const u = hash(i, 91), y = H * (0.525 + 0.16 * u); c.fillStyle = `rgba(255, 255, 255, ${0.25 + 0.35 * hash(i, 94)})`; c.fillRect(hash(i, 92) * W, y, (3 + 16 * u) * B, (0.6 + u) * B); } c.restore();
      const ON = (x) => H * 0.615 + 46 * B * Math.pow(sinirla((x / W - 0.36) / 0.4, 0, 1), 1.5) - 8 * B * fbm(x / B * 0.012 + 9, 3, 3); katman(ON, '#1d5a30', '#07190f');
      cadir(W * 0.13, ON(W * 0.13) + 7 * B, 44, 28, 1); topak(W * 0.37, ON(W * 0.37) + 6 * B, 26, 25, '#e0392f', -1);
      KOYU = '#0c1a14';
      isikli((k) => {
        at(k, W * 0.55, ON(W * 0.55) + 14 * B, 2.1, true, 1, '#e0392f'); at(k, W * 0.72, ON(W * 0.72) + 16 * B, 1.9, true, 1, 1); otlayanAt(k, W * 0.9, ON(W * 0.9) + 10 * B, 1.7, 1);
        insan(k, W * 0.25, ON(W * 0.25) + 13 * B, 1.4, false, 1); insan(k, W * 0.285, ON(W * 0.285) + 14 * B, 1.4, false, 1, true); for (const t of [0.42, 0.455, 0.485]) koyun(k, W * t, ON(W * t) + 18 * B, 1.8, 1);
      }, gx, gy, 300, '255, 190, 110', 0.2);
      kuslar([[0.28, 0.25, 1], [0.34, 0.24, 0.8], [0.23, 0.265, 0.7], [0.4, 0.255, 0.6]], 'rgba(20, 40, 90, .75)');
      otlar(220, 0.9, '#06170c', 112);
      bitir(0.4);
    } else if (no === 11) {
      /* Bayat · Moğol istilası: kızıl ve dumanlı gök; sırtta mızraklı atlılar dizilir, önde oba göçe çıkar. */
      gok([[0, '#12060f'], [0.3, '#4a0e1c'], [0.58, '#a81f1c'], [0.82, '#f0561e'], [1, '#ffb43c']], H * 0.5);
      gunes(W * 0.3, H * 0.42, 27, ['255, 190, 90', '255, 80, 30']);
      bulut(60, H * 0.1, H * 0.36, (t) => [`${50 + 150 * t | 0}, ${18 + 40 * t | 0}, ${28 + 10 * t | 0}`, 0.42], 63);
      katman(sirt(H * 0.49, 62, 0.011, 9), '#8a2426', '#6a1a28'); pus(H * 0.42, H * 0.54, '255, 110, 50', 0.5);
      const S3 = sirt(H * 0.545, 40, 0.008, 17);
      for (const [t, b2, w2] of [[0.62, 190, 24], [0.84, 220, 30], [0.48, 130, 16]]) sutun(W * t, S3(W * t), b2, w2, '30, 10, 18', 0.5);
      for (const t of [0.48, 0.62, 0.84]) isilti(W * t, S3(W * t), 34 * B, [[0, 'rgba(255, 200, 90, .95)'], [0.4, 'rgba(255, 100, 30, .5)'], [1, 'rgba(255, 80, 20, 0)']]);
      katman(S3, '#37101e', '#260a1a');
      KOYU = '#1a0712'; for (let i = 0; i < 17; i++) { const x = W * (0.03 + i * 0.059 + 0.012 * hash(i, 5)); at(c, x, S3(x) + 1.4 * B, 0.82 + 0.16 * hash(i, 6), true, -1, i % 6 === 3 ? '#e0392f' : 1); }
      pus(H * 0.53, H * 0.66, '255, 110, 50', 0.5);
      const ON = (x) => H * 0.665 - 20 * B * Math.pow(fbm(x / B * 0.008 + 51, 5.2, 4), 1.3); katman(ON, '#17080f', '#060207');
      KOYU = '#0b0408';
      isikli((k) => {
        for (const [t, tur, s] of [[0.08, 'a', 1.9], [0.25, 'd', 2], [0.46, 'd', 1.9], [0.76, 'd', 1.85], [0.94, 'a', 1.8]]) { const x = W * t, y = ON(x) + 11 * B; if (tur === 'd') deve(k, x, y, s, 1); else at(k, x, y, s, true, 1, 0); }
        for (const [t, s, ki] of [[0.16, 1.4, 0], [0.35, 1.35, 0], [0.375, 1.35, 1], [0.56, 1.4, 0], [0.6, 1.3, 0], [0.63, 1.35, 1], [0.85, 1.35, 0]]) insan(k, W * t, ON(W * t) + 13 * B, s, false, 1, !!ki);
        for (const t of [0.67, 0.69, 0.705]) koyun(k, W * t, ON(W * t) + 14 * B, 1.7, 1);
      }, W * 0.3, H * 0.46, 300, '255, 90, 40', 0.28);
      for (let i = 0; i < 70; i++) { c.globalAlpha = 0.3 + 0.6 * hash(i, 73); c.fillStyle = '#ffb45a'; c.beginPath(); c.arc(hash(i, 71) * W, H * (0.2 + 0.46 * hash(i, 72)), (0.4 + hash(i, 74) * 1.1) * B, 0, 7); c.fill(); } c.globalAlpha = 1; /* savrulan köz */
      otlar(220, 0.9, '#060207', 113);
      bitir(0.5);
    } else if (no === 12) {
      /* Bayat · İran'a gidenler: karlı dağın eteğinde firuze kubbe ve serviler; önde cins atlar dörtnala. */
      gok([[0, '#123a9a'], [0.35, '#5a5ad0'], [0.62, '#e8709a'], [0.82, '#ffa25a'], [1, '#ffe09a']], H * 0.47);
      gunes(W * 0.22, H * 0.4, 24, ['255, 240, 170', '255, 150, 80']);
      bulut(40, H * 0.15, H * 0.4, (t) => [`255, ${170 + 50 * t | 0}, ${190 - 50 * t | 0}`, 0.16 + 0.24 * t], 27);
      const dag = (x) => H * 0.49 - 150 * B * Math.exp(-Math.abs(x - W * 0.6) / (105 * B)) - 34 * B * fbm(x / B * 0.03 + 4, 2, 5);
      katman(dag, '#7a64b4', '#8a5a90');
      /* kar: dağın üst yanında, alt kenarı tırtıklı */
      c.save(); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 1.5) c.lineTo(x, dag(x)); c.lineTo(W, H); c.closePath(); c.clip();
      c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); for (let x = W; x >= 0; x -= 1.5) c.lineTo(x, H * 0.37 + 70 * B * (fbm(x / B * 0.09, 8, 4) - 0.5)); c.closePath(); const kar = c.createLinearGradient(W * 0.4, 0, W * 0.8, 0); kar.addColorStop(0, '#fff4ec'); kar.addColorStop(0.5, '#ffe2ea'); kar.addColorStop(1, '#b8a4e0'); c.fillStyle = kar; c.fill(); c.restore();
      pus(H * 0.41, H * 0.51, '255, 190, 130', 0.6);
      katman(sirt(H * 0.515, 28, 0.013, 14), '#a8546a', '#8a4058');
      const S4 = (x) => H * 0.55 - 8 * B * fbm(x / B * 0.01 + 15, 7, 4); katman(S4, '#c8783a', '#8a4a24');
      kubbe(W * 0.76, S4(W * 0.76) + 3 * B, 1.12);
      for (const [t, h] of [[0.5, 46], [0.56, 58], [0.94, 60], [0.99, 46], [0.06, 38], [0.12, 48]]) servi(W * t, S4(W * t) + 4 * B, h, '#2f8a5a', '#0f3a34');
      pus(H * 0.54, H * 0.66, '255, 190, 110', 0.5);
      const ON = (x) => H * 0.64 - 8 * B * fbm(x / B * 0.008 + 25, 3, 3); katman(ON, '#5a2a18', '#120608');
      for (let i = 0; i < 26; i++) isilti(W * hash(i, 81), ON(W * 0.5) + (2 + 12 * hash(i, 82)) * B, (12 + 26 * hash(i, 83)) * B, [[0, 'rgba(255, 206, 140, .3)'], [1, 'rgba(255, 200, 130, 0)']]); /* toz */
      KOYU = '#1c0a10';
      isikli((k) => { for (const [t, dy, s, r, fz] of [[0.2, 3, 2.1, '#3a1418', 0], [0.42, 1, 2, '#5a2416', 1], [0.63, 4, 2.15, '#241018', 0], [0.86, 2, 2, '#4a1c14', 1], [0.3, 27, 2.7, '#1c0a10', 1], [0.72, 29, 2.8, '#2a0f12', 0]]) kosanAt(k, W * t, ON(W * t) + dy * B, s, -1, r, fz); }, W * 0.22, H * 0.46, 380, '255, 190, 110', 0.5);
      otlar(200, 0.91, '#120608', 114);
      bitir(0.42);
    } else if (no === 13) {
      /* Bayat · Pehlivanlı ve Reyhanlı: Amik Ovası, göl ve sazlar; solda son çadırlar, sağda yeni kasaba. */
      gok([[0, '#0a5cc8'], [0.45, '#3fb0f0'], [0.8, '#b0ecf2'], [1, '#fff2b8']], H * 0.46);
      gunes(W * 0.2, H * 0.22, 21, ['255, 250, 205', '255, 236, 150']);
      kume(W * 0.62, H * 0.2, 1.25, 0.9); kume(W * 0.9, H * 0.28, 0.95, 0.8); kume(W * 0.4, H * 0.31, 0.75, 0.75);
      katman(sirt(H * 0.455, 64, 0.011, 28), '#6aa0dc', '#7ab4dc'); pus(H * 0.38, H * 0.5, '235, 250, 255', 0.55);
      katman(sirt(H * 0.485, 34, 0.013, 38), '#3f9a8a', '#3a9470');
      const S4 = (x) => H * 0.515 - 8 * B * fbm(x / B * 0.01 + 35, 7, 4); katman(S4, '#6ac04a', '#3f9a3c');
      for (const [t, h, r] of [[0.52, 44, '#1f7a34'], [0.57, 36, '#2f9e44'], [0.97, 44, '#1f7a34']]) kavak(W * t, S4(W * t) + 3 * B, h, r, '#5a3413');
      minare(W * 0.79, S4(W * 0.79) + 3 * B, 58, '#fff0d0', '#c8322b');
      for (const [t, sc, d] of [[0.62, 1.0, '#fff0d0'], [0.7, 0.85, '#f4d8a0'], [0.75, 1.05, '#ffe8bc'], [0.85, 0.95, '#f8dcae'], [0.92, 1.1, '#fff0d0']]) ev(W * t, S4(W * t) + 4 * B, sc, d, '#c8482c', false);
      cadir(W * 0.13, S4(W * 0.13) + 6 * B, 38, 24, 1); cadir(W * 0.33, S4(W * 0.33) + 5 * B, 28, 18, 1);
      KOYU = '#2a1a10'; insan(c, W * 0.43, S4(W * 0.43) + 8 * B, 0.95, false, -1); insan(c, W * 0.46, S4(W * 0.46) + 9 * B, 0.95, false, -1, true); at(c, W * 0.5, S4(W * 0.5) + 10 * B, 1.15, true, -1, 0); for (const t of [0.22, 0.245, 0.265]) koyun(c, W * t, S4(W * t) + 10 * B, 1.3, 1);
      const gy = H * 0.552, g = c.createLinearGradient(0, gy, 0, H * 0.7); g.addColorStop(0, '#c8f4ff'); g.addColorStop(0.3, '#4ac0f0'); g.addColorStop(1, '#0a5aa8'); c.fillStyle = g; c.beginPath(); c.moveTo(0, gy + 4 * B); c.bezierCurveTo(W * 0.3, gy - 5 * B, W * 0.7, gy + 8 * B, W, gy - 1 * B); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
      for (let i = 0; i < 80; i++) { const u = hash(i, 96), y = gy + (8 + 92 * u) * B; c.fillStyle = `rgba(255, 255, 255, ${0.18 + 0.4 * hash(i, 97)})`; c.fillRect(hash(i, 98) * W, y, (6 + 26 * u) * B, (0.7 + u) * B); }
      for (const t of [0.62, 0.75, 0.92]) { const gr = c.createLinearGradient(0, gy, 0, gy + 26 * B); gr.addColorStop(0, 'rgba(255, 240, 208, .5)'); gr.addColorStop(1, 'rgba(255, 240, 208, 0)'); c.fillStyle = gr; c.fillRect(W * t - 12 * B, gy + 5 * B, 24 * B, 24 * B); } /* evlerin sudaki izi */
      turna(W * 0.3, H * 0.625, 1.35); turna(W * 0.42, H * 0.645, 1.6); turna(W * 0.68, H * 0.632, 1.25);
      for (let i = 0; i < 90; i++) {
        const sol = hash(i, 121) < 0.5, x = sol ? W * 0.22 * hash(i, 122) : W * (0.78 + 0.22 * hash(i, 122)), y = H * (0.66 + 0.06 * hash(i, 123)), h = (40 + 54 * hash(i, 124)) * B, e = (hash(i, 125) - 0.5) * 16 * B;
        c.strokeStyle = i % 3 ? '#1f6a2c' : '#5a9a34'; c.lineWidth = 1.5 * B; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * 0.6, x + e, y - h); c.stroke();
        if (i % 3 === 0) { c.strokeStyle = '#6a3a14'; c.lineWidth = 3.6 * B; c.beginPath(); c.moveTo(x + e * 0.8, y - h * 0.9); c.lineTo(x + e, y - h - 4 * B); c.stroke(); }
      }
      { const gr = c.createLinearGradient(0, H * 0.64, 0, H * 0.74); gr.addColorStop(0, 'rgba(4, 26, 40, 0)'); gr.addColorStop(1, 'rgba(4, 20, 34, .95)'); c.fillStyle = gr; c.fillRect(0, H * 0.64, W, H * 0.4); }
      kuslar([[0.3, 0.27, 1.1], [0.36, 0.258, 0.9], [0.42, 0.268, 0.8], [0.47, 0.28, 0.7]], 'rgba(20, 50, 110, .8)');
      bitir(0.36);
    } else if (no === 14) {
      /* Bayat · Kalanlar: ulu çınarın altında âşık sazını çalar; türkü ışık olup göğe karışır, atlar otlar. */
      gok([[0, '#0a0f4a'], [0.34, '#3a1f8a'], [0.6, '#b03a8a'], [0.82, '#ff7a4a'], [1, '#ffd070']], H * 0.5);
      yildiz(180, H * 0.34, 15);
      gunes(W * 0.8, H * 0.455, 26, ['255, 230, 150', '255, 130, 60']);
      bulut(40, H * 0.2, H * 0.45, (t) => [`255, ${130 + 70 * t | 0}, ${170 - 70 * t | 0}`, 0.16 + 0.24 * t], 29);
      katman(sirt(H * 0.5, 56, 0.011, 24), '#a84a80', '#8a3a74'); pus(H * 0.43, H * 0.55, '255, 160, 100', 0.55);
      katman(sirt(H * 0.54, 40, 0.014, 34), '#5a2868', '#48205c'); pus(H * 0.5, H * 0.68, '255, 140, 100', 0.45);
      const ON = (x) => H * 0.64 - 10 * B * fbm(x / B * 0.008 + 45, 3, 3) - 16 * B * Math.exp(-((x - W * 0.3) ** 2) / (2 * (100 * B) ** 2)); katman(ON, '#1a0c2a', '#07030e');
      /* çınar */
      const tx = W * 0.17, ty = ON(tx) + 8 * B; c.strokeStyle = '#1c0c20'; c.fillStyle = '#1c0c20'; c.beginPath(); c.moveTo(tx - 22 * B, ty); c.quadraticCurveTo(tx - 10 * B, ty - 60 * B, tx - 13 * B, ty - 130 * B); c.lineTo(tx + 12 * B, ty - 130 * B); c.quadraticCurveTo(tx + 9 * B, ty - 60 * B, tx + 25 * B, ty); c.fill();
      for (const [dx, dy, w] of [[-60, -190, 8], [0, -210, 9], [60, -186, 8], [105, -158, 6]]) { c.lineWidth = w * B; c.beginPath(); c.moveTo(tx, ty - 120 * B); c.quadraticCurveTo(tx + dx * 0.4 * B, ty - 150 * B, tx + dx * B, ty + dy * B); c.stroke(); }
      for (let i = 0; i < 210; i++) {
        const a = hash(i, 131) * 6.28, r = Math.sqrt(hash(i, 132)), x = tx + (24 + Math.cos(a) * r * 118) * B, y = ty + (-196 + Math.sin(a) * r * 58) * B, isik = sinirla((x - tx) / (140 * B) + 0.45 - (y - ty + 196 * B) / (160 * B), 0, 1);
        c.fillStyle = hash(i, 133) < isik ? ['#ffb43c', '#ff8a2a', '#e0552a'][i % 3] : ['#4a1c3c', '#6a2440', '#35163a'][i % 3]; c.globalAlpha = 0.92; c.beginPath(); c.ellipse(x, y, (7 + 9 * hash(i, 134)) * B, (5 + 6 * hash(i, 135)) * B, hash(i, 136) * 3, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
      /* türkü: sazdan yükselen altın yollar */
      const ox = W * 0.43, oy = ON(ox) + 14 * B, yol = (t, q) => [ox + (10 + 190 * t) * B, oy - (46 + (120 + q * 12) * Math.pow(t, 0.8) + Math.sin(t * 7 + q * 0.5) * (6 + 12 * t)) * B];
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let q = 0; q < 5; q++) { c.beginPath(); for (let t = 0; t <= 1.001; t += 0.02) { const [x, y] = yol(t, q); if (t) c.lineTo(x, y); else c.moveTo(x, y); } const g = c.createLinearGradient(ox, 0, ox + 200 * B, 0); g.addColorStop(0, 'rgba(255, 214, 110, .85)'); g.addColorStop(1, 'rgba(255, 190, 110, 0)'); c.strokeStyle = g; c.lineWidth = 1.3 * B; c.stroke(); }
      for (let i = 0; i < 44; i++) { const [x, y] = yol(hash(i, 141), 4 * hash(i, 142)); isilti(x, y, (3 + 6 * hash(i, 143)) * B, [[0, 'rgba(255, 240, 180, .95)'], [1, 'rgba(255, 190, 90, 0)']]); }
      c.restore();
      KOYU = '#12071a';
      isikli((k) => {
        insan(k, W * 0.64, ON(W * 0.64) + 18 * B, 1.75, true, -1); insan(k, W * 0.73, ON(W * 0.73) + 20 * B, 1.7, true, -1); insan(k, W * 0.565, ON(W * 0.565) + 24 * B, 1.6, true, -1, true);
        otlayanAt(k, W * 0.9, ON(W * 0.9) + 6 * B, 1.8, 1); otlayanAt(k, W * 0.8, ON(W * 0.8) + 2 * B, 1.3, -1);
      }, W * 0.8, H * 0.5, 330, '255, 150, 80', 0.34);
      ozan(ox, oy, 2.8, -1, '#e0483a', '#5a1638', '#22306a', 1); saz(ox, oy, 2.8, -1, false, '#b03040');
      kuslar([[0.62, 0.25, 1], [0.68, 0.238, 0.8], [0.57, 0.262, 0.7]], 'rgba(40, 10, 50, .85)');
      otlar(220, 0.9, '#07030e', 115);
      bitir(0.45);
    } else if (no === 15) {
      /* Bayat · Kaçarlar: firuze çinili saray, havuza düşen ışıkları, serviler ve kapıdaki atlılar; gün batımı. */
      gok([[0, '#1a1470'], [0.35, '#7a2f9a'], [0.65, '#f0605a'], [0.85, '#ffa844'], [1, '#ffe39a']], H * 0.5);
      gunes(W * 0.5, H * 0.43, 30, ['255, 240, 170', '255, 150, 70']);
      bulut(38, H * 0.12, H * 0.4, (t) => [`255, ${150 + 60 * t | 0}, ${170 - 60 * t | 0}`, 0.15 + 0.22 * t], 63);
      katman(sirt(H * 0.49, 70, 0.012, 46), '#9a5aa0', '#8a4a86'); pus(H * 0.42, H * 0.54, '255, 180, 110', 0.55);
      const yer = H * 0.575;
      for (const [t, h] of [[0.05, 96], [0.13, 74], [0.87, 74], [0.95, 96]]) servi(W * t, yer, h, '#2f9a64', '#0c3a36');
      const saray = (ters) => {
        c.save(); c.translate(W * 0.5, yer); c.scale(B, ters ? -B * 0.62 : B);
        const d = c.createLinearGradient(-130, 0, 130, 0); d.addColorStop(0, '#f2c078'); d.addColorStop(0.5, '#ffdf9e'); d.addColorStop(1, '#c47a48'); c.fillStyle = d; c.fillRect(-126, -62, 252, 62);
        const kb = (x, y, r) => { const q = c.createLinearGradient(x - r, 0, x + r, 0); q.addColorStop(0, '#6af4e6'); q.addColorStop(0.5, '#16a8b8'); q.addColorStop(1, '#0a5880'); c.fillStyle = q; c.fillRect(x - r * 0.8, y - r * 0.5, r * 1.6, r * 0.5); c.beginPath(); c.moveTo(x - r * 0.95, y - r * 0.5); c.quadraticCurveTo(x - r * 1.3, y - r * 1.5, x, y - r * 2.3); c.quadraticCurveTo(x + r * 1.3, y - r * 1.5, x + r * 0.95, y - r * 0.5); c.closePath(); c.fill(); c.fillStyle = '#f2c14e'; c.fillRect(x - 0.7, y - r * 2.3 - 7, 1.4, 8); };
        kb(-84, -62, 17); kb(84, -62, 17);
        for (const x of [-42, 42]) { c.fillStyle = '#e8ae6a'; c.fillRect(x - 5, -128, 10, 128); c.fillStyle = '#12909e'; c.fillRect(x - 7, -130, 14, 5); c.fillRect(x - 5, -96, 10, 4); c.beginPath(); c.arc(x, -131, 5.4, Math.PI, 0); c.fill(); }
        c.fillStyle = d; c.fillRect(-34, -104, 68, 104); c.fillStyle = '#0f8796'; c.fillRect(-34, -104, 68, 9); c.fillRect(-34, -95, 6, 95); c.fillRect(28, -95, 6, 95);
        c.fillStyle = '#f2c14e'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-28 + i * 7, -99.5, 1.8, 0, 7); c.fill(); }
        const kemer = (x, w, h, r) => { c.fillStyle = r; c.beginPath(); c.moveTo(x - w, 0); c.lineTo(x - w, -h * 0.6); c.quadraticCurveTo(x - w, -h * 0.9, x, -h); c.quadraticCurveTo(x + w, -h * 0.9, x + w, -h * 0.6); c.lineTo(x + w, 0); c.closePath(); c.fill(); };
        kemer(0, 24, 88, '#17596e'); const ic = c.createLinearGradient(0, -78, 0, 0); ic.addColorStop(0, '#ff9a3a'); ic.addColorStop(1, '#ffe08a'); kemer(0, 18, 74, ic);
        for (const x of [-112, -88, -64, 64, 88, 112]) { kemer(x, 10, 46, '#12808e'); kemer(x, 7.4, 39, ic); }
        c.fillStyle = '#0f8796'; c.fillRect(-126, -62, 252, 5);
        c.restore();
      };
      const g0 = c.createLinearGradient(0, yer, 0, H * 0.74); g0.addColorStop(0, '#c8783c'); g0.addColorStop(1, '#4a1c22'); c.fillStyle = g0; c.fillRect(0, yer - 1, W, H);
      saray(false);
      /* havuz: sarayın ve göğün yansıması */
      c.save(); c.beginPath(); c.moveTo(W * 0.24, yer + 9 * B); c.lineTo(W * 0.76, yer + 9 * B); c.lineTo(W * 1.0, yer + 96 * B); c.lineTo(0, yer + 96 * B); c.closePath(); c.fillStyle = '#ffe0a8'; c.shadowColor = '#ffb45a'; c.shadowBlur = 10 * B; c.fill(); c.shadowBlur = 0; c.beginPath(); c.moveTo(W * 0.26, yer + 12 * B); c.lineTo(W * 0.74, yer + 12 * B); c.lineTo(W * 0.965, yer + 92 * B); c.lineTo(W * 0.035, yer + 92 * B); c.closePath(); c.clip();
      const su = c.createLinearGradient(0, yer, 0, yer + 96 * B); su.addColorStop(0, '#ffb46a'); su.addColorStop(0.4, '#c84a8a'); su.addColorStop(1, '#1e2a8a'); c.fillStyle = su; c.fillRect(0, yer, W, 110 * B); c.globalAlpha = 0.6; c.translate(0, 12 * B); saray(true); c.globalAlpha = 1;
      for (let i = 0; i < 46; i++) { const u = hash(i, 171); c.fillStyle = `rgba(255, 244, 210, ${0.2 + 0.4 * hash(i, 172)})`; c.fillRect(W * hash(i, 173), yer + 80 * u * B, (8 + 30 * u) * B, (0.7 + 0.9 * u) * B); }
      c.restore();
      KOYU = '#2a0c1c';
      isikli((k) => { at(k, W * 0.1, yer + 34 * B, 1.7, true, -1, 1); at(k, W * 0.9, yer + 34 * B, 1.7, true, 1, 1); insan(k, W * 0.2, yer + 17 * B, 1.15, false, -1); insan(k, W * 0.8, yer + 17 * B, 1.15, false, 1); }, W * 0.5, yer - 20 * B, 240, '255, 180, 90', 0.6);
      kuslar([[0.2, 0.2, 1.1], [0.27, 0.185, 0.9], [0.74, 0.23, 0.9], [0.8, 0.215, 0.7]], 'rgba(40, 10, 60, .85)');
      { const gr = c.createLinearGradient(0, H * 0.64, 0, H * 0.76); gr.addColorStop(0, 'rgba(18, 6, 20, 0)'); gr.addColorStop(1, 'rgba(14, 4, 18, .95)'); c.fillStyle = gr; c.fillRect(0, H * 0.64, W, H * 0.4); }
      bitir(0.4);
    } else if (no === 16) {
      /* Bayat · Ak Bayat, Kara Bayat: ırmağın iki yakasında iki oba; solda ak keçe evler gün ışığında, sağda kara çadırlar gölgede. */
      gok([[0, '#0a3aa8'], [0.4, '#2f8ae0'], [0.75, '#8ad4f0'], [1, '#ffe9a8']], H * 0.47);
      gunes(W * 0.18, H * 0.26, 22, ['255, 250, 200', '255, 226, 130']);
      kume(W * 0.5, H * 0.17, 1.1, 0.85); kume(W * 0.86, H * 0.24, 1.2, 0.8);
      const dag = (x) => H * 0.475 - 118 * B * Math.pow(fbm(x / B * 0.012 + 70, 3.4, 5), 1.15) - 20 * B; katman(dag, '#5a78c8', '#6a8ac8');
      c.save(); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 1.5) c.lineTo(x, dag(x)); c.lineTo(W, H); c.closePath(); c.clip(); c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); for (let x = W; x >= 0; x -= 1.5) c.lineTo(x, H * 0.395 + 46 * B * (fbm(x / B * 0.09, 18, 4) - 0.5)); c.closePath(); c.fillStyle = '#f4f8ff'; c.fill(); c.restore();
      pus(H * 0.42, H * 0.52, '220, 240, 255', 0.6);
      katman(sirt(H * 0.515, 34, 0.013, 58), '#3f9a5a', '#2f8a4a');
      const S4 = (x) => H * 0.54 - 10 * B * fbm(x / B * 0.01 + 65, 7, 4); katman(S4, '#86c83a', '#4a9a34');
      { const gr = c.createLinearGradient(W * 0.42, 0, W * 0.8, 0); gr.addColorStop(0, 'rgba(20, 20, 90, 0)'); gr.addColorStop(1, 'rgba(20, 16, 80, .5)'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 3) c.lineTo(x, S4(x)); c.lineTo(W, H); c.closePath(); c.fill(); }
      /* ırmak */
      { const gr = c.createLinearGradient(0, H * 0.53, 0, H * 0.72); gr.addColorStop(0, '#d0f6ff'); gr.addColorStop(0.4, '#3fb4ee'); gr.addColorStop(1, '#0a4a9a'); c.fillStyle = gr; c.beginPath(); c.moveTo(W * 0.53, S4(W * 0.53) - 1 * B); c.bezierCurveTo(W * 0.44, H * 0.57, W * 0.62, H * 0.6, W * 0.4, H * 0.73); c.lineTo(W * 0.36, H * 0.8); c.lineTo(W * 0.66, H * 0.8); c.lineTo(W * 0.66, H * 0.73); c.bezierCurveTo(W * 0.74, H * 0.61, W * 0.54, H * 0.57, W * 0.56, S4(W * 0.56) - 1 * B); c.closePath(); c.fill(); }
      /* ak keçe ev */
      const ak = (x, y, w0, h0) => { const w = w0 * B, h = h0 * B; c.save(); c.translate(x, y); c.fillStyle = 'rgba(20, 50, 10, .3)'; c.beginPath(); c.ellipse(w * 0.4, 2 * B, w * 1.3, h * 0.12, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.45); c.quadraticCurveTo(-w * 0.9, -h * 0.95, 0, -h); c.quadraticCurveTo(w * 0.9, -h * 0.95, w, -h * 0.45); c.lineTo(w, 0); c.closePath(); const q = c.createLinearGradient(-w, 0, w, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(0.55, '#fff0d4'); q.addColorStop(1, '#c8a888'); c.fillStyle = q; c.fill(); c.fillStyle = '#d8382e'; c.fillRect(-w, -h * 0.5, 2 * w, h * 0.09); c.fillStyle = '#f2c14e'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-w * 0.86 + i * w * 0.286, -h * 0.455, h * 0.028, 0, 7); c.fill(); } c.fillStyle = '#a8461c'; c.fillRect(-w * 0.18, -h * 0.4, w * 0.36, h * 0.4); c.fillStyle = '#ffca62'; c.fillRect(-w * 0.12, -h * 0.35, w * 0.24, h * 0.35); c.restore(); };
      ak(W * 0.36, S4(W * 0.36) + 8 * B, 20, 27); ak(W * 0.08, S4(W * 0.08) + 12 * B, 26, 35); ak(W * 0.24, S4(W * 0.24) + 34 * B, 36, 48);
      cadir(W * 0.7, S4(W * 0.7) + 9 * B, 24, 17, -1); cadir(W * 0.93, S4(W * 0.93) + 14 * B, 28, 20, -1); cadir(W * 0.84, S4(W * 0.84) + 42 * B, 42, 28, -1);
      KOYU = '#2a1410'; insan(c, W * 0.4, S4(W * 0.4) + 34 * B, 1.3, false, -1); insan(c, W * 0.11, S4(W * 0.11) + 46 * B, 1.3, false, -1, true); otlayanAt(c, W * 0.06, S4(W * 0.06) + 60 * B, 1.6, -1); for (const t of [0.33, 0.37, 0.4]) koyun(c, W * t, S4(W * t) + 54 * B, 1.6, 1);
      KOYU = '#0c0820'; insan(c, W * 0.69, S4(W * 0.69) + 34 * B, 1.3, false, 1); at(c, W * 0.95, S4(W * 0.95) + 58 * B, 1.6, true, 1, 1); for (const t of [0.66, 0.7]) koyun(c, W * t, S4(W * t) + 58 * B, 1.6, 1);
      { const gr = c.createLinearGradient(0, H * 0.63, 0, H * 0.75); gr.addColorStop(0, 'rgba(6, 18, 30, 0)'); gr.addColorStop(1, 'rgba(6, 12, 28, .95)'); c.fillStyle = gr; c.fillRect(0, H * 0.63, W, H * 0.4); }
      sahin(W * 0.64, H * 0.3, 0.75, 'rgba(30, 20, 60, .9)');
      bitir(0.36);
    } else {
      /* Bugün: gün doğarken tepede ulu bir ağaç; dallarında yaşanan yerler kadar ışık yanar. */
      gok([[0, '#2a0f3e'], [0.3, '#7a1f56'], [0.56, '#d8483e'], [0.8, '#f8942c'], [1, '#ffe48a']], H * 0.5);
      yildiz(50, H * 0.16, 13);
      const gx = W * 0.5, gy = H * 0.44;
      gunes(gx, gy, 46, ['255, 236, 150', '255, 150, 60']);
      bulut(44, H * 0.12, H * 0.44, (t) => [`255, ${140 + 80 * t | 0}, ${130 - 50 * t | 0}`, 0.16 + 0.24 * t], 55);
      katman(sirt(H * 0.5, 60, 0.011, 12), '#d07a80', '#c46c7a'); pus(H * 0.42, H * 0.55, '255, 190, 120', 0.55);
      katman(sirt(H * 0.54, 44, 0.015, 22), '#8a4470', '#7a3a68'); pus(H * 0.5, H * 0.62, '255, 160, 110', 0.55);
      const tepe = (x) => H * 0.66 - 14 * B * fbm(x / B * 0.01 + 9, 3, 4) - 54 * B * Math.exp(-((x - W * 0.5) ** 2) / (2 * (120 * B) ** 2));
      katman(tepe, '#1c0f2c', '#08040f');
      /* uzakta belde: küçük evler ve minare */
      KOYU = '#150a24';
      for (const [t, s] of [[0.08, 0.5], [0.14, 0.42], [0.2, 0.5], [0.84, 0.5], [0.9, 0.42], [0.96, 0.5]]) ev(W * t, tepe(W * t) + 2 * B, s, '#150a24', '#150a24', true);
      minare(W * 0.17, tepe(W * 0.17) + 2 * B, 24, '#150a24', '#150a24');
      /* ağaç: gövde, dallar ve kökler */
      const tx = W * 0.5, ty = tepe(tx) + 6 * B, uclar = [];
      c.strokeStyle = '#0c0616'; c.fillStyle = '#0c0616';
      const dal = (x, y, a, L, w, d) => {
        const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L, kx = (x + x2) / 2 + Math.sin(a) * L * 0.12, ky2 = (y + y2) / 2 - Math.cos(a) * L * 0.12;
        c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(kx, ky2, x2, y2); c.stroke();
        if (d <= 0) { uclar.push([x2, y2]); return; }
        const n = d > 2 ? 3 : 2;
        for (let i = 0; i < n; i++) dal(x2, y2, a + (i - (n - 1) / 2) * (0.62 + 0.1 * hash(d, i + uclar.length)) + (hash(i, d + 3 * uclar.length) - 0.5) * 0.3, L * 0.68, w * 0.62, d - 1);
      };
      c.beginPath(); c.moveTo(tx - 13 * B, ty); c.quadraticCurveTo(tx - 6 * B, ty - 30 * B, tx - 7 * B, ty - 62 * B); c.lineTo(tx + 7 * B, ty - 62 * B); c.quadraticCurveTo(tx + 6 * B, ty - 30 * B, tx + 14 * B, ty); c.closePath(); c.fill();
      for (const a of [-2.5, -2.05, -1.57, -1.1, -0.65]) dal(tx, ty - 58 * B, a, 46 * B, 6.5 * B, 3);
      c.lineWidth = 3 * B; for (const [dx, dy] of [[-34, 9], [-18, 13], [20, 13], [36, 8]]) { c.beginPath(); c.moveTo(tx + Math.sign(dx) * 7 * B, ty - 3 * B); c.quadraticCurveTo(tx + dx * 0.6 * B, ty + 2 * B, tx + dx * B, ty + dy * B); c.stroke(); }
      /* yaprak kümeleri: güneşe karşı koyu, kenarları altın */
      for (let i = 0; i < uclar.length; i++) { const [x, y] = uclar[i]; c.beginPath(); c.arc(x, y, (7 + 5 * hash(i, 17)) * B, 0, 7); c.fillStyle = 'rgba(18, 8, 30, .82)'; c.fill(); }
      /* ışıklar: yaşanan her yer için bir fener */
      const n = sinirla(ek.n || 5, 3, 9), adim = Math.max(1, Math.floor(uclar.length / n));
      for (let i = 0; i < n; i++) { const [x, y] = uclar[(i * adim + 3) % uclar.length], r = RENKLER[i % RENKLER.length]; isilti(x, y, 24 * B, [[0, 'rgba(255, 244, 200, .95)'], [0.25, r], [1, 'rgba(255, 180, 80, 0)']]); c.beginPath(); c.arc(x, y, 4.2 * B, 0, 7); c.fillStyle = '#fff8e0'; c.fill(); c.lineWidth = 1.6 * B; c.strokeStyle = r; c.stroke(); }
      /* aile: tepede el ele */
      isikli((k) => { const yy = (x) => tepe(x) + 7 * B; let x = W * 0.2; for (const [s, kisa] of [[1.0, false], [0.95, false], [1, true], [1, true], [0.9, false]]) { insan(k, x, yy(x), s, false, 1, kisa); x += 13 * B; } x = W * 0.74; for (const [s, kisa] of [[0.95, false], [1, true], [1.0, false]]) { insan(k, x, yy(x), s, false, -1, kisa); x += 13 * B; } }, gx, gy, 300, '255, 180, 100', 0.5);
      otlar(240, 0.9, '#05030c', 141);
      kuslar([[0.22, 0.27, 1], [0.28, 0.255, 0.8], [0.76, 0.3, 0.8], [0.8, 0.285, 0.6]], 'rgba(40, 10, 40, .85)');
      bitir(0.5);
    }
    return { ates: atesYeri };
  }
  return { ciz };
})();
