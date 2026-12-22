/* Soyağacı (v41; v43'te maket görünümü): Bayat damgasına dokununca büyük bir pencerede açılır.
   · Kişiler şifreli kayıtlardır ("hb-sy-…"); fotoğraflar küçültülüp kaydın içinde saklanır, öbür cihazlara da gelir.
   · Ağaç üç boyutlu, düşük poligonlu bir makettir ve herkes kalıcı bir yerde durur: soyun en eski atası gövdenin
     tepesinde, her çift bir dalın ucunda yan yana, çocukları o daldan yukarı. Evlilikle gelen kişinin kendi ailesi
     yanına ayrı bir ağaç olarak dikilir ve altın bir dalla bağlanır. Kişiye dokununca düzen değişmez; bakış ona kayar
     ve kartı açılır (bilgiler, yakınlar, akraba ekleme). Yakınlaştıkça etiketler ayrıntılanır: fotoğraf → ad → tam
     ad ve yıllar. Bilgi girildikçe ağaç yapraklanır.
   · Zemin Şambayat (Besni, Adıyaman) çevresinin gerçek yükseklik haritasıdır: 20 km × 20 km, 27 × 27 nokta
     (Open-Meteo yükseklik servisi, Copernicus DEM GLO-90). Yükseklikler görünsün diye üç kat abartılır.
   Hiçbir kişi adı bu dosyada yazılı değildir; hepsi kullanıcının girdiği şifreli kayıtlardan gelir. */
window.AnahtarSoy = (() => {
  'use strict';
  const ON = 'hb-sy-';
  const $ = (id) => document.getElementById(id);
  const el = (etiket, sinif, metin) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; };
  const dugme = (sinif, metin, is) => { const b = el('button', sinif, metin); b.type = 'button'; b.addEventListener('click', is); return b; };
  const sinirla = (x, a, b) => Math.min(b, Math.max(a, x));
  const str = (x) => (typeof x === 'string' ? x.trim().slice(0, 120) : '');
  let api = null;

  // ---------------------------------------------------------------- zemin: Şambayat çevresi
  const IZGARA = 27, HUCRE = 34, ABARTI = 3; // 27 × 27 nokta; bir hücre ≈ 770 m
  /* kuzeyden güneye satır satır, batıdan doğuya metre; ortadaki nokta Şambayat (37,68441° K · 38,04676° D) */
  const YUKSEKLIK = '776,772,725,675,637,624,668,723,712,744,677,724,668,694,766,666,588,668,718,805,820,810,785,754,750,724,747,698,662,623,568,565,610,675,655,683,716,618,702,651,747,744,636,579,657,731,807,792,786,767,748,725,731,728,582,590,669,707,582,559,646,613,584,642,590,618,614,629,646,645,574,659,787,793,784,758,759,737,721,724,701,927,935,840,858,770,739,561,571,546,565,668,632,602,724,717,576,597,740,788,773,763,758,746,737,726,684,683,909,877,871,932,1028,1024,970,922,674,541,579,640,602,697,697,555,697,784,769,757,749,750,732,735,724,684,668,870,889,937,820,873,913,886,929,858,704,535,572,606,666,574,582,624,766,751,736,736,734,745,699,706,684,659,727,753,784,889,777,785,799,818,838,754,679,558,585,598,539,708,722,742,706,723,743,703,711,696,687,672,650,700,782,697,766,807,751,777,831,808,851,766,526,565,534,671,667,680,730,699,709,716,693,693,684,668,667,653,641,660,668,666,754,777,735,765,816,824,892,643,521,530,619,585,568,600,568,694,697,690,675,683,659,668,661,620,598,612,658,660,802,781,733,784,804,814,818,597,520,510,553,560,556,582,706,687,674,669,676,668,662,657,649,646,589,601,601,652,719,715,709,723,754,772,779,628,549,530,499,500,592,703,692,661,664,666,664,649,647,699,777,722,593,588,618,636,686,761,688,734,686,697,700,692,602,597,522,581,640,669,669,652,656,655,647,647,777,731,654,620,611,586,583,648,744,710,677,668,658,660,671,659,563,493,527,598,638,660,647,647,647,642,612,788,697,665,666,622,554,560,573,752,705,721,686,652,654,645,642,553,487,521,590,621,656,656,647,647,647,638,837,795,738,773,781,614,583,536,602,605,704,670,678,631,596,617,593,538,481,554,652,640,644,637,628,662,671,792,860,812,778,765,743,748,709,528,567,646,664,666,672,634,581,558,590,511,547,655,645,625,642,619,652,666,844,805,773,756,742,730,738,731,575,519,538,639,610,653,664,633,567,512,521,480,628,649,634,630,633,608,626,807,767,727,721,708,711,704,719,729,637,609,527,622,584,623,644,628,607,509,510,623,638,631,623,607,618,577,734,725,708,691,687,688,678,702,712,680,626,584,522,545,545,618,625,586,530,470,515,607,608,623,622,592,602,712,688,705,695,690,682,657,679,685,717,646,649,598,616,514,607,585,610,493,464,512,589,597,620,614,607,599,692,668,670,674,644,666,651,652,685,686,699,689,653,680,573,539,594,605,531,470,506,553,601,615,599,611,610,663,646,654,648,622,664,643,636,660,651,678,668,666,634,564,476,522,573,527,462,484,557,594,603,602,611,601,636,607,594,587,605,589,625,629,633,665,661,687,653,650,606,542,469,506,515,456,486,540,587,597,606,598,583,684,682,686,686,637,658,568,561,598,606,670,666,674,632,638,581,524,470,495,454,471,527,590,601,605,568,578,724,667,643,649,652,657,649,676,716,569,570,565,615,637,621,616,593,556,474,452,471,506,564,594,597,586,538,656,629,624,633,636,638,659,705,655,634,609,551,613,622,612,615,606,581,521,445,471,521,562,590,585,587,512,617,614,615,622,627,626,641,641,630,627,623,531,583,600,615,591,600,571,500,437,467,542,532,583,593,561,551'.split(',').map(Number);
  const METRE = (HUCRE / 770) * ABARTI; // bir metrenin sahnedeki karşılığı
  const ORTA_Y = YUKSEKLIK[(IZGARA * IZGARA - 1) / 2] || 650;
  const YARI = (IZGARA - 1) / 2;
  /* ızgara noktaları arasında yumuşak (Catmull-Rom) yükseklik, metre: arazi köşeli değil, kıvrımlı görünür */
  const cr = (a, b, e, d, t) => b + 0.5 * t * (e - a + t * (2 * a - 5 * b + 4 * e - d + t * (3 * (b - e) + d - a)));
  const ham = (s, k) => YUKSEKLIK[sinirla(s, 0, IZGARA - 1) * IZGARA + sinirla(k, 0, IZGARA - 1)];
  function metre(gs, gk) {
    const s0 = Math.floor(gs), k0 = Math.floor(gk), v = gs - s0, u = gk - k0;
    const satir = (s) => cr(ham(s, k0 - 1), ham(s, k0), ham(s, k0 + 1), ham(s, k0 + 2), u);
    return cr(satir(s0 - 1), satir(s0), satir(s0 + 1), satir(s0 + 2), v);
  }
  /* ---- arazi dokusu: yükseklik rengi, tarlalar, kayalık yamaçlar ve kuzeybatıdan vuran güneşle gölgelendirme.
     Bir kez üretilir; her karede bu doku, yükseklik ağının üzerine giydirilir. */
  const DOKU = 448, AG = 52; // doku 448 × 448 nokta; ağ 52 × 52 kare
  let ZEMIN = null; // { doku: Uint32Array (ABGR), y: ağ köşelerinin sahne yüksekliği }
  const sm = (a, b, x) => { const t = sinirla((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const kar = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function gurultu(x, y) {
    const x0 = Math.floor(x), y0 = Math.floor(y), u = x - x0, v = y - y0, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    return (kar(x0, y0) * (1 - a) + kar(x0 + 1, y0) * a) * (1 - b) + (kar(x0, y0 + 1) * (1 - a) + kar(x0 + 1, y0 + 1) * a) * b;
  }
  /* yüksekliğe göre renk: sulak vadi → ekili ova → bozkır → kayalık */
  const PALET = [[440, [66, 110, 62]], [540, [96, 134, 72]], [640, [144, 154, 88]], [740, [184, 168, 110]], [860, [166, 140, 102]], [1040, [142, 130, 120]]];
  const TARLA = [[92, 140, 66], [200, 184, 108], [152, 118, 82], [122, 158, 82]]; // yeşil ekin, anız, sürülmüş toprak, çayır
  /* 0.12.0 · ağacın altındaki gerçek Şambayat, ufka kadar uzanan ovada: KOY_R köyün yarıçapı, OVA arazinin büyütmesi */
  const KOY_R = 397.8, OVA = 4.2;
  const koyCizgi = (x, z) => (metre(YARI + z * 0.0021, YARI + x * 0.0021) - ORTA_Y) * 0.62; // köyün kendi eğimi (1 birim ≈ 1,5 m)
  function zeminYuk(x, z) {
    const r = Math.hypot(x, z), w = sm(KOY_R * 0.92, KOY_R * 1.9, r), g = HUCRE * OVA;
    const u = (metre(sinirla(YARI + z / g, 0, IZGARA - 1), sinirla(YARI + x / g, 0, IZGARA - 1)) - ORTA_Y) * METRE;
    return koyCizgi(x, z) * (1 - w) + w * (u * 1.5 + 60 * sm(700, 1500, r));
  }
  function zeminHazirla() {
    if (ZEMIN) return;
    damgaHazirla();
    const T = DOKU, N = T + 2, yuks = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) yuks[j * N + i] = metre((j - 1) / (T - 1) * (IZGARA - 1), (i - 1) / (T - 1) * (IZGARA - 1));
    /* Bayat damgası toprağa kakılmış bir mühür gibi dokuya işlenir */
    const mk = document.createElement('canvas'); mk.width = mk.height = T;
    const mc = mk.getContext('2d'), tx = (x) => (x / HUCRE + YARI) / (IZGARA - 1) * (T - 1), tz = (z) => (YARI - z / HUCRE) / (IZGARA - 1) * (T - 1);
    mc.fillStyle = '#fff';
    if (!window.SoyKoy) for (const parca of DAMGA) { mc.beginPath(); parca.forEach(([x, z], i) => (i ? mc.lineTo(tx(x), tz(z)) : mc.moveTo(tx(x), tz(z)))); mc.closePath(); mc.fill(); }
    const maske = mc.getImageData(0, 0, T, T).data, mas = (i, j) => (i < 0 || j < 0 || i >= T || j >= T ? 0 : maske[(j * T + i) * 4 + 3] / 255);
    const doku = new Uint32Array(T * T), hucreM = (IZGARA - 1) * 770 / (T - 1); // bir doku noktası kaç metre
    const yuksel = 0.62, Lx = -Math.cos(yuksel) * 0.7071, Ly = -Math.cos(yuksel) * 0.7071, Lz = Math.sin(yuksel); // güneş kuzeybatıda
    const ca = Math.cos(0.38), sa = Math.sin(0.38), kabart = ABARTI * 1.7;
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
      const o = (j + 1) * N + i + 1, m = yuks[o];
      const gx = (yuks[o + 1] - yuks[o - 1]) / (2 * hucreM), gy = (yuks[o + N] - yuks[o - N]) / (2 * hucreM), egim = Math.hypot(gx, gy);
      let p = PALET.length - 1;
      for (let q = 1; q < PALET.length; q++) if (m <= PALET[q][0]) { p = q; break; }
      const t = sinirla((m - PALET[p - 1][0]) / (PALET[p][0] - PALET[p - 1][0]), 0, 1), A = PALET[p - 1][1], B = PALET[p][1];
      let r = A[0] + (B[0] - A[0]) * t, g = A[1] + (B[1] - A[1]) * t, b = A[2] + (B[2] - A[2]) * t;
      /* düz ve alçak yerlerde tarla dokusu */
      const tarla = (1 - sm(0.04, 0.085, egim)) * (1 - sm(690, 780, m));
      if (tarla > 0.02) {
        const u = i / T * 74, v = j / T * 74, fu = u * ca - v * sa + gurultu(u * 0.33, v * 0.33) * 1.7, fv = u * sa + v * ca + gurultu(v * 0.33 + 9, u * 0.33) * 1.7;
        const h = kar(Math.floor(fu), Math.floor(fv)), tur = TARLA[h < 0.34 ? 0 : h < 0.6 ? 1 : h < 0.8 ? 2 : 3], k = tarla * 0.4;
        r += (tur[0] - r) * k; g += (tur[1] - g) * k; b += (tur[2] - b) * k;
      }
      const kaya = sm(0.12, 0.3, egim) * 0.72; // dik yamaç: çıplak kaya
      r += (128 - r) * kaya; g += (116 - g) * kaya; b += (106 - b) * kaya;
      const d = mas(i, j), d1 = mas(i - 2, j - 2), d2 = mas(i + 2, j + 2);
      if (d > 0 || d1 > 0 || d2 > 0) { const kab = 1 + (d2 - d1) * 0.3; r += (218 - r) * d * 0.62; g += (174 - g) * d * 0.62; b += (84 - b) * d * 0.62; r *= kab; g *= kab; b *= kab; }
      const nx = -gx * kabart, ny = -gy * kabart, isik = sinirla((nx * Lx + ny * Ly + Lz) / Math.hypot(nx, ny, 1) / Lz, 0.38, 1.5);
      const ton = (0.3 + 0.7 * isik) * (0.9 + (gurultu(i * 0.11, j * 0.11) * 0.5 + gurultu(i * 0.37 + 40, j * 0.37) * 0.3 + kar(i, j) * 0.2) * 0.2);
      const uzak = Math.hypot(i - T / 2, j - T / 2) / (T / 2) + (gurultu(i * 0.05, j * 0.05) - 0.5) * 0.05; // harita yuvarlak bir tepsi gibi durur, kenarı pusa karışır
      const alfa = Math.round(255 * (1 - sm(0.85, 0.99, uzak)));
      doku[j * T + i] = ((alfa << 24) | (sinirla(b * ton, 0, 255) << 16) | (sinirla(g * ton, 0, 255) << 8) | sinirla(r * ton, 0, 255)) >>> 0;
    }
    const y = new Float32Array((AG + 1) * (AG + 1));
    for (let s = 0; s <= AG; s++) for (let k = 0; k <= AG; k++) y[s * (AG + 1) + k] = zeminYuk((k / AG - 0.5) * (IZGARA - 1) * HUCRE * OVA, (s / AG - 0.5) * (IZGARA - 1) * HUCRE * OVA);
    ZEMIN = { doku, y };
  }

  // ---------------------------------------------------------------- Bayat damgası (zemindeki mühür)
  const DAMGA_D = 'M0 0C-26 0-48-10-60-28C-66-38-74-46-86-46C-94-46-102-44-108-50C-112-70-102-94-80-98C-66-101-54-98-46-90C-48-122-28-150-1-150C26-150 46-122 44-90C52-98 64-101 78-98C102-94 114-72 110-50C104-44 96-46 88-46C76-46 68-38 62-28C48-10 26 0 0 0Z';
  let DAMGA = null;
  function damgaHazirla() {
    if (DAMGA) return;
    const s = DAMGA_D.match(/-?\d+(?:\.\d+)?/g).map(Number);
    let x0 = s[0], y0 = s[1];
    const bas = [[x0, y0]];
    for (let i = 2; i + 5 < s.length; i += 6) {
      const [x1, y1, x2, y2, x3, y3] = s.slice(i, i + 6);
      for (let t = 1; t <= 5; t++) { const u = t / 5, v = 1 - u; bas.push([v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3, v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3]); }
      x0 = x3; y0 = y3;
    }
    const sap = [[-9, -4], [9, -4], [9, 60], [9, 126], [-9, 126], [-9, 60]];
    const D = 1.3; // damga ≈ 330 × 400 birim; baş kuzeye bakar
    DAMGA = [bas, sap].map((p) => p.map(([x, y]) => [x * D, -(y + 12) * D]));
  }

  // ---------------------------------------------------------------- kişiler
  let K = new Map();
  const gecerli = (x) => typeof x === 'string' && x.startsWith(ON);
  function oku(e) {
    try {
      const v = JSON.parse(e.notes);
      if (!v || v.sy !== 1) return null;
      const k = {
        id: e.id, ad: str(v.ad), soyad: str(v.soyad), c: v.c === 'e' || v.c === 'k' ? v.c : '', dt: str(v.dt), dy: str(v.dy), vt: str(v.vt), yer: str(v.yer), is: str(v.is),
        il: str(v.il), ilce: str(v.ilce), mah: str(v.mah), mezar: str(v.mezar), not: uzun(v.not),
        anne: gecerli(v.anne) ? v.anne : '', baba: gecerli(v.baba) ? v.baba : '', es: Array.isArray(v.es) ? v.es.filter(gecerli) : [], ben: v.ben === 1, an: v.an === 1,
        f: typeof v.f === 'string' && v.f.startsWith('data:image/jpeg;base64,') ? v.f : '',
      };
      /* v46: yaşadığı yer il ve ilçe olarak ayrı tutulur; eski kayıtta tek yazıdan ayrılır (yazı haritada aynen kullanılır) */
      if (k.il || k.ilce) k.yer = yerBirlestir(k.il, k.ilce);
      else if (k.yer) { const a = yerAyir(k.yer); if (a) { k.il = a.il; k.ilce = a.ilce; } else k.il = k.yer; }
      return k;
    } catch { return null; }
  }
  const uzun = (x) => (typeof x === 'string' ? x.trim().slice(0, 600) : '');
  const yerBirlestir = (il, ilce) => [ilce, il].filter(Boolean).join(', ');
  /* 0.10.0 · mahalle: "Erzene Mah.", "Erzene Mahallesi" ve "Erzene" aynı yazılır; ekranda "Erzene Mah." görünür */
  const mahSade = (s) => str(s).replace(/[\s,]*\b(mahallesi|mahalle|mah|mh)\.?$/i, '').trim();
  const mahYaz = (k) => (k.mah ? `${mahSade(k.mah)} Mah.` : '');
  function yukle() {
    K = new Map();
    if (!api || !api.acik()) return;
    for (const e of api.kayitlar()) { const k = oku(e); if (k) K.set(k.id, k); }
    for (const k of K.values()) { // kopuk bağlar gösterilmez (kayıt değişmez)
      if (!K.has(k.anne) || k.anne === k.id) k.anne = '';
      if (!K.has(k.baba) || k.baba === k.id) k.baba = '';
      k.es = k.es.filter((id) => K.has(id) && id !== k.id);
    }
    /* anne hanesinde erkek ya da baba hanesinde kadın duruyorsa (kişi yanlış düğmeyle eklenmiş ya da cinsiyeti sonradan
       girilmiş olabilir) haneler cinsiyete göre düzeltilir: akrabalık adları ve tablo buna göre kurulur */
    for (const k of K.values()) {
      const a = cinsi(K.get(k.anne)), b = cinsi(K.get(k.baba));
      if ((a === 'e' && b !== 'e') || (b === 'k' && a !== 'k')) [k.anne, k.baba] = [k.baba, k.anne];
    }
  }
  /* cinsiyet: yazılmışsa o; yazılmamışsa eşinin cinsiyetinden çıkarılır */
  function cinsi(x) {
    if (!x) return '';
    if (x.c) return x.c;
    const e = x.es.map((id) => K.get(id)).find((y) => y && y.c);
    return e ? (e.c === 'e' ? 'k' : 'e') : '';
  }
  const kayit = (k) => ({
    id: k.id, title: tamAd(k), username: '', password: '', url: '',
    notes: JSON.stringify({ sy: 1, ad: k.ad, soyad: k.soyad, c: k.c || undefined, dt: k.dt || undefined, dy: k.dy || undefined, vt: k.vt || undefined, yer: k.yer || undefined, il: k.il || undefined, ilce: k.ilce || undefined, mah: k.mah || undefined, mezar: k.mezar || undefined, not: k.not || undefined, is: k.is || undefined, anne: k.anne || undefined, baba: k.baba || undefined, es: k.es.length ? k.es : undefined, ben: k.ben ? 1 : undefined, an: k.an ? 1 : undefined, f: k.f || undefined }),
  });
  const tamAd = (k) => [k.ad, k.soyad].filter(Boolean).join(' ') || 'Adsız';
  const basHarf = (k) => ((k.ad[0] || '') + (k.soyad[0] || '')).toLocaleUpperCase('tr') || '?';
  const yil = (s) => { const m = /(\d{4})/.exec(s || ''); return m ? +m[1] : 0; };
  const gun = (s) => {
    const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec((s || '').trim());
    if (!m) return null;
    const d = new Date(+m[3], +m[2] - 1, +m[1]);
    return d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? d : null; // 31.02 gibi olmayan günler tarih sayılmaz
  };
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const iki = (n) => String(n).padStart(2, '0');
  /* v46: tarih her yerde aynı biçimde yazılır: gg.aa.yyyy (12.06.1987); yalnız yıl girilmişse yıl kalır */
  const tarihYaz = (s) => { const d = gun(s); return d ? `${iki(d.getDate())}.${iki(d.getMonth() + 1)}.${d.getFullYear()}` : (s || ''); };
  /* sesli okumada ay adıyla söylenir: 12 Haziran 1987 */
  const tarihSoz = (s) => { const d = gun(s); return d ? `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}` : (s || ''); };
  /* formda tarih: rakamlar yazıldıkça gg.aa.yyyy biçimine oturur; dört rakam yalnız yıl olarak kalır */
  function tarihBicimle(k, son) {
    let v = k.value;
    if (/[./\-\s]/.test(v)) v = v.replace(/[^\d./\-\s]/g, '').slice(0, 10);
    else { const r = v.replace(/\D/g, '').slice(0, 8); v = r.length > 4 ? `${r.slice(0, 2)}.${r.slice(2, 4)}.${r.slice(4)}` : r; }
    if (son) { const m = /^(\d{1,2})[./\-\s]+(\d{1,2})[./\-\s]+(\d{4})$/.exec(v.trim()); v = m ? `${iki(+m[1])}.${iki(+m[2])}.${m[3]}` : v.trim(); }
    if (k.value !== v) k.value = v;
  }
  const tarihGecerli = (s) => !s || /^\d{4}$/.test(s) || !!gun(s);
  /* yaş sırası: önce doğum yılı, aynı yılda ay ve gün; tarihi olmayan sona */
  const dogumNo = (k) => { const d = gun(k.dt); return d ? d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() : (yil(k.dt) || 9999) * 10000; };
  const yasSirasi = (a, b) => dogumNo(a) - dogumNo(b) || tamAd(a).localeCompare(tamAd(b), 'tr');
  const cocuklar = (id) => [...K.values()].filter((k) => k.anne === id || k.baba === id).sort(yasSirasi);
  /* v47 · kendinden sonra gelenler: çocuklar, torunlar, onların çocukları… kuşak kuşak (evlilikle gelenler sayılmaz) */
  let SOY = new Map();
  function sonrakiler(id) {
    if (SOY.has(id)) return SOY.get(id);
    const kat = [], gorulen = new Set([id]);
    let sira = [id];
    while (sira.length && kat.length < 40) {
      const yeni = [];
      for (const p of sira) for (const c of cocuklar(p)) if (!gorulen.has(c.id)) { gorulen.add(c.id); yeni.push(c); }
      if (!yeni.length) break;
      kat.push(yeni.sort(yasSirasi)); sira = yeni.map((c) => c.id);
    }
    const o = { kat, toplam: kat.reduce((s, x) => s + x.length, 0) };
    SOY.set(id, o);
    return o;
  }
  /* 0.6.0 · evlenip katılanlar: kendisinden sonra gelenlerin, bu soydan olmayan eşleri (gelinler, damatlar).
     Kişinin kendi eşi sayılmaz; soydan biriyle evli olan soydan biri (akraba evliliği) iki kez sayılmaz. */
  function katilanlar(id) {
    const o = sonrakiler(id);
    if (o.es) return o.es;
    const soy = new Set([id]), gor = new Set(), es = [];
    for (const L of o.kat) for (const x of L) soy.add(x.id);
    for (const L of o.kat) for (const x of L) for (const e of esler(x)) if (!soy.has(e.id) && !gor.has(e.id)) { gor.add(e.id); es.push(e); }
    o.es = es.sort(yasSirasi);
    return o.es;
  }
  /* 0.6.0 · soyadı değişince: soyadı babadan çocuğa geçer. Düzenlenen kişi erkekse, erkek soyundan gelenlerden soyadı
     boş ya da eski soyadıyla aynı olanlar yeni soyadını alır: oğullar ve onların çocukları; kızlardan eski soyadını
     taşıyanlar ve soyadı boş olup evli olmayanlar; eşlerden eski soyadıyla kayıtlı olanlar. Başka bir soyadı yazılmış
     kişiye ve onun koluna dokunulmaz; kızların çocukları babalarının soyadını taşıdığı için değişmez. */
  function soyadYay(k, yeni, cinsiyet) {
    const eski = k.soyad || '', L = [], gor = new Set([k.id]);
    if (!yeni || duz(yeni) === duz(eski)) return L;
    const erkek = (x, c) => { const c2 = c || cinsi(x); return c2 ? c2 === 'e' : [...K.values()].some((y) => y.baba === x.id); };
    const ayni = (x) => !!eski && duz(x.soyad) === duz(eski);
    if (!erkek(k, cinsiyet)) return L;
    const in_ = (p, derin) => {
      for (const e of esler(p)) if (!gor.has(e.id) && ayni(e)) { gor.add(e.id); L.push(e); }
      if (derin > 40) return;
      for (const c of cocuklar(p.id)) {
        if (gor.has(c.id) || c.baba !== p.id) continue;
        gor.add(c.id);
        const e = erkek(c), degisir = ayni(c) || (!c.soyad && (e || !c.es.length));
        if (degisir) L.push(c);
        if (e && (degisir || duz(c.soyad) === duz(yeni))) in_(c, derin + 1);
      }
    };
    in_(k, 0);
    return L;
  }
  const KAT_AD = ['Çocukları', 'Torunları', 'Torunlarının çocukları', 'Torunlarının torunları'], KAT_KISA = ['çocuk', 'torun', 'torun çocuğu', 'torunun torunu'];
  const katAdi = (i) => KAT_AD[i] || `${i + 1}. kuşaktan torunları`;
  const sonraOzet = (o) => o.kat.map((x, i) => `${x.length} ${KAT_KISA[i] || (i + 1) + '. kuşak torun'}`).join(', ');
  const kardesler = (k) => [...K.values()].filter((x) => x.id !== k.id && ((k.anne && x.anne === k.anne) || (k.baba && x.baba === k.baba))).sort(yasSirasi);
  const esler = (k) => k.es.map((id) => K.get(id)).filter(Boolean);
  /* v50 · bakış: anahtar rol verilen kişinin ağacı açıldığında tablo, maket ve yakınlıklar onun gözünden kurulur */
  let bakis = '';
  const asilBen = () => [...K.values()].find((k) => k.ben) || null;
  const ben = () => (bakis && K.get(bakis)) || asilBen();
  /* doluluk: ad, soyad, doğum tarihi, doğum yeri, yaşadığı yer (ya da vefat), iş, fotoğraf */
  const doluluk = (k) => [k.ad, k.soyad, k.dt, k.dy, k.yer || k.vt, k.is, k.f].filter(Boolean).length / 7;
  const yesillik = () => (K.size ? Math.round([...K.values()].reduce((s, k) => s + doluluk(k), 0) / K.size * 100) : 0);
  const yillar = (k) => { const d = yil(k.dt), v = yil(k.vt); return d && v ? `${d} – ${v}` : d ? String(d) : v ? `– ${v}` : ''; };

  // ---------------------------------------------------------------- akrabalık: bana göre yakınlık adı
  const esMi = (x, y) => x.es.includes(y.id) || y.es.includes(x.id);
  const kardesMi = (x, y) => x.id !== y.id && ((!!x.anne && x.anne === y.anne) || (!!x.baba && x.baba === y.baba));
  const cins = (x, e, kd, n) => { const c = cinsi(x); return c === 'e' ? e : c === 'k' ? kd : n; };
  const erkekMi = (x, hane) => { const c = cinsi(x); return c ? c === 'e' : hane; }; // cinsiyet bilinmiyorsa kayıtlı haneye bakılır
  /* Türkçe ekler: "Kuzenim" → "Kuzenimin", "kuzeni" → "kuzeninin", "Ali Örnek" → "Ali Örnek’in" */
  const sonUnlu = (s) => { const m = /[aeıioöuü](?=[^aeıioöuü]*$)/.exec(s.toLocaleLowerCase('tr')); return m ? m[0] : 'e'; };
  const unlu4 = (s) => { const u = sonUnlu(s); return 'aı'.includes(u) ? 'ı' : 'ei'.includes(u) ? 'i' : 'ou'.includes(u) ? 'u' : 'ü'; };
  const unluyleBiter = (s) => /[aeıioöuü]$/.test(s.toLocaleLowerCase('tr'));
  const ilgi = (s) => s + (unluyleBiter(s) ? 'n' : '') + unlu4(s) + 'n';
  const adIlgi = (ad) => ad + '’' + (unluyleBiter(ad) ? 'n' : '') + unlu4(ad) + 'n';
  /* k, b'nin nesi olur: [benim ağzımdan ("Dedem"), başkasının ağzından ("dedesi")]; bağ bulunamazsa null */
  const T = (m, s) => [m, s];
  function bagBul(b, k, derin) {
    if (!b || !k || b.id === k.id) return null;
    if (b.anne === k.id || b.baba === k.id) return erkekMi(k, b.baba === k.id) ? T('Babam', 'babası') : T('Annem', 'annesi');
    if (esMi(b, k)) return T('Eşim', 'eşi');
    if (k.anne === b.id || k.baba === b.id) return cins(k, T('Oğlum', 'oğlu'), T('Kızım', 'kızı'), T('Çocuğum', 'çocuğu'));
    if (kardesMi(b, k)) {
      const buyuk = yil(b.dt) && yil(k.dt) && dogumNo(k) < dogumNo(b);
      return buyuk ? cins(k, T('Ağabeyim', 'ağabeyi'), T('Ablam', 'ablası'), T('Kardeşim', 'kardeşi')) : T('Kardeşim', 'kardeşi');
    }
    for (const [p, hane] of [[K.get(b.baba), true], [K.get(b.anne), false]]) {
      if (!p) continue;
      const baba = erkekMi(p, hane); // baba tarafı mı, anne tarafı mı
      if (p.baba === k.id || p.anne === k.id) return erkekMi(k, p.baba === k.id) ? T('Dedem', 'dedesi') : baba ? T('Babaannem', 'babaannesi') : T('Anneannem', 'anneannesi');
      if (kardesMi(p, k)) return baba ? cins(k, T('Amcam', 'amcası'), T('Halam', 'halası'), T('Babamın kardeşi', 'babasının kardeşi')) : cins(k, T('Dayım', 'dayısı'), T('Teyzem', 'teyzesi'), T('Annemin kardeşi', 'annesinin kardeşi'));
      for (const s of kardesler(p)) {
        if (esMi(s, k)) return cins(k, T('Eniştem', 'eniştesi'), T('Yengem', 'yengesi'), T('Akrabam', 'akrabası'));
        if (k.anne === s.id || k.baba === s.id) return T('Kuzenim', 'kuzeni');
      }
      for (const g of [K.get(p.baba), K.get(p.anne)]) if (g && (g.baba === k.id || g.anne === k.id)) return erkekMi(k, g.baba === k.id) ? T('Büyük dedem', 'büyük dedesi') : T('Büyük ninem', 'büyük ninesi');
    }
    for (const c of cocuklar(b.id)) {
      if (k.anne === c.id || k.baba === c.id) return T('Torunum', 'torunu');
      if (esMi(c, k)) return cins(k, T('Damadım', 'damadı'), T('Gelinim', 'gelini'), T('Çocuğumun eşi', 'çocuğunun eşi'));
    }
    for (const s of kardesler(b)) {
      if (k.anne === s.id || k.baba === s.id) return T('Yeğenim', 'yeğeni');
      if (esMi(s, k)) return cins(k, T('Eniştem', 'eniştesi'), T('Yengem', 'yengesi'), T('Kardeşimin eşi', 'kardeşinin eşi'));
    }
    for (const e of esler(b)) {
      if (e.baba === k.id || e.anne === k.id) return erkekMi(k, e.baba === k.id) ? T('Kayınpederim', 'kayınpederi') : T('Kayınvalidem', 'kayınvalidesi');
      if (kardesMi(e, k)) return cins(k, T('Kayınbiraderim', 'kayınbiraderi'), cinsi(e) === 'k' ? T('Baldızım', 'baldızı') : cinsi(e) === 'e' ? T('Görümcem', 'görümcesi') : T('Eşimin kız kardeşi', 'eşinin kız kardeşi'), T('Eşimin kardeşi', 'eşinin kardeşi'));
      if (k.anne === e.id || k.baba === e.id) return T('Eşimin çocuğu', 'eşinin çocuğu');
      /* eşimin kardeşinin eşi: iki kız kardeşin kocaları bacanak, iki erkek kardeşin karıları elti */
      for (const s of kardesler(e)) if (esMi(s, k)) {
        if (cinsi(e) === 'k' && cinsi(s) === 'k' && cinsi(k) === 'e') return T('Bacanağım', 'bacanağı');
        if (cinsi(e) === 'e' && cinsi(s) === 'e' && cinsi(k) === 'k') return T('Eltim', 'eltisi');
      }
    }
    for (const c of cocuklar(b.id)) for (const e of esler(c)) if (e.anne === k.id || e.baba === k.id) return T('Dünürüm', 'dünürü');
    /* daha uzak kan bağı: en yakın ortak ataya kaçar kuşak uzaktalar */
    const yukari = (x) => { const m = new Map([[x.id, 0]]), kuyruk = [x]; while (kuyruk.length) { const y = kuyruk.shift(), d = m.get(y.id); if (d >= 9) continue; for (const p of [K.get(y.anne), K.get(y.baba)]) if (p && !m.has(p.id)) { m.set(p.id, d + 1); kuyruk.push(p); } } return m; };
    const ub = yukari(b), uk = yukari(k);
    let en = null;
    for (const [id, d1] of ub) { const d2 = uk.get(id); if (d2 != null && (!en || d1 + d2 < en[0] + en[1])) en = [d1, d2]; }
    if (en) {
      const [u, a] = en;
      if (u === 0) return a === 3 ? T('Torunumun çocuğu', 'torununun çocuğu') : T(`${a}. kuşaktan torunum`, `${a}. kuşaktan torunu`);
      if (a === 0) return T(`${u}. kuşaktan atam`, `${u}. kuşaktan atası`);
      if (u === 3 && a === 1) return T('Dedemin ya da ninemin kardeşi', 'dedesinin ya da ninesinin kardeşi');
      if (u === 1 && a === 3) return T('Kardeşimin torunu', 'kardeşinin torunu');
      if (u === 2 && a === 3) return T('Kuzenimin çocuğu', 'kuzeninin çocuğu');
      if (u === 3 && a === 2) return T('Annemin ya da babamın kuzeni', 'annesinin ya da babasının kuzeni');
      if (u === 3 && a === 3) return T('İkinci göbekten kuzenim', 'ikinci göbekten kuzeni');
      return T('Uzak akrabam', 'uzak akrabası');
    }
    /* evlilik üzerinden: bir akrabamın eşi ya da eşimin bir akrabası */
    if (!derin) {
      for (const e of esler(k)) { const r = e.id !== b.id ? bagBul(b, e, 1) : null; if (r) return T(`${ilgi(r[0])} eşi`, `${ilgi(r[1])} eşi`); }
      for (const e of esler(b)) { const r = e.id !== k.id ? bagBul(e, k, 1) : null; if (r) return T(`Eşimin ${r[1]}`, `eşinin ${r[1]}`); }
    }
    return null;
  }
  function yakinlik(k) {
    const b = ben();
    if (!b) return '';
    if (b.id === k.id) return 'Ben';
    const r = bagBul(b, k, 0);
    return r ? r[0] : '';
  }
  /* 0.12.0 · akrabalık adları ekranda büyük harfle başlar: "Ece Örnek, Ali Örnek’in Torunu" (a, b'nin nesi olur) */
  const buyukBas = (s) => (s ? s[0].toLocaleUpperCase('tr') + s.slice(1) : '');
  const iliskiYaz = (a, b) => { const r = bagBul(b, a, 0); return r ? `${tamAd(a)}, ${adIlgi(tamAd(b))} ${buyukBas(r[1])}` : ''; };
  const yasFark = (a, b) => { let y = b.getFullYear() - a.getFullYear(); if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) y--; return y; };
  /* kartta adın altında: "D. 12.03.1930 · Ö. 04.11.1998 · 68 yaşında"; kisa: yalnız yıllar (aile tablosu, kardeşler) */
  function omur(k, kisa) {
    const t = (x) => (kisa ? yil(x) || tarihYaz(x) : tarihYaz(x)), yas = yasi(k), L = [];
    if (k.dt) L.push(`D. ${t(k.dt)}`);
    if (k.vt) L.push(`Ö. ${t(k.vt)}`);
    if (!kisa && yas != null && yas >= 0) L.push(`${yas} yaşında`);
    return L.map((x) => x.replace(/ /g, '\u00a0')).join(' · ') || (kisa ? '' : 'Tarihler girilmemiş'); // satır yalnız parçaların arasından bölünür
  }
  /* yaş: tam tarih varsa gününe göre, yalnız yıl varsa yaklaşık */
  function yasi(k) {
    const d = gun(k.dt), y = yil(k.dt), v = gun(k.vt), vy = yil(k.vt);
    if (!y) return null;
    if (k.vt) return vy ? (d && v ? yasFark(d, v) : vy - y) : null;
    return d ? yasFark(d, new Date()) : new Date().getFullYear() - y;
  }

  // ---------------------------------------------------------------- koru: herkes tek bir kalıcı düzende durur
  /* Her çift bir dalın ucunda yan yana durur; çocukları o daldan yukarı dallanır. Bir soyun en eski atası gövdenin
     tepesindedir. Evlilikle gelen kişinin kendi ailesi kayıtlıysa yanına ayrı bir ağaç dikilir ve iki ağaç altın bir
     dalla (evlilik bağı) birleşir. Kişiye dokununca düzen değişmez; yalnızca bakış ona kayar. */
  const SY = 172, TH = 215, RXMIN = 108, YAY = 150, TAU = Math.PI * 2;
  let A = null;       // { G, grup, agaclar, kopru, kusak, enAz, kusakSayisi, E, ust }
  let KZ = 1, HK = 1; // haritanın yatay ve düşey büyütmesi: koru büyüdükçe harita da genişler
  /* arazi ağının (ekrandaki üçgenlerin) tam üstündeki yükseklik */
  function agY(x, z) {
    if (!ZEMIN) return 0;
    const hb = HUCRE * KZ * OVA, u = sinirla((x / hb + YARI) / (IZGARA - 1), 0, 1) * AG, v = sinirla((z / hb + YARI) / (IZGARA - 1), 0, 1) * AG;
    const k0 = Math.min(AG - 1, Math.floor(u)), s0 = Math.min(AG - 1, Math.floor(v)), fu = u - k0, fv = v - s0, N = AG + 1, y = ZEMIN.y;
    const a = y[s0 * N + k0], b = y[s0 * N + k0 + 1], c2 = y[(s0 + 1) * N + k0], d = y[(s0 + 1) * N + k0 + 1];
    return (fu + fv <= 1 ? a + (b - a) * fu + (c2 - a) * fv : d + (c2 - d) * (1 - fu) + (b - d) * (1 - fv)) * HK;
  }
  function gruplar(S, odak) {
    const var_ = (id) => !!id && K.has(id) && (!S || S.has(id)), al = (id) => (var_(id) ? K.get(id) : undefined);
    const hepsi = [...K.values()].filter((k) => var_(k.id)).sort(yasSirasi);
    if (!hepsi.length) return null;
    const b = (odak && var_(odak.id) ? odak : null) || hepsi[0];
    const cm = new Map();
    for (const k of hepsi) for (const p of new Set([k.anne, k.baba])) if (var_(p)) { if (!cm.has(p)) cm.set(p, []); cm.get(p).push(k); }
    const cocukOf = (id) => cm.get(id) || [];
    /* kan bağı: benim atalarım ve onların bütün torunları */
    const ata = new Set(), kan = new Set();
    const cik = (k) => { if (!k || ata.has(k.id)) return; ata.add(k.id); cik(al(k.anne)); cik(al(k.baba)); };
    cik(b);
    const in_ = (id) => { if (kan.has(id)) return; kan.add(id); for (const c of cocukOf(id)) in_(c.id); };
    for (const id of ata) in_(id);
    /* kuşak: ben 0; anne baba −1, çocuklar +1, eşler aynı kuşak */
    const kusak = new Map();
    const yay = (bas) => {
      const kuyruk = [bas]; kusak.set(bas.id, 0);
      while (kuyruk.length) {
        const k = kuyruk.shift(), n = kusak.get(k.id);
        const git = (x, m) => { if (x && !kusak.has(x.id)) { kusak.set(x.id, m); kuyruk.push(x); } };
        git(al(k.anne), n - 1); git(al(k.baba), n - 1);
        for (const e of esler(k).filter((e) => var_(e.id))) git(e, n);
        for (const c of cocukOf(k.id)) git(c, n + 1);
      }
    };
    yay(b);
    for (const k of hepsi) if (!kusak.has(k.id)) yay(k);
    let enAz = Infinity, enCok = -Infinity;
    for (const n of kusak.values()) { enAz = Math.min(enAz, n); enCok = Math.max(enCok, n); }
    /* çiftler: eşler ve ortak çocuğu olan anne babalar */
    const cift = new Map();
    const ciftEkle = (x, y) => { if (!var_(x) || !var_(y) || x === y) return; const a = x < y ? x + '|' + y : y + '|' + x; if (!cift.has(a)) cift.set(a, [al(x), al(y)]); };
    for (const k of hepsi) { for (const e of k.es) ciftEkle(k.id, e); if (k.anne && k.baba) ciftEkle(k.anne, k.baba); }
    const ebeveynli = (k) => !!(al(k.anne) || al(k.baba));
    /* çiftte dalın sahibi: kan bağı olan; ikisi de öyleyse ya da hiçbiri değilse erkek tarafı, sonra ana babası kayıtlı olan */
    const sahip = (x, y) => {
      const kx = kan.has(x.id), ky = kan.has(y.id);
      if (kx !== ky) return kx ? x : y;
      const ex = ebeveynli(x), ey = ebeveynli(y);
      if (!kx && ex !== ey) return ex ? x : y;
      if (x.c !== y.c) { if (x.c === 'e') return x; if (y.c === 'e') return y; }
      if (ex !== ey) return ex ? x : y;
      return yasSirasi(x, y) <= 0 ? x : y;
    };
    const konuk = new Map(); // dalın konuğu -> yanında durduğu kişi
    const kokBul = (id) => { let n = 0; while (konuk.has(id) && n++ < 60) id = konuk.get(id); return id; };
    const ciftler = [...cift.values()].sort((p, q) => Number(kan.has(q[0].id) || kan.has(q[1].id)) - Number(kan.has(p[0].id) || kan.has(p[1].id)));
    for (const [x, y] of ciftler) {
      let h = sahip(x, y), g = h === x ? y : x;
      if (konuk.has(g.id)) { if (konuk.has(h.id) || kan.has(h.id)) continue; [h, g] = [g, h]; }
      if (kokBul(h.id) === g.id) continue;
      konuk.set(g.id, h.id);
    }
    /* dal grupları: dalın sahibi ve yanındakiler */
    const yanlar = new Map();
    for (const [g, h] of konuk) { if (!yanlar.has(h)) yanlar.set(h, []); yanlar.get(h).push(g); }
    const G = [], grup = new Map();
    const grupAc = (k) => {
      const no = G.length, kisiler = [];
      const gez = (id) => { if (grup.has(id)) return; grup.set(id, no); kisiler.push(id); for (const x of yanlar.get(id) || []) gez(x); };
      gez(k.id);
      G.push({ no, kisiler, capa: k.id, ust: -1, cocuk: [], d: 0, a: 0, agac: -1, pos: [0, 0, 0] });
    };
    for (const k of hepsi) if (!konuk.has(k.id)) grupAc(k);
    for (const k of hepsi) if (!grup.has(k.id)) grupAc(k);
    /* çiftte hep aynı düzen: erkek solda, kadın sağda (dal yine soyun çocuğuna iner) */
    for (const g of G) if (g.kisiler.length === 2 && al(g.kisiler[0]).c === 'k' && al(g.kisiler[1]).c === 'e') g.kisiler.reverse();
    for (const g of G) {
      const k = al(g.capa);
      for (const x of [al(k.baba), al(k.anne)]) if (x && grup.get(x.id) !== g.no) { g.ust = grup.get(x.id); break; }
    }
    for (const g of G) { let u = g.ust, n = 0; while (u >= 0 && n++ <= G.length) { if (u === g.no) { g.ust = -1; break; } u = G[u].ust; } } // bozuk veride döngü olmasın
    for (const g of G) if (g.ust >= 0) G[g.ust].cocuk.push(g.no);
    for (const g of G) g.cocuk.sort((x, y) => yasSirasi(al(G[x].capa), al(G[y].capa)));
    /* evlilik bağları: dala konuk gelen kişinin kendi ana babasının dalından uzanır */
    const kopru = [];
    for (const g of G) for (const id of g.kisiler) {
      const k = al(id);
      for (const x of [al(k.baba), al(k.anne)]) {
        if (!x) continue;
        const pg = grup.get(x.id);
        if (pg === g.no || (id === g.capa && pg === g.ust)) continue;
        if (!kopru.some((q) => q.kimden === pg && q.kisi === id)) kopru.push({ kimden: pg, kime: g.no, kisi: id });
      }
    }
    return { G, grup, kopru, kusak, enAz, enCok, kan };
  }
  /* 0.15.0 · anahtar kişinin kendi ağacı: ortada kişi; bir yanda babasının, öbür yanda annesinin soyu. Yukarıya bütün
     ataları, aşağıya o atalardan gelen herkes ve eşleri alınır. Her kişi bir kez yer alır. */
  let TARAF = null; // { p, es, cocuk, kardes, baba, anne, uye } · baba/anne: { id, kardes, ek, baba, anne }
  function tarafKur(p) {
    const uye = new Set(), ata = new Set(), x = (id) => K.get(id);
    const cik = (k) => { if (!k || ata.has(k.id)) return; ata.add(k.id); cik(x(k.baba)); cik(x(k.anne)); };
    cik(p); uye.add(p.id);
    const eslik = (k) => { // eşleri ve ortak çocuğu olanlar
      const L = [...esler(k)];
      for (const c of cocuklar(k.id)) { const o = x(c.anne === k.id ? c.baba : c.anne); if (o && o.id !== k.id && !L.includes(o)) L.push(o); }
      return L.filter((e) => !uye.has(e.id) && !ata.has(e.id)).map((e) => { uye.add(e.id); return e.id; });
    };
    const birim = (k) => {
      uye.add(k.id);
      const es = eslik(k);
      return { ids: [k.id, ...es], c: cocuklar(k.id).filter((c) => !ata.has(c.id)).map((c) => (uye.has(c.id) ? null : birim(c))).filter(Boolean) };
    };
    const ben2 = birim(p);
    const kardesleri = (k) => {
      const L = new Map();
      for (const e of [x(k.baba), x(k.anne)]) if (e) for (const c of cocuklar(e.id)) if (c.id !== k.id && !ata.has(c.id)) L.set(c.id, c);
      return [...L.values()].sort(yasSirasi).map((c) => (uye.has(c.id) ? null : birim(c))).filter(Boolean);
    };
    const kardes = kardesleri(p);
    const yukari = (k) => {
      if (!k || uye.has(k.id)) return null;
      uye.add(k.id);
      const ek = eslik(k);
      return { id: k.id, ek, kardes: kardesleri(k), baba: yukari(x(k.baba)), anne: yukari(x(k.anne)) };
    };
    return { p: p.id, birim: ben2, kardes, baba: yukari(x(p.baba)), anne: yukari(x(p.anne)), uye };
  }
  const agacta = (id) => !TARAF || TARAF.uye.has(id); // açık olan ağaçta mı
  /* 0.15.0 · Ata: bana (ya da anahtar kişiye) kan bağı olanlar · Diğer: evlilikle gelenler ve onların ailesi */
  const atadan = (k) => !!A && A.kan.has(k.id);
  function kur() {
    A = null; KZ = 1; HK = 1; RENK = new Map(); SOY = new Map();
    TARAF = bakis && K.has(bakis) ? tarafKur(K.get(bakis)) : null;
    const o = gruplar(TARAF ? TARAF.uye : null, ben());
    if (!o) return;
    const { G, grup, kopru, kusak, enAz, enCok } = o, b = ben() || K.get(G[0].capa);
    /* ağaçlar: kök gövdenin tepesinde; her kuşak bir halka dışarıda ve bir kat yukarıda */
    const agaclar = [];
    for (const g of G) {
      if (g.ust >= 0) continue;
      const agir = new Map();
      const say = (n) => { const alt = G[n].cocuk.reduce((s, c) => s + say(c), 0), w = alt || 1 + (G[n].kisiler.length - 1) * 0.5; agir.set(n, w); return w; };
      say(g.no);
      let maxD = 0, adet = 0;
      const no = agaclar.length;
      const yer = (n, d, a0, a1) => {
        const x = G[n];
        x.agac = no; x.d = d; x.a = (a0 + a1) / 2; maxD = Math.max(maxD, d); adet += x.kisiler.length;
        let a = a0;
        for (const c of x.cocuk) { const pay = (a1 - a0) * agir.get(c) / agir.get(n); yer(c, d + 1, a, a + pay); a += pay; }
      };
      yer(g.no, 0, 0, TAU);
      const RX = Math.max(RXMIN, agir.get(g.no) * YAY / (TAU * Math.max(1, maxD)));
      agaclar.push({ kok: g.no, maxD, RX, R: Math.max(150, RX * maxD + 85), adet, x: 0, y: 0, z: 0 });
    }
    const yerel = (g) => { const t = agaclar[g.agac]; return [Math.sin(g.a) * g.d * t.RX, Math.cos(g.a) * g.d * t.RX]; };
    const ana = G[grup.get(b.id)].agac, konan = [ana];
    let sayac = 0;
    for (const i of agaclar.map((_, n) => n).filter((n) => n !== ana).sort((p, q) => agaclar[q].adet - agaclar[p].adet)) {
      const t = agaclar[i];
      let a0 = null; // evlilik bağıyla bağlı olduğu dalın yönüne dikilir
      for (const q of kopru) {
        const x = G[q.kimden], y = G[q.kime], obur = x.agac === i ? y : y.agac === i ? x : null;
        if (!obur || obur.agac === i || !konan.includes(obur.agac)) continue;
        const o = agaclar[obur.agac], [lx, lz] = yerel(obur), wx = o.x + lx, wz = o.z + lz;
        if (Math.hypot(wx, wz) > 20) { a0 = Math.atan2(wx, wz); break; }
      }
      if (a0 == null) a0 = 2.2 + sayac++ * 2.4;
      let kondu = false;
      for (let halka = 0; halka < 14 && !kondu; halka++) for (let s = 0; s < 18 && !kondu; s++) {
        const a = a0 + (s % 2 ? 1 : -1) * Math.ceil(s / 2) * 0.35, r = agaclar[ana].R + t.R + 24 + halka * 130;
        const x = Math.sin(a) * r, z = Math.cos(a) * r;
        if (konan.every((j) => Math.hypot(agaclar[j].x - x, agaclar[j].z - z) >= agaclar[j].R + t.R + 20)) { t.x = x; t.z = z; kondu = true; }
      }
      if (!kondu) { const r = agaclar[ana].R + t.R + 24 + (14 + konan.length) * 130; t.x = Math.sin(a0) * r; t.z = Math.cos(a0) * r; } // yer bulunamazsa en dışa
      konan.push(i);
    }
    /* koru haritanın ortasına alınır; bakış haritaya değil, dalların kapladığı alana göre ayarlanır */
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const g of G) { const t = agaclar[g.agac], [lx, lz] = yerel(g); x0 = Math.min(x0, t.x + lx); x1 = Math.max(x1, t.x + lx); z0 = Math.min(z0, t.z + lz); z1 = Math.max(z1, t.z + lz); }
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    for (const t of agaclar) { t.x -= mx; t.z -= mz; }
    let E = 0;
    for (const g of G) { const t = agaclar[g.agac], [lx, lz] = yerel(g); E = Math.max(E, Math.hypot(t.x + lx, t.z + lz)); }
    E = Math.max(150, E + 70);
    KZ = Math.max(1, (E + 110) / 398); HK = Math.sqrt(KZ);
    for (const t of agaclar) t.y = agY(t.x, t.z);
    let ust = 0;
    for (const g of G) { const t = agaclar[g.agac], [lx, lz] = yerel(g); g.pos = [t.x + lx, t.y + TH + g.d * SY, t.z + lz]; ust = Math.max(ust, g.pos[1]); }
    /* dal bir ailedir, yaprak bir çocuk: kendi ailesi (eşi, çocuğu) olmayan çocuk, ana babasının dalında bir yapraktır;
       ailesi olan çocuk ise o daldan çıkan yeni bir daldır. Yaprak dalın ucuna yakın durur. */
    for (const g of G) {
      g.yaprak = g.ust >= 0 && g.kisiler.length === 1 && !g.cocuk.length;
      if (g.yaprak) { const P = G[g.ust].pos, C = g.pos; g.pos = [P[0] + (C[0] - P[0]) * 0.64, P[1] + SY * 0.52, P[2] + (C[2] - P[2]) * 0.64]; }
    }
    A = { G, grup, agaclar, kopru, kusak, enAz, kan: o.kan, kusakSayisi: enCok - enAz + 1, E, ust: ust + 95 };
    aileRenkle();
  }
  /* v46 · çekirdek aile renkleri: anne, baba ve çocukları aynı rengin tonlarını taşır. Kendi ailesini kuran çocuk iki
     ailenin de üyesidir: kutusu, geldiği ailenin renginden kurduğu ailenin rengine geçer. Renkler Bayat renkleridir. */
  const AILE_R = ['#c8322b', '#17969a', '#d9861e', '#2f5fd0', '#c79a12', '#3f8a3f', '#8a4f9e'];
  let RENK = new Map(); // kişi -> { ust, alt }: geldiği ve kurduğu ailenin renk sırası (yoksa -1)
  const karis = (h, t) => 'rgb(' + [1, 3, 5].map((i) => { const x = parseInt(h.slice(i, i + 2), 16); return Math.round(x + (255 - x) * t); }).join(',') + ')';
  function aileRenkle() {
    RENK = new Map();
    if (!A) return;
    const { G, kopru } = A, N = AILE_R.length, no = new Map();
    const aile = (g) => g.cocuk.length > 0 || g.kisiler.length > 1 || kopru.some((q) => q.kimden === g.no);
    /* v47: her aileye, ana babasının renginden farklı ve o ana dek en az kullanılmış renk verilir:
       yedi aileye kadar herkesin rengi ayrıdır (çekirdek aile kutuları birbirine karışmaz) */
    const say = new Array(N).fill(0);
    const renkSec = (yasak, tercih) => { let en = -1; for (let i = 0; i < N; i++) { const c = (tercih + i) % N; if (c !== yasak && (en < 0 || say[c] < say[en])) en = c; } say[en]++; return en; };
    const gez = (g, renk) => {
      no.set(g.no, renk);
      let j = 0;
      for (const c of g.cocuk) { const x = G[c]; if (aile(x)) gez(x, renkSec(renk, (renk + 1 + (j++ % (N - 1))) % N)); }
    };
    G.filter((g) => g.ust < 0).forEach((g, i) => gez(g, aile(g) ? renkSec(-1, (i * 3) % N) : (i * 3) % N));
    for (const g of G) for (const id of g.kisiler) {
      let alt = no.has(g.no) ? no.get(g.no) : -1, ust = -1;
      if (id === g.capa && g.ust >= 0) ust = no.get(G[g.ust].no);
      else { const q = kopru.find((x) => x.kisi === id); if (q && no.has(q.kimden)) ust = no.get(q.kimden); }
      if (alt < 0 && ust < 0) alt = 0;
      RENK.set(id, { ust: ust == null ? -1 : ust, alt });
    }
  }
  const aileRengi = (id) => { const r = RENK.get(id); return r ? AILE_R[r.alt >= 0 ? r.alt : r.ust] : ''; };
  /* kutunun rengi: üstte geldiği aile, altta kurduğu aile; yalnız birine bağlıysa o rengin iki tonu */
  function renkVer(e, id) {
    const r = RENK.get(id);
    if (!r) return;
    const ust = AILE_R[r.ust >= 0 ? r.ust : r.alt], alt = AILE_R[r.alt >= 0 ? r.alt : r.ust];
    e.classList.add('renkli');
    e.style.setProperty('--ra', karis(ust, r.alt >= 0 && r.ust >= 0 ? 0.7 : 0.86));
    e.style.setProperty('--rb', karis(alt, r.alt >= 0 ? 0.6 : 0.74));
    e.style.setProperty('--rc', alt);
  }
  const renkNo = (k) => (A && A.kusak.has(k.id) ? (A.kusak.get(k.id) - A.enAz) % 6 : 0);
  const kusakNo = (k) => (A && A.kusak.has(k.id) ? A.kusak.get(k.id) - A.enAz + 1 : 1);

  // ---------------------------------------------------------------- sahne: düşük poligonlu maket (WebGL)
  const rk = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const KABUK = rk('#6a3d1f'), BAG = rk('#d9a93e');
  const KUSAK_R = ['#c8553d', '#d4912a', '#4f9a3c', '#2a8a92', '#4b62b0', '#8a4f9e'].map(rk);
  const koyu = () => document.documentElement.dataset.tema === 'koyu';
  const tohum = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; };
  let KATI = [], SAYDAM = [];
  /* ic: cismin içindeki bir nokta; yüzeyin dışa baktığı yön ona göre bulunur (düz gölgeleme) */
  function ucgen(a, b, c, r, ic) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const n = Math.hypot(nx, ny, nz) || 1;
    nx /= n; ny /= n; nz /= n;
    if (ic && nx * (a[0] - ic[0]) + ny * (a[1] - ic[1]) + nz * (a[2] - ic[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
    KATI.push(a[0], a[1], a[2], nx, ny, nz, r[0], r[1], r[2], b[0], b[1], b[2], nx, ny, nz, r[0], r[1], r[2], c[0], c[1], c[2], nx, ny, nz, r[0], r[1], r[2]);
  }
  const dortgen = (a, b, c, d, r, ic) => { ucgen(a, b, c, r, ic); ucgen(a, c, d, r, ic); };
  const sUcgen = (a, b, c, ra, rb, rc) => { SAYDAM.push(a[0], a[1], a[2], ra[0], ra[1], ra[2], ra[3], b[0], b[1], b[2], rb[0], rb[1], rb[2], rb[3], c[0], c[1], c[2], rc[0], rc[1], rc[2], rc[3]); };
  /* eğri boyunca incelen dal */
  function tup(P0, P1, P2, P3, w0, w1, renk, N, M) {
    const nokta = (t) => { const u = 1 - t, o = []; for (let i = 0; i < 3; i++) o.push(u * u * u * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t * t * t * P3[i]); return o; };
    let once = null, onceC = null, bx = 1, by = 0, bz = 0;
    for (let i = 0; i <= N; i++) {
      const t = i / N, C = nokta(t), C1 = nokta(Math.max(0, t - 0.02)), C2 = nokta(Math.min(1, t + 0.02));
      let tx = C2[0] - C1[0], ty = C2[1] - C1[1], tz = C2[2] - C1[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;
      /* yan yön bir önceki halkadan taşınır: dal burulmaz */
      let d = bx * tx + by * ty + bz * tz;
      bx -= tx * d; by -= ty * d; bz -= tz * d;
      let bl = Math.hypot(bx, by, bz);
      if (bl < 1e-4) { bx = Math.abs(ty) > 0.9 ? 1 : 0; by = Math.abs(ty) > 0.9 ? 0 : 1; bz = 0; d = bx * tx + by * ty + bz * tz; bx -= tx * d; by -= ty * d; bz -= tz * d; bl = Math.hypot(bx, by, bz) || 1; }
      bx /= bl; by /= bl; bz /= bl;
      const cx = by * tz - bz * ty, cy = bz * tx - bx * tz, cz = bx * ty - by * tx, w = w0 + (w1 - w0) * t, halka = [];
      for (let j = 0; j < M; j++) { const a = j / M * TAU, co = Math.cos(a) * w, si = Math.sin(a) * w; halka.push([C[0] + bx * co + cx * si, C[1] + by * co + cy * si, C[2] + bz * co + cz * si]); }
      if (once) for (let j = 0; j < M; j++) { const j2 = (j + 1) % M; dortgen(once[j], once[j2], halka[j2], halka[j], renk, onceC); }
      once = halka; onceC = C;
    }
  }
  function koni(m, y0, y1, r0, r1, n, renk) {
    for (let j = 0; j < n; j++) {
      const a0 = j / n * TAU, a1 = (j + 1) / n * TAU, s0 = Math.sin(a0), c0 = Math.cos(a0), s1 = Math.sin(a1), c1 = Math.cos(a1);
      dortgen([m[0] + s0 * r0, y0, m[2] + c0 * r0], [m[0] + s1 * r0, y0, m[2] + c1 * r0], [m[0] + s1 * r1, y1, m[2] + c1 * r1], [m[0] + s0 * r1, y1, m[2] + c0 * r1], renk, [m[0], (y0 + y1) / 2, m[2]]);
    }
  }
  /* v48: yaprak çizen yardımcılar kaldırıldı (ağaç yapraksız) */
  /* zemine serilen halka (kuşak çizgisi) ve yumuşak gölge */
  function halka(cx, cz, r, w, renk, alfa) {
    const n = Math.max(48, Math.round(r / 5)), R4 = [renk[0], renk[1], renk[2], alfa];
    let o = null;
    for (let j = 0; j <= n; j++) {
      const a = j / n * TAU, s = Math.sin(a), c2 = Math.cos(a);
      const ic = [cx + s * (r - w), 0, cz + c2 * (r - w)], dis = [cx + s * (r + w), 0, cz + c2 * (r + w)];
      ic[1] = agY(ic[0], ic[2]) + 2.6; dis[1] = agY(dis[0], dis[2]) + 2.6;
      if (o) { sUcgen(o[0], o[1], dis, R4, R4, R4); sUcgen(o[0], dis, ic, R4, R4, R4); }
      o = [ic, dis];
    }
  }
  function golge(cx, cz, r) {
    const n = 36, m = [cx, agY(cx, cz) + 1.6, cz], koyuR = [0.05, 0.09, 0.05, 0.3], ortaR = [0.05, 0.09, 0.05, 0.2], bos = [0.05, 0.09, 0.05, 0];
    let o = null;
    for (let j = 0; j <= n; j++) {
      const a = j / n * TAU, s = Math.sin(a), c2 = Math.cos(a);
      const p = [cx + s * r * 0.5, 0, cz + c2 * r * 0.5], q = [cx + s * r, 0, cz + c2 * r];
      p[1] = agY(p[0], p[2]) + 1.6; q[1] = agY(q[0], q[2]) + 1.6;
      if (o) { sUcgen(m, o[0], p, koyuR, ortaR, ortaR); sUcgen(o[0], o[1], q, ortaR, bos, bos); sUcgen(o[0], q, p, ortaR, bos, ortaR); }
      o = [p, q];
    }
  }

  /* 0.14.0 · telefonun belleği: aynı anda yalnız açık görünümün tuvali durur. "Hafif çizim" seçiliyse (ya da uygulama telefonda
     beklenmedik biçimde kapandıysa kendiliğinden) 3B ve harita daha az ayrıntıyla çizilir. */
  const PARMAKLI = window.matchMedia('(pointer: coarse)').matches;
  let HAFIF = false;
  try { HAFIF = localStorage.getItem('soyagacim-hafif') === '1'; } catch { /* okunamıyor */ }
  const oran3b = () => Math.min(HAFIF ? 1.1 : PARMAKLI ? 1.6 : 2, window.devicePixelRatio || 1);
  const USTLER = ['dlg-soy-kisi', 'dlg-soy-hizli', 'dlg-soy-toplu', 'dlg-soy-sil', 'dlg-soy-ayar', 'dlg-soy-hikaye', 'dlg-sa-parola', 'dlg-sa-esit'].map($);
  const ortulu = () => USTLER.some((d) => d.open); // üstte pencere varken arkadaki ağaç boşuna çizilmez
  let gl = null, PR = null, TB = null, kayip = false, hazir = false, kirli = true;
  let tuval = null, W = 0, H = 0, adetKati = 0, adetSaydam = 0;
  const FOV = 36 * Math.PI / 180;
  const VS_K = 'attribute vec3 aK;attribute vec3 aN;attribute vec3 aR;uniform mat4 uM;uniform vec2 uKay;uniform vec3 uGunes;uniform vec3 uGunesR;uniform vec3 uGok;uniform vec3 uYer;varying vec3 vR;void main(){float d=max(dot(aN,uGunes),0.);vR=aR*(mix(uYer,uGok,aN.y*.5+.5)+uGunesR*d);vec4 p=uM*vec4(aK,1.);p.xy+=uKay*p.w;gl_Position=p;}';
  const FS_K = 'precision mediump float;varying vec3 vR;void main(){gl_FragColor=vec4(vR,1.);}';
  const VS_S = 'attribute vec3 aK;attribute vec4 aR;uniform mat4 uM;uniform vec2 uKay;varying vec4 vR;void main(){vR=aR;vec4 p=uM*vec4(aK,1.);p.xy+=uKay*p.w;gl_Position=p;}';
  const FS_S = 'precision mediump float;varying vec4 vR;void main(){gl_FragColor=vR;}';
  const VS_Z = 'attribute vec3 aK;attribute vec2 aUv;uniform mat4 uM;uniform vec2 uKay;uniform float uKoyR;varying vec2 vUv;varying vec2 vKoy;void main(){vUv=aUv;vKoy=aK.xz/(2.*uKoyR)+.5;vec4 p=uM*vec4(aK,1.);p.xy+=uKay*p.w;gl_Position=p;}';
  const FS_Z = 'precision mediump float;uniform sampler2D uDoku;uniform sampler2D uKoy;uniform sampler2D uTarla;uniform vec2 uTar;uniform vec3 uTon;uniform vec3 uPus;uniform vec4 uAyar;varying vec2 vUv;varying vec2 vKoy;void main(){vec2 d=vUv-.5;if(length(d)>uAyar.x)discard;float k=length(vKoy-.5);vec3 c=texture2D(uDoku,vUv).rgb;float l=dot(c,vec3(.36,.5,.14));c=mix(c,texture2D(uTarla,vKoy*uTar.y).rgb*(l*1.5+.28),uTar.x*smoothstep(.16,.34,l));c=mix(c,texture2D(uKoy,clamp(vKoy,0.,1.)).rgb,uAyar.w*(1.-smoothstep(uAyar.y,.5,k)));c*=uTon;c=mix(c,uPus,smoothstep(uAyar.z*.45,uAyar.z,k));gl_FragColor=vec4(c,1.);}';
  function glKur() {
    gl = null;
    try { gl = tuval.getContext('webgl', { antialias: !HAFIF, alpha: true }) || tuval.getContext('experimental-webgl', { antialias: !HAFIF, alpha: true }); } catch { gl = null; }
    if (!gl) return;
    try {
      const derle = (tur, kod) => { const s = gl.createShader(tur); gl.shaderSource(s, kod); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('gölgelendirici'); return s; };
      const program = (vs, fs, adlar) => {
        const p = gl.createProgram();
        gl.attachShader(p, derle(gl.VERTEX_SHADER, vs)); gl.attachShader(p, derle(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('program');
        const o = { p };
        for (const a of adlar) o[a] = a[0] === 'a' ? gl.getAttribLocation(p, a) : gl.getUniformLocation(p, a);
        return o;
      };
      PR = {
        k: program(VS_K, FS_K, ['aK', 'aN', 'aR', 'uM', 'uKay', 'uGunes', 'uGunesR', 'uGok', 'uYer']),
        s: program(VS_S, FS_S, ['aK', 'aR', 'uM', 'uKay']),
        z: program(VS_Z, FS_Z, ['aK', 'aUv', 'uM', 'uKay', 'uDoku', 'uTon', 'uKoy', 'uKoyR', 'uPus', 'uAyar', 'uTarla', 'uTar']),
      };
      TB = { kati: gl.createBuffer(), saydam: gl.createBuffer(), zemin: gl.createBuffer(), zeminI: gl.createBuffer(), doku: gl.createTexture(), koyDoku: gl.createTexture(), tarla: gl.createTexture(), koy: gl.createBuffer() };
      koyHazir = false; koyOlcu = ''; koyYukle();
      const ix = new Uint16Array(AG * AG * 6), N = AG + 1;
      for (let s = 0, o = 0; s < AG; s++) for (let k = 0; k < AG; k++) { const a = s * N + k, b = a + 1, c2 = a + N, d = c2 + 1; ix[o++] = a; ix[o++] = c2; ix[o++] = b; ix[o++] = b; ix[o++] = c2; ix[o++] = d; }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, TB.zeminI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
      gl.bindTexture(gl.TEXTURE_2D, TB.doku);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, DOKU, DOKU, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(ZEMIN.doku.buffer));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      kayip = false;
    } catch { gl = null; }
  }
  let yaricapTaban = 398;
  /* köyün dokusu (sokaklar, tarlalar) uygulamanın kendi resmidir; yüklenince çizim tazelenir */
  let koyHazir = false, tarlaHazir = false, koyOlcu = '', adetKoy = 0, koyResim = null;
  function koyYukle() {
    const bas = () => {
      if (!gl || kayip) return;
      gl.bindTexture(gl.TEXTURE_2D, TB.koyDoku);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, koyResim);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      koyHazir = true; kirli = true;
    };
    const t = new Image();
    t.onload = () => { if (!gl || kayip) return; gl.bindTexture(gl.TEXTURE_2D, TB.tarla); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); tarlaHazir = true; kirli = true; };
    t.src = 'img/tarla.jpg';
    if (koyResim && koyResim.complete && koyResim.naturalWidth) { bas(); return; }
    koyResim = new Image(); koyResim.onload = bas; koyResim.src = 'img/zemin.jpg';
  }
  /* evler: duvar ve kiremit çatı; bahçe ve tarla kenarlarında ağaçlar. Yalnız ölçek değişince yeniden kurulur. */
  const DUVARLAR = ['#fbf3df', '#f3dcae', '#ffffff', '#e9c08a', '#d9e6ea', '#f6cdb4'].map(rk), CATILAR = ['#e2472e', '#cf3a26', '#ee6a35', '#b93322', '#e0562f'].map(rk), AGACLAR = ['#2f8f3a', '#4aa63f', '#237a45', '#6fb13c'].map(rk);
  function koyKur() {
    if (!window.SoyKoy || koyOlcu === KZ) return;
    koyOlcu = KZ;
    const eski = KATI, o = KOY_R * KZ / 500;
    KATI = [];
    window.SoyKoy.ev.split(';').forEach((t, i) => {
      const [px, py, en, boy, aci] = t.split(',').map(Number), x = (px - 500) * o, z = (py - 500) * o, a = aci * Math.PI / 180, uzun = en >= boy;
      const L = Math.max(en, boy) * o / 2, B = Math.min(en, boy) * o / 2, c = uzun ? Math.cos(a) : -Math.sin(a), s = uzun ? Math.sin(a) : Math.cos(a);
      const n = (u, v, y) => [x + u * c - v * s, y, z + u * s + v * c], y0 = agY(x, z) - 3 * o, h = (6.5 + kar(i, 3) * 4) * o, ust = agY(x, z) + h, tepe = ust + Math.min(6.5 * o, B * 0.9), ic = [x, ust - h / 2, z];
      const dv = DUVARLAR[Math.floor(kar(i, 1) * DUVARLAR.length)], ct = CATILAR[Math.floor(kar(i, 2) * CATILAR.length)], k = [[-L, -B], [L, -B], [L, B], [-L, B]];
      for (let j = 0; j < 4; j++) { const p = k[j], q = k[(j + 1) % 4]; dortgen(n(p[0], p[1], y0), n(q[0], q[1], y0), n(q[0], q[1], ust), n(p[0], p[1], ust), dv, ic); }
      const sL = L + 1.2 * o, sB = B + 1.2 * o, sa2 = ust - 0.6 * o;
      dortgen(n(-sL, -sB, sa2), n(sL, -sB, sa2), n(sL, 0, tepe), n(-sL, 0, tepe), ct, ic); dortgen(n(-sL, sB, sa2), n(sL, sB, sa2), n(sL, 0, tepe), n(-sL, 0, tepe), ct, ic);
      ucgen(n(-L, -B, ust), n(-L, B, ust), n(-L, 0, tepe), dv, ic); ucgen(n(L, -B, ust), n(L, B, ust), n(L, 0, tepe), dv, ic);
    });
    window.SoyKoy.agac.split(';').forEach((t, i) => {
      const [px, py] = t.split(',').map(Number), x = (px - 500) * o, z = (py - 500) * o, b = (0.8 + kar(i, 5) * 0.6) * o, y = agY(x, z), r = AGACLAR[Math.floor(kar(i, 6) * AGACLAR.length)];
      koni([x, 0, z], y - o, y + 4 * b, 1.1 * b, 1.1 * b, 4, KABUK); koni([x, 0, z], y + 3 * b, y + 8 * b, 2.6 * b, 5.4 * b, 7, r); koni([x, 0, z], y + 8 * b, y + 15 * b, 5.4 * b, 0.6 * b, 7, r);
    });
    adetKoy = KATI.length / 9;
    gl.bindBuffer(gl.ARRAY_BUFFER, TB.koy); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(KATI), gl.STATIC_DRAW);
    KATI = eski;
  }
  function sahneKur() {
    if (!gl || kayip) return;
    KATI = []; SAYDAM = [];
    const RB = 397.8 * KZ, N = AG + 1, gen = (IZGARA - 1) * HUCRE * KZ * OVA, zv = new Float32Array(N * N * 5);
    yaricapTaban = RB;
    koyKur();
    for (let s = 0; s < N; s++) for (let k = 0; k < N; k++) { const o = (s * N + k) * 5; zv[o] = (k / AG - 0.5) * gen; zv[o + 1] = ZEMIN.y[s * N + k] * HK; zv[o + 2] = (s / AG - 0.5) * gen; zv[o + 3] = k / AG; zv[o + 4] = s / AG; }
    gl.bindBuffer(gl.ARRAY_BUFFER, TB.zemin); gl.bufferData(gl.ARRAY_BUFFER, zv, gl.STATIC_DRAW);
    if (A) {
      const { G, agaclar, kopru, kusak, enAz } = A;
      /* v48 · yapraksız, ince dallı ağaç: kişi, dalın ucundaki ad etiketidir. Bir kişi seçilince ondan sonra gelenlere
         uzanan dallar ailesinin rengini alır, öteki dallar solar: kişinin dallanması tek bakışta görülür. */
      VURGU = vurguBul();
      for (const e of ETIKET) e.sonuk = !!VURGU && !VURGU.grup.has(e.g.no);
      const V = VURGU, vr = V ? rk(V.renk) : null, sol = (r) => (V ? [r[0] * 0.42 + 0.44, r[1] * 0.42 + 0.42, r[2] * 0.42 + 0.39] : r);
      for (const t of agaclar) {
        const f = sinirla(0.72 + t.adet * 0.035, 0.72, 1.6), m = [t.x, 0, t.z], govde = sol(KABUK);
        koni(m, t.y - 8, t.y + TH, 19 * f, 8.5 * f, 11, govde);
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * TAU + 0.4, s = Math.sin(a), c2 = Math.cos(a), ux = t.x + s * 66 * f, uz = t.z + c2 * 66 * f;
          tup([t.x + s * 8 * f, t.y + 46, t.z + c2 * 8 * f], [t.x + s * 24 * f, t.y + 26, t.z + c2 * 24 * f], [t.x + s * 44 * f, agY(ux, uz) + 10, t.z + c2 * 44 * f], [ux, agY(ux, uz) - 2, uz], 9 * f, 1.4, govde, 7, 6);
        }
        golge(t.x, t.z, t.R * 0.42);
        const k0 = kusak.get(G[t.kok].capa) - enAz;
        for (let d = 1; d <= t.maxD; d++) halka(t.x, t.z, d * t.RX, 2.2, KUSAK_R[(k0 + d) % 6], V ? 0.38 : 0.66);
      }
      for (const g of G) {
        const C = g.pos, P = g.ust >= 0 ? G[g.ust].pos : null;
        const parlak = !!V && V.dal.has(g.no), renk = parlak ? vr : sol(KABUK), kat = parlak ? 1.4 : 1;
        if (P) {
          const a0 = Math.atan2(C[0] - P[0], C[2] - P[2]), dx = Math.sin(a0), dz = Math.cos(a0);
          if (g.yaprak) tup(P, [P[0] + dx * 8, P[1] + SY * 0.26, P[2] + dz * 8], [C[0] - dx * 18, C[1] - 14, C[2] - dz * 18], C, 3 * kat, 1.1 * kat, renk, 10, 5); // kendi ailesi olmayan çocuk: ince bir sürgün
          else { const w = Math.max(3.4, 8.4 - (g.d - 1) * 1.7) * kat; tup(P, [P[0], P[1] + SY * 0.55, P[2]], [C[0] + (P[0] - C[0]) * 0.22, C[1] - SY * 0.2, C[2] + (P[2] - C[2]) * 0.22], C, w, w * 0.46, renk, 16, 6); }
        }
        /* dalın ucunda küçük bir boğum: ad etiketi buraya oturur */
        koni([C[0], 0, C[2]], C[1] - 2, C[1] + 4, g.yaprak ? 1.8 : 3.2, 0.6, 7, renk);
      }
      for (const q of kopru) {
        const P = G[q.kimden].pos, C = G[q.kime].pos, uz = Math.hypot(C[0] - P[0], C[2] - P[2]), tepe = Math.max(P[1], C[1]) + 70 + uz * 0.16;
        const parlak = !!V && V.kisi.has(q.kisi) && q.kisi !== secili;
        tup(P, [P[0], P[1] + SY * 0.8, P[2]], [(P[0] + C[0]) / 2, tepe, (P[2] + C[2]) / 2], C, parlak ? 2.8 : 2, parlak ? 1.5 : 1, parlak ? vr : sol(BAG), 22, 5);
      }
      /* evlilik bağı: eşlerin durduğu dalın ucunu ince, altın bir halka (yüzük) sarar */
      for (const g of G) if (g.kisiler.length > 1) { const C = g.pos, r = V && !V.grup.has(g.no) ? sol(BAG) : BAG; koni([C[0], 0, C[2]], C[1] - 5, C[1] - 1, 5.6, 5.6, 12, r); koni([C[0], 0, C[2]], C[1] - 1, C[1] + 1.5, 5.6, 3.4, 12, r); }
    }
    adetKati = KATI.length / 9; adetSaydam = SAYDAM.length / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, TB.kati); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(KATI), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, TB.saydam); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SAYDAM), gl.STATIC_DRAW);
    KATI = []; SAYDAM = [];
    kirli = true;
  }

  // ---------------------------------------------------------------- bakış: çevresinde dönen kamera
  const kam = { th: 0.6, ph: 1.22, uz: 1200, h: [0, 300, 0] }, hedef = { th: 0.6, ph: 1.22, uz: 1200, h: [0, 300, 0] };
  const MVP = new Float32Array(16), kay = [0, 0];
  let fit = 1200, fitY = 300, egim = 1.18, yakinD = 8, kare = 0, hareket = 0, secili = '';
  function boyutla() {
    if (!tuval) return;
    const w = tuval.parentElement.clientWidth, h = tuval.parentElement.clientHeight; // sahne: tuval gizliyken de ölçülür
    if (!w || !h) return;
    if (gorunus === 'tablo' && W && H && (w !== W || h !== H)) { const dx = (w - W) / 2, dy = (h - H) / 2; TH2.x += dx; TT.x += dx; TH2.y += dy; TT.y += dy; kirli = true; } // 0.15.0: telefon yan çevrilince tablonun ortası ortada kalır
    W = w; H = h;
    if (gorunus !== 'maket') { if (tuval.width > 1) tuval.width = tuval.height = 1; return; } // 0.14.0: 3B kapalıyken ekran belleği tutulmaz
    const dpr = oran3b();
    if (tuval.width !== Math.round(w * dpr) || tuval.height !== Math.round(h * dpr)) { tuval.width = Math.round(w * dpr); tuval.height = Math.round(h * dpr); }
  }
  /* açık kart ağacın üstünü örtmesin: bakış kartın boş bıraktığı alana ortalanır */
  function gorunum() {
    boyutla();
    if (!W || !H) return;
    const sahne = tuval.parentElement, kart = $('soy-kart'), dar = W < 720, acik = !kart.hidden;
    sahne.classList.toggle('dar', dar);
    const ox = acik && !dar ? (kart.offsetWidth + 12) / 2 : 0, oy = acik && dar ? kart.offsetHeight / 2 : 0;
    kay[0] = -2 * ox / W; kay[1] = 2 * oy / H;
    const aw = W - ox * 2, ah = Math.max(120, H - oy * 2), tan = Math.tan(FOV / 2);
    const ust = A ? A.ust : 220, yay = A ? A.E : yaricapTaban * 1.02;
    egim = aw < ah ? 1.0 : 1.18; // dik ekranda biraz daha yukarıdan bakılır: dallar ekranda yayılır
    const dik = ust * Math.sin(egim) + 2 * yay * Math.cos(egim);
    fit = Math.max(dik / 2 / tan * (H / ah), yay / tan / (aw / H)) * 1.02; fitY = A ? A.ust * 0.42 : 30;
    kirli = true;
  }
  function ortala(aninda) {
    hedef.h = [0, fitY, 0]; hedef.uz = fit; hedef.ph = egim; hareket = performance.now();
    if (aninda) { kam.th = hedef.th; kam.ph = hedef.ph; kam.uz = hedef.uz; kam.h = [0, fitY, 0]; }
    kirli = true;
  }
  const yaklastir = (f) => { hedef.uz = sinirla(hedef.uz * f, fit * 0.08, fit * 2.2); hareket = performance.now(); kirli = true; };
  /* v48 · seçili kişinin dallanması: ondan sonra gelenler (çocuklar, torunlar…), durdukları dallar ve onlara uzanan dallar.
     Kendisinden sonra kimse yoksa vurgu olmaz: ağaç olağan renginde kalır. */
  let VURGU = null;
  function vurguBul() {
    const k = A && secili ? K.get(secili) : null;
    if (!k || !A.grup.has(k.id)) return null;
    const o = sonrakiler(k.id);
    if (!o.toplam) return null;
    const kisi = new Set([k.id]);
    for (const kat of o.kat) for (const x of kat) kisi.add(x.id);
    const grup = new Set(), dal = new Set();
    for (const id of kisi) if (A.grup.has(id)) grup.add(A.grup.get(id));
    for (const g of A.G) if (g.ust >= 0 && g.capa !== k.id && kisi.has(g.capa)) dal.add(g.no);
    return { kisi, grup, dal, renk: aileRengi(k.id) || AILE_R[0] };
  }
  /* bakış, kişinin bütün dallanmasını (kendisi ve ondan sonra gelenler) kartın boş bıraktığı alana sığdırır */
  function odakla(id) {
    const g = A && A.G[A.grup.get(id)];
    if (!g) return;
    const P = [g.pos];
    if (VURGU) for (const n of VURGU.grup) P.push(A.G[n].pos);
    const alt = [Infinity, Infinity, Infinity], tepe = [-Infinity, -Infinity, -Infinity];
    for (const p of P) for (let i = 0; i < 3; i++) { alt[i] = Math.min(alt[i], p[i]); tepe[i] = Math.max(tepe[i], p[i]); }
    const m = [(alt[0] + tepe[0]) / 2, (alt[1] + tepe[1]) / 2 + 12, (alt[2] + tepe[2]) / 2];
    let r = 0;
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]));
    r += 62; // ad etiketleri için pay
    const tan = Math.tan(FOV / 2), aw = Math.max(120, W * (1 - Math.abs(kay[0]))), ah = Math.max(120, H * (1 - Math.abs(kay[1])));
    hedef.h = m; hedef.ph = 1.34; // yandan bakış: kuşaklar ekranda alt alta açılır
    hedef.uz = sinirla(Math.max(r / tan * (H / ah), r / tan * (H / aw)), fit * 0.16, fit * 1.15);
    hareket = performance.now(); kirli = true;
  }
  function matris() {
    const sp = Math.sin(kam.ph), ex = kam.h[0] + kam.uz * sp * Math.sin(kam.th), ey = kam.h[1] + kam.uz * Math.cos(kam.ph), ez = kam.h[2] + kam.uz * sp * Math.cos(kam.th);
    let zx = ex - kam.h[0], zy = ey - kam.h[1], zz = ez - kam.h[2];
    const zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;
    let xx = zz, xy = 0, xz = -zx; // (0,1,0) × z
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    yakinD = Math.max(6, kam.uz * 0.04);
    const uzak = kam.uz * 5 + 6000, f = 1 / Math.tan(FOV / 2), en = W / H;
    const a = f / en, c2 = (uzak + yakinD) / (yakinD - uzak), d = 2 * uzak * yakinD / (yakinD - uzak);
    const tx = -(xx * ex + xy * ey + xz * ez), ty = -(yx * ex + yy * ey + yz * ez), tz = -(zx * ex + zy * ey + zz * ez);
    /* MVP = izdüşüm × bakış (sütun sıralı) */
    MVP[0] = a * xx; MVP[1] = f * yx; MVP[2] = c2 * zx; MVP[3] = -zx;
    MVP[4] = a * xy; MVP[5] = f * yy; MVP[6] = c2 * zy; MVP[7] = -zy;
    MVP[8] = a * xz; MVP[9] = f * yz; MVP[10] = c2 * zz; MVP[11] = -zz;
    MVP[12] = a * tx; MVP[13] = f * ty; MVP[14] = c2 * tz + d; MVP[15] = -tz;
  }
  function parcaCiz(p, tampon, adim, duzen, is) {
    gl.useProgram(p.p);
    gl.uniformMatrix4fv(p.uM, false, MVP); gl.uniform2f(p.uKay, kay[0], kay[1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
    for (const [ad, n, o] of duzen) { gl.enableVertexAttribArray(p[ad]); gl.vertexAttribPointer(p[ad], n, gl.FLOAT, false, adim, o); }
    is();
    for (const [ad] of duzen) gl.disableVertexAttribArray(p[ad]);
  }
  function sahneCiz() {
    const gece = koyu();
    gl.viewport(0, 0, tuval.width, tuval.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
    parcaCiz(PR.z, TB.zemin, 20, [['aK', 3, 0], ['aUv', 2, 12]], () => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TB.doku); gl.uniform1i(PR.z.uDoku, 0);
      if (gece) gl.uniform3f(PR.z.uTon, 0.5, 0.56, 0.8); else gl.uniform3f(PR.z.uTon, 1.04, 1.03, 1);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TB.koyDoku); gl.uniform1i(PR.z.uKoy, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, TB.tarla); gl.uniform1i(PR.z.uTarla, 2); gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(PR.z.uTar, tarlaHazir ? 0.92 : 0, 2);
      gl.uniform1f(PR.z.uKoyR, KOY_R * KZ);
      if (gece) gl.uniform3f(PR.z.uPus, 0.16, 0.2, 0.42); else gl.uniform3f(PR.z.uPus, 0.66, 0.82, 0.96);
      gl.uniform4f(PR.z.uAyar, 0.5, 0.4, 2.5, koyHazir ? 1 : 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, TB.zeminI); gl.drawElements(gl.TRIANGLES, AG * AG * 6, gl.UNSIGNED_SHORT, 0);
    });
    for (const [tampon, adet] of [[TB.koy, adetKoy], [TB.kati, adetKati]]) if (adet) parcaCiz(PR.k, tampon, 36, [['aK', 3, 0], ['aN', 3, 12], ['aR', 3, 24]], () => {
      gl.uniform3f(PR.k.uGunes, 0.352, 0.834, 0.426);
      if (gece) { gl.uniform3f(PR.k.uGunesR, 0.3, 0.34, 0.5); gl.uniform3f(PR.k.uGok, 0.42, 0.48, 0.7); gl.uniform3f(PR.k.uYer, 0.2, 0.22, 0.34); } else { gl.uniform3f(PR.k.uGunesR, 0.66, 0.62, 0.54); gl.uniform3f(PR.k.uGok, 0.62, 0.66, 0.72); gl.uniform3f(PR.k.uYer, 0.36, 0.33, 0.3); }
      gl.drawArrays(gl.TRIANGLES, 0, adet);
    });
    if (adetSaydam) {
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -3);
      parcaCiz(PR.s, TB.saydam, 28, [['aK', 3, 0], ['aR', 4, 12]], () => gl.drawArrays(gl.TRIANGLES, 0, adetSaydam));
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND);
    }
  }
  const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');
  function kareCiz(simdi) {
    kare = requestAnimationFrame(kareCiz);
    if (!$('dlg-soy').open || !W) return;
    if (gorunus === 'tablo') { tabloKare(); return; }
    if (gorunus === 'harita') { haritaKare(simdi); return; }
    const k = azHareket.matches ? 1 : 0.14;
    if (!azHareket.matches && !parmak.size && !secili && !ortulu() && simdi - hareket > 6000 && simdi - hareket < 51000) hedef.th += 0.0011; // 0.14.0: 45 sn döner, sonra dinlenir
    const fark = Math.abs(hedef.th - kam.th) + Math.abs(hedef.ph - kam.ph) + Math.abs(hedef.uz - kam.uz) / kam.uz + (Math.abs(hedef.h[0] - kam.h[0]) + Math.abs(hedef.h[1] - kam.h[1]) + Math.abs(hedef.h[2] - kam.h[2])) / kam.uz;
    if (fark < 2e-4 && !kirli) return;
    kam.th += (hedef.th - kam.th) * k; kam.ph += (hedef.ph - kam.ph) * k; kam.uz += (hedef.uz - kam.uz) * k;
    for (let i = 0; i < 3; i++) kam.h[i] += (hedef.h[i] - kam.h[i]) * k;
    kirli = false;
    matris();
    if (gl && !kayip) sahneCiz();
    etiketYerles();
  }

  // ---------------------------------------------------------------- ad etiketleri: dalların ucunda, yakınlaştıkça ayrıntılanır
  let ETIKET = []; // { el, g, sev, gor, secili }
  function rozet(k, sinif) {
    const a = el('span', `soy-av ${sinif || ''} k${renkNo(k)}${k.vt ? ' vefat' : ''}${k.f ? '' : ' bos'}`);
    if (k.f) { const i = el('img'); i.src = k.f; i.alt = ''; i.draggable = false; a.appendChild(i); } else a.textContent = basHarf(k);
    const r = aileRengi(k.id);
    if (r) a.style.setProperty('--c', r); // rozet, kişinin çekirdek ailesinin rengini taşır
    return a;
  }
  function etiket(k) {
    const b = dugme(`soy-etiket${k.c ? ' c-' + k.c : ''}${k.vt ? ' vefat' : ''}${k.ben ? ' ben' : ''}${k.id === secili ? ' secili' : ''}`, '', () => { if (performance.now() - surukleme > 350) sec(k.id); });
    b.dataset.id = k.id;
    b.setAttribute('aria-label', `${tamAd(k)}${yillar(k) ? ', ' + yillar(k) : ''}. Kartı aç`);
    const y = el('span', 'soy-et-yazi');
    y.append(el('b', 'kisa', k.ad || tamAd(k)), el('b', 'uzun', tamAd(k)));
    if (yillar(k)) y.appendChild(el('small', '', yillar(k)));
    b.append(rozet(k), y);
    return b;
  }
  function etiketCiz() {
    const kutu = $('soy-etiketler');
    kutu.replaceChildren(); ETIKET = [];
    kutu.classList.toggle('duz', !gl);
    if (!A) return;
    if (!gl) { // üç boyut açılamayan cihazda: aynı etiketler kuşak kuşak dizilir
      kutu.appendChild(el('p', '', 'Bu cihazda üç boyutlu görünüm açılamadı; ağaç en yaşlı kuşaktan başlayarak listelendi.'));
      const sira = [];
      for (const k of [...K.values()].filter((x) => agacta(x.id)).sort(yasSirasi)) { const n = kusakNo(k); (sira[n] = sira[n] || el('div', 'soy-dugum s2')).appendChild(etiket(k)); }
      kutu.append(...sira.filter(Boolean));
      return;
    }
    for (const g of A.G) {
      const d = el('div', 'soy-dugum s0');
      g.kisiler.forEach((id, i) => { if (i) d.appendChild(el('span', 'soy-es-bag')); d.appendChild(etiket(K.get(id))); }); // eşler arasında iki halka: evlilik bağı
      d.style.visibility = 'hidden';
      kutu.appendChild(d);
      ETIKET.push({ el: d, g, sev: 0, gor: false, secili: g.kisiler.includes(secili), sonuk: !!VURGU && !VURGU.grup.has(g.no), ben: g.kisiler.some((id) => K.get(id).ben), boy: [], sx: 0, sy: 0, w: 0, ist: 0 });
    }
  }
  function etiketYerles() {
    const tan = Math.tan(FOV / 2), esik = ETIKET.length <= 12 ? 0.2 : ETIKET.length <= 30 ? 0.28 : 0.36; // az kişide adlar uzaktan da okunur
    const gorunen = [];
    for (const e of ETIKET) {
      const p = e.g.pos, w = MVP[3] * p[0] + MVP[7] * p[1] + MVP[11] * p[2] + MVP[15];
      let gor = w > yakinD, sx = 0, sy = 0;
      if (gor) {
        sx = ((MVP[0] * p[0] + MVP[4] * p[1] + MVP[8] * p[2] + MVP[12]) / w + kay[0] + 1) / 2 * W;
        sy = (1 - ((MVP[1] * p[0] + MVP[5] * p[1] + MVP[9] * p[2] + MVP[13]) / w + kay[1])) / 2 * H;
        gor = sx > -90 && sx < W + 90 && sy > -60 && sy < H + 60;
      }
      if (gor !== e.gor) { e.gor = gor; e.el.style.visibility = gor ? '' : 'hidden'; }
      if (!gor) continue;
      const s = H / (2 * tan * w);
      e.sx = sx; e.sy = sy; e.w = w; e.ist = s < esik ? 0 : s < esik * 2 ? 1 : 2;
      gorunen.push(e);
    }
    /* öndeki etiket yerini alır; arkasında kalan, sığana kadar küçülür (ad → yalnız rozet): adlar üst üste binmez */
    gorunen.sort((a, b) => Number(b.secili) - Number(a.secili) || Number(b.ben) - Number(a.ben) || a.w - b.w);
    const dolu = [];
    for (const e of gorunen) {
      let sev = e.ist, x0, y0, x1, y1;
      for (;;) {
        const b = etiketBoy(e, sev);
        x0 = e.sx - b[0] / 2 + 4; x1 = e.sx + b[0] / 2 - 4; y0 = e.sy - b[1] * 0.9 + 3; y1 = e.sy + b[1] * 0.1 - 3; // v48: etiket dalın ucuna oturur, dalı örtmez
        if (!sev || e.secili || !dolu.some((d) => x0 < d[2] && x1 > d[0] && y0 < d[3] && y1 > d[1])) break;
        sev--;
      }
      dolu.push([x0, y0, x1, y1]);
      if (sev !== e.sev) { e.sev = sev; e.el.className = 'soy-dugum s' + sev; }
      e.el.style.transform = `translate(${e.sx.toFixed(1)}px,${e.sy.toFixed(1)}px) translate(-50%,-90%)`;
      e.el.style.zIndex = String(e.secili ? 200000 : 100000 - Math.round(e.w / kam.uz * 20000));
      e.el.style.opacity = e.secili ? '1' : e.sonuk ? '0.3' : sinirla(1.8 - e.w / kam.uz * 0.8, 0.55, 1).toFixed(2);
    }
  }
  /* etiketin her ayrıntı düzeyindeki boyu bir kez ölçülür */
  function etiketBoy(e, sev) {
    if (!e.boy[sev]) {
      if (e.sev !== sev) { e.sev = sev; e.el.className = 'soy-dugum s' + sev; }
      e.boy[sev] = [e.el.offsetWidth, e.el.offsetHeight];
    }
    return e.boy[sev];
  }

  // ---------------------------------------------------------------- dokunma: döndür, yakınlaştır, kaydır
  const parmak = new Map();
  let cimdik = 0, oynadi = 0, surukleme = -1e9;
  function bagla() {
    tuval = $('soy-tuval');
    const sahne = tuval.parentElement, etk = $('soy-etiketler');
    const dokundu = () => { hareket = performance.now(); if (api) api.dokun(); };
    const bas = (e) => {
      if (e.target === tuval) { try { tuval.setPointerCapture(e.pointerId); } catch { /* yakalanamadı */ } }
      parmak.set(e.pointerId, { x: e.clientX, y: e.clientY, tuvalde: e.target === tuval });
      if (parmak.size === 1) oynadi = 0;
      cimdik = 0; dokundu();
    };
    const oyna = (e) => {
      const p = parmak.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      hareket = performance.now();
      const olcu = hedef.uz * 2 * Math.tan(FOV / 2) / Math.max(1, H), kaydir = (x, y) => { hedef.h[0] -= Math.cos(hedef.th) * x * olcu; hedef.h[2] += Math.sin(hedef.th) * x * olcu; hedef.h[1] += y * olcu; };
      if (parmak.size === 1) {
        oynadi += Math.abs(dx) + Math.abs(dy);
        if (oynadi <= 9 && !p.tuvalde) return;
        if (e.shiftKey || e.buttons === 2) kaydir(dx, dy); else { hedef.th -= dx * 0.008; hedef.ph = sinirla(hedef.ph - dy * 0.006, 0.2, 1.5); }
      } else if (parmak.size === 2) {
        const [a, b] = [...parmak.values()], ara = Math.hypot(a.x - b.x, a.y - b.y);
        if (cimdik && ara) hedef.uz = sinirla(hedef.uz * cimdik / ara, fit * 0.08, fit * 2.2);
        cimdik = ara; oynadi = 99;
        kaydir(dx / 2, dy / 2); // iki parmakla kaydırma
      }
      kirli = true;
    };
    const birak = (e) => {
      const p = parmak.get(e.pointerId);
      if (!p) return;
      parmak.delete(e.pointerId); cimdik = 0;
      if (oynadi > 9) surukleme = performance.now(); // sürüklemenin sonundaki tıklama kişi seçmez
      if (e.type === 'pointerup' && p.tuvalde && e.target === tuval && oynadi <= 9 && secili) sec('');
    };
    for (const h of [tuval, etk]) { h.addEventListener('pointerdown', bas); h.addEventListener('pointermove', oyna); h.addEventListener('pointerup', birak); h.addEventListener('pointercancel', birak); }
    window.addEventListener('pointerup', birak); window.addEventListener('pointercancel', birak);
    sahne.addEventListener('wheel', (e) => { if (gorunus !== 'maket' || e.target.closest('.soy-kart, .soy-liste')) return; e.preventDefault(); dokundu(); yaklastir(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
    tuval.addEventListener('contextmenu', (e) => e.preventDefault());
    tuval.addEventListener('webglcontextlost', (e) => { e.preventDefault(); kayip = true; });
    tuval.addEventListener('webglcontextrestored', () => { glKur(); sahneKur(); });
    if (window.ResizeObserver) new ResizeObserver(() => { if ($('dlg-soy').open) gorunum(); }).observe(sahne);
    $('soy-tum').addEventListener('click', () => { dokundu(); yolcuSil(); kartBuyut(false); butunu(false); });
    /* 0.6.0 · tam ekran: başlık ve sekmeler yukarı kalkar; yalnız tablo, maket ya da harita kalır. Üstteki "Sekmeler" düğmesi geri getirir. */
    $('soy-tam').addEventListener('click', () => { dokundu(); tamAyarla(true); if (api) api.bildir('Tam ekran. Menüyü geri getirmek için sağ üstteki düğmeye dokun.', 3600); });
    $('soy-tam-don').addEventListener('click', () => { dokundu(); tamAyarla(false); });
    /* 0.6.0 · Esc tuşu ve telefonun geri hareketi ağacı birden kapatıp ana ekrana atmaz: her basışta bir adım geri gidilir
       (liste → tam ekran kart → kart → tam ekran); açık bir şey yoksa ana ekrana dönmek için ikinci kez basmak gerekir. */
    const geriAdim = (dugmeyle) => { // dugmeyle: ekrandaki Geri düğmesi (ikinci basış istenmez) · true: bir adım geri gidildi; false: geri gidilecek bir şey yok, ağaç kapanabilir
      dokundu();
      if (!$('soy-gor-liste').hidden) { gorListe(false); return true; }
      if ($('soy-liste').classList.contains('acik')) { listeAc(false); return true; }
      if (kartTam) { kartTam = false; kartCiz(); return true; }
      if (secili) { sec(iz.length > 1 ? iz[iz.length - 2] : ''); return true; } // 0.8.0: karttan karta geçildiyse önce bir önceki kişiye
      if (seciliYer != null) { seciliYer = null; haritaIsaretle(); kartCiz(); kirli = true; return true; }
      if ($('dlg-soy').classList.contains('tam')) { tamAyarla(false); return true; }
      if (bakis) { bakisAyarla(''); return true; } // 0.15.0: anahtar kişinin ağacından bütün aileye
      if (gorIz.length) { gorunusAyarla(gorIz.pop(), true, true); return true; } // 0.8.0: bir önceki görünüm (Tablo, 3B, Harita)
      if (dugmeyle) return false;
      const s = performance.now();
      if (s - cikisZ > 2600) { cikisZ = s; if (api) api.bildir('Ana ekrana dönmek için bir kez daha bas'); return true; }
      return false;
    };
    $('soy-geri').addEventListener('click', () => { if (!geriAdim(true)) $('dlg-soy').close(); });
    /* 0.8.0 · Hızlı girişte Geri önce bir önceki adıma döner */
    const hzGeri = () => { if (HZ < 2) return false; HZ = HZ === 3 && $('soy-h-kim').value && !hzKim ? 1 : HZ - 1; hzSecim = -1; $('soy-h-hata').textContent = ''; hizliCiz(); (HZ === 1 ? $('soy-h-ad') : $('soy-h-kim')).focus(); return true; };
    $('dlg-soy-hizli').addEventListener('geri', (e) => { if (hzGeri()) e.preventDefault(); });
    for (const [alan, kutu] of [['soy-f-soyad', 'soy-f-soyad-oneri'], ['soy-h-soyad', 'soy-h-soyad-oneri']]) soyadOneriBagla($(alan), $(kutu));
    let escZ = -1e9;
    document.addEventListener('keydown', (e) => { // klavye: Esc burada karşılanır, pencerenin kendiliğinden kapanması önlenir
      if (e.key !== 'Escape' || e.defaultPrevented || !$('dlg-soy').open || document.querySelector('dialog[open]:not(#dlg-soy)')) return;
      e.preventDefault(); escZ = performance.now();
      if (!geriAdim()) $('dlg-soy').close();
    });
    $('dlg-soy').addEventListener('cancel', (e) => { // telefonun geri hareketi (ve Esc'i tuşta durduramayan tarayıcılar)
      if (e.target !== $('dlg-soy')) return;
      // tarayıcı art arda ikinci geri basışını durdurmaya izin vermez (cancelable değildir): o zaman pencere kapanır, kapandi() hemen geri açar
      const tut = () => { if (e.cancelable) e.preventDefault(); else geriAc = true; };
      if (performance.now() - escZ < 250) { tut(); return; }
      if (document.querySelector('dialog[open]:not(#dlg-soy)')) { tut(); return; } // üstte başka pencere var: yalnız o kapanır
      if (geriAdim()) tut();
    });
    /* 0.14.0: geri hareketini pencere yakalayamazsa (iPhone'da kenardan kaydırma) sayfadan çıkılmaz, bir adım geri gidilir */
    window.addEventListener('popstate', () => {
      if (!$('dlg-soy').open) return;
      try { history.pushState({ soy: 1 }, ''); } catch { /* geçmiş yok */ }
      const ust = [...document.querySelectorAll('dialog[open]:not(#dlg-soy)')].pop();
      if (ust) { if (ust.dispatchEvent(new Event('cancel', { cancelable: true }))) ust.close(); } else if (!geriAdim()) $('dlg-soy').close();
    });
    document.addEventListener('visibilitychange', () => {
      nobetYaz();
      if (document.visibilityState === 'hidden') { taslakYaz(true); if ($('dlg-soy').open) haritaBirak(15000); } else {
        clearTimeout(birakZ); kirli = true;
        if ($('dlg-soy').open && gorunus === 'harita') ghKur();
      }
    });
    window.addEventListener('pagehide', () => { taslakYaz(true); try { localStorage.removeItem('soyagacim-nobet'); } catch { /* saklanamıyor */ } });
    window.addEventListener('pageshow', nobetYaz);
    /* 0.14.0: yazılmış bilgi yanlışlıkla gitmez. Geri hareketi dolu formu kapatmaz; Geri, Kapat ve Bitti ikinci dokunuşu bekler. */
    koru($('dlg-soy-kisi'), formKirli);
    koru($('dlg-soy-hizli'), () => !!(str($('soy-h-ad').value) || str($('soy-h-soyad').value)), hzGeri);
    koru($('dlg-soy-toplu'), () => [...$('soy-t-form').querySelectorAll('input')].some((i) => i.type === 'text' && str(i.value)));
    $('dlg-soy-hizli').addEventListener('close', () => { taslakSil(); hizliBitti(); });
    $('dlg-soy-kisi').addEventListener('close', () => { taslakSil(); if ($('dlg-soy').open && gorunus === 'harita') ghKur(); }); // fotoğraf seçerken bırakılan harita geri gelir
    enterBagla($('soy-form')); enterBagla($('soy-t-form')); enterBagla($('soy-h-form'), () => { if (HZ < 3) hizliIleri(); });
    for (const f of ['soy-form', 'soy-h-form']) $(f).addEventListener('input', () => taslakYaz());
    /* v46: ses düğmesi, tarih alanları ve il listesi */
    const sesYaz = () => { $('soy-ses').setAttribute('aria-pressed', String(sesAcik)); $('soy-ses').setAttribute('aria-label', sesAcik ? 'Ses açık. Kapat' : 'Ses kapalı. Aç'); };
    sesYaz();
    $('soy-ses').addEventListener('click', () => {
      dokundu();
      sesAcik = !sesAcik;
      try { localStorage.setItem('soyagacim-ses', sesAcik ? '1' : '0'); } catch { /* saklanamıyor */ }
      if (!sesAcik) { sesSus(); sesYol(false); }
      sesYaz();
      if (api) api.bildir(sesAcik ? 'Ses açık' : 'Ses kapalı');
    });
    if (SS) SS.getVoices(); // ses listesi ilk istekte boş gelebilir: önceden istenir
    for (const id of ['soy-f-dt', 'soy-f-vt']) { $(id).addEventListener('input', () => tarihBicimle($(id), false)); $(id).addEventListener('blur', () => tarihBicimle($(id), true)); }
    $('soy-iller').replaceChildren(...YERLER.filter((y) => !y.ilce).map((y) => y.ad).sort((a, b) => a.localeCompare(b, 'tr')).map((ad) => { const o = el('option'); o.value = ad; return o; }));
    $('soy-f-il').addEventListener('input', () => { ilceListele(); mahalleListele(); });
    $('soy-f-ilce').addEventListener('input', () => mahalleListele());
    $('soy-f-vt').addEventListener('input', mezarSatiri);
    $('soy-t-il').addEventListener('input', () => { ilceListele('soy-t-'); mahalleListele('soy-t-'); });
    $('soy-t-ilce').addEventListener('input', () => mahalleListele('soy-t-'));
    $('soy-t-form').addEventListener('input', topluOzet);
    $('soy-t-form').addEventListener('submit', (e) => { e.preventDefault(); topluUygula(); });
    $('soy-t-vazgec').addEventListener('click', () => $('dlg-soy-toplu').close());
    gorunumBagla();
    ayarBagla();
    $('soy-herkes').addEventListener('click', () => { gorListe(false); listeAc(!$('soy-liste').classList.contains('acik')); });
    $('soy-ara').addEventListener('input', listeCiz);
    $('soy-coklu').addEventListener('click', () => { dokundu(); coklu = !coklu; eksikGor = false; akrabaGor = false; secilenler = []; listeCiz(); cokluIsaretle(); if (coklu) listeBasi(); });
    /* v47: Kişiler listesinde çekirdek aile kutuları · tabloda Yatay / Dikey */
    $('soy-aile').addEventListener('click', () => { dokundu(); aileGor = !aileGor; eksikGor = false; suz = ''; listeCiz(); listeBasi(); });
    /* v49: bilgisi eksik kişiler · hızlı girişten eksikler listesine geçiş */
    $('soy-eksik').addEventListener('click', () => { dokundu(); eksikGor = !eksikGor; if (eksikGor) { aileGor = false; coklu = false; secilenler = []; suz = ''; cokluIsaretle(); } listeCiz(); listeBasi(); });
    $('soy-h-eksik').addEventListener('click', () => { const d = $('dlg-soy-hizli'); if (d.dispatchEvent(new Event('kapat', { cancelable: true }))) { d.close(); eksikAc(); } });
    for (const id of ['soy-hk-ac', 'sa-hikaye', 'soy-ay-hk']) $(id).addEventListener('click', () => hikayeAc()); // alt menü · giriş ekranı · Ayarlar
    $('soy-hk-geri').addEventListener('click', () => hikayeGit(-1));
    $('soy-hk-ileri').addEventListener('click', () => hikayeGit(1));
    $('soy-hk-dinle').addEventListener('click', hikayeOyna);
    for (const kip of HK_KIP) $('soy-hk-k-' + kip).addEventListener('click', () => { if (api) api.dokun(); hikayeKipAyarla(kip); });
    $('dlg-soy-hikaye').addEventListener('close', hikayeKapandi);
    { let z = 0; window.addEventListener('resize', () => { clearTimeout(z); z = setTimeout(() => { if ($('dlg-soy-hikaye').open && !$('soy-hk-resim').classList.contains('harita')) hikayeSahne(); }, 200); }); } // telefon çevrilince tablo yeni boya göre çizilir (haritalı anlatım bunu kendi yapar)
    $('soy-bos-yukle').addEventListener('click', () => $('sa-yukle').click());
    $('dlg-soy-hikaye').addEventListener('close', sesSus);
    $('dlg-soy-kisi').addEventListener('close', () => { if (form) eksikAkis = false; });
    const yonYaz = () => { $('soy-yon-y').setAttribute('aria-pressed', String(!tabloYon)); $('soy-yon-d').setAttribute('aria-pressed', String(!!tabloYon)); };
    yonYaz();
    for (const [id, dik] of [['soy-yon-y', false], ['soy-yon-d', true]]) $(id).addEventListener('click', () => {
      dokundu();
      if (!!tabloYon === dik) return;
      tabloYon = dik ? DIKEY : '';
      try { localStorage.setItem('soyagacim-tablo-yon', dik ? 'dikey' : 'yatay'); } catch { /* saklanamıyor */ }
      yonYaz(); tabloCiz(); tabloSigdir(false, true);
      if (secili) { kartCiz(); tabloOdak(secili); }
    });
    $('soy-tema').addEventListener('click', () => { dokundu(); temaAyarla(TEMALAR[(TEMALAR.indexOf(tema) + 1) % TEMALAR.length]); if (api) api.bildir(`Tablo rengi: ${TEMA_AD[tema]}`); });
    $('soy-basla').addEventListener('click', () => formAc({ tur: 'ben' }));
    $('soy-hizli').addEventListener('click', () => { listeAc(false); hizliAc(); });
    $('soy-surum').textContent = (document.querySelector('.sa-surum').textContent.match(/\d+/) || [''])[0];
    $('soy-h-form').addEventListener('submit', (e) => { e.preventDefault(); hizliIleri(); });
    $('soy-h-kim').addEventListener('change', () => { if ($('soy-h-kim').value && HZ >= 2) HZ = 3; hzSecim = -1; $('soy-h-hata').textContent = ''; hizliCiz(); });
    $('soy-h-ad').addEventListener('input', () => { if (HZ >= 3) hizliCiz(); });
    $('dlg-soy').addEventListener('close', kapandi);
    $('soy-form').addEventListener('submit', (e) => { e.preventDefault(); kaydet(); });
    $('soy-f-soyad').addEventListener('input', soyadNotYaz);
    for (const r of document.querySelectorAll('input[name="soy-f-c"]')) r.addEventListener('change', soyadNotYaz);
    $('soy-foto-sec').addEventListener('click', () => { taslakYaz(true); ghSil(); $('soy-foto-dosya').click(); }); // 0.14.0: kamera açılırken telefon uygulamayı kapatırsa yazılanlar geri gelir
    $('soy-foto-dosya').addEventListener('change', fotoSecildi);
    $('soy-foto-sil').addEventListener('click', () => { form.f = ''; fotoGoster(); });
    $('soy-sil').addEventListener('click', silIste);
    $('soy-sil-tek').addEventListener('click', () => silYap(false));
    $('soy-sil-hepsi').addEventListener('click', () => silYap(true));
    for (const d of document.querySelectorAll('[data-soy-ac]')) d.addEventListener('click', ac);
  }

  // ---------------------------------------------------------------- görünümler (v44): tablo · maket · harita
  /* Tablo: kuşaklar yatay şeritlerdir, soy yukarıdan aşağıya dallanır. Kişiye dokununca ana tablo buğulanır, o kişinin
     kendi soyu (anne babası, eşi, çocukları, torunları) kartta ayrı bir ağaç olarak açılır ve tabloya ışıklı bir bağla
     bağlı kalır. Harita: ağaç Şambayat'tan çıkar, dallar kişilerin yaşadığı yerlere uzanır. */
  let gorunus = 'tablo', maketEski = true, iz = [], seciliYer = null;
  let coklu = false, secilenler = []; // Kişiler listesinde işaretleme: toplu değişiklik ve akrabalık
  let akrabaGor = false, suz = '', listede = []; // akrabalık kutusu açık mı · künyeden seçilen süzgeç · listede görünen kimlikler
  try { const g = localStorage.getItem('soyagacim-gorunus'); if (g === 'maket' || g === 'harita') gorunus = g; } catch { /* saklanamıyor */ }
  /* tablonun artalanı: gün (Gün Han'ın güneşi, altın), gök (gök mavisi ve yıldızlar), kilim (turkuaz ve toprak kırmızısı) */
  const TEMALAR = ['gun', 'gok', 'kilim'], TEMA_AD = { gun: 'Gün', gok: 'Gök', kilim: 'Kilim' };
  let tema = 'gun';
  try { const t = localStorage.getItem('soyagacim-tema'); if (TEMALAR.includes(t)) tema = t; } catch { /* saklanamıyor */ }
  /* 0.2.0 · uygulamanın rengi: açılış ekranı, üst şerit, kart başlığı ve düğmeler seçilen tona döner; Ayar'dan seçilir.
     a, b, c: açıktan koyuya üç ton · k: koyu şerit · u: üst şerit · v: canlı ton · d1, d2: damganın arkası */
  const TON = {
    bordo: { ad: 'Bordo', a: '#c22a50', b: '#7a1436', c: '#3a0a1c', k: '#4c0c21', u: '#5e1029', v: '#a01a40', d1: '#d83a62', d2: '#5a0e28' },
    al: { ad: 'Al', a: '#f0483a', b: '#b3161d', c: '#5e0a10', k: '#8a0f16', u: '#a3141b', v: '#c8322b', d1: '#ff6a52', d2: '#9c1218' },
    kiremit: { ad: 'Kiremit', a: '#ff7a4a', b: '#c23a1a', c: '#5c1a0a', k: '#8f2a12', u: '#a83216', v: '#e0552a', d1: '#ff8a55', d2: '#a83014' },
    lacivert: { ad: 'Lacivert', a: '#2f46a8', b: '#1c2440', c: '#121733', k: '#1c2440', u: '#232349', v: '#26398f', d1: '#3a55c4', d2: '#1f2c6e' },
    gok: { ad: 'Gök mavisi', a: '#3aa0ff', b: '#1763c7', c: '#0b2f6e', k: '#0f4696', u: '#1557b0', v: '#1f7ae0', d1: '#5ab4ff', d2: '#1257b8' },
    cini: { ad: 'Çini', a: '#25c2c9', b: '#0b7f96', c: '#06394e', k: '#075d70', u: '#0a7187', v: '#0f9aa6', d1: '#4fd8dc', d2: '#0a6c80' },
  };
  let renk = 'bordo';
  try { const r = localStorage.getItem('soyagacim-renk'); if (Object.prototype.hasOwnProperty.call(TON, r)) renk = r; } catch { /* okunamıyor */ }
  const renkli = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)}, ${a})`;
  function renkUygula() {
    const kok = document.documentElement, R = TON[renk], m = document.querySelector('meta[name="theme-color"]');
    kok.dataset.sarenk = renk;
    for (const h of ['a', 'b', 'c', 'k', 'u', 'v', 'd1', 'd2']) kok.style.setProperty('--sa-' + h, R[h]);
    if (m) m.content = R.k;
  }
  renkUygula();
  function renkAyarla(ad) {
    renk = Object.prototype.hasOwnProperty.call(TON, ad) ? ad : 'bordo';
    try { localStorage.setItem('soyagacim-renk', renk); } catch { /* saklanamıyor */ }
    renkUygula();
    kirli = true;
  }
  function temaAyarla(t) {
    tema = TEMALAR.includes(t) ? t : 'gun';
    try { localStorage.setItem('soyagacim-tema', tema); } catch { /* saklanamıyor */ }
    tuval.parentElement.dataset.soytema = tema;
    $('soy-tema').setAttribute('aria-label', `Tablo rengi: ${TEMA_AD[tema]}. Değiştir`);
  }
  /* 0.6.0 · tam ekran açılıp kapanırken bakış bozulmaz: ortada ne görünüyorsa ve ne kadar yakınsa o kalır */
  let cikisZ = -1e9;
  function tamAyarla(acik) {
    const p = $('dlg-soy');
    if (p.classList.contains('tam') === acik) return;
    const g = gorunus === 'tablo' ? [TH2, TT] : gorunus === 'harita' ? [HH2, HV] : null, a0 = bosAlan();
    const orta = g ? [(a0.ox - g[0].x) / g[0].s, (a0.h / 2 - g[0].y) / g[0].s] : null;
    if (acik) { listeAc(false); gorListe(false); }
    p.classList.toggle('tam', acik);
    $('soy-tam').setAttribute('aria-pressed', String(acik));
    $('soy-tam-don').hidden = !acik;
    gorunum();
    if (g) { const a1 = bosAlan(); g[0].x = a1.ox - orta[0] * g[0].s; g[0].y = a1.h / 2 - orta[1] * g[0].s; g[1].x = g[0].x; g[1].y = g[0].y; g[1].s = g[0].s; }
    kirli = true; hareket = performance.now();
  }
  /* kartın örtmediği alan: tablo ve harita buraya ortalanır */
  function bosAlan() {
    const kart = $('soy-kart'), dar = W < 720, acik = !kart.hidden && !kart.classList.contains('kucuk'); // küçülmüş kart yer tutmaz
    const sol = $('soy-anahtar').offsetWidth && $('soy-anahtar').firstElementChild ? 72 : 0, w = Math.max(120, (acik && !dar ? W - kart.offsetWidth - 24 : W) - sol); // 0.16.0: soldaki anahtar kişiler de yer tutar
    return { w, ox: sol + w / 2, h: Math.max(100, acik && dar ? H - kart.offsetHeight - 16 : H) };
  }

  // ---- tablo düzeni: her çift bir kutu grubudur; çocuklar bir sonraki şeritte, ana babalarının hizasında durur
  /* v47 · iki yön: Yatay'da kardeşler yan yana dizilir, kuşaklar aşağıya iner; Dikey'de kardeşler alt alta dizilir,
     kuşaklar sağa doğru ilerler (telefonun boyuna daha iyi oturur). Hesap tek eksen çiftiyle yapılır:
     a = kardeşlerin dizildiği eksen, b = kuşak ekseni; yatayda (a, b) = (x, y), dikeyde (a, b) = (y, x). */
  const HW = 152, HH = 58, HG = 18, KG = 24, AGB = 70, SH = 128;
  const DIKEY = 'sutun'; // v49: Dikey sağa doğru dallanır (kök solda, kuşaklar sütun sütun sağa); 'basamak' denemelik kalır · Dikey düğmesinin açtığı düzen: 'basamak' (alt alta, içeri girintili) ya da 'sutun' (kuşaklar yan yana sütun)
  let tabloYon = ''; // '' = yatay
  try { const y = localStorage.getItem('soyagacim-tablo-yon'); tabloYon = y === 'dikey' ? DIKEY : y === 'sutun' || y === 'basamak' ? y : ''; } catch { /* okunamıyor */ }
  function tabloDuzen(o, anaId, sol, ken, dik) {
    const { G, grup, kopru, kusak, enAz } = o;
    const U = dik ? HH : HW, V = dik ? HW : HH, kg = dik ? 16 : KG, agb = dik ? 46 : AGB, S = dik ? HW + 78 : SH;
    const P = (a, b) => (dik ? `${b} ${a}` : `${a} ${b}`);
    const kendi = (g) => g.kisiler.length * U + (g.kisiler.length - 1) * HG;
    const tw = new Map(), cx = new Map();
    const olc = (n) => { let alt = 0; G[n].cocuk.forEach((c, i) => { alt += olc(c) + (i ? kg : 0); }); const w = Math.max(kendi(G[n]), alt); tw.set(n, w); return w; };
    const koy = (n, x0) => {
      const g = G[n], w = tw.get(n);
      let alt = 0;
      g.cocuk.forEach((c, i) => { alt += tw.get(c) + (i ? kg : 0); });
      let x = x0 + (w - alt) / 2;
      for (const c of g.cocuk) { koy(c, x); x += tw.get(c) + kg; }
      const orta = g.cocuk.length ? (cx.get(g.cocuk[0]) + cx.get(g.cocuk[g.cocuk.length - 1])) / 2 : x0 + w / 2;
      cx.set(n, sinirla(orta, x0 + kendi(g) / 2, x0 + w - kendi(g) / 2));
    };
    const kokOf = (n) => { let i = 0; while (G[n].ust >= 0 && i++ < G.length) n = G[n].ust; return n; };
    const kokler = G.filter((g) => g.ust < 0).map((g) => g.no);
    for (const r of kokler) olc(r);
    const ana = kokOf(grup.has(anaId) ? grup.get(anaId) : kokler[0]);
    const x0lar = new Map([[ana, 0]]);
    koy(ana, 0);
    /* evlilikle bağlı öbür soylar, bağlandıkları kişinin durduğu yana dizilir */
    let solUc = -agb, sagUc = tw.get(ana) + agb;
    for (const r of kokler.filter((x) => x !== ana).sort((p, q) => tw.get(q) - tw.get(p))) {
      let solda = false;
      for (const q of kopru) {
        const obur = kokOf(q.kimden) === r ? q.kime : kokOf(q.kime) === r ? q.kimden : -1;
        if (obur < 0 || !cx.has(obur) || kokOf(obur) === r) continue;
        const k0 = kokOf(obur);
        solda = cx.get(obur) < x0lar.get(k0) + tw.get(k0) / 2;
        break;
      }
      const x0 = solda ? solUc - tw.get(r) : sagUc;
      koy(r, x0); x0lar.set(r, x0);
      if (solda) solUc = x0 - agb; else sagUc = x0 + tw.get(r) + agb;
    }
    const kaydir = sol - Math.min(...x0lar.values());
    const gb = (g) => ken + (kusak.get(g.capa) - enAz) * S, yer = new Map(), ab = new Map(), yollar = [];
    let maxA = 0, maxK = 0;
    for (const g of G) {
      const a0 = cx.get(g.no) + kaydir - kendi(g) / 2, b = gb(g);
      g.kisiler.forEach((id, i) => { const a = a0 + i * (U + HG); ab.set(id, a); yer.set(id, dik ? [b, a] : [a, b]); });
      maxA = Math.max(maxA, a0 + kendi(g)); maxK = Math.max(maxK, kusak.get(g.capa) - enAz);
    }
    for (const g of G) {
      const b = gb(g);
      for (let i = 1; i < g.kisiler.length; i++) {
        const a = ab.get(g.kisiler[i]), ya = a - HG / 2, yb = b + V / 2;
        yollar.push({ tur: 'es', d: `M${P(a - HG, yb)}L${P(a, yb)}`, yx: dik ? yb : ya, yy: dik ? ya : yb });
      }
      const ur = RENK.get(g.capa); // dal, çocuğun geldiği ailenin rengindedir
      if (g.ust >= 0) {
        const p = G[g.ust], pa = cx.get(p.no) + kaydir, pb = gb(p) + V, ca = ab.get(g.capa) + U / 2, mb = b - (S - V) / 2;
        const r = Math.min(14, Math.abs(ca - pa) / 2), yon = ca > pa ? 1 : -1; // köşeler yuvarlak: dal gibi kıvrılır
        yollar.push({ tur: 'dal', renk: ur && ur.ust >= 0 ? AILE_R[ur.ust] : '', d: r < 1 ? `M${P(pa, pb)}L${P(pa, b)}` : `M${P(pa, pb)}L${P(pa, mb - r)}Q${P(pa, mb)} ${P(pa + yon * r, mb)}L${P(ca - yon * r, mb)}Q${P(ca, mb)} ${P(ca, mb + r)}L${P(ca, b)}` });
      }
    }
    for (const q of kopru) {
      const p = G[q.kimden], pa = cx.get(p.no) + kaydir, pb = gb(p) + V, ca = ab.get(q.kisi) + U / 2, kb = gb(G[q.kime]);
      const br = RENK.get(q.kisi);
      yollar.push({ tur: 'bag', renk: br && br.ust >= 0 ? AILE_R[br.ust] : '', d: `M${P(pa, pb)}C${P(pa, pb + 48)},${P(ca, kb - 48)},${P(ca, kb)}` });
    }
    const satirlar = [];
    for (let n = 0; n <= maxK; n++) satirlar.push({ n, y: ken + n * S });
    const boyA = maxA + ken, boyB = ken * 2 + maxK * S + V;
    return { w: dik ? boyB : boyA, h: dik ? boyA : boyB, yer, yollar, satirlar, dik: !!dik, halkaDik: !!dik, S, V };
  }
  /* v47 · basamaklı düzen: her aile bir satırdır, çocuklar ana babalarının altında bir basamak içeride durur.
     Ağaç dar ve uzundur: telefonda yana kaydırmadan, yukarıdan aşağıya okunur. */
  function tabloBasamak(o, anaId, sol, ken) {
    const { G, grup, kopru, kusak, enAz } = o, GIR = 34, AR = 14, AGB2 = 30;
    const yer = new Map(), yollar = [], gx = new Map(), gy = new Map(), son = new Map();
    const sira = (g) => [g.capa, ...g.kisiler.filter((id) => id !== g.capa)]; // dal soyun çocuğuna iner: o başta, eşi yanında
    const kokOf = (n) => { let i = 0; while (G[n].ust >= 0 && i++ < G.length) n = G[n].ust; return n; };
    const kokler = G.filter((g) => g.ust < 0).map((g) => g.no);
    const ana = kokOf(grup.has(anaId) ? grup.get(anaId) : kokler[0]);
    let y = ken, maxX = 0, maxK = 0;
    const koy = (n) => {
      const g = G[n], d = kusak.get(g.capa) - enAz, x = sol + d * GIR, L = sira(g);
      gx.set(n, x); gy.set(n, y);
      L.forEach((id, i) => { yer.set(id, [x + i * (HW + HG), y]); if (i) yollar.push({ tur: 'es', d: `M${x + i * (HW + HG) - HG} ${y + HH / 2}H${x + i * (HW + HG)}`, yx: x + i * (HW + HG) - HG / 2, yy: y + HH / 2 }); });
      son.set(n, x + L.length * (HW + HG) - HG);
      maxX = Math.max(maxX, son.get(n)); maxK = Math.max(maxK, d);
      y += HH + AR;
      for (const c of g.cocuk) koy(c);
    };
    for (const r of [ana, ...kokler.filter((x) => x !== ana)]) { koy(r); y += AGB2; }
    for (const g of G) if (g.ust >= 0) {
      const ur = RENK.get(g.capa), tx = gx.get(g.ust) + 16, py = gy.get(g.ust) + HH, cx = gx.get(g.no), cy = gy.get(g.no) + HH / 2, r = Math.min(10, (cx - tx) / 2);
      yollar.push({ tur: 'dal', renk: ur && ur.ust >= 0 ? AILE_R[ur.ust] : '', d: r < 1 ? `M${tx} ${py}V${cy}` : `M${tx} ${py}V${cy - r}Q${tx} ${cy} ${tx + r} ${cy}H${cx}` });
    }
    /* evlilikle gelen kişinin kendi ana babası başka bir kökte durur: bağ sağ kenardan dolanır */
    for (const q of kopru) {
      const p = yer.get(q.kisi), br = RENK.get(q.kisi);
      if (!p || !gy.has(q.kimden)) continue;
      const px = son.get(q.kimden), py = gy.get(q.kimden) + HH / 2, sonda = p[0] + HW >= son.get(q.kime) - 1;
      const tx = sonda ? p[0] + HW : p[0] + HW / 2, ty = sonda ? p[1] + HH / 2 : p[1], dis = Math.max(px, tx) + 46;
      yollar.push({ tur: 'bag', renk: br && br.ust >= 0 ? AILE_R[br.ust] : '', d: sonda ? `M${px} ${py}C${dis} ${py},${dis} ${ty},${tx} ${ty}` : `M${px} ${py}C${px + 46} ${py},${tx} ${ty - 56},${tx} ${ty}` });
      maxX = Math.max(maxX, dis - 10);
    }
    const satirlar = [];
    for (let n = 0; n <= maxK; n++) satirlar.push({ n, y: sol + n * GIR });
    return { w: maxX + ken, h: y - AGB2 + ken, yer, yollar, satirlar, dik: true, bas: true, S: GIR, V: GIR - 16 };
  }
  /* 0.15.0 · anahtar kişinin ağacı: ortada kişi, solda baba tarafı, sağda anne tarafı */
  const BR = '#1c6fc4', AR = '#c22a6a'; // baba tarafı · anne tarafı dalları
  function tarafBitir(yer, yollar, ayrim, ken) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of yer.values()) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + HW); y0 = Math.min(y0, y); y1 = Math.max(y1, y + HH); }
    const dx = ken - x0, dy = ken + 34 - y0;
    for (const [id, [x, y]] of yer) yer.set(id, [x + dx, y + dy]);
    return { w: x1 - x0 + ken * 2, h: y1 - y0 + ken * 2 + 34, yer, satirlar: [], S: SH, V: HH, kay: [dx, dy], ayrim: ayrim + dx, taraf: true, yollar };
  }
  /* kuşaklar yukarıdan aşağıya iner; anne baba kişinin tepesinde, babanın soyu sola, annenin soyu sağa açılır */
  function tarafTac(t, ken) {
    const yer = new Map(), yollar = [], U = (n) => n * HW + (n - 1) * HG;
    const en = (u) => { u.w = Math.max(U(u.ids.length), u.c.reduce((s, c, i) => s + en(c) + (i ? KG : 0), 0)); return u.w; };
    const derin = (u) => (u.c.length ? 1 + Math.max(...u.c.map(derin)) : 0);
    const dal = (px, py, cx, cy, renk, kayma) => { // köşeli, yuvarlak dirsekli dal
      const mb = cy - 34 + (kayma || 0), r = Math.min(10, Math.abs(cx - px) / 2), s = cx > px ? 1 : -1;
      yollar.push({ tur: 'dal', renk, d: r < 1 ? `M${px} ${py}V${cy}` : `M${px} ${py}V${mb - r}Q${px} ${mb} ${px + s * r} ${mb}H${cx - s * r}Q${cx} ${mb} ${cx} ${mb + r}V${cy}` });
    };
    const yuzuk = (x, y) => yollar.push({ tur: 'es', d: `M${x - HG / 2} ${y}h${HG}`, yx: x, yy: y });
    /* bir aile ve altındakiler; ayna: anne tarafında sağdan sola hesaplanır */
    const koy = (u, x, sat, yon, renk) => {
      const gx = (a) => (yon > 0 ? -a - HW : a), kw = U(u.ids.length), cw = u.c.reduce((s, c, i) => s + c.w + (i ? KG : 0), 0), x0 = x + (u.w - kw) / 2, y = sat * SH;
      u.ids.forEach((id, i) => { const a = gx(x0 + i * (HW + HG)); yer.set(id, [a, y]); if (i) yuzuk(yon > 0 ? a + HW + HG / 2 : a - HG / 2, y + HH / 2); });
      u.cx = yon > 0 ? -(x0 + HW / 2) : x0 + HW / 2;
      const px = yon > 0 ? -(x0 + kw / 2) : x0 + kw / 2;
      let cx = x + (u.w - cw) / 2;
      for (const c of u.c) {
        koy(c, cx, sat + 1, yon, renk);
        const ck = K.get(c.ids[0]), es = u.ids.length > 2 ? u.ids.indexOf(ck.anne === u.ids[0] ? ck.baba : ck.anne) : -1, hx = x0 + es * (HW + HG) - HG / 2; // birden çok eş: çocuk kendi anne babasının halkasından iner
        dal(es > 0 ? (yon > 0 ? -hx : hx) : px, y + (u.ids.length > 1 ? HH / 2 : HH), c.cx, y + SH, renk, es > 1 ? 9 : 0); cx += c.w + KG;
      }
    };
    /* üvey kardeş: öteki anne ya da baba kayıtlıysa dal o çiftten (ya da ortak olan kişiden) iner; hepsi yerleşince çizilir */
    const uveyler = [], uvey = (u, b, a, sat, renk) => {
      const k = K.get(u.ids[0]), bv = b && k.baba === b.id, av = a && k.anne === a.id;
      if (bv && a && k.anne && !av) { uveyler.push([u, b.id, k.anne, sat, renk]); return true; }
      if (av && b && k.baba && !bv) { uveyler.push([u, a.id, k.baba, sat, renk]); return true; }
      return false;
    };
    en(t.birim); t.kardes.forEach(en);
    const once = t.kardes.filter((u) => yasSirasi(K.get(u.ids[0]), K.get(t.p)) < 0), sonra = t.kardes.filter((u) => !once.includes(u));
    const b0 = -t.birim.w / 2 + (t.birim.ids.length > 1 ? U(t.birim.ids.length) / 2 - HW / 2 : 0); // kişinin kutusu tam ortada
    koy(t.birim, b0, 0, -1, '');
    let sol = b0, sag = b0 + t.birim.w;
    for (const u of [...once].reverse()) { sol -= KG + u.w; koy(u, sol, 0, -1, ''); }
    for (const u of sonra) { koy(u, sag + KG, 0, -1, ''); sag += KG + u.w; }
    const yan = HW + HG / 2;
    const anneVar = !!t.anne, babaVar = !!t.baba;
    if (babaVar || anneVar) {
      const px = babaVar && anneVar ? 0 : babaVar ? -yan + HW / 2 : yan - HW / 2, py = -SH + (babaVar && anneVar ? HH / 2 : HH);
      for (const u of [t.birim, ...t.kardes]) if (u === t.birim || !uvey(u, t.baba, t.anne, 0, '')) dal(px, py, u.cx, 0, '');
      if (babaVar && anneVar) yuzuk(0, -SH + HH / 2);
    }
    const taraf = (n, yon) => {
      if (!n) return;
      const renk = yon < 0 ? BR : AR, sinir = new Map(), gx = (a) => (yon > 0 ? -a - HW : a), ort = (a) => (yon > 0 ? -a : a);
      const lim = (r) => (sinir.has(r) ? sinir.get(r) : r >= 0 ? (yon < 0 ? sol : -sag) : 0);
      n.x = -yan; yer.set(n.id, [gx(n.x), -SH]); sinir.set(-1, n.x);
      let sira = [n];
      for (let g = 1; sira.length && g < 40; g++) {
        /* bu kuşağın kardeşleri: dışarıya doğru, çocuklarıyla birlikte */
        sira.forEach((m, no) => {
          m.ek.forEach((id) => { const x = lim(-g) - HG - HW; yer.set(id, [gx(x), -g * SH]); yuzuk(ort(x + HW + HG / 2), -g * SH + HH / 2); sinir.set(-g, x); });
          for (const u of [...m.kardes].reverse()) {
            en(u);
            let x = Infinity;
            for (let r = -g; r <= -g + derin(u); r++) x = Math.min(x, lim(r));
            x -= KG + u.w; koy(u, x, -g, yon, renk);
            for (let r = -g; r <= -g + derin(u); r++) sinir.set(r, x);
          }
          m.no = no;
        });
        /* bir üst kuşak: ana babaları tepelerinde, içtekinden başlayarak */
        const ust = [];
        for (const m of [...sira].sort((a, b) => b.x - a.x)) {
          const L = (yon < 0 ? [m.baba, m.anne] : [m.anne, m.baba]).filter(Boolean);
          if (!L.length) continue;
          const w = U(L.length), x = Math.min(m.x + HW / 2 - w / 2, lim(-g - 1) - (sinir.has(-g - 1) ? KG : KG / 2) - w), y = -(g + 1) * SH;
          L.forEach((a, i) => { a.x = x + i * (HW + HG); yer.set(a.id, [gx(a.x), y]); });
          if (L.length > 1) yuzuk(ort(x + HW + HG / 2), y + HH / 2);
          sinir.set(-g - 1, x);
          const px = ort(x + w / 2), py = y + (L.length > 1 ? HH / 2 : HH), kayma = (m.no % 3) * 7 - 6;
          dal(px, py, ort(m.x + HW / 2), -g * SH, renk, kayma);
          for (const u of m.kardes) if (!uvey(u, m.baba, m.anne, -g, renk)) dal(px, py, u.cx, -g * SH, renk, kayma);
          ust.push(...L);
        }
        sira = ust;
      }
    };
    taraf(t.baba, -1); taraf(t.anne, 1);
    for (const [u, ortak, oteki, sat, renk] of uveyler) {
      const a = yer.get(ortak), b = yer.get(oteki), yanyana = b && b[1] === a[1] && Math.abs(Math.abs(b[0] - a[0]) - HW - HG) < 1;
      dal(yanyana ? (a[0] + b[0] + HW) / 2 : a[0] + HW / 2, a[1] + (yanyana ? HH / 2 : HH), u.cx, sat * SH, renk, 10);
    }
    /* herkes bir kez yer aldığı için çizilemeyen bağlar (akraba evliliği): kesik çizgi */
    const cizili = new Set(), yaz = (x, y) => { cizili.add(x + '>' + y); cizili.add(y + '>' + x); };
    const gez = (u) => { u.ids.forEach((id) => yaz(u.ids[0], id)); for (const c of u.c) { for (const id of u.ids) yaz(c.ids[0], id); gez(c); } };
    const gezAta = (m) => {
      if (!m) return;
      for (const id of m.ek) yaz(m.id, id);
      if (m.baba && m.anne) yaz(m.baba.id, m.anne.id);
      for (const a of [m.baba, m.anne]) if (a) { yaz(m.id, a.id); for (const u of m.kardes) yaz(u.ids[0], a.id); }
      m.kardes.forEach(gez); gezAta(m.baba); gezAta(m.anne);
    };
    for (const [u, , oteki] of uveyler) yaz(u.ids[0], oteki);
    gez(t.birim); gezAta({ id: t.p, ek: [], kardes: t.kardes, baba: t.baba, anne: t.anne });
    for (const id of t.uye) {
      const k = K.get(id), c = yer.get(id), ust = [k.baba, k.anne].filter((x) => x && t.uye.has(x) && !cizili.has(id + '>' + x));
      if (ust.length) { const a = yer.get(ust[0]), x1 = a[0] + HW / 2, y1 = a[1] + HH, x2 = c[0] + HW / 2, y2 = c[1], o = Math.max(40, Math.abs(y2 - y1) / 2); yollar.push({ tur: 'bag', d: `M${x1} ${y1}C${x1} ${y1 + o} ${x2} ${y2 - o} ${x2} ${y2}` }); }
      for (const e of esler(k)) if (id < e.id && t.uye.has(e.id) && !cizili.has(id + '>' + e.id)) { const b = yer.get(e.id), x1 = c[0] + HW / 2, x2 = b[0] + HW / 2; yollar.push({ tur: 'bag', d: `M${x1} ${c[1] + HH}C${x1} ${c[1] + HH + 46} ${x2} ${b[1] + HH + 46} ${x2} ${b[1] + HH}` }); }
    }
    return tarafBitir(yer, yollar, 0, ken);
  }
  const tabloYap = (o, anaId, kucuk2) => TARAF && o === A ? tarafTac(TARAF, kucuk2 ? 10 : 60) : (tabloYon === 'basamak' ? tabloBasamak(o, anaId, kucuk2 ? 10 : 18, kucuk2 ? 10 : 46) : tabloDuzen(o, anaId, kucuk2 ? 10 : tabloYon ? 78 : 96, kucuk2 ? 10 : 46, !!tabloYon));
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svgEl = (ad, oz) => { const e = document.createElementNS(SVGNS, ad); for (const k in oz) e.setAttribute(k, oz[k]); return e; };
  function hucre(k) {
    const b = dugme(`soy-hucre${k.c ? ' c-' + k.c : ''}${k.vt ? ' vefat' : ''}${k.ben ? ' ben' : ''}${k.id === secili ? ' secili' : ''}${secilenler.includes(k.id) ? ' coklu' : ''}${eksigi(k).length ? ' eksik' : ''}${k.an ? ' anahtar' : ''}`, '', () => { if (performance.now() - surukleme > 350) sec(k.id); });
    b.dataset.id = k.id;
    b.setAttribute('aria-label', `${tamAd(k)}${yillar(k) ? ', ' + yillar(k) : ''}. Kendi soyunu ve bilgilerini aç`);
    const y = el('span', 'soy-hucre-yazi');
    y.append(el('b', '', tamAd(k)), el('small', '', !k.vt && gun(k.dt) ? tarihYaz(k.dt) : yillar(k)));
    b.append(rozet(k), y);
    if (k.an) b.appendChild(anahtarIm());
    renkVer(b, k.id);
    return b;
  }
  function tabloKur(kap, d, serit) {
    kap.replaceChildren();
    kap.style.width = d.w + 'px'; kap.style.height = d.h + 'px';
    if (serit) for (const s of d.satirlar) {
      const r = el('div', `soy-serit k${s.n % 6}${s.n % 2 ? ' tek' : ''}${d.dik ? ' dik' : ''}${d.bas ? ' bas' : ''}`);
      if (d.dik) { r.style.left = (s.y - (d.S - d.V) / 2) + 'px'; r.style.width = d.S + 'px'; }
      else { r.style.top = (s.y - (d.S - d.V) / 2) + 'px'; r.style.height = d.S + 'px'; }
      r.appendChild(el('span', '', d.bas ? `${s.n + 1}.` : `${s.n + 1}. kuşak`));
      kap.appendChild(r);
    }
    const svg = svgEl('svg', { width: d.w, height: d.h, viewBox: `0 0 ${d.w} ${d.h}`, class: 'soy-cizgi', 'aria-hidden': 'true' }), ic = svgEl('g', d.kay ? { transform: `translate(${d.kay[0]} ${d.kay[1]})` } : {});
    svg.appendChild(ic);
    for (const y of d.yollar) if (y.tur !== 'es') ic.appendChild(svgEl('path', { d: y.d, class: 'alt' })); // açık bir hale: renkli dal her artalanda okunur
    for (const y of d.yollar) { const p = svgEl('path', { d: y.d, class: y.tur }); if (y.renk) p.style.stroke = y.renk; ic.appendChild(p); }
    for (const y of d.yollar) if (y.tur === 'es') for (const dx of [-3.2, 3.2]) ic.appendChild(svgEl('circle', { cx: y.yx + (d.halkaDik ? 0 : dx), cy: y.yy + (d.halkaDik ? dx : 0), r: 4.8, class: 'yuzuk' })); // evlilik: iç içe iki halka
    kap.appendChild(svg);
    for (const [id, [x, y]] of d.yer) { const b = hucre(K.get(id)); if (TARAF && id === TARAF.p) b.classList.add('odak'); b.style.left = x + 'px'; b.style.top = y + 'px'; kap.appendChild(b); }
  }
  let TD = null; // ana tablonun düzeni
  const TT = { x: 0, y: 0, s: 1 }, TH2 = { x: 0, y: 0, s: 1 };
  function tabloCiz() {
    TD = A ? tabloYap(A, (ben() || {}).id, false) : null;
    if (!TD) { $('soy-tablo-ic').replaceChildren(); return; }
    tabloKur($('soy-tablo-ic'), TD, true);
    $('soy-tablo').classList.toggle('odakli', !!secili);
  }
  function tabloSigdir(tum, aninda) {
    if (!TD) return;
    const a = bosAlan(), b = ben(), p = b && TD.yer.get(b.id);
    let s = sinirla(Math.min(a.w / TD.w, a.h / TD.h) * 0.96, 0.04, 1.3), mx = TD.w / 2, my = TD.h / 2;
    if (TD.taraf && !tum) { // anahtar kişinin ağacı: kişi ortada, anne ve baba tarafı iki yanında
      s = sinirla(a.w / 684, 0.54, 1);
      if (p) { mx = TD.ayrim; my = p[1] + HH / 2; }
      if (TD.h * s < a.h) my = TD.h / 2;
    } else if (!tum && TD.bas) { // basamaklı düzen ene sığdırılır: yalnız aşağı kaydırılır
      s = sinirla(a.w / TD.w * 0.97, 0.55, 1.05);
      const yx = a.w / 2 / s, yy = a.h / 2 / s;
      if (TD.w * s > a.w) mx = sinirla(p ? p[0] + HW / 2 : mx, yx, TD.w - yx);
      if (TD.h * s > a.h) my = sinirla(p ? p[1] + HH / 2 : my, yy, TD.h - yy);
    } else if (!tum && s < 0.72) { // sığmıyorsa okunur boyda, benim çevrem ortada
      s = 0.72;
      const yx = a.w / 2 / s, yy = a.h / 2 / s;
      if (TD.w * s > a.w) mx = sinirla(p ? p[0] + HW / 2 : mx, yx, TD.w - yx);
      if (TD.h * s > a.h) my = sinirla(p ? p[1] + HH / 2 : my, yy, TD.h - yy);
    }
    TH2.s = s; TH2.x = a.ox - mx * s; TH2.y = a.h / 2 - my * s;
    if (aninda) { TT.s = TH2.s; TT.x = TH2.x; TT.y = TH2.y; }
    kirli = true;
  }
  function tabloOdak(id) {
    const p = TD && TD.yer.get(id);
    if (!p) return;
    const a = bosAlan();
    if (TH2.s < 0.6) TH2.s = 0.8;
    TH2.x = a.ox - (p[0] + HW / 2) * TH2.s; TH2.y = a.h * 0.45 - (p[1] + HH / 2) * TH2.s;
    kirli = true;
  }
  /* anne ya da baba tarafına kayar; kart açılmaz */
  function tabloKay(id) {
    const p = TD && TD.yer.get(id);
    if (!p) return;
    const a = bosAlan();
    if (TH2.s < 0.72) TH2.s = 0.72;
    TH2.x = a.ox - (p[0] + HW / 2) * TH2.s; TH2.y = a.h * 0.42 - (p[1] + HH / 2) * TH2.s;
    kirli = true;
  }
  const tabloBuyut = (f, x, y) => { const s = sinirla(TH2.s * f, 0.04, 8), g = s / TH2.s; TH2.x = x - (x - TH2.x) * g; TH2.y = y - (y - TH2.y) * g; TH2.s = s; kirli = true; };
  const tabloNokta = (id) => { const p = TD && TD.yer.get(id); return p ? { x: TT.x + (p[0] + HW / 2) * TT.s, y: TT.y + (p[1] + HH / 2) * TT.s, w: HW * TT.s, h: HH * TT.s } : null; };
  /* yumuşak geçiş: görünen değer hedefe doğru kayar */
  function yaklas(g, h, olcek) {
    const f = Math.abs(h.x - g.x) + Math.abs(h.y - g.y) + Math.abs(h.s - g.s) * olcek;
    if (f < 0.05 && !kirli) return false;
    const k = f < 0.5 || azHareket.matches ? 1 : 0.22;
    g.x += (h.x - g.x) * k; g.y += (h.y - g.y) * k; g.s += (h.s - g.s) * k;
    kirli = false;
    return true;
  }
  let tabloOynar = 0;
  function tabloKare() {
    if (!yaklas(TT, TH2, 400)) { // 0.14.0: kalabalık ailede tablo çok geniştir; dururken ayrı katman olarak bellekte tutulmaz
      if (tabloOynar && performance.now() - tabloOynar > 400) { tabloOynar = 0; $('soy-tablo-ic').style.willChange = ''; }
      return;
    }
    if (!tabloOynar) $('soy-tablo-ic').style.willChange = 'transform';
    tabloOynar = performance.now();
    $('soy-tablo-ic').style.transform = `translate(${TT.x.toFixed(1)}px,${TT.y.toFixed(1)}px) scale(${TT.s.toFixed(4)})`;
    if (TD && TD.taraf) $('soy-tablo').style.setProperty('--ay', (TT.x + TD.ayrim * TT.s).toFixed(1) + 'px'); // mavi ile pembenin sınırı
    bagCiz();
  }
  /* buğulu bağ: seçilen kişiyle (ya da yerle) kart arasında ışıklı bir yol; ana görünümle bağ kopmaz */
  function bagCiz() {
    const svg = $('soy-bag'), kart = $('soy-kart');
    const p = kart.hidden || kart.classList.contains('kucuk') ? null : gorunus === 'tablo' && secili ? tabloNokta(secili) : gorunus === 'harita' ? haritaNokta() : null;
    let d = '';
    if (p && W < 720) {
      const tx = kart.offsetLeft + kart.offsetWidth / 2, ty = kart.offsetTop + 3, sy = p.y + p.h / 2, m = (ty - sy) / 2;
      if (m > 6) d = `M${p.x.toFixed(1)} ${sy.toFixed(1)}C${p.x.toFixed(1)} ${(sy + m).toFixed(1)},${tx} ${(ty - m).toFixed(1)},${tx} ${ty}`;
    } else if (p) {
      const tx = kart.offsetLeft + 3, sx = p.x + p.w / 2, ty = sinirla(p.y, kart.offsetTop + 50, kart.offsetTop + kart.offsetHeight - 50), m = (tx - sx) / 2;
      if (m > 6) d = `M${sx.toFixed(1)} ${p.y.toFixed(1)}C${(sx + m).toFixed(1)} ${p.y.toFixed(1)},${(tx - m).toFixed(1)} ${ty.toFixed(1)},${tx} ${ty.toFixed(1)}`;
    }
    svg.classList.toggle('yok', !d);
    if (d) for (const y of svg.children) y.setAttribute('d', d);
  }

  // ---- harita: Türkiye'nin sadeleştirilmiş çizimi; ağaç Şambayat'tan büyür, dallar yaşanan yerlere uzanır
  /* kıyı ve sınır elle sadeleştirilmiş bir çizimdir (boylam, enlem); ölçü almak için değil, yön göstermek içindir */
  const ANADOLU = [29.15, 41.22, 29.6, 41.18, 30.2, 41.15, 30.7, 41.1, 31.2, 41.1, 31.4, 41.3, 31.8, 41.46, 32.2, 41.72, 32.8, 41.87, 33.3, 42.02, 34, 41.98, 34.6, 41.95, 34.95, 42.1, 35.2, 42.02, 35.1, 41.65, 35.5, 41.65, 35.95, 41.74, 36.15, 41.45, 36.4, 41.25, 36.7, 41.38, 37.05, 41.2, 37.3, 41.12, 37.6, 41.05, 37.9, 40.98, 38.4, 40.93, 38.8, 41.02, 39.2, 41.08, 39.7, 41, 40.2, 40.93, 40.5, 41.03, 41, 41.2, 41.4, 41.4, 41.55, 41.52, 42, 41.5, 42.5, 41.44, 42.85, 41.58, 43.2, 41.3, 43.47, 41.12, 43.75, 40.74, 43.6, 40.45, 43.7, 40.1, 44.3, 40.03, 44.8, 39.7, 44.45, 39.42, 44.1, 39.38, 44.05, 39, 44.3, 38.85, 44.3, 38.4, 44.48, 38.3, 44.25, 37.95, 44.6, 37.72, 44.8, 37.2, 44.3, 37, 43.9, 37.25, 43, 37.35, 42.36, 37.11, 42.2, 37.28, 41.2, 37.07, 40.2, 36.88, 39.2, 36.66, 38.4, 36.9, 37.6, 36.75, 37.1, 36.65, 36.7, 36.83, 36.6, 36.25, 36.4, 36.2, 36.38, 36, 36.15, 35.83, 35.92, 35.93, 35.98, 36.1, 35.78, 36.32, 36.17, 36.6, 36.2, 36.9, 35.8, 36.78, 35.4, 36.57, 34.9, 36.75, 34.6, 36.78, 34.1, 36.3, 33.6, 36.14, 33, 36.08, 32.8, 36.02, 32.3, 36.25, 32, 36.54, 31.4, 36.78, 30.75, 36.86, 30.57, 36.6, 30.5, 36.3, 30.4, 36.2, 30.15, 36.3, 29.65, 36.18, 29.3, 36.25, 29.1, 36.63, 28.7, 36.7, 28.25, 36.83, 28, 36.58, 27.4, 36.68, 28.2, 37.02, 27.4, 37, 27.25, 37.35, 27.2, 37.7, 27, 38.05, 26.4, 38.25, 26.3, 38.32, 26.4, 38.66, 26.75, 38.4, 27.1, 38.42, 26.75, 38.67, 26.9, 39.07, 26.7, 39.3, 26.95, 39.56, 26.07, 39.47, 26.17, 40, 26.4, 40.15, 26.7, 40.4, 27.3, 40.42, 27.9, 40.52, 28, 40.35, 28.9, 40.37, 29.15, 40.43, 28.8, 40.53, 29.27, 40.66, 29.92, 40.73, 29.35, 40.8, 29.05, 40.98];
  const TRAKYA = [26.04, 40.74, 26.36, 41.25, 26.6, 41.35, 26.33, 41.72, 26.6, 41.95, 27, 42, 27.3, 42.1, 27.6, 41.97, 28.03, 41.98, 28.15, 41.58, 28.6, 41.37, 29.07, 41.24, 29.05, 41.05, 28.98, 41, 28.6, 40.96, 28.25, 41.07, 27.5, 40.97, 27.1, 40.6, 26.67, 40.4, 26.2, 40.05, 26.25, 40.3, 26.8, 40.62, 26.3, 40.6];
  /* yer adları: önce Şambayat ve Adıyaman ilçeleri, sonra 81 il (yaklaşık merkez konumları; ":" sonrası öbür adı) */
  const ILCELER = 'Şambayat:38.05:37.68|Besni:37.86:37.69|Gölbaşı:37.65:37.78|Kâhta:38.62:37.78|Çelikhan:38.24:38.03|Gerger:39.03:38.03|Samsat:38.48:37.58|Sincik:38.62:38.04|Tut:37.92:37.8';
  const ILLER = 'Adana:35.32:37|Adıyaman:38.28:37.76|Afyonkarahisar:30.54:38.76:afyon|Ağrı:43.05:39.72|Aksaray:34.03:38.37|Amasya:35.83:40.65|Ankara:32.85:39.93|Antalya:30.7:36.89|Ardahan:42.7:41.11|Artvin:41.82:41.18|Aydın:27.84:37.85|Balıkesir:27.89:39.65|Bartın:32.34:41.64|Batman:41.13:37.88|Bayburt:40.23:40.26|Bilecik:29.98:40.14|Bingöl:40.5:38.88|Bitlis:42.11:38.4|Bolu:31.61:40.73|Burdur:30.29:37.72|Bursa:29.06:40.19|Çanakkale:26.41:40.15|Çankırı:33.62:40.6|Çorum:34.95:40.55|Denizli:29.09:37.78|Diyarbakır:40.23:37.91|Düzce:31.16:40.84|Edirne:26.56:41.68|Elazığ:39.22:38.68|Erzincan:39.49:39.75|Erzurum:41.27:39.9|Eskişehir:30.52:39.78|Gaziantep:37.38:37.07:antep|Giresun:38.39:40.91|Gümüşhane:39.48:40.46|Hakkari:43.74:37.57|Hatay:36.16:36.2:antakya|Iğdır:44.04:39.92|Isparta:30.55:37.76|İstanbul:28.98:41.01|İzmir:27.14:38.42|Kahramanmaraş:36.93:37.58:maras|Karabük:32.62:41.2|Karaman:33.22:37.18|Kars:43.1:40.6|Kastamonu:33.78:41.38|Kayseri:35.49:38.73|Kırıkkale:33.51:39.85|Kırklareli:27.23:41.73|Kırşehir:34.16:39.15|Kilis:37.12:36.72|Kocaeli:29.92:40.77:izmit|Konya:32.48:37.87|Kütahya:29.98:39.42|Malatya:38.31:38.35|Manisa:27.43:38.61|Mardin:40.74:37.31|Mersin:34.63:36.8:icel|Muğla:28.36:37.22|Muş:41.49:38.74|Nevşehir:34.71:38.62|Niğde:34.68:37.97|Ordu:37.88:40.98|Osmaniye:36.25:37.07|Rize:40.52:41.02|Sakarya:30.4:40.78:adapazari|Samsun:36.33:41.29|Siirt:41.94:37.93|Sinop:35.15:42.03|Sivas:37.02:39.75|Şanlıurfa:38.79:37.16:urfa|Şırnak:42.46:37.52|Tekirdağ:27.51:40.98|Tokat:36.55:40.31|Trabzon:39.72:41|Tunceli:39.55:39.11|Uşak:29.41:38.68|Van:43.38:38.49|Yalova:29.27:40.65|Yozgat:34.81:39.82|Zonguldak:31.79:41.45';
  const duz = (s) => (s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[âá]/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').replace(/[^a-z0-9]+/g, ' ').trim();
  const yerOku = (s, ilce) => s.split('|').map((x) => { const [ad, lon, lat, ...takma] = x.split(':'); return { ad, lon: +lon, lat: +lat, ilce, anahtar: [duz(ad), ...takma] }; });
  /* 0.4.0: öteki illerin ilçeleri (il=ilçe:boylam:enlem|…; yaklaşık ilçe merkezleri, elle yazıldı; ölçü için değil, yön içindir).
     Listede olmayan ilçe yazılırsa kişi ilin merkezinde görünür. */
  const ILCE_T = 'Adana=Aladağ:35.4:37.55|Ceyhan:35.81:37.03|Çukurova:35.25:37.05|Feke:35.91:37.82|İmamoğlu:35.66:37.26|Karaisalı:35.06:37.26|Karataş:35.38:36.57|Kozan:35.82:37.45|Pozantı:34.87:37.43|Saimbeyli:36.09:37.99|Sarıçam:35.42:37.04|Seyhan:35.3:36.98|Tufanbeyli:36.22:38.26|Yumurtalık:35.79:36.77|Yüreğir:35.36:36.98'
    + ';Afyonkarahisar=Başmakçı:30.01:37.9|Bayat:30.92:38.98|Bolvadin:31.05:38.71|Çay:31.03:38.59|Çobanlar:30.78:38.7|Dazkırı:29.86:37.92|Dinar:30.17:38.07|Emirdağ:31.15:39.02|Evciler:29.89:38.04|Hocalar:29.97:38.58|İhsaniye:30.41:39.03|İscehisar:30.75:38.86|Kızılören:30.15:38.26|Sandıklı:30.27:38.46|Sinanpaşa:30.24:38.74|Sultandağı:31.24:38.53|Şuhut:30.55:38.53'
    + ';Ağrı=Diyadin:43.68:39.54|Doğubayazıt:44.08:39.55:dogubeyazit|Eleşkirt:42.67:39.8|Hamur:42.99:39.61|Patnos:42.86:39.23|Taşlıçay:43.37:39.63|Tutak:42.78:39.54'
    + ';Aksaray=Ağaçören:33.87:38.87|Eskil:33.41:38.4|Gülağaç:34.35:38.4|Güzelyurt:34.37:38.28|Ortaköy:34.04:38.74|Sarıyahşi:33.84:38.98|Sultanhanı:33.55:38.25'
    + ';Amasya=Göynücek:35.52:40.4|Gümüşhacıköy:35.21:40.87|Hamamözü:35.02:40.78|Merzifon:35.46:40.87|Suluova:35.65:40.83|Taşova:36.32:40.76'
    + ';Ankara=Akyurt:33.09:40.13|Altındağ:32.88:39.96|Ayaş:32.33:40.02|Bala:33.12:39.55|Beypazarı:31.92:40.17|Çamlıdere:32.47:40.49|Çankaya:32.86:39.9|Çubuk:33.03:40.24|Elmadağ:33.23:39.92|Etimesgut:32.67:39.95|Evren:33.81:39.02|Gölbaşı:32.8:39.79|Güdül:32.24:40.21|Haymana:32.5:39.43|Kahramankazan:32.68:40.23:kazan|Kalecik:33.41:40.1|Keçiören:32.86:40|Kızılcahamam:32.65:40.47|Mamak:32.92:39.93|Nallıhan:31.35:40.19|Polatlı:32.15:39.58|Pursaklar:32.9:40.04|Sincan:32.58:39.97|Şereflikoçhisar:33.54:38.94:serefli kochisar|Yenimahalle:32.81:39.97'
    + ';Antalya=Akseki:31.79:37.05|Aksu:30.84:36.95|Alanya:32:36.54|Demre:29.98:36.24|Döşemealtı:30.6:37.02|Elmalı:29.92:36.74|Finike:30.15:36.3|Gazipaşa:32.31:36.27|Gündoğmuş:31.99:36.81|İbradı:31.6:37.1|Kaş:29.64:36.2|Kemer:30.56:36.6|Kepez:30.72:36.94|Konyaaltı:30.63:36.87|Korkuteli:30.2:37.06|Kumluca:30.29:36.37|Manavgat:31.44:36.79|Muratpaşa:30.72:36.89|Serik:31.1:36.92'
    + ';Ardahan=Çıldır:43.13:41.13|Damal:42.84:41.34|Göle:42.61:40.79|Hanak:42.84:41.23|Posof:42.73:41.51'
    + ';Artvin=Ardanuç:42.06:41.13|Arhavi:41.31:41.35|Borçka:41.68:41.36|Hopa:41.43:41.39|Kemalpaşa:41.52:41.48|Murgul:41.56:41.28|Şavşat:42.36:41.24|Yusufeli:41.54:40.82'
    + ';Aydın=Bozdoğan:28.31:37.67|Buharkent:28.74:37.96|Çine:28.06:37.61|Didim:27.27:37.38|Efeler:27.84:37.85|Germencik:27.6:37.87|İncirliova:27.72:37.85|Karacasu:28.6:37.73|Karpuzlu:27.83:37.56|Koçarlı:27.7:37.76|Köşk:28.05:37.85|Kuşadası:27.26:37.86|Kuyucak:28.46:37.91|Nazilli:28.32:37.91|Söke:27.41:37.75|Sultanhisar:28.16:37.89|Yenipazar:28.2:37.83'
    + ';Balıkesir=Altıeylül:27.88:39.64|Ayvalık:26.69:39.32|Balya:27.58:39.75|Bandırma:27.98:40.35|Bigadiç:28.13:39.39|Burhaniye:26.97:39.5|Dursunbey:28.63:39.59|Edremit:27.02:39.6|Erdek:27.79:40.4|Gömeç:26.84:39.39|Gönen:27.65:40.1|Havran:27.1:39.56|İvrindi:27.49:39.58|Karesi:27.89:39.66|Kepsut:28.15:39.69|Manyas:27.97:40.05|Marmara:27.55:40.59|Savaştepe:27.65:39.38|Sındırgı:28.18:39.24|Susurluk:28.16:39.91'
    + ';Bartın=Amasra:32.39:41.75|Kurucaşile:32.72:41.84|Ulus:32.64:41.59'
    + ';Batman=Beşiri:41.29:37.92|Gercüş:41.38:37.57|Hasankeyf:41.41:37.71|Kozluk:41.49:38.19|Sason:41.42:38.33'
    + ';Bayburt=Aydıntepe:40.14:40.38|Demirözü:39.89:40.16'
    + ';Bilecik=Bozüyük:30.04:39.91|Gölpazarı:30.32:40.28|İnhisar:30.38:40.05|Osmaneli:30.02:40.36|Pazaryeri:29.9:39.99|Söğüt:30.18:40.02|Yenipazar:30.52:40.18'
    + ';Bingöl=Adaklı:40.48:39.23|Genç:40.56:38.75|Karlıova:41.01:39.3|Kiğı:40.35:39.31|Solhan:41.05:38.97|Yayladere:40.07:39.23|Yedisu:40.55:39.43'
    + ';Bitlis=Adilcevaz:42.73:38.8|Ahlat:42.49:38.75|Güroymak:42.02:38.58|Hizan:42.43:38.23|Mutki:41.92:38.41|Tatvan:42.28:38.5'
    + ';Bolu=Dörtdivan:32.06:40.72|Gerede:32.19:40.8|Göynük:30.78:40.4|Kıbrıscık:31.85:40.41|Mengen:32.08:40.94|Mudurnu:31.21:40.47|Seben:31.57:40.41|Yeniçağa:32.03:40.77'
    + ';Burdur=Ağlasun:30.53:37.65|Altınyayla:29.55:37|Bucak:30.59:37.46|Çavdır:29.69:37.16|Çeltikçi:30.48:37.53|Gölhisar:29.51:37.14|Karamanlı:29.82:37.37|Kemer:30.06:37.35|Tefenni:29.78:37.31|Yeşilova:29.76:37.51'
    + ';Bursa=Büyükorhan:28.89:39.77|Gemlik:29.16:40.43|Gürsu:29.19:40.22|Harmancık:29.15:39.68|İnegöl:29.51:40.08|İznik:29.72:40.43|Karacabey:28.36:40.22|Keles:29.23:39.91|Kestel:29.21:40.2|Mudanya:28.88:40.38|Mustafakemalpaşa:28.41:40.04:mustafa kemalpasa|Nilüfer:28.99:40.21|Orhaneli:28.99:39.9|Orhangazi:29.31:40.49|Osmangazi:29.05:40.2|Yenişehir:29.65:40.26|Yıldırım:29.09:40.19'
    + ';Çanakkale=Ayvacık:26.4:39.6|Bayramiç:26.61:39.81|Biga:27.24:40.23|Bozcaada:26.07:39.83|Çan:27.05:40.03|Eceabat:26.36:40.18|Ezine:26.34:39.79|Gelibolu:26.67:40.41|Gökçeada:25.9:40.2|Lapseki:26.69:40.34|Yenice:27.26:39.93'
    + ';Çankırı=Atkaracalar:33.07:40.82|Bayramören:33.2:40.94|Çerkeş:32.89:40.81|Eldivan:33.5:40.53|Ilgaz:33.63:40.92|Kızılırmak:33.71:40.35|Korgun:33.52:40.73|Kurşunlu:33.26:40.84|Orta:33.11:40.62|Şabanözü:33.28:40.48|Yapraklı:33.78:40.76'
    + ';Çorum=Alaca:34.84:40.17|Bayat:34.26:40.65|Boğazkale:34.61:40.02|Dodurga:34.81:40.85|İskilip:34.47:40.74|Kargı:34.49:41.13|Laçin:34.89:40.77|Mecitözü:35.29:40.52|Oğuzlar:34.7:40.77|Ortaköy:35.25:40.27|Osmancık:34.8:40.97|Sungurlu:34.37:40.17|Uğurludağ:34.45:40.44'
    + ';Denizli=Acıpayam:29.35:37.42|Babadağ:28.86:37.81|Baklan:29.61:38|Bekilli:29.42:38.23|Beyağaç:28.89:37.23|Bozkurt:29.61:37.82|Buldan:28.83:38.04|Çal:29.4:38.08|Çameli:29.34:37.07|Çardak:29.67:37.82|Çivril:29.74:38.3|Güney:29.07:38.15|Honaz:29.27:37.76|Kale:28.84:37.44|Merkezefendi:29.07:37.8|Pamukkale:29.11:37.78|Sarayköy:28.93:37.92|Serinhisar:29.27:37.58|Tavas:29.07:37.57'
    + ';Diyarbakır=Bağlar:40.19:37.91|Bismil:40.66:37.85|Çermik:39.45:38.14|Çınar:40.41:37.72|Çüngüş:39.29:38.21|Dicle:40.07:38.37|Eğil:40.08:38.26|Ergani:39.76:38.27|Hani:40.4:38.41|Hazro:40.78:38.26|Kayapınar:40.16:37.94|Kocaköy:40.5:38.29|Kulp:41.01:38.5|Lice:40.65:38.46|Silvan:41.01:38.14|Sur:40.24:37.91|Yenişehir:40.21:37.93'
    + ';Düzce=Akçakoca:31.17:41.09|Cumayeri:30.95:40.87|Çilimli:31.05:40.89|Gölyaka:31:40.78|Gümüşova:30.94:40.85|Kaynaşlı:31.31:40.77|Yığılca:31.45:40.96'
    + ';Edirne=Enez:26.08:40.72|Havsa:26.82:41.55|İpsala:26.38:40.92|Keşan:26.63:40.86|Lalapaşa:26.73:41.84|Meriç:26.42:41.19|Süloğlu:26.91:41.77|Uzunköprü:26.69:41.27'
    + ';Elazığ=Ağın:38.72:38.94|Alacakaya:39.86:38.46|Arıcak:40.13:38.56|Baskil:38.82:38.57|Karakoçan:40.04:38.95|Keban:38.75:38.8|Kovancılar:39.86:38.72|Maden:39.68:38.39|Palu:39.93:38.69|Sivrice:39.31:38.45'
    + ';Erzincan=Çayırlı:40.04:39.8|İliç:38.56:39.45|Kemah:39.03:39.6|Kemaliye:38.49:39.26|Otlukbeli:40.02:39.97|Refahiye:38.77:39.9|Tercan:40.39:39.78|Üzümlü:39.7:39.71'
    + ';Erzurum=Aşkale:40.69:39.92|Aziziye:41.1:39.95|Çat:41.03:39.61|Hınıs:41.7:39.36|Horasan:42.17:40.04|İspir:41:40.48|Karaçoban:42.11:39.35|Karayazı:42.14:39.7|Köprüköy:41.87:39.97|Narman:41.87:40.35|Oltu:41.99:40.55|Olur:42.13:40.82|Palandöken:41.28:39.87|Pasinler:41.68:39.98|Pazaryolu:40.77:40.41|Şenkaya:42.35:40.56|Tekman:41.51:39.64|Tortum:41.55:40.3|Uzundere:41.55:40.53|Yakutiye:41.27:39.91'
    + ';Eskişehir=Alpu:30.96:39.77|Beylikova:31.21:39.69|Çifteler:31.04:39.38|Günyüzü:31.81:39.38|Han:30.86:39.16|İnönü:30.14:39.82|Mahmudiye:30.99:39.5|Mihalgazi:30.58:40.03|Mihalıççık:31.5:39.86|Odunpazarı:30.52:39.76|Sarıcakaya:30.62:40.04|Seyitgazi:30.69:39.44|Sivrihisar:31.54:39.45|Tepebaşı:30.5:39.79'
    + ';Gaziantep=Araban:37.69:37.42|İslahiye:36.63:37.03|Karkamış:37.99:36.83|Nizip:37.79:37.01|Nurdağı:36.74:37.18|Oğuzeli:37.51:36.96|Şahinbey:37.38:37.06|Şehitkamil:37.37:37.08|Yavuzeli:37.57:37.32'
    + ';Giresun=Alucra:38.76:40.32|Bulancak:38.23:40.94|Çamoluk:38.73:40.13|Çanakçı:39.01:40.92|Dereli:38.45:40.74|Doğankent:38.92:40.81|Espiye:38.71:40.95|Eynesil:39.14:41.06|Görele:39:41.03|Güce:38.8:40.89|Keşap:38.52:40.92|Piraziz:38.13:40.95|Şebinkarahisar:38.42:40.29:sebin karahisar|Tirebolu:38.81:41.01|Yağlıdere:38.63:40.86'
    + ';Gümüşhane=Kelkit:39.43:40.13|Köse:39.65:40.21|Kürtün:39.09:40.69|Şiran:39.12:40.19|Torul:39.29:40.56'
    + ';Hakkari=Çukurca:43.61:37.25|Derecik:44.33:37.07|Şemdinli:44.57:37.3|Yüksekova:44.28:37.57'
    + ';Hatay=Altınözü:36.25:36.11|Antakya:36.16:36.2|Arsuz:35.89:36.41|Belen:36.19:36.49|Defne:36.15:36.19|Dörtyol:36.22:36.84|Erzin:36.2:36.95|Hassa:36.52:36.8|İskenderun:36.17:36.59|Kırıkhan:36.36:36.5|Kumlu:36.37:36.37|Payas:36.21:36.76|Reyhanlı:36.57:36.27|Samandağ:35.98:36.08|Yayladağı:36.06:35.9'
    + ';Iğdır=Aralık:44.52:39.87|Karakoyunlu:43.63:39.87|Tuzluca:43.66:40.05'
    + ';Isparta=Aksu:31.07:37.8|Atabey:30.64:37.95|Eğirdir:30.85:37.87|Gelendost:31.01:38.12|Gönen:30.51:37.96|Keçiborlu:30.3:37.94|Senirkent:30.55:38.1|Sütçüler:30.98:37.49|Şarkikaraağaç:31.37:38.08:sarki karaagac|Uluborlu:30.45:38.08|Yalvaç:31.18:38.3|Yenişarbademli:31.39:37.71'
    + ';İstanbul=Adalar:29.13:40.87|Arnavutköy:28.74:41.18|Ataşehir:29.12:40.98|Avcılar:28.72:40.98|Bağcılar:28.86:41.04|Bahçelievler:28.86:41|Bakırköy:28.87:40.98|Başakşehir:28.8:41.09|Bayrampaşa:28.9:41.04|Beşiktaş:29.01:41.04|Beykoz:29.1:41.13|Beylikdüzü:28.64:41|Beyoğlu:28.98:41.04|Büyükçekmece:28.58:41.02|Çatalca:28.46:41.14|Çekmeköy:29.18:41.03|Esenler:28.88:41.04|Esenyurt:28.67:41.03|Eyüpsultan:28.93:41.05:eyup|Fatih:28.95:41.02|Gaziosmanpaşa:28.91:41.06|Güngören:28.88:41.02|Kadıköy:29.03:40.99|Kağıthane:28.97:41.08|Kartal:29.19:40.89|Küçükçekmece:28.78:41|Maltepe:29.13:40.93|Pendik:29.23:40.88|Sancaktepe:29.23:41|Sarıyer:29.06:41.17|Silivri:28.25:41.07|Sultanbeyli:29.26:40.96|Sultangazi:28.87:41.11|Şile:29.61:41.18|Şişli:28.99:41.06|Tuzla:29.3:40.82|Ümraniye:29.12:41.02|Üsküdar:29.02:41.02|Zeytinburnu:28.9:40.99'
    + ';İzmir=Aliağa:26.97:38.8|Balçova:27.05:38.39|Bayındır:27.65:38.22|Bayraklı:27.16:38.46|Bergama:27.18:39.12|Beydağ:28.21:38.08|Bornova:27.22:38.47|Buca:27.18:38.39|Çeşme:26.3:38.32|Çiğli:27.07:38.49|Dikili:26.89:39.07|Foça:26.76:38.67|Gaziemir:27.13:38.32|Güzelbahçe:26.89:38.37|Karabağlar:27.12:38.37|Karaburun:26.52:38.64|Karşıyaka:27.11:38.46|Kemalpaşa:27.42:38.43|Kınık:27.38:39.09|Kiraz:28.2:38.23|Konak:27.13:38.42|Menderes:27.13:38.25|Menemen:27.07:38.61|Narlıdere:27:38.39|Ödemiş:27.97:38.23|Seferihisar:26.84:38.2|Selçuk:27.37:37.95|Tire:27.73:38.09|Torbalı:27.36:38.16|Urla:26.76:38.32'
    + ';Kahramanmaraş=Afşin:36.92:38.25|Andırın:36.35:37.58|Çağlayancerit:37.29:37.75|Dulkadiroğlu:36.95:37.57|Ekinözü:37.19:38.06|Elbistan:37.19:38.21|Göksun:36.5:38.02|Nurhak:37.44:37.97|Onikişubat:36.9:37.59:oniki subat:12 subat|Pazarcık:37.3:37.49|Türkoğlu:36.85:37.38'
    + ';Karabük=Eflani:32.96:41.42|Eskipazar:32.53:40.94|Ovacık:32.92:41.08|Safranbolu:32.69:41.25|Yenice:32.33:41.2'
    + ';Karaman=Ayrancı:33.69:37.36|Başyayla:32.68:36.75|Ermenek:32.89:36.64|Kazımkarabekir:32.96:37.23:kazim karabekir|Sarıveliler:32.62:36.7'
    + ';Kars=Akyaka:43.63:40.74|Arpaçay:43.33:40.85|Digor:43.41:40.37|Kağızman:43.13:40.15|Sarıkamış:42.59:40.33|Selim:42.8:40.46|Susuz:43.13:40.78'
    + ';Kastamonu=Abana:34.01:41.98|Ağlı:33.55:41.69|Araç:33.33:41.24|Azdavay:33.3:41.64|Bozkurt:34.01:41.96|Cide:33:41.89|Çatalzeytin:34.22:41.95|Daday:33.47:41.48|Devrekani:33.84:41.6|Doğanyurt:33.46:42|Hanönü:34.47:41.63|İhsangazi:33.56:41.2|İnebolu:33.76:41.97|Küre:33.71:41.81|Pınarbaşı:33.11:41.6|Seydiler:33.72:41.62|Şenpazar:33.23:41.81|Taşköprü:34.21:41.51|Tosya:34.04:41.02'
    + ';Kayseri=Akkışla:36.17:39|Bünyan:35.86:38.85|Develi:35.49:38.39|Felahiye:35.57:39.09|Hacılar:35.45:38.65|İncesu:35.18:38.62|Kocasinan:35.47:38.74|Melikgazi:35.52:38.72|Özvatan:35.69:39.11|Pınarbaşı:36.39:38.72|Sarıoğlan:35.97:39.08|Sarız:36.5:38.48|Talas:35.55:38.69|Tomarza:35.8:38.45|Yahyalı:35.36:38.1|Yeşilhisar:35.09:38.35'
    + ';Kırıkkale=Bahşılı:33.44:39.81|Balışeyh:33.72:39.91|Çelebi:33.52:39.47|Delice:34.03:39.95|Karakeçili:33.38:39.59|Keskin:33.61:39.67|Sulakyurt:33.72:40.16|Yahşihan:33.45:39.85'
    + ';Kırklareli=Babaeski:27.09:41.43|Demirköy:27.77:41.82|Kofçaz:27.16:41.95|Lüleburgaz:27.36:41.4|Pehlivanköy:26.92:41.35|Pınarhisar:27.52:41.62|Vize:27.77:41.57'
    + ';Kırşehir=Akçakent:34.09:39.62|Akpınar:33.97:39.45|Boztepe:34.26:39.27|Çiçekdağı:34.41:39.61|Kaman:33.72:39.36|Mucur:34.38:39.06'
    + ';Kilis=Elbeyli:37.47:36.67|Musabeyli:36.92:36.89|Polateli:37.14:36.84'
    + ';Kocaeli=Başiskele:29.94:40.71|Çayırova:29.37:40.82|Darıca:29.37:40.77|Derince:29.82:40.76|Dilovası:29.54:40.78|Gebze:29.43:40.8|Gölcük:29.83:40.72|İzmit:29.94:40.77|Kandıra:30.15:41.07|Karamürsel:29.62:40.69|Kartepe:30.03:40.75|Körfez:29.74:40.76'
    + ';Konya=Ahırlı:32.12:37.24|Akören:32.37:37.45|Akşehir:31.42:38.36|Altınekin:32.87:38.31|Beyşehir:31.72:37.68|Bozkır:32.25:37.19|Cihanbeyli:32.92:38.66|Çeltik:31.79:39.02|Çumra:32.77:37.57|Derbent:32.02:38.01|Derebucak:31.51:37.39|Doğanhisar:31.68:38.15|Emirgazi:33.84:37.9|Ereğli:34.05:37.51|Güneysınır:32.72:37.27|Hadim:32.46:36.99|Halkapınar:34.19:37.43|Hüyük:31.6:37.95|Ilgın:31.91:38.28|Kadınhanı:32.21:38.24|Karapınar:33.55:37.72|Karatay:32.52:37.87|Kulu:33.08:39.09|Meram:32.44:37.84|Sarayönü:32.41:38.26|Selçuklu:32.49:37.93|Seydişehir:31.85:37.42|Taşkent:32.49:36.92|Tuzlukçu:31.63:38.48|Yalıhüyük:32.08:37.3|Yunak:31.73:38.82'
    + ';Kütahya=Altıntaş:30.11:39.06|Aslanapa:29.87:39.22|Çavdarhisar:29.62:39.2|Domaniç:29.61:39.8|Dumlupınar:29.98:38.85|Emet:29.26:39.34|Gediz:29.4:39.04|Hisarcık:29.23:39.25|Pazarlar:29.13:39|Simav:28.98:39.09|Şaphane:29.22:39.03|Tavşanlı:29.5:39.54'
    + ';Malatya=Akçadağ:37.97:38.34|Arapgir:38.49:39.04|Arguvan:38.26:38.78|Battalgazi:38.42:38.42|Darende:37.51:38.55|Doğanşehir:37.88:38.1|Doğanyol:39.04:38.31|Hekimhan:37.93:38.82|Kale:38.76:38.4|Kuluncak:37.66:38.88|Pütürge:38.87:38.2|Yazıhan:38.18:38.59|Yeşilyurt:38.25:38.3'
    + ';Manisa=Ahmetli:27.94:38.52|Akhisar:27.84:38.92|Alaşehir:28.52:38.35|Demirci:28.66:39.05|Gölmarmara:27.91:38.71|Gördes:28.29:38.93|Kırkağaç:27.67:39.11|Köprübaşı:28.4:38.75|Kula:28.65:38.55|Salihli:28.14:38.48|Sarıgöl:28.7:38.24|Saruhanlı:27.57:38.73|Selendi:28.87:38.74|Soma:27.61:39.19|Şehzadeler:27.43:38.61|Turgutlu:27.7:38.5|Yunusemre:27.4:38.62'
    + ';Mardin=Artuklu:40.74:37.31|Dargeçit:41.72:37.55|Derik:40.27:37.36|Kızıltepe:40.59:37.19|Mazıdağı:40.49:37.48|Midyat:41.37:37.42|Nusaybin:41.22:37.07|Ömerli:40.95:37.4|Savur:40.89:37.54|Yeşilli:40.82:37.34'
    + ';Mersin=Akdeniz:34.64:36.81|Anamur:32.83:36.08|Aydıncık:33.32:36.14|Bozyazı:32.96:36.11|Çamlıyayla:34.6:37.17|Erdemli:34.31:36.61|Gülnar:33.41:36.34|Mezitli:34.52:36.75|Mut:33.44:36.64|Silifke:33.93:36.38|Tarsus:34.89:36.92|Toroslar:34.61:36.83|Yenişehir:34.58:36.79'
    + ';Muğla=Bodrum:27.43:37.03|Dalaman:28.8:36.77|Datça:27.69:36.73|Fethiye:29.12:36.62|Kavaklıdere:28.37:37.44|Köyceğiz:28.69:36.97|Marmaris:28.27:36.85|Menteşe:28.36:37.22|Milas:27.78:37.32|Ortaca:28.77:36.84|Seydikemer:29.35:36.64|Ula:28.42:37.1|Yatağan:28.14:37.34'
    + ';Muş=Bulanık:42.27:39.09|Hasköy:41.69:38.68|Korkut:41.78:38.74|Malazgirt:42.54:39.14|Varto:41.45:39.17'
    + ';Nevşehir=Acıgöl:34.51:38.55|Avanos:34.85:38.72|Derinkuyu:34.73:38.37|Gülşehir:34.62:38.75|Hacıbektaş:34.56:38.94|Kozaklı:34.85:39.22|Ürgüp:34.91:38.63'
    + ';Niğde=Altunhisar:34.37:38|Bor:34.56:37.89|Çamardı:34.99:37.83|Çiftlik:34.48:38.17|Ulukışla:34.48:37.55'
    + ';Ordu=Akkuş:37.02:40.79|Altınordu:37.88:40.98|Aybastı:37.4:40.69|Çamaş:37.53:40.9|Çatalpınar:37.45:40.88|Çaybaşı:37.1:41.02|Fatsa:37.5:41.03|Gölköy:37.62:40.69|Gülyalı:38.05:40.97|Gürgentepe:37.6:40.79|İkizce:37.08:41.05|Kabadüz:37.89:40.86|Kabataş:37.45:40.75|Korgan:37.35:40.83|Kumru:37.26:40.87|Mesudiye:37.77:40.46|Perşembe:37.77:41.07|Ulubey:37.76:40.87|Ünye:37.29:41.13'
    + ';Osmaniye=Bahçe:36.58:37.2|Düziçi:36.45:37.24|Hasanbeyli:36.55:37.13|Kadirli:36.1:37.37|Sumbas:36.03:37.45|Toprakkale:36.15:37.07'
    + ';Rize=Ardeşen:40.99:41.19|Çamlıhemşin:41:41.05|Çayeli:40.73:41.09|Derepazarı:40.43:41.02|Fındıklı:41.14:41.27|Güneysu:40.61:40.98|Hemşin:40.9:41.05|İkizdere:40.56:40.78|İyidere:40.36:41.01|Kalkandere:40.44:40.93|Pazar:40.88:41.18'
    + ';Sakarya=Adapazarı:30.4:40.78|Akyazı:30.63:40.69|Arifiye:30.36:40.71|Erenler:30.42:40.75|Ferizli:30.49:40.94|Geyve:30.29:40.51|Hendek:30.75:40.8|Karapürçek:30.54:40.64|Karasu:30.69:41.1|Kaynarca:30.31:41.03|Kocaali:30.85:41.05|Pamukova:30.17:40.51|Sapanca:30.27:40.69|Serdivan:30.36:40.77|Söğütlü:30.47:40.9|Taraklı:30.49:40.4'
    + ';Samsun=Alaçam:35.6:41.61|Asarcık:36.23:41.03|Atakum:36.28:41.33|Ayvacık:36.63:40.99|Bafra:35.91:41.57|Canik:36.36:41.26|Çarşamba:36.73:41.2|Havza:35.67:40.97|İlkadım:36.33:41.29|Kavak:36.04:41.08|Ladik:35.89:40.91|Ondokuzmayıs:36.08:41.49:ondokuz mayis:19 mayis|Salıpazarı:36.83:41.08|Tekkeköy:36.46:41.21|Terme:36.97:41.21|Vezirköprü:35.45:41.14|Yakakent:35.53:41.63'
    + ';Siirt=Baykan:41.78:38.16|Eruh:42.18:37.75|Kurtalan:41.7:37.93|Pervari:42.55:37.93|Şirvan:42.03:38.06|Tillo:42.01:37.95'
    + ';Sinop=Ayancık:34.59:41.95|Boyabat:34.77:41.47|Dikmen:35.27:41.65|Durağan:35.05:41.42|Erfelek:34.91:41.88|Gerze:35.2:41.8|Saraydüzü:34.85:41.33|Türkeli:34.34:41.95'
    + ';Sivas=Akıncılar:38.35:40.07|Altınyayla:36.75:39.27|Divriği:38.12:39.37|Doğanşar:37.53:40.21|Gemerek:36.07:39.18|Gölova:38.61:40.06|Gürün:37.27:38.72|Hafik:37.39:39.86|İmranlı:38.11:39.88|Kangal:37.39:39.23|Koyulhisar:37.83:40.3|Suşehri:38.09:40.16|Şarkışla:36.41:39.35|Ulaş:37.04:39.44|Yıldızeli:36.6:39.87|Zara:37.75:39.9'
    + ';Şanlıurfa=Akçakale:38.95:36.71|Birecik:37.98:37.02|Bozova:38.53:37.36|Ceylanpınar:40.03:36.85|Eyyübiye:38.8:37.13|Halfeti:37.87:37.25|Haliliye:38.8:37.16|Harran:39.03:36.87|Hilvan:38.95:37.59|Karaköprü:38.79:37.21|Siverek:39.33:37.75|Suruç:38.43:36.98|Viranşehir:39.76:37.23'
    + ';Şırnak=Beytüşşebap:43.17:37.57|Cizre:42.19:37.33|Güçlükonak:41.92:37.47|İdil:41.89:37.34|Silopi:42.47:37.25|Uludere:42.85:37.44'
    + ';Tekirdağ=Çerkezköy:28:41.29|Çorlu:27.8:41.16|Ergene:27.72:41.19|Hayrabolu:27.1:41.21|Kapaklı:27.98:41.33|Malkara:26.9:40.89|Marmaraereğlisi:27.96:40.97:marmara ereglisi|Muratlı:27.5:41.17|Saray:27.92:41.44|Süleymanpaşa:27.51:40.98|Şarköy:27.1:40.61'
    + ';Tokat=Almus:36.9:40.38|Artova:36.3:40.11|Başçiftlik:37.17:40.55|Erbaa:36.57:40.67|Niksar:36.95:40.59|Pazar:36.28:40.28|Reşadiye:37.34:40.39|Sulusaray:36.08:40|Turhal:36.08:40.39|Yeşilyurt:36.24:40|Zile:35.89:40.3'
    + ';Trabzon=Akçaabat:39.57:41.02|Araklı:40.06:40.94|Arsin:39.93:40.95|Beşikdüzü:39.23:41.05|Çarşıbaşı:39.38:41.08|Çaykara:40.24:40.75|Dernekpazarı:40.26:40.8|Düzköy:39.42:40.87|Hayrat:40.37:40.89|Köprübaşı:40.12:40.81|Maçka:39.61:40.82|Of:40.27:40.95|Ortahisar:39.72:41|Sürmene:40.12:40.91|Şalpazarı:39.19:40.94|Tonya:39.29:40.89|Vakfıkebir:39.28:41.05|Yomra:39.86:40.95'
    + ';Tunceli=Çemişgezek:38.91:39.06|Hozat:39.22:39.11|Mazgirt:39.6:39.02|Nazımiye:39.83:39.18|Ovacık:39.21:39.36|Pertek:39.32:38.87|Pülümür:39.9:39.49'
    + ';Uşak=Banaz:29.75:38.74|Eşme:28.97:38.4|Karahallı:29.53:38.32|Sivaslı:29.68:38.5|Ulubey:29.29:38.42'
    + ';Van=Bahçesaray:42.81:38.13|Başkale:44.02:38.05|Çaldıran:43.91:39.14|Çatak:43.06:38.01|Edremit:43.26:38.42|Erciş:43.36:39.03|Gevaş:43.11:38.3|Gürpınar:43.41:38.33|İpekyolu:43.38:38.5|Muradiye:43.77:38.99|Özalp:43.99:38.66|Saray:44.16:38.65|Tuşba:43.35:38.55'
    + ';Yalova=Altınova:29.51:40.7|Armutlu:28.83:40.52|Çınarcık:29.12:40.64|Çiftlikköy:29.32:40.66|Termal:29.17:40.61'
    + ';Yozgat=Akdağmadeni:35.88:39.66|Aydıncık:35.29:40.13|Boğazlıyan:35.25:39.19|Çandır:35.52:39.24|Çayıralan:35.64:39.3|Çekerek:35.5:40.07|Kadışehri:35.79:39.99|Saraykent:35.51:39.69|Sarıkaya:35.38:39.49|Sorgun:35.19:39.81|Şefaatli:34.75:39.5|Yenifakılı:35:39.21|Yerköy:34.47:39.64'
    + ';Zonguldak=Alaplı:31.39:41.18|Çaycuma:32.07:41.43|Devrek:31.96:41.22|Ereğli:31.42:41.28|Gökçebey:32.14:41.31|Kilimli:31.84:41.49|Kozlu:31.75:41.43';
  const YERLER = [...yerOku(ILCELER, true), ...yerOku(ILLER, false)], KOK = 0, IL_ADIYAMAN = YERLER.findIndex((y) => !y.ilce && y.anahtar[0] === 'adiyaman');
  const ILCE_IL = new Map(); // il sırası → o ilin ilçelerinin YERLER içindeki sıraları
  for (let i = 0; i < IL_ADIYAMAN && YERLER[i].ilce; i++) { YERLER[i].il = 'Adıyaman'; YERLER[i].ilI = IL_ADIYAMAN; }
  for (const parca of ILCE_T.split(';')) {
    const [ilAd, liste] = parca.split('='), ilI = YERLER.findIndex((y) => !y.ilce && y.ad === ilAd);
    if (ilI >= 0) for (const y of yerOku(liste, true)) { y.il = ilAd; y.ilI = ilI; YERLER.push(y); }
  }
  YERLER.forEach((y, i) => { if (y.ilce) { const a = ILCE_IL.get(y.ilI); if (a) a.push(i); else ILCE_IL.set(y.ilI, [i]); } });
  const DIS = { ad: 'Harita dışı', lon: 26.5, lat: 42.3 };
  /* yedi coğrafi bölge ve illeri; her bölgenin kendi rengi var */
  const BOLGE_AD = ['Marmara', 'Ege', 'Akdeniz', 'İç Anadolu', 'Karadeniz', 'Doğu Anadolu', 'Güneydoğu Anadolu'];
  const BOLGE_IL = ['istanbul edirne kirklareli tekirdag canakkale balikesir bursa bilecik kocaeli sakarya yalova', 'izmir manisa aydin denizli mugla usak kutahya afyonkarahisar', 'antalya isparta burdur mersin adana osmaniye hatay kahramanmaras', 'ankara konya eskisehir kayseri sivas yozgat kirikkale kirsehir nevsehir nigde aksaray karaman cankiri', 'bolu duzce zonguldak bartin karabuk kastamonu sinop corum amasya samsun tokat ordu giresun trabzon rize artvin gumushane bayburt', 'erzurum erzincan kars ardahan igdir agri van hakkari bitlis mus bingol tunceli elazig malatya', 'gaziantep kilis adiyaman sanliurfa diyarbakir mardin batman siirt sirnak'];
  /* v46: bölgeler Bayat renklerinde: gök mavisi, turkuaz, kehribar, gün sarısı, çimen, al, altın (kökün bölgesi) */
  const BOLGE_R = [[104, 142, 236], [46, 184, 180], [244, 150, 60], [250, 222, 120], [104, 190, 112], [226, 98, 84], [246, 190, 52]];
  /* yakınlaşınca görünen ayrıntılar: ana nehirler, göller ve dağlar (kabaca; yön göstermek içindir) */
  const NEHIR = [['Fırat', [39.5, 39.72, 39.05, 39.3, 38.75, 38.82, 38.5, 38.45, 38.75, 38.1, 38.9, 37.75, 38.6, 37.55, 38.3, 37.48, 37.95, 37.25, 37.98, 37.02, 38.05, 36.83]], ['Dicle', [39.5, 38.45, 39.9, 38.15, 40.22, 37.92, 40.75, 37.8, 41.2, 37.78, 41.8, 37.6, 42.2, 37.33]], ['Kızılırmak', [37.9, 39.9, 37, 39.75, 36.2, 39.45, 35.5, 39, 34.9, 38.72, 34.3, 38.8, 33.9, 39.3, 33.5, 39.9, 33.8, 40.5, 34.4, 40.95, 35, 41.2, 35.9, 41.72]], ['Sakarya', [31, 39.1, 31.6, 39.6, 31.9, 40, 30.9, 40.05, 30.3, 40.3, 30.4, 40.75, 30.65, 41.12]], ['Yeşilırmak', [37.6, 40.2, 36.6, 40.3, 35.85, 40.65, 36.3, 40.75, 36.65, 41.37]], ['Seyhan', [35.6, 38.6, 35.45, 37.9, 35.3, 37.3, 35.3, 36.98, 34.95, 36.72]], ['Ceyhan', [36.9, 38.2, 36.6, 37.6, 36.2, 37.2, 35.8, 37, 35.6, 36.6]], ['Gediz', [29.4, 39, 28.6, 38.55, 27.5, 38.6, 26.85, 38.6]], ['Büyük Menderes', [30.2, 38.1, 29, 37.9, 28, 37.85, 27.25, 37.55]]];
  const GOL = [['Van Gölü', 42.95, 38.65, 0.55, 0.3], ['Tuz Gölü', 33.4, 38.75, 0.2, 0.3], ['Atatürk Barajı', 38.55, 37.5, 0.32, 0.09], ['Keban Barajı', 38.95, 38.8, 0.24, 0.08], ['Beyşehir', 31.5, 37.75, 0.11, 0.2], ['Eğirdir', 30.87, 38.05, 0.06, 0.2], ['İznik', 29.52, 40.43, 0.16, 0.06]];
  const DAG = [['Nemrut', 38.74, 37.98], ['Ağrı', 44.3, 39.7], ['Erciyes', 35.45, 38.53], ['Uludağ', 29.22, 40.07], ['Kaçkar', 41.16, 40.83], ['Süphan', 42.83, 38.92], ['Hasan Dağı', 34.17, 38.13]];
  /* yazılan yerden haritadaki yer: null = boş, −1 = bulunamadı. Birden çok il geçiyorsa sonuncusu (adres sonu) alınır. */
  /* 0.4.0: ilçe de aranır. İl biliniyorsa (ayrı alandan ya da yazıdan) o ilin ilçeleri arasında bakılır; ilçe bulunursa
     kişi ilçede, bulunmazsa il merkezinde görünür. İl yazılmamışsa: kökün ili Adıyaman'ın ilçeleri adıyla bulunur;
     öbür ilçeler yalnız yazının tamamı o adsa ve o ad tek bir ildeyse (aynı adlı ilçeler ve gündelik sözcükler karışmasın). */
  function ilBul(t) {
    let il = -1, ilK = -1;
    YERLER.forEach((y, i) => { if (!y.ilce) for (const a of y.anahtar) { const k = t.lastIndexOf(' ' + a + ' '); if (k > ilK) { il = i; ilK = k; } } });
    return il;
  }
  function ilceBul(t, ilI) {
    let en = -1, boy = 0;
    for (const i of ILCE_IL.get(ilI) || []) for (const a of YERLER[i].anahtar) if (a.length > boy && t.includes(' ' + a + ' ')) { en = i; boy = a.length; }
    return en;
  }
  function yerBul(metin, ilYazi, ilceYazi) {
    const t = ' ' + duz(metin) + ' ', ti = ' ' + duz(ilYazi) + ' ', tc = ' ' + duz(ilceYazi) + ' ';
    if (t.length < 3 && ti.length < 3 && tc.length < 3) return null;
    let il = ti.length > 2 ? ilBul(ti) : -1;
    if (il < 0) il = ilBul(t);
    if (il >= 0) { let c = tc.length > 2 ? ilceBul(tc, il) : -1; if (c < 0) c = ilceBul(t, il); return c >= 0 ? c : il; }
    const aranan = tc.length > 2 ? tc : t, kok = ilceBul(aranan, IL_ADIYAMAN);
    if (kok >= 0) return kok;
    const tam = aranan.trim(), es = [];
    YERLER.forEach((y, i) => { if (y.ilce && y.anahtar.includes(tam)) es.push(i); });
    return es.length === 1 ? es[0] : -1;
  }
  /* kişi formu: yazılan ilin ilçeleri öneri listesine konur (haritada ilçesinde görünsün diye) */
  function ilceListele(on = 'soy-f-') {
    const il = ilBul(' ' + duz($(on + 'il').value) + ' '), kok = il === IL_ADIYAMAN;
    $('soy-ilceler').replaceChildren(...(il < 0 ? [] : (ILCE_IL.get(il) || []).filter((i) => i !== KOK).map((i) => YERLER[i].ad).concat(kok ? [] : ['Merkez']).sort((a, b) => a.localeCompare(b, 'tr'))).map((ad) => { const o = el('option'); o.value = ad; return o; }));
  }
  /* mahalle önerileri: aynı ilçede ailede yazılmış olanlar ve bu oturumda haritada o ilçenin çevresinde görülenler */
  function mahalleListele(on = 'soy-f-') {
    const i = yerBul('', $(on + 'il').value, $(on + 'ilce').value), S = new Set();
    if (i != null && i >= 0) {
      for (const k of K.values()) if (k.mah && yerBul(k.yer, k.il, k.ilce) === i) S.add(mahSade(k.mah));
      const g = KONUM.get(i) || YERLER[i];
      for (const m of MAH_AD.values()) if (Math.hypot((m.lon - g.lon) * 0.79, m.lat - g.lat) < 0.06) S.add(mahSade(m.ad));
    }
    $('soy-mahalleler').replaceChildren(...[...S].sort((a, b) => a.localeCompare(b, 'tr')).map((ad) => { const o = el('option'); o.value = ad; return o; }));
  }
  /* yazılan yerden il ve ilçe: "Bornova, İzmir" → il İzmir, ilçe Bornova. İl bulunamazsa null (yazı olduğu gibi gösterilir). */
  function yerAyir(metin) {
    const i = yerBul(metin);
    if (i == null || i < 0) return null;
    const y = YERLER[i];
    if (y.ilce) return { il: y.il, ilce: y.ad };
    const ilce = (metin || '').split(/[\s,;/–-]+/).filter((x) => x && !y.anahtar.includes(duz(x)) && !['ili', 'il', 'ilcesi', 'merkez'].includes(duz(x))).join(' ');
    return { il: y.ad, ilce: ilce || (/merkez/i.test(metin) ? 'Merkez' : '') };
  }
  const hx = (lon) => (lon - 25.4) * 46.6, hy = (lat) => (42.6 - lat) * 60, HGEN = hx(45.1), HBOY = hy(35.5);
  let HM = null, YB = []; // harita modeli ve yer düğmeleri
  const HV = { x: 0, y: 0, s: 1 }, HH2 = { x: 0, y: 0, s: 1 };
  /* 0.9.0 · gerçek harita (gercek.js): açıkken çizim haritanın yerini alır. Bakış yine HV'dir; kişiler, dallar ve yol üstteki
     tuvalde cihazda çizilir. İnternet yoksa, hizmet yanıt vermezse ya da Ayar'dan kapatılırsa çizim harita görünür. */
  let GH = null, ghVar = false, ghBekle = 0, ghElle = false, ghUcus = null, ghAcik = true;
  const MAHKONUM = new Map(), MAH_AD = new Map(); // mahallelerin haritada bulunan yeri ve görülen mahalle adları (yalnız bellekte)
  const KONUM = new Map(); // yerlerin haritadaki gerçek konumu (aynı adlı yerleşimden, yalnız bellekte)
  try { ghAcik = localStorage.getItem('soyagacim-gercek-harita') !== '0'; } catch { /* okunamıyor */ }
  const ghZ = (s) => Math.log2(s * 46.6 * 360 / 512), ghS = (z) => 2 ** z * 512 / 360 / 46.6;
  const ghEgim = (s) => 52 * yum((ghZ(s) - 9.5) / 4.5); // uzakta düz, sokaklara inince eğik bakış
  const ghYon = (s) => -45 * yum((ghZ(s) - 9.5) / 4.5); // 0.18.0: sokaklara inince şehre güneydoğu köşesinden, çaprazlama bakılır (izometrik)
  const enYakin = () => (ghVar ? ghS(18.6) : 260);
  const ghYolda = () => ghAcik && !!GH && !GH.hazir() && !GH.bozuk; // yükleniyor
  function ghKur() {
    if (!ghAcik || !window.SoyGercek || !HM) return;
    if (!GH) GH = window.SoyGercek($('soy-gercek'), ghHaber, () => ({ hafif: HAFIF, oran: Math.min(HAFIF ? 1 : PARMAKLI ? 1.5 : 2, window.devicePixelRatio || 1), parca: HAFIF ? 12 : PARMAKLI ? 30 : 80 }));
    if (navigator.onLine !== false) { if (GH.bozuk) GH.yeniden(); else GH.kur(); }
    ghHaber();
  }
  /* 0.14.0: haritadan çıkınca (ya da uygulama arkaya geçince) harita bellekten atılır; dönünce yeniden kurulur */
  let birakZ = 0;
  function haritaBirak(sure) {
    clearTimeout(birakZ);
    birakZ = setTimeout(() => {
      if (gorunus === 'harita' && document.visibilityState === 'visible' && $('dlg-soy').open) return;
      ghSil(); HTABAN = null; HTABAN_A = ''; HTABAN_B = null;
      const t = $('soy-harita-tuval'); if (t.width > 1) t.width = t.height = 1;
    }, sure);
  }
  function ghSil() { if (GH) GH.sil(); KONUM.clear(); MAHKONUM.clear(); MAH_AD.clear(); ghBekle = 0; ghUcus = null; ghHaber(); }
  function ghHaber() {
    const v = ghAcik && gorunus === 'harita' && !!GH && GH.hazir();
    if (v !== ghVar) {
      const [cx, cy, alan] = haritaOrta(), C = [(cx - HH2.x) / HH2.s, (cy - HH2.y) / HH2.s];
      ghVar = v; ghUcus = null;
      $('soy-harita').classList.toggle('gercek', v);
      ghYerle();
      if (!v && YOLCU && !ghElle && gorunus === 'harita') { if (YOLCU.bitti) yolcuBitir(); else yolculuk(YOLCU.id, true); } // yol ortasında kesilirse çizim haritada baştan
      else if (!v && HH2.s > 64) { HH2.s = HV.s = 64; HH2.x = HV.x = cx - C[0] * 64; HH2.y = HV.y = cy - C[1] * 64; } // çizim haritada bu kadar yakınlık yok
      else if (v && YOLCU && YOLCU.bitti && !ghElle) { const n = HM && HM.noktalar.get(YOLCU.D[YOLCU.D.length - 1].key); if (n) ghUc([n.X, n.Y], yakinOlcek(alan)); YOLCU.evde = false; YOLCU.ara = 0; } // gerçek harita geri gelince yeniden mahalleye inilir
      if (v) { haritaAdlar(); HTABAN = null; HTABAN_A = ''; HTABAN_B = null; }
      if ($('dlg-soy').open) ipucuYaz();
    }
    if (ghVar) ghKonum();
    kirli = true;
  }
  const yerXY = (key, y) => { const g = ghVar ? KONUM.get(key) : null; return g ? [hx(g.lon), hy(g.lat)] : [hx(y.lon), hy(y.lat)]; };
  function ghYerle() { if (HM) for (const n of HM.noktalar.values()) { [n.X, n.Y] = yerXY(n.key, n); n.hX = n.X; n.hY = n.Y; } if (YOLCU && HM) for (const d of YOLCU.D) { const n = HM.noktalar.get(d.key); if (n) { d.p[0] = n.X; d.p[1] = n.Y; } } }
  /* listedeki ilçe ve köy merkezleri yaklaşıktır: harita yüklendikçe aynı adlı yerleşimin gerçek merkezine kayar */
  function ghKonum() {
    if (!HM) return;
    const z = ghZ(HV.s), Y = GH.yerler();
    if (!Y.length) return;
    for (const n of HM.noktalar.values()) {
      const eski = KONUM.get(n.key);
      if (n.key === 'dis' || (eski && eski.z >= Math.min(z, 13) - 0.5)) continue;
      let en = null, eu = 0.3;
      for (const y of Y) { if (y.sira > 3 || duz(y.ad) !== duz(n.ad)) continue; const u = Math.hypot((y.lon - n.lon) * 0.79, y.lat - n.lat) + y.sira * 0.05; if (u < eu) { eu = u; en = y; } }
      if (!en) continue;
      KONUM.set(n.key, { lon: en.lon, lat: en.lat, z }); n.hX = hx(en.lon); n.hY = hy(en.lat);
    }
    if (z > 11.4) mahalleBul(Y);
  }
  /* 0.10.0 · mahalle: kişinin mahallesi, ekrandaki harita parçalarındaki mahalle adlarından cihazda bulunur; hiçbir ad
     ya da adres dışarıya sorulmaz. Aynı adlı mahallelerden, ilçe merkezine yakın ve en yakın ilçesi o ilçe olan seçilir. */
  const mahAnahtar = (s) => duz(mahSade(s)).trim();
  function mahalleBul(Y) {
    const M = Y.filter((y) => y.sira >= 2), T = Y.filter((y) => y.sira === 1);
    for (const y of M) if (y.ad && MAH_AD.size < 4000) MAH_AD.set(`${y.ad}|${y.lon.toFixed(2)}|${y.lat.toFixed(2)}`, y);
    let yeni = false;
    for (const e of HM.evler.values()) {
      if (!e.ara) continue;
      const g = KONUM.get(e.yer) || YERLER[e.yer], u = (a, b) => Math.hypot((a.lon - b.lon) * 0.79, a.lat - b.lat);
      let en = null, eu = e.X == null ? (e.yer === KOK ? 0.12 : 0.4) : e.puan - 1e-4;
      for (const y of M) {
        if (mahAnahtar(y.ad) !== e.ara) continue;
        let p = u(y, g) + (y.sira > 2 ? 0.01 : 0);
        if (YERLER[e.yer].ilce && T.length) { const t = T.reduce((a, b) => (u(b, y) < u(a, y) ? b : a)); if (duz(t.ad) !== duz(YERLER[e.yer].ad)) p += 0.08; }
        if (p < eu) { eu = p; en = y; }
      }
      if (!en) continue;
      e.X = hx(en.lon); e.Y = hy(en.lat); e.puan = eu; e.osm = en.ad; e.yok = false; yeni = true;
      MAHKONUM.set(e.key, { X: e.X, Y: e.Y, puan: eu, osm: en.ad });
    }
    if (yeni) { haritaAdlar(); kirli = true; }
  }
  const haritaAdlar = () => { if (GH) GH.adlar(HM ? [...[...HM.noktalar.values()].map((n) => n.ad), ...[...HM.evler.values()].map((e) => e.osm).filter(Boolean)] : []); };
  const sonDurak = (o) => (o ? (o.mezar != null ? o.mezar : o.yer) : null); // yolculuğun son durağı: mezarı biliniyorsa orası, yoksa yaşadığı yer
  const kisiEvi = (id) => (HM && HM.ev ? HM.ev.get(id) || null : null);
  const evYok = (id) => { const e = kisiEvi(id); return !!e && !!e.yok; };
  /* ilçeye varınca mahalleye inilir: mahalle henüz görünmüyorsa önce ilçenin bütününe bakılır; bulunamazsa ilçe merkezinde kalınır */
  let yerAra = null; // dokunulan yerin mahalleleri bulununca hepsi ekrana sığdırılır
  function yerSigdir(simdi) {
    const a = yerAra;
    if (!a) return;
    if (!ghVar || ghElle || secili || seciliYer !== a.key) { yerAra = null; return; }
    if (ghUcus) return;
    if (!a.t0) a.t0 = simdi;
    const L = [...HM.evler.values()].filter((e) => e.yer === a.key && e.ara && e.ids.length), B = L.filter((e) => e.X != null);
    if (B.length < L.length && simdi - a.t0 < 3500) return;
    yerAra = null;
    if (!B.length) return;
    const n = HM.noktalar.get(a.key), P = L.some((e) => e.X == null) || [...HM.evler.values()].some((e) => e.yer === a.key && !e.ara && e.ids.length) ? [...B, n] : B;
    const x = P.map((e) => e.X), y = P.map((e) => e.Y), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y), [, , alan] = haritaOrta();
    const s = Math.min(ghS(15), Math.max(60, alan.w - 170) / (x1 - x0 + 1e-9), Math.max(50, alan.h - 190) / (y1 - y0 + 1e-9));
    ghUc([(x0 + x1) / 2, (y0 + y1) / 2 + Math.min(45, alan.h * 0.13) / s], s, 'ev');
  }
  function evAdim(simdi) {
    yerSigdir(simdi);
    const y = YOLCU;
    if (!ghVar || ghElle || ghUcus || !y || !y.bitti || y.evde || y.id !== secili) return;
    const e = kisiEvi(y.id), n = e && HM.noktalar.get(e.yer);
    if (!e || !e.ara || !n || HM.kisi.get(y.id).mezar != null) return; // mezarında biten yolculuk mahalleye inmez
    if (e.X != null) { y.evde = true; ghUc([e.X, e.Y], ghS(15.6), 'ev'); return; }
    if (!y.ara) { y.ara = simdi; if (ghZ(HV.s) > 12.7 || ghZ(HV.s) < 12) ghUc([n.X, n.Y], ghS(12.3), n.key); return; }
    if (simdi - y.ara > 7000) { y.evde = true; e.yok = true; ghUc([n.X, n.Y], ghS(14.8), n.key); kartCiz(); }
  }
  /* 0.10.0 · yaklaştıkça orada yaşayanların adları belirir: uzakta bulanık, ilçeye inince net. Mahallesi bulunanlar kendi
     mahallesinin üstünde, öbürleri ilçe işaretinin altında durur. Birbirine değenlerden yalnız biri açık kalır. */
  let EB = [];
  function evKur() {
    const kutu = $('soy-evler'); kutu.replaceChildren(); EB = [];
    if (!HM) return;
    const bas = (is) => () => { if (performance.now() - surukleme > 350) is(); };
    for (const e of HM.evler.values()) {
      const L = e.ids.map((id) => K.get(id)).filter(Boolean).sort(yasSirasi), d = el('div', 'soy-ev' + (e.ara ? ' mah' : ''));
      if (!L.length) continue;
      if (e.ara) { const b = dugme('soy-ev-ad', e.ad, bas(() => ghVar && e.X != null && (yolcuDur(), ghUc([e.X, e.Y], ghS(15.8), 'ev')))); b.setAttribute('aria-label', `${e.ad}: ${L.length} kişi yaşıyor. Yakınlaş`); d.appendChild(b); }
      const cok = L.length > 5 ? 4 : 5;
      for (const k of L.slice(0, cok)) { const b = dugme('soy-ev-kisi' + (cinsi(k) ? ' c-' + cinsi(k) : ''), tamAd(k), bas(() => sec(k.id))); b.dataset.kisi = k.id; d.appendChild(b); }
      if (L.length > cok) d.appendChild(dugme('soy-ev-kisi cok', `+${L.length - cok} kişi`, bas(() => yerSec(e.yer))));
      kutu.appendChild(d);
      EB.push({ e, el: d, im: '', en: Math.max(...L.slice(0, cok).map((k) => tamAd(k).length), e.ara ? e.ad.length : 0) * 5.8 + 20, boy: (e.ara ? 21 : 0) + Math.min(L.length, 5) * 22 + 4 });
    }
  }
  function evCiz() {
    const net = ghVar ? yum((ghZ(HV.s) - 10.4) / 2) : yum((HV.s - 16) / 18), kutu = $('soy-evler'), yok = net < 0.04;
    if (kutu.hidden !== yok) kutu.hidden = yok;
    if (yok) return;
    const im = net.toFixed(2);
    if (kutu.dataset.net !== im) { kutu.dataset.net = im; kutu.style.opacity = im; kutu.style.filter = net > 0.97 ? 'none' : `blur(${((1 - net) * 2.6).toFixed(1)}px)`; }
    const dolu = [], yigin = new Map(), se = secili ? kisiEvi(secili) : null;
    for (const n of HM.noktalar.values()) if ((!ghVar || !n.bas || n.bas === n) && !evde(n)) dolu.push([n.ex - 34, n.ey - 16, 68, 50, n.key]);
    // seçilinin iğnesi ve ad etiketi: üstüne başka ad yazılmaz
    const sk = secili ? HM.kisi.get(secili) : null, evde2 = ghVar && se && se.X != null && sk && sk.mezar == null; // çizim haritada mahalle noktası yoktur
    const so = evde2 ? se : sk ? HM.noktalar.get(sonDurak(sk)) : null;
    if (so) { const [ix, iy] = evde2 ? ghEkran(se) : [so.ex, so.ey]; dolu.push([ix - 60, iy - 84, 120, 60, 'igne']); }
    const degiyor = (x, y, w, h, haric) => dolu.some((d) => d[4] !== haric && x < d[0] + d[2] && d[0] < x + w && y < d[1] + d[3] && d[1] < y + h);
    for (const b of [...EB].sort((p, q) => (q.e === se) - (p.e === se) || q.e.ids.length - p.e.ids.length)) {
      const e = b.e, n = HM.noktalar.get(e.yer), bulundu = ghVar && e.X != null;
      let x, y, gor = true, nokta = false;
      if (bulundu) {
        [x, y] = ghEkran(e); e.ex = x; e.ey = y;
        gor = x > -60 && x < W + 60 && y > -40 && y < H + 20;
        if (gor) { nokta = e !== se && degiyor(x - b.en / 2, y + 8, b.en, b.boy, null); if (!nokta) dolu.push([x - b.en / 2, y - 8, b.en, b.boy + 16, e.key]); }
      } else {
        gor = !ghVar || !n.bas || n.bas === n;
        const o = secili ? HM.kisi.get(secili) : null, ust = yigin.get(e.yer) || (o && (o.yer === n.key || o.dogum === n.key || o.mezar === n.key) ? 52 : 37);
        x = n.ex; y = n.ey + ust;
        if (gor) { gor = x > -60 && x < W + 60 && y > -40 && y < H + 20 && (e === se || !degiyor(x - b.en / 2, y, b.en, b.boy, e.yer)); if (gor) { yigin.set(e.yer, ust + b.boy + 2); dolu.push([x - b.en / 2, y, b.en, b.boy, e.yer]); } }
      }
      const im2 = `${gor}|${nokta}|${bulundu}|${e === se ? secili : ''}`;
      if (b.im !== im2) { b.im = im2; b.el.hidden = !gor; b.el.classList.toggle('nokta', nokta); b.el.classList.toggle('yerinde', bulundu); for (const c of b.el.children) c.classList.toggle('secili', !!secili && c.dataset.kisi === secili); }
      if (gor) b.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,0)`;
    }
  }
  function ghKay() { // bulunan gerçek konuma yumuşak geçiş; yolculuk oraya varmışsa bakış da birlikte kayar
    if (!HM) return;
    for (const n of HM.noktalar.values()) {
      const dx = (n.hX - n.X) * 0.2, dy = (n.hY - n.Y) * 0.2;
      if (!dx && !dy) continue;
      const son = Math.abs(n.hX - n.X) + Math.abs(n.hY - n.Y) < 1e-5, ex = son ? n.hX - n.X : dx, ey = son ? n.hY - n.Y : dy;
      n.X += ex; n.Y += ey; kirli = true;
      if (YOLCU) { for (const d of YOLCU.D) if (d.key === n.key) { d.p[0] = n.X; d.p[1] = n.Y; } }
      if (ghUcus && ghUcus.key === n.key) { ghUcus.b[0] = n.X; ghUcus.b[1] = n.Y; }
      else if (!ghElle && !ghUcus && ((YOLCU && YOLCU.bitti && YOLCU.D[YOLCU.D.length - 1].key === n.key) || (!secili && seciliYer === n.key))) { HV.x -= ex * HV.s; HV.y -= ey * HV.s; HH2.x -= ex * HH2.s; HH2.y -= ey * HH2.s; }
    }
  }
  /* uçuş: önce yükselir, sonra gider, sonra iner; harita parçaları yetişsin diye yatay yol yüksekte alınır */
  const ghUcusAni = (a, b, sa, sb, so, p) => { const e = yum((p - 0.18) / 0.64), d = yum(Math.min(p, 1 - p) / 0.4), la = Math.log(sa), lb = Math.log(sb), dip = Math.min(0, Math.log(so) - Math.min(la, lb)); return [e, Math.exp(la + (lb - la) * yum(p) + dip * d)]; };
  function ghUc(b, s, key) {
    const [cx, cy, alan] = haritaOrta(), a = [(cx - HV.x) / HV.s, (cy - HV.y) / HV.s], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const so = Math.min(alan.w, alan.h) / (L * 1.5 + 1e-6);
    ghUcus = { a, b: [...b], sa: HV.s, sb: s, so, key, t0: performance.now(), sure: azHareket.matches ? 1 : sinirla(900 + Math.abs(Math.log(s / HV.s)) * 250 + Math.sqrt(L) * 70, 1000, 4200) };
    kirli = true;
  }
  function ghUcusAdim(simdi) {
    const u = ghUcus, p = sinirla((simdi - u.t0) / u.sure, 0, 1), [cx, cy] = haritaOrta(), [e, s] = ghUcusAni(u.a, u.b, u.sa, u.sb, u.so, p);
    HH2.s = HV.s = s; HH2.x = HV.x = cx - (u.a[0] + (u.b[0] - u.a[0]) * e) * s; HH2.y = HV.y = cy - (u.a[1] + (u.b[1] - u.a[1]) * e) * s;
    if (p >= 1) ghUcus = null;
  }
  /* yerin ekrandaki noktası: eğik bakışta haritadan sorulur; kameranın arkasında kalan uzak yer aynı yönde kenara çekilir */
  function ghBak(V, ciz) { const [cx, cy] = haritaOrta(); GH.bak((cx - V.x) / V.s / 46.6 + 25.4, 42.6 - (cy - V.y) / V.s / 60, ghZ(V.s), ghEgim(V.s), cx, cy, W, H, !ciz, ghYon(V.s)); }
  function ghEkran(n) {
    const [cx, cy] = haritaOrta(), s = HV.s, Cx = (cx - HV.x) / s, Cy = (cy - HV.y) / s, gx = (n.X - Cx) * s, gy = (n.Y - Cy) * s;
    const yon = ghYon(s) * Math.PI / 180, arka = -gx * Math.sin(yon) + gy * Math.cos(yon); // kameraya doğru (bakışın tersi) uzaklık
    const f = Math.min(1, arka > 0 ? 1.2 * H / arka : 1, 30 * H / (Math.hypot(gx, gy) + 1));
    return GH.nokta((Cx + gx * f / s) / 46.6 + 25.4, 42.6 - (Cy + gy * f / s) / 60);
  }
  /* gerçek haritada işaretler yerinden oynatılmaz: birbirine değenler tek işarette toplanır, sayıları toplanır; yakınlaşınca ayrılır */
  function ghKume(N) {
    const o = secili ? HM.kisi.get(secili) : null, on = (n) => (o && (o.yer === n.key || o.dogum === n.key || o.mezar === n.key) ? 2e6 : !secili && seciliYer === n.key ? 2e6 : 0) + (n.key === KOK ? 1e6 : 0) + n.yasayan.length * 10 + (YERLER[n.key] && !YERLER[n.key].ilce ? 1 : 0);
    const basi = [];
    for (const n of [...N].sort((p, q) => on(q) - on(p))) {
      n.kume = [n]; n.bas = basi.find((b) => Math.abs(b.ex - n.ex) < 54 && Math.abs(b.ey - n.ey) < 44) || n;
      if (n.bas === n) basi.push(n); else n.bas.kume.push(n);
    }
    for (const n of N) if (n.bas !== n) { n.ex = n.bas.ex; n.ey = n.bas.ey; }
  }
  const evde = (n) => ghVar && n.key !== 'dis' && (!n.kume || n.kume.length < 2) && ghZ(HV.s) > 12.3 && n.evler.length > 0 && n.evler.every((e) => e.X != null);
  const kumeSay = (n) => (ghVar && n.kume ? n.kume.reduce((t, m) => t + m.yasayan.length, 0) : n.yasayan.length);
  function yerDugmeleri() { // düğmelerin yazısı yalnız değişince yenilenir
    for (const y of YB) {
      const n = y.n, gizli = (ghVar && !!n.bas && n.bas !== n) || evde(n), ek = ghVar && n.kume ? n.kume.length - 1 : 0, adet = kumeSay(n), im = `${gizli}|${ek}|${adet}`;
      if (y.im === im) continue;
      y.im = im; y.el.hidden = gizli;
      y.el.children[0].textContent = adet ? String(adet) : '·';
      y.el.children[1].textContent = ek ? `${n.ad} +${ek} yer` : n.ad;
      y.el.setAttribute('aria-label', ek ? `${n.kume.map((m) => m.ad).join(', ')}: ${adet} kişi kayıtlı. Yakınlaş` : `${n.ad}: ${adet} kişi kayıtlı. Ayrıntıları göster`);
    }
  }
  /* toplanmış işarete dokununca yerler ayrılana kadar yaklaşılır */
  function kumeAc(n) {
    if (!ghVar || !n.kume || n.kume.length < 2) return false;
    let en = Infinity;
    for (const a of n.kume) for (const b of n.kume) if (a !== b) en = Math.min(en, Math.max(Math.abs(a.X - b.X) / 60, Math.abs(a.Y - b.Y) / 50));
    const x = n.kume.map((m) => m.X), y = n.kume.map((m) => m.Y), [, , alan] = haritaOrta(), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
    const s = Math.min(1.05 / en, (alan.w - 110) / (x1 - x0 + 1e-9), (alan.h - 200) / (y1 - y0 + 1e-9));
    if (s > ghS(14) || s < HV.s * 1.15) return false;
    if (api) api.dokun();
    yolcuDur(); ghUc([(x0 + x1) / 2, (y0 + y1) / 2], s);
    return true;
  }
  function gercekAyarla(v) {
    ghAcik = v === 'gercek';
    try { localStorage.setItem('soyagacim-gercek-harita', ghAcik ? '1' : '0'); } catch { /* saklanamıyor */ }
    if (!ghAcik) { yolcuDur(); ghElle = false; ghSil(); } else if (gorunus === 'harita' && $('dlg-soy').open) ghKur();
  }
  window.addEventListener('offline', () => { if (GH) ghHaber(); });
  window.addEventListener('online', () => { if (GH && gorunus === 'harita' && $('dlg-soy').open) ghKur(); });
  /* yer Google Haritalar'da açılır: yalnız yerin koordinatı gider; ad, kişi ya da kayıt gitmez */
  function googleBag(key) {
    const g = KONUM.get(key) || YERLER[key], a = el('a', 'btn soy-google', 'Google Haritalar’da aç');
    a.href = `https://www.google.com/maps/@?api=1&map_action=map&center=${g.lat.toFixed(5)},${g.lon.toFixed(5)}&zoom=${YERLER[key].ilce || key === KOK ? 15 : 13}&basemap=satellite`;
    a.target = '_blank'; a.rel = 'noopener noreferrer';
    return a;
  }
  /* il alanları: her nokta en yakın il merkezine verilir (Voronoi). Gerçek il sınırı değildir, yaklaşık bir bölmedir;
     kıyı çizgisiyle kırpılır ve il, bağlı olduğu bölgenin rengiyle boyanır. */
  let VOR = null, BOLGE_M = [];
  function voronoiHazirla() {
    if (VOR) return;
    const il = YERLER.filter((y) => !y.ilce).map((y) => ({ ad: y.ad, x: hx(y.lon), y: hy(y.lat), b: BOLGE_IL.findIndex((s) => (' ' + s + ' ').includes(' ' + y.anahtar[0] + ' ')) }));
    VOR = il.map((p, i) => {
      let P = [[-80, -80], [HGEN + 80, -80], [HGEN + 80, HBOY + 80], [-80, HBOY + 80]];
      for (let j = 0; j < il.length && P.length; j++) {
        if (j === i) continue;
        const q = il[j], nx = q.x - p.x, ny = q.y - p.y, c = (q.x * q.x + q.y * q.y - p.x * p.x - p.y * p.y) / 2, R = [];
        for (let a = 0; a < P.length; a++) {
          const A = P[a], B = P[(a + 1) % P.length], da = nx * A[0] + ny * A[1] - c, db = nx * B[0] + ny * B[1] - c;
          if (da <= 0) R.push(A);
          if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); R.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
        }
        P = R;
      }
      const r = BOLGE_R[Math.max(0, p.b)], f = 1 + (kar(i * 7 + 3, i * 13 + 1) - 0.5) * 0.14;
      const boya = (g) => 'rgb(' + r.map((x, n) => Math.round(sinirla(g ? x * f * 0.46 + [18, 24, 52][n] : x * f, 0, 255))).join(',') + ')';
      return { ...p, P, renk: [boya(false), boya(true)] };
    });
    BOLGE_M = BOLGE_AD.map((ad, b) => { const u = VOR.filter((v) => v.b === b); return { ad, x: u.reduce((s, v) => s + v.x, 0) / u.length, y: u.reduce((s, v) => s + v.y, 0) / u.length }; });
  }
  /* yolculuk (v46): seçilen kişinin işareti doğduğu yerden yaşadığı yere yavaşça gider; karttan haritaya geçilince yol
     Şambayat'tan (soyun kökünden) başlar. Harita önce ilk durağa yaklaşır, yol boyunca yükselip yolu gösterir, varınca
     yeniden yaklaşır. Yolculuk sürerken kişi kartı küçülür; varınca geri açılır. */
  let YOLCU = null, sonHarita = 0;
  const yum = (t) => { const x = sinirla(t, 0, 1); return x * x * (3 - 2 * x); };
  const ikili = (a, k, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * k[0] + t * t * b[0], u * u * a[1] + 2 * u * t * k[1] + t * t * b[1]]; };
  const egriTepe = (a, b, alttan) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.22; return [(a[0] + b[0]) / 2, alttan ? Math.max(a[1], b[1]) + L : Math.min(a[1], b[1]) - L]; }; // mezara dönüş alttan gider: gidiş yoluyla üst üste binmez
  const haritaOrta = () => { const a = bosAlan(); return [a.ox, a.h / 2, a]; };
  const yakinOlcek = (alan) => ghVar ? ghS(15.2) : sinirla(Math.min(alan.w / 8.5, alan.h / 6.5), 34, 64); // 0.8.0: varınca yerin evleri görünür
  function kartKucult() {
    const k = $('soy-kart');
    if (k.hidden || !secili || k.classList.contains('kucuk')) return;
    if (kartTam) { kartTam = false; kartCiz(); }
    k.classList.add('kucuk'); k.scrollTop = 0;
    gorunum();
  }
  function kartBuyut(ortala) {
    const k = $('soy-kart');
    if (!k.classList.contains('kucuk')) return;
    k.classList.remove('kucuk');
    gorunum();
    if (ortala && gorunus === 'harita' && YOLCU) { const [cx, cy] = haritaOrta(), b = YOLCU.D[YOLCU.D.length - 1].p; HH2.s = HV.s; HH2.x = cx - b[0] * HV.s; HH2.y = cy - b[1] * HV.s; }
    kirli = true;
  }
  function yolcuSil() { YOLCU = null; ghUcus = null; ghBekle = 0; ghElle = false; sesYol(false); }
  function yolculuk(id, kokten) {
    YOLCU = null; ghUcus = null; ghBekle = 0; ghElle = false;
    const o = HM && id ? HM.kisi.get(id) : null;
    if (!o || o.yer == null) return false;
    const D = [], ekle = (key) => { if (key == null || (D.length && D[D.length - 1].key === key)) return; const n = HM.noktalar.get(key); if (n) D.push({ key, ad: n.ad, p: [n.X, n.Y] }); };
    if (kokten) ekle(KOK);
    ekle(o.dogum); ekle(o.yer);
    if (o.mezar != null) { ekle(o.mezar); D[D.length - 1].mezar = true; }
    if (!azHareket.matches) kartKucult();
    const [cx, cy, alan] = haritaOrta(), sY = yakinOlcek(alan), adim = [];
    const sIlk = D.length === 1 ? sY : kokten ? sY * 1.25 : sY * 0.7;
    adim.push({ tur: 'giris', sure: (kokten ? 1900 : 1500) + (ghVar ? 1700 : 0), a: [(cx - HV.x) / HV.s, (cy - HV.y) / HV.s], b: D[0].p, sa: HV.s, sb: sIlk });
    for (let i = 0; i + 1 < D.length; i++) {
      const a = D[i].p, b = D[i + 1].p, L = Math.hypot(b[0] - a[0], b[1] - a[1]), son = i + 2 === D.length;
      const sa = i ? sY * 0.8 : sIlk, sb = son ? sY : sY * 0.8;
      const sig = Math.min(alan.w / (Math.abs(b[0] - a[0]) * 1.25 + 150), alan.h / (Math.abs(b[1] - a[1]) * 1.25 + 150));
      adim.push({ tur: 'dur', sure: D[i + 1].mezar ? 1600 : i ? 800 : 1100, i });
      adim.push({ tur: 'yol', sure: ghVar ? sinirla(4600 + L * 9, 5200, 8500) : sinirla(2600 + L * 11, 3800, 8000), i, a, b, k: egriTepe(a, b, D[i + 1].mezar), sa, sb, so: Math.min(sig, Math.sqrt(sa * sb)) });
    }
    let t = 0;
    for (const a of adim) { a.t0 = t; t += a.sure; }
    YOLCU = { id, t0: performance.now(), D, adim, seg: 0, p: 0, gor: false, bitti: false };
    if (azHareket.matches) yolcuBitir(); else sesYol(true);
    kirli = true;
    return true;
  }
  /* hareket azaltılmışsa: yol gösterilmeden doğrudan yaşadığı yere bakılır */
  function yolcuBitir() {
    if (!YOLCU) return;
    const y = YOLCU, [cx, cy, alan] = haritaOrta(), b = y.D[y.D.length - 1].p, s = yakinOlcek(alan);
    y.bitti = true; y.seg = y.D.length - 1; y.p = 0; y.gor = true;
    HH2.s = HV.s = s; HH2.x = HV.x = cx - b[0] * s; HH2.y = HV.y = cy - b[1] * s;
    kirli = true;
  }
  /* harita elle oynatılınca yolculuk orada kalır: işaret yaşadığı yere konur, bakış kullanıcıya bırakılır */
  function yolcuDur() {
    ghUcus = null; ghElle = true;
    if (!YOLCU || YOLCU.bitti) return;
    const y = YOLCU;
    y.bitti = true; y.seg = y.D.length - 1; y.p = 0; y.gor = true;
    HH2.x = HV.x; HH2.y = HV.y; HH2.s = HV.s;
    sesYol(false); kartBuyut(false);
    kirli = true;
  }
  function yolcuVar() {
    const y = YOLCU;
    y.bitti = true; y.seg = y.D.length - 1; y.p = 0; y.gor = true;
    sesYol(false); sesVaris(K.get(y.id));
    kartBuyut(true);
    if (ghVar) { const b = y.D[y.D.length - 1], s = yakinOlcek(); if (HV.s < s * 0.6) ghUc(b.p, s, b.key); } // gerçek harita yol ortasında geldiyse sokaklara inilir
  }
  function yolcuAdim(simdi) {
    const y = YOLCU, t = simdi - y.t0, [cx, cy] = haritaOrta(), a = y.adim.find((x) => t < x.t0 + x.sure);
    if (!a) { yolcuVar(); return; }
    const p = sinirla((t - a.t0) / a.sure, 0, 1), e = yum(p);
    let C, s;
    if (ghVar && a.tur === 'giris') { const L = Math.hypot(a.b[0] - a.a[0], a.b[1] - a.a[1]), [pe, ps] = ghUcusAni(a.a, a.b, a.sa, a.sb, Math.min(W, H) / (L * 1.5 + 1e-6), p); C = [a.a[0] + (a.b[0] - a.a[0]) * pe, a.a[1] + (a.b[1] - a.a[1]) * pe]; s = ps; y.seg = 0; y.p = 0; y.gor = p > 0.7; }
    else if (ghVar && a.tur === 'yol') { const [pe, ps] = ghUcusAni(a.a, a.b, a.sa, a.sb, a.so, p); C = ikili(a.a, a.k, a.b, pe); s = ps; y.seg = a.i; y.p = pe; y.gor = true; }
    else if (a.tur === 'giris') { C = [a.a[0] + (a.b[0] - a.a[0]) * e, a.a[1] + (a.b[1] - a.a[1]) * e]; s = Math.exp(Math.log(a.sa) + (Math.log(a.sb) - Math.log(a.sa)) * e); y.seg = 0; y.p = 0; y.gor = p > 0.7; }
    else if (a.tur === 'dur') { C = y.D[a.i].p; s = HV.s; y.seg = a.i; y.p = 0; y.gor = true; }
    else {
      /* yolun ortasında harita yükselir: iki durak birlikte görünür; varırken yeniden yaklaşır */
      const duzL = Math.log(a.sa) + (Math.log(a.sb) - Math.log(a.sa)) * e, cukur = Math.min(0, Math.log(a.so) - (Math.log(a.sa) + Math.log(a.sb)) / 2);
      C = ikili(a.a, a.k, a.b, e); s = Math.exp(duzL + cukur * Math.sin(Math.PI * e));
      y.seg = a.i; y.p = e; y.gor = true;
    }
    HH2.s = HV.s = s; HH2.x = HV.x = cx - C[0] * s; HH2.y = HV.y = cy - C[1] * s;
  }
  /* 0.8.0: tek harita vardır, Düz harita. Yakınlaştıkça yerleşimler (yerlesim.js) yükselir. Kabartma arazi (arazi.js) yalnız
     haritalı hikâye anlatımında kullanılır. */
  let ARZ = null, YR = null;
  try { localStorage.removeItem('soyagacim-harita'); } catch { /* eski harita görünümü seçimi: artık yok */ }
  const arazi = () => ARZ || (ARZ = window.SoyArazi ? window.SoyArazi({ ANADOLU, TRAKYA, GOL, NEHIR }) : null);
  /* yerleşimler: bina yalnız karada, göllerin dışında kurulur */
  const yerlesim = () => {
    if (YR || !window.SoyYerlesim) return YR;
    const cizgi = [ANADOLU, TRAKYA].map((P) => { const o = []; for (let i = 0; i < P.length; i += 2) o.push([hx(P[i]), hy(P[i + 1])]); return o; });
    const icinde = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const golde = (x, y) => GOL.some(([, lon, lat, rx, ry]) => ((x - hx(lon)) / (rx * 46.6 + 0.15)) ** 2 + ((y - hy(lat)) / (ry * 60 + 0.15)) ** 2 < 1);
    YR = window.SoyYerlesim({ kok: KOK, yerler: YERLER.map((y) => ({ ad: y.ad, ilce: !!y.ilce, x: hx(y.lon), y: hy(y.lat) })), karada: (x, y) => cizgi.some((P) => icinde(P, x, y)) && !golde(x, y) });
    return YR;
  };
  /* bakış: dik ekranda ayarlanan çerçeve yatay ekranda da korunur (yatay ve dikey en az açı) */
  const acilar = (yatay, dikey, w, h) => Math.max(dikey, 2 * Math.atan(Math.tan(yatay * Math.PI / 360) * h / w) * 180 / Math.PI);
  function haritaGir() {
    yolcuSil(); ghKur(); haritaSigdir(HM ? [...HM.noktalar.keys()] : null, true);
    if (!secili) return;
    if (ghYolda()) ghBekle = performance.now() + 6000; // gerçek harita gelince yola çıkılır; gecikirse çizim haritada
    else if (!yolculuk(secili, true)) haritaOdak();
  }
  function haritaKur() {
    HM = null;
    if (!K.size) return;
    const noktalar = new Map(), kisi = new Map();
    const nokta = (key) => {
      if (!noktalar.has(key)) { const y = key === 'dis' ? DIS : YERLER[key], [X, Y] = yerXY(key, y); noktalar.set(key, { key, ad: y.ad, lon: y.lon, lat: y.lat, X, Y, hX: X, hY: Y, GX: 0, GY: 0, gorunur: true, yasayan: [], dogan: [], yatan: [], ex: 0, ey: 0 }); }
      return noktalar.get(key);
    };
    const anahtar = (metin, il, ilce) => { const i = yerBul(metin, il, ilce); return i == null ? null : i < 0 ? 'dis' : i; };
    nokta(KOK);
    let yersiz = 0;
    for (const k of K.values()) {
      if (!agacta(k.id)) { kisi.set(k.id, { yer: null, dogum: null, mezar: null }); continue; } // anahtar kişinin ağacı açıkken haritada yalnız onun akrabaları durur
      const yasam = anahtar(k.yer, k.il, k.ilce);
      let dogum = anahtar(k.dy);
      /* doğum yeri yalnız il adıyla yazılmış, kişi de o ilin bir ilçesinde yaşıyorsa ayrı bir boş il noktası açılmaz */
      if (typeof dogum === 'number' && typeof yasam === 'number' && !YERLER[dogum].ilce && YERLER[yasam].ilce && YERLER[yasam].ilI === dogum) dogum = yasam;
      /* 0.11.0 · mezar: yalnız vefat etmiş, yeri yazılmış ve haritada bulunan; yolculuk orada biter */
      const mz = k.vt && k.mezar ? anahtar(k.mezar) : null, mezar = typeof mz === 'number' ? mz : null;
      const yer = yasam != null ? yasam : dogum != null ? dogum : mezar;
      kisi.set(k.id, { yer, dogum, mezar });
      if (mezar != null) nokta(mezar).yatan.push(k.id);
      if (yer == null) { yersiz++; continue; }
      nokta(yer).yasayan.push(k.id);
      if (dogum != null && dogum !== yer) nokta(dogum).dogan.push(k.id);
    }
    /* haritada kişinin bağlandığı kişi: yeri bilinen babası ya da annesi; yoksa yanında durduğu eşi */
    const ust = (k) => {
      for (const p of [K.get(k.baba), K.get(k.anne)]) if (p && kisi.get(p.id).yer != null) return p;
      const g = A && A.G[A.grup.get(k.id)];
      if (g && g.capa !== k.id) { const h = K.get(g.capa); if (h && kisi.get(h.id).yer != null) return h; }
      return null;
    };
    const dallar = new Map();
    for (const k of K.values()) {
      const y = kisi.get(k.id).yer;
      if (y == null) continue;
      const u = ust(k), a = u ? kisi.get(u.id).yer : KOK;
      if (a === y) continue;
      const key = a + '>' + y;
      if (!dallar.has(key)) dallar.set(key, { a, b: y, ids: new Set(), yon: tohum(key)() < 0.5 ? 1 : -1 });
      dallar.get(key).ids.add(k.id);
    }
    /* evler: aynı yerde (ilçe ya da il) ve aynı mahallede yaşadığı yazılı, hayattaki kişiler */
    const evler = new Map(), ev = new Map();
    for (const k of K.values()) {
      const y = kisi.get(k.id).yer;
      if (typeof y !== 'number' || !k.yer) continue;
      const ara = mahAnahtar(k.mah), key = `${y}|${ara}`;
      if (!evler.has(key)) { const g = MAHKONUM.get(key); evler.set(key, { key, yer: y, ara, ad: mahYaz(k), ids: [], X: g ? g.X : null, Y: g ? g.Y : null, puan: g ? g.puan : 0, osm: g ? g.osm : '', yok: false, ex: 0, ey: 0 }); }
      ev.set(k.id, evler.get(key));
      if (!k.vt) evler.get(key).ids.push(k.id);
    }
    for (const n of noktalar.values()) n.evler = [];
    for (const e of evler.values()) if (e.ids.length) noktalar.get(e.yer).evler.push(e);
    HM = { noktalar, kisi, dallar: [...dallar.values()], yersiz, ust, evler, ev };
    haritaAdlar();
  }
  function haritaYerKur() {
    const kutu = $('soy-yerler');
    kutu.replaceChildren(); YB = []; evKur();
    if (!HM) return;
    for (const n of HM.noktalar.values()) {
      const adet = n.yasayan.length;
      const b = dugme(`soy-yer${n.key === KOK ? ' kok' : ''}${n.key === 'dis' ? ' dis' : ''}`, '', () => { if (performance.now() - surukleme > 350 && !kumeAc(n)) yerSec(n.key); });
      b.append(el('i', '', adet ? String(adet) : '·'), el('span', '', n.ad), el('small', '', ''));
      b.setAttribute('aria-label', `${n.ad}: ${adet} kişi kayıtlı. Ayrıntıları göster`);
      kutu.appendChild(b);
      YB.push({ el: b, n });
    }
    haritaIsaretle();
  }
  /* seçilen kişinin doğduğu ve yaşadığı yer düğmelerde yazıyla belirtilir */
  function haritaIsaretle() {
    const o = HM && secili ? HM.kisi.get(secili) : null;
    for (const y of YB) {
      const yasam = !!o && o.yer === y.n.key, dogum = !!o && o.dogum === y.n.key, mezar = !!o && o.mezar === y.n.key, sk = o ? K.get(secili) : null;
      y.el.classList.toggle('secili', yasam || dogum || mezar || (!secili && seciliYer === y.n.key));
      y.el.lastChild.textContent = mezar ? [dogum && 'doğdu', yasam && sk.yer && 'yaşadı', 'mezarı'].filter(Boolean).join(' · ') : yasam && dogum ? (sk.yer ? (sk.vt ? 'doğdu · yaşadı' : 'doğdu · yaşıyor') : 'doğum yeri') : yasam ? 'yaşadığı yer' : dogum ? 'doğum yeri' : '';
    }
  }
  const yolKumesi = (id) => { const s = new Set(); let k = K.get(id), n = 0; while (k && !s.has(k.id) && n++ < 60) { s.add(k.id); k = HM.ust(k); } return s; };
  /* verilen yerleri (yoksa bütün Türkiye'yi) boş alana sığdırır */
  function haritaSigdir(anahtarlar, aninda) {
    const a = bosAlan();
    let x0 = -14, y0 = -8, x1 = HGEN + 14, y1 = HBOY + 8;
    if (anahtarlar && HM) {
      x0 = y0 = Infinity; x1 = y1 = -Infinity;
      for (const key of anahtarlar) { const n = HM.noktalar.get(key); if (!n) continue; x0 = Math.min(x0, n.X); x1 = Math.max(x1, n.X); y0 = Math.min(y0, n.Y); y1 = Math.max(y1, n.Y); }
      if (x0 === Infinity) return haritaSigdir(null, aninda);
      const gen = ghVar || ghYolda() ? Math.max(120, (x1 - x0) * 1.34 + 20) : Math.max(300, (x1 - x0) * 1.5 + 90), boy = ghVar || ghYolda() ? Math.max(90, (y1 - y0) * 1.3 + 30) : Math.max(170, (y1 - y0) * 1.5 + 90), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      x0 = mx - gen / 2; x1 = mx + gen / 2; y0 = my - boy / 2; y1 = my + boy / 2;
    }
    const s = Math.min(a.w / (x1 - x0), a.h / (y1 - y0));
    if (ghVar && !aninda) { ghUc([(x0 + x1) / 2, (y0 + y1) / 2], s); return; }
    ghUcus = null;
    HH2.s = s; HH2.x = a.ox - (x0 + x1) / 2 * s; HH2.y = a.h / 2 - (y0 + y1) / 2 * s;
    if (aninda) { HV.s = HH2.s; HV.x = HH2.x; HV.y = HH2.y; }
    kirli = true;
  }
  /* seçilen kişinin yolu: Şambayat, atalarının yerleri, doğduğu ve yaşadığı yer */
  function haritaOdak() {
    if (!HM) return;
    if (!secili) {
      const n = seciliYer != null && ghVar && seciliYer !== 'dis' ? HM.noktalar.get(seciliYer) : null;
      if (n) { ghElle = false; const mahli = [...HM.evler.values()].some((e) => e.yer === n.key && e.ara && e.ids.length); yerAra = mahli ? { key: n.key, t0: 0 } : null; ghUc([n.X, n.Y], ghS(mahli ? 12.4 : YERLER[n.key].ilce || n.key === KOK ? 14.8 : 14.2), n.key); } // gerçek haritada yerin sokaklarına inilir
      else if (seciliYer != null) haritaSigdir([KOK, seciliYer], false);
      return;
    }
    const yerler = [KOK];
    for (const id of yolKumesi(secili)) { const o = HM.kisi.get(id); if (o && o.yer != null) yerler.push(o.yer); }
    const o = HM.kisi.get(secili);
    if (o && o.dogum != null) yerler.push(o.dogum);
    if (o && o.mezar != null) yerler.push(o.mezar);
    if (yerler.length > 1) haritaSigdir(yerler, false);
  }
  const haritaBuyut = (f, x, y) => {
    const s = sinirla(HH2.s * f, ghVar ? 0.35 : 0.15, enYakin()), g = s / HH2.s;
    if (ghVar) { // eğik bakışta parmağın altındaki yer sabit kalır
      const [cx, cy] = haritaOrta();
      ghBak(HH2);
      const q = GH.ters(x, y), u = [hx(q[0]), hy(q[1])];
      if (f > 1 && HM && ghZ(s) < 14.5) { // yakındaki aile yeri parmağın altına doğru çekilir
        let en = null, eu = 90;
        for (const n of HM.noktalar.values()) { const e = ghEkran(n), m = Math.hypot(e[0] - x, e[1] - y); if (n.key !== 'dis' && m < eu && (!n.bas || n.bas === n)) { eu = m; en = n; } }
        if (ghZ(s) > 11.8) for (const e of HM.evler.values()) if (e.X != null) { const q = ghEkran(e), m = Math.hypot(q[0] - x, q[1] - y); if (m < eu) { eu = m; en = e; } }
        if (en) { const k = Math.min(0.85, Math.log(f) * 1.5); u[0] += (en.X - u[0]) * k; u[1] += (en.Y - u[1]) * k; }
      }
      let Cx = u[0] - (u[0] - (cx - HH2.x) / HH2.s) / g, Cy = u[1] - (u[1] - (cy - HH2.y) / HH2.s) / g;
      HH2.s = s; HH2.x = cx - Cx * s; HH2.y = cy - Cy * s;
      ghBak(HH2); // eğim de değişti: aynı nokta yeniden parmağın altına getirilir
      const r = GH.ters(x, y);
      Cx += u[0] - hx(r[0]); Cy += u[1] - hy(r[1]);
      HH2.x = cx - Cx * s; HH2.y = cy - Cy * s; kirli = true;
      return;
    }
    /* 0.8.0: yakınlaşırken en yakın yerleşim parmağın altına doğru çekilir; boş tarlada kaybolunmaz */
    if (f > 1 && s > 5 && s < 130) {
      const ux = (x - HH2.x) / HH2.s, uy = (y - HH2.y) / HH2.s; let en = null, eu = 95 / HH2.s;
      const aile = new Set(HM ? [...HM.noktalar.values()].map((n) => n.ad) : []); // aileden birinin yeri öncelikli
      for (const q of YERLER) { const u = Math.hypot(hx(q.lon) - ux, hy(q.lat) - uy) * (aile.has(q.ad) ? 0.5 : 1); if (u < eu) { eu = u; en = q; } }
      if (en) { const k = Math.min(0.85, Math.log(f) * 1.5) * HH2.s; HH2.x -= (hx(en.lon) - ux) * k; HH2.y -= (hy(en.lat) - uy) * k; }
    }
    HH2.x = x - (x - HH2.x) * g; HH2.y = y - (y - HH2.y) * g; HH2.s = s;
    kirli = true;
  };
  function haritaNokta() {
    if (!HM) return null;
    const o = secili ? HM.kisi.get(secili) : null, n = HM.noktalar.get(o ? sonDurak(o) : seciliYer), e = o && o.mezar == null && ghVar ? kisiEvi(secili) : null;
    if ((e && e.X != null) || (!o && n && evde(n)) || !$('soy-evler').hidden) return null; // adlar zaten mahallesinin üstünde yazar; karttan çizgi çekilmez
    return n && (secili ? o.yer != null : seciliYer != null) ? { x: n.ex, y: n.ey, w: 30, h: 30 } : null;
  }
  function dalYolu(c, x0, y0, x1, y1, w0, yon) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
    if (L < 3) return false;
    const kx = (x0 + x1) / 2 - dy * 0.16 * yon, ky = (y0 + y1) / 2 + dx * 0.16 * yon - L * 0.05, N = 18, sol = [], sag = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t, x = u * u * x0 + 2 * u * t * kx + t * t * x1, y = u * u * y0 + 2 * u * t * ky + t * t * y1;
      let tx = u * (kx - x0) + t * (x1 - kx), ty = u * (ky - y0) + t * (y1 - ky);
      const tl = Math.hypot(tx, ty) || 1, w = (w0 + (1.4 - w0) * Math.pow(t, 0.75)) / 2;
      tx /= tl; ty /= tl;
      sol.push(x - ty * w, y + tx * w); sag.push(x + ty * w, y - tx * w);
    }
    c.beginPath();
    for (let i = 0; i <= N; i++) { if (i) c.lineTo(sol[i * 2], sol[i * 2 + 1]); else c.moveTo(sol[0], sol[1]); }
    for (let i = N; i >= 0; i--) c.lineTo(sag[i * 2], sag[i * 2 + 1]);
    c.closePath();
    return true;
  }
  const YAZI = '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Noto Serif", serif';
  /* v46: haritanın değişmeyen katmanı (kara, bölgeler, sınırlar, adlar) ayrı bir tuvalde tutulur; bakış değişmedikçe
     yeniden çizilmez. Üstüne her karede hareketli katman gelir: kıyı köpüğü, akan nehirler, bulutlar, yapraklar, yol. */
  let HTABAN = null, HTABAN_A = '', HTABAN_B = null; // HTABAN_B: katmanın çizildiği bakış, çizim süresi ve zamanı
  const karaYolu = (c, X, Y) => { c.beginPath(); for (const P of [ANADOLU, TRAKYA]) { for (let i = 0; i < P.length; i += 2) { const x = X(hx(P[i])), y = Y(hy(P[i + 1])); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); } };
  const nehirYolu = (c, X, Y, P) => { c.beginPath(); for (let i = 0; i < P.length; i += 2) { const x = X(hx(P[i])), y = Y(hy(P[i + 1])); if (i) c.lineTo(x, y); else c.moveTo(x, y); } };
  function yuvarlak(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function tabanCiz(c, s, X, Y, gece) {
    c.lineJoin = 'round'; c.lineCap = 'round';
    /* kara: gölgesiyle denizden yükselir */
    c.save();
    c.shadowColor = gece ? 'rgba(0,0,0,.55)' : 'rgba(12,36,104,.5)'; c.shadowBlur = 18; c.shadowOffsetY = 7;
    c.fillStyle = gece ? '#3a4a70' : '#f2d27a';
    karaYolu(c, X, Y); c.fill();
    c.restore();
    /* bölgeler: her il bölgesinin rengiyle boyanır; yaklaşınca il sınırları (yaklaşık) belirir */
    voronoiHazirla();
    const alan = (v) => { c.beginPath(); v.P.forEach((p, i) => { const x = X(p[0]), y = Y(p[1]); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); };
    const yakin = sinirla((s - 1.3) / 0.9, 0, 1), cokYakin = sinirla((s - 2.4) / 0.8, 0, 1);
    c.save();
    karaYolu(c, X, Y); c.clip();
    for (const v of VOR) { if (!v.P.length) continue; alan(v); c.fillStyle = c.strokeStyle = v.renk[gece ? 1 : 0]; c.lineWidth = 1; c.fill(); c.stroke(); }
    if (yakin > 0) {
      c.strokeStyle = gece ? `rgba(200,214,255,${(0.4 * yakin).toFixed(2)})` : `rgba(255,255,255,${(0.9 * yakin).toFixed(2)})`; c.lineWidth = sinirla(0.5 + s * 0.2, 0.9, 2.2);
      for (const v of VOR) { if (v.P.length) { alan(v); c.stroke(); } }
    }
    /* gün ışığı: kuzeybatıdan aydınlık, güneydoğuya doğru sıcak altın */
    const isik = c.createLinearGradient(X(0), Y(0), X(HGEN), Y(HBOY));
    isik.addColorStop(0, gece ? 'rgba(120,150,255,.12)' : 'rgba(255,255,255,.3)'); isik.addColorStop(0.5, 'rgba(255,255,255,0)'); isik.addColorStop(1, gece ? 'rgba(0,0,0,.2)' : 'rgba(200,60,20,.16)');
    c.fillStyle = isik; c.fillRect(0, 0, W, H);
    c.restore();
    /* 0.8.0 · yakınlaştıkça kır ve tarlalar, sonra yollar, silüetler ve evler (yerlesim.js) */
    const yr = yerlesim(), yo = { s, X, Y, W, H, x: HV.x, y: HV.y, kirp: (q) => { karaYolu(q, X, Y); q.clip(); } }, evli2 = yr ? yr.zemin(c, yo) : 0;
    c.save();
    karaYolu(c, X, Y); c.clip();
    if (yakin > 0) {
      c.strokeStyle = gece ? `rgba(120,170,255,${(0.75 * yakin).toFixed(2)})` : `rgba(38,96,206,${(0.85 * yakin).toFixed(2)})`; c.lineWidth = sinirla(0.5 + s * 0.4, 1, Math.max(3.4, s * 0.1));
      for (const [, P] of NEHIR) { nehirYolu(c, X, Y, P); c.stroke(); }
    }
    c.restore();
    c.strokeStyle = gece ? '#8fa3cf' : '#7a4a21'; c.lineWidth = 1.6;
    karaYolu(c, X, Y); c.stroke();
    c.fillStyle = gece ? '#1b2447' : '#5fa8ee';
    GOL.forEach(([, lon, lat, rx, ry], i) => { if (i > 1 && !yakin) return; c.beginPath(); c.ellipse(X(hx(lon)), Y(hy(lat)), rx * 46.6 * s, ry * 60 * s, 0, 0, TAU); c.fill(); });
    if (yr) yr.ust(c, yo);
    c.fillStyle = gece ? 'rgba(190,205,240,.6)' : 'rgba(255,255,255,.82)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `italic 600 ${sinirla(11.5 * Math.sqrt(s), 10.5, 23).toFixed(1)}px ${YAZI}`;
    for (const [ad, lon, lat] of [['Karadeniz', 35.2, 42.42], ['Akdeniz', 31.6, 35.78], ['Ege', 25.95, 38.9]]) c.fillText(ad, X(hx(lon)), Y(hy(lat)));
    /* uzaktan bölge adları; yaklaşınca il adları, nehir, göl ve dağ adları */
    if (cokYakin < 1) {
      c.fillStyle = gece ? `rgba(235,240,255,${(0.66 * (1 - cokYakin)).toFixed(2)})` : `rgba(58,30,8,${(0.72 * (1 - cokYakin)).toFixed(2)})`;
      c.font = `italic 600 ${sinirla(11 * Math.sqrt(s), 10, 21).toFixed(1)}px ${YAZI}`;
      for (const m of BOLGE_M) { const [a, ...b] = m.ad.split(' '); if (b.length && s < 1.6) { c.fillText(a, X(m.x), Y(m.y) - 7); c.fillText(b.join(' '), X(m.x), Y(m.y) + 7); } else c.fillText(m.ad, X(m.x), Y(m.y)); }
    }
    c.font = '500 10px system-ui, "Segoe UI", sans-serif'; c.textBaseline = 'top';
    const aileYeri = new Set(HM ? [...HM.noktalar.values()].map((n) => n.ad) : []); // aileden birinin yeri: adı zaten işaretinde yazar
    for (const y of YERLER) {
      if (y.ilce && s < 3.2) continue;
      const x = X(hx(y.lon)), yy = Y(hy(y.lat));
      if (x < -40 || x > W + 40 || yy < -20 || yy > H + 20) continue;
      if (evli2 < 1) { c.fillStyle = 'rgba(60,34,10,.5)'; c.beginPath(); c.arc(x, yy, y.ilce ? 1.4 : 1.9, 0, TAU); c.fill(); }
      if (s > 2.1 && !aileYeri.has(y.ad)) { // ad, altındaki renk ne olursa olsun okunsun diye ince bir haleyle yazılır; evler görününce büyür
        c.font = `${y.ilce ? 600 : 700} ${(y.ilce ? 9.5 + 4.5 * evli2 : sinirla(8 + s * 0.9, 10, 13) + 4 * evli2).toFixed(1)}px system-ui, "Segoe UI", sans-serif`;
        if (s > 4) { c.strokeStyle = 'rgba(255,250,232,.9)'; c.lineWidth = 3 + evli2; c.strokeText(y.ad, x, yy + 4 + 8 * evli2); }
        c.fillStyle = 'rgba(52,30,8,.92)'; c.fillText(y.ad, x, yy + 4 + 8 * evli2);
      }
    }
    if (cokYakin > 0) {
      c.textBaseline = 'middle';
      c.font = `italic 500 11px ${YAZI}`; c.fillStyle = gece ? `rgba(150,190,255,${(0.85 * cokYakin).toFixed(2)})` : `rgba(20,66,160,${(0.9 * cokYakin).toFixed(2)})`;
      for (const [ad, P] of NEHIR) { const i = (P.length >> 2) * 2; c.fillText(ad, X(hx(P[i])) + 4, Y(hy(P[i + 1])) - 8); }
      for (const [ad, lon, lat, , ry] of GOL) c.fillText(ad, X(hx(lon)), Y(hy(lat)) + ry * 60 * s + 8);
      c.fillStyle = gece ? `rgba(230,220,200,${(0.8 * cokYakin).toFixed(2)})` : `rgba(96,48,16,${(0.85 * cokYakin).toFixed(2)})`;
      for (const [ad, lon, lat] of DAG) { const x = X(hx(lon)), y = Y(hy(lat)); c.beginPath(); c.moveTo(x - 6, y + 4); c.lineTo(x, y - 6); c.lineTo(x + 6, y + 4); c.closePath(); c.fill(); c.fillText(ad, x, y + 12); }
    }
  }
  function haritaCizim(simdi) {
    const t = $('soy-harita-tuval'), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (t.width !== Math.round(W * dpr) || t.height !== Math.round(H * dpr)) { t.width = Math.round(W * dpr); t.height = Math.round(H * dpr); }
    const c = t.getContext('2d'), gece = koyu(), s = HV.s, X = (x) => HV.x + x * s, Y = (y) => HV.y + y * s;
    const zaman = azHareket.matches ? 0 : (simdi || performance.now()) / 1000; // 0: hareket yok
    if (ghVar) {
      const kart = $('soy-kart');
      ghBak(HV, true);
      $('soy-hr-kaynak').style.bottom = `${W < 720 && !kart.hidden ? kart.offsetHeight + 14 : W < 720 ? 6 : 40}px`; // kaynak yazısı kartın altında kalmaz
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, t.width, t.height);
    } else haritaTaban(c, t, dpr, s, X, Y, gece, zaman);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const yakin = sinirla((s - 1.3) / 0.9, 0, 1), cokYakin = sinirla((s - 2.4) / 0.8, 0, 1);
    haritaUst(c, s, X, Y, gece, zaman, yakin, cokYakin);
  }
  function haritaTaban(c, t, dpr, s, X, Y, gece, zaman) {
    const anahtar = [t.width, t.height, HV.x.toFixed(2), HV.y.toFixed(2), s.toFixed(5), gece, HM ? HM.noktalar.size : 0].join('|'), simdiMs = performance.now();
    if (!HTABAN) HTABAN = document.createElement('canvas');
    /* 0.8.0: evler çizilirken katman pahalıdır; harita oynarken son çizilen katman kaydırılıp ölçeklenir, saniyede birkaç kez
       yenilenir, durunca tam çizilir. Böylece telefonda da akıcı kalır. */
    const b0 = HTABAN_B, kat = b0 ? s / b0.s : 1, kx = b0 ? HV.x - b0.x * kat : 0, ky = b0 ? HV.y - b0.y * kat : 0; // eski katmanın bugünkü bakıştaki yeri
    const bekle = HTABAN_A && HTABAN_A !== anahtar && zaman && b0 && b0.sure > 12 && HTABAN.width === t.width && HTABAN.height === t.height && b0.gece === gece && simdiMs - b0.an < Math.max(110, b0.sure * 3) && Math.abs(Math.log(kat)) < 0.5
      && kx < W * 0.12 && ky < H * 0.12 && kx + W * kat > W * 0.88 && ky + H * kat > H * 0.88; // ekranın çoğunu örtmüyorsa beklenmez, yeniden çizilir
    if (HTABAN_A !== anahtar && !bekle) {
      if (HTABAN.width !== t.width || HTABAN.height !== t.height) { HTABAN.width = t.width; HTABAN.height = t.height; }
      const c2 = HTABAN.getContext('2d');
      c2.setTransform(dpr, 0, 0, dpr, 0, 0); c2.clearRect(0, 0, W, H);
      tabanCiz(c2, s, X, Y, gece);
      HTABAN_A = anahtar; const son = performance.now(); HTABAN_B = { x: HV.x, y: HV.y, s, gece, sure: son - simdiMs, an: son };
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, t.width, t.height);
    c.drawImage(HTABAN, 0, 0);
    if (bekle) c.drawImage(HTABAN, kx * dpr, ky * dpr, t.width * kat, t.height * kat);
  }
  function haritaUst(c, s, X, Y, gece, zaman, yakin, cokYakin) {
    if (zaman && !ghVar) {
      /* kıyıda köpük: kıyı boyunca akan beyaz kesikler · nehirler akar · bulutlar batıdan doğuya süzülür */
      c.save();
      c.setLineDash([3, 14]); c.lineDashOffset = -zaman * 7; c.lineWidth = sinirla(1.6 + s * 0.5, 2, 4.6); c.strokeStyle = gece ? 'rgba(170,200,255,.4)' : 'rgba(255,255,255,.8)';
      karaYolu(c, X, Y); c.stroke();
      if (yakin > 0) {
        c.setLineDash([2, 10]); c.lineDashOffset = -zaman * 12; c.lineWidth = sinirla(0.4 + s * 0.3, 0.9, 2.4); c.strokeStyle = `rgba(255,255,255,${(0.8 * yakin).toFixed(2)})`;
        for (const [, P] of NEHIR) { nehirYolu(c, X, Y, P); c.stroke(); }
      }
      c.restore();
      const bulutA = (gece ? 0.16 : 0.4) * (1 - cokYakin * 0.75) * sinirla(1 - (s - 8) / 12, 0, 1); // yerleşimlerin üstünü bulut örtmez
      if (bulutA > 0) for (let i = 0; i < 5; i++) {
        const gen = HGEN + 360, bx = ((i * 263 + zaman * (9 + i * 2.5)) % gen) - 180, by = 30 + ((i * 137) % (HBOY - 50)), r = (30 + (i % 3) * 13) * Math.max(1, Math.sqrt(s));
        const x = X(bx), y = Y(by);
        if (x < -r * 3 || x > W + r * 3 || y < -r * 2 || y > H + r * 2) continue;
        for (const [dx, dy, k] of [[-0.9, 0.1, 0.8], [0, -0.15, 1], [0.95, 0.12, 0.75]]) {
          const g = c.createRadialGradient(x + dx * r, y + dy * r, 0, x + dx * r, y + dy * r, r * k);
          g.addColorStop(0, `rgba(255,255,255,${bulutA.toFixed(2)})`); g.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = g; c.beginPath(); c.arc(x + dx * r, y + dy * r, r * k, 0, TAU); c.fill();
        }
      }
    }
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.textAlign = 'center'; c.textBaseline = 'top';
    if (!HM) return;
    /* üst üste gelen yerler birbirini iter; kök (Şambayat) yerinde kalır */
    const N = [...HM.noktalar.values()];
    for (const n of N) { if (ghVar) [n.ex, n.ey] = ghEkran(n); else { n.ex = X(n.X); n.ey = Y(n.Y); } }
    if (ghVar) ghKume(N);
    else for (let tur = 0; tur < 8; tur++) for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const p = N[i], q = N[j];
      let dx = (q.ex - p.ex) / 1.5, dy = q.ey - p.ey, u = Math.hypot(dx, dy);
      if (u >= 50) continue;
      if (u < 0.01) { dx = 1; dy = 0.4; u = Math.hypot(dx, dy); }
      const it = (50 - u) / u, fp = p.key === KOK ? 0 : q.key === KOK ? 1 : 0.5, fq = 1 - fp;
      p.ex -= dx * 1.5 * it * fp; p.ey -= dy * it * fp; q.ex += dx * 1.5 * it * fq; q.ey += dy * it * fq;
    }
    const zf = ghVar ? sinirla(Math.sqrt(s / 1.2), 0.7, 0.95) : sinirla(Math.sqrt(s / 1.2), 0.75, 1.9), yol = secili && HM.kisi.has(secili) ? yolKumesi(secili) : null;
    const kabuk = gece ? '#a07a56' : '#6d4a33', evYakin = ghVar ? sinirla((s - 2.5) / 5, 0, 1) : sinirla((s - 4) / 7, 0, 1); // evYakin: evler belirince ağacın yaprağı ve dalı saydamlaşır
    for (const gecis of [0, 1]) for (const d of HM.dallar) { // önce silik dallar, sonra seçilen kişinin yolu
      const vurgu = !!yol && [...d.ids].some((id) => yol.has(id));
      if (Number(vurgu) !== gecis) continue;
      const a = HM.noktalar.get(d.a), b = HM.noktalar.get(d.b);
      if (!dalYolu(c, a.ex, a.ey, b.ex, b.ey, (4 + 2.4 * Math.sqrt(d.ids.size)) * zf, d.yon)) continue;
      c.globalAlpha = (yol && !vurgu ? 0.32 : 1) * (1 - (ghVar ? 1 : 0.72) * evYakin); // gerçek sokakların üstünü dal örtmez
      if (vurgu) { c.strokeStyle = '#f2c14e'; c.lineWidth = 5; c.stroke(); }
      c.fillStyle = kabuk; c.fill();
      c.globalAlpha = 1;
    }
    /* seçilen kişinin yolu: duraklar arasında beyaz zemin üstünde akan al kesikler; gidilen kısım altın ve ışıklı */
    const o = secili ? HM.kisi.get(secili) : null, yc = YOLCU && YOLCU.id === secili && !YOLCU.bitti ? YOLCU : null;
    let igne = null, altYazi = '', mezarda = false;
    if (o && o.yer != null) {
      const mz = o.mezar != null, anahtarlar = yc ? yc.D.map((d) => d.key) : [o.dogum, o.yer, o.mezar].filter((x) => x != null).filter((x, i, L) => !i || x !== L[i - 1]);
      const P = anahtarlar.map((key) => { const n = HM.noktalar.get(key); return [n.ex, n.ey]; }), evi = kisiEvi(secili);
      if (!yc && !mz && ghVar && evi && evi.X != null) P[P.length - 1] = ghEkran(evi); // yaşadığı yer: mahallesi
      const seg = yc ? yc.seg : P.length - 1, pay = yc ? yc.p : 0;
      for (let i = 0; i + 1 < P.length; i++) {
        const A0 = P[i], B = P[i + 1], T0 = egriTepe(A0, B, mz && i === P.length - 2), p = i < seg ? 1 : i === seg ? pay : 0;
        c.save();
        c.lineWidth = 7; c.strokeStyle = gece ? 'rgba(8,12,40,.6)' : 'rgba(255,255,255,.88)';
        c.beginPath(); c.moveTo(A0[0], A0[1]); c.quadraticCurveTo(T0[0], T0[1], B[0], B[1]); c.stroke();
        c.setLineDash([9, 8]); c.lineDashOffset = -zaman * 24; c.lineWidth = 3.2; c.strokeStyle = gece ? '#ff9a86' : '#c8322b';
        c.beginPath(); c.moveTo(A0[0], A0[1]); c.quadraticCurveTo(T0[0], T0[1], B[0], B[1]); c.stroke();
        if (p > 0) {
          const q = [A0[0] + (T0[0] - A0[0]) * p, A0[1] + (T0[1] - A0[1]) * p], r = ikili(A0, T0, B, p), boya = c.createLinearGradient(A0[0], A0[1], r[0], r[1]);
          boya.addColorStop(0, '#c8322b'); boya.addColorStop(1, '#ffc21a');
          c.setLineDash([]); c.shadowColor = 'rgba(255,190,40,.95)'; c.shadowBlur = 12; c.lineWidth = 5.6; c.strokeStyle = boya;
          c.beginPath(); c.moveTo(A0[0], A0[1]); c.quadraticCurveTo(q[0], q[1], r[0], r[1]); c.stroke();
        }
        c.restore();
      }
      if (!yc || yc.gor) igne = seg < P.length - 1 && pay > 0 ? ikili(P[seg], egriTepe(P[seg], P[seg + 1], mz && seg === P.length - 2), P[seg + 1], pay) : P[Math.min(seg, P.length - 1)];
      if (yc && yc.D.length > 1) { const i = Math.min(yc.seg, yc.D.length - 2); altYazi = `${yc.D[i].ad} → ${yc.D[i + 1].ad}${yc.D[i + 1].mezar ? ' (mezarı)' : ''}`; } else if (!yc && mz) { mezarda = true; altYazi = `Mezarı: ${K.get(secili).mezar}`; }
    }
    /* kök: Şambayat'ta altın bir ışık atar; gövde ve kökler */
    const k0 = HM.noktalar.get(KOK);
    if (zaman && evYakin < 1) {
      const r = (26 + 7 * Math.sin(zaman * 2.1)) * zf, g = c.createRadialGradient(k0.ex, k0.ey, 0, k0.ex, k0.ey, r);
      g.addColorStop(0, 'rgba(255,214,90,.75)'); g.addColorStop(1, 'rgba(255,214,90,0)');
      c.fillStyle = g; c.beginPath(); c.arc(k0.ex, k0.ey, r, 0, TAU); c.fill();
    }
    c.fillStyle = kabuk; c.globalAlpha = 1 - evYakin;
    for (let i = 0; i < 5; i++) { const a = Math.PI * (0.15 + i * 0.175); c.beginPath(); c.moveTo(k0.ex - 3 * zf, k0.ey); c.quadraticCurveTo(k0.ex + Math.cos(a) * 9 * zf, k0.ey + 6 * zf, k0.ex + Math.cos(a) * 17 * zf, k0.ey + Math.sin(a) * 13 * zf); c.quadraticCurveTo(k0.ex + Math.cos(a) * 7 * zf, k0.ey + 3 * zf, k0.ex + 3 * zf, k0.ey); c.fill(); }
    c.beginPath(); c.arc(k0.ex, k0.ey, 8 * zf, 0, TAU); c.fill(); c.globalAlpha = 1;
    /* yapraklar: yaşayan sayısı kadar büyür; rüzgârda hafifçe salınır */
    if (evYakin < 1) for (const n of N) {
      if (!n.yasayan.length || (ghVar && n.bas !== n)) continue;
      const r = (17 + 5 * Math.sqrt(kumeSay(n))) * zf, rn = tohum('y' + n.key), adet = 4 + Math.floor(rn() * 3), soluk = n.yasayan.every((id) => K.get(id).vt);
      c.globalAlpha = (yol && !(o && (o.yer === n.key || o.dogum === n.key || o.mezar === n.key)) ? 0.55 : 1) * (1 - evYakin);
      for (let i = 0; i < adet; i++) {
        const a = rn() * TAU, u = r * (0.3 + rn() * 0.55), rr = r * (0.5 + rn() * 0.25), sal = zaman ? Math.sin(zaman * 1.5 + i * 1.9 + n.X * 0.06) : 0;
        c.beginPath(); c.arc(n.ex + Math.cos(a) * u + sal * 1.8 * zf, n.ey + Math.sin(a) * u * 0.8 - r * 0.1, rr * (1 + sal * 0.035), 0, TAU);
        c.fillStyle = soluk ? '#a3a98c' : ['#3f8a3f', '#57a548', '#86bf58'][i % 3]; c.fill();
      }
      c.globalAlpha = 1;
    }
    /* kişinin işareti: yerin üstünde duran altın bir iğne; üstünde adı okunaklı bir şeritte yazar */
    if (igne) {
      const kisi = K.get(secili), x = igne[0], ucY = igne[1] - 14, r = 11, my = ucY - 20;
      if (yc && zaman) { // yol alırken iğnenin altında ışık halkası
        const hr = 12 + 5 * Math.sin(zaman * 6), g = c.createRadialGradient(igne[0], igne[1], 0, igne[0], igne[1], hr * 1.8);
        g.addColorStop(0, 'rgba(255,205,60,.9)'); g.addColorStop(1, 'rgba(255,205,60,0)');
        c.fillStyle = g; c.beginPath(); c.arc(igne[0], igne[1], hr * 1.8, 0, TAU); c.fill();
      }
      c.save();
      c.shadowColor = 'rgba(10,20,50,.5)'; c.shadowBlur = 8; c.shadowOffsetY = 3;
      c.beginPath(); c.moveTo(x, ucY); c.quadraticCurveTo(x - r * 1.05, my + r * 0.9, x - r, my); c.arc(x, my, r, Math.PI, 0); c.quadraticCurveTo(x + r * 1.05, my + r * 0.9, x, ucY); c.closePath();
      const dolgu = c.createLinearGradient(x, my - r, x, ucY); dolgu.addColorStop(0, mezarda ? '#7fe0a6' : '#ffe08a'); dolgu.addColorStop(1, mezarda ? '#0f6b45' : '#e2551c');
      c.fillStyle = dolgu; c.fill();
      c.restore();
      c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
      c.beginPath(); c.arc(x, my, r - 4.5, 0, TAU); c.fillStyle = TON[renk].k; c.fill();
      if (mezarda) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 3, my + 4); c.lineTo(x - 3, my - 1); c.arc(x, my - 1, 3, Math.PI, 0); c.lineTo(x + 3, my + 4); c.closePath(); c.fill(); } // küçük mezar taşı
      if (kisi) {
        const ad = tamAd(kisi);
        c.font = '700 13.5px system-ui, "Segoe UI", sans-serif';
        const w1 = c.measureText(ad).width;
        c.font = '600 10.5px system-ui, "Segoe UI", sans-serif';
        const w2 = altYazi ? c.measureText(altYazi).width : 0, w = Math.min(W - 12, Math.max(w1, w2) + 24), h = altYazi ? 40 : 26;
        const bx = sinirla(x - w / 2, 6, Math.max(6, W - w - 6)), by = Math.max(4, my - r - 8 - h);
        c.save();
        c.shadowColor = 'rgba(8,12,40,.5)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
        yuvarlak(c, bx, by, w, h, 12); c.fillStyle = renkli(TON[renk].k, 0.95); c.fill();
        c.restore();
        c.lineWidth = 1.6; c.strokeStyle = '#f2c14e'; c.stroke();
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = '#ffe9b0'; c.font = '700 13.5px system-ui, "Segoe UI", sans-serif'; c.fillText(ad, bx + w / 2, by + 13.5, w - 14);
        if (altYazi) { c.fillStyle = '#fff'; c.font = '600 10.5px system-ui, "Segoe UI", sans-serif'; c.fillText(altYazi, bx + w / 2, by + 29, w - 14); }
      }
    }
    yerDugmeleri(); evCiz();
    for (const y of YB) y.el.style.transform = `translate(${y.n.ex.toFixed(1)}px,${y.n.ey.toFixed(1)}px) translate(-50%,-15px)`;
  }
  function haritaKare(simdi) {
    if (ortulu() && !kirli) return; // 0.14.0: üstte form varken harita çizilmez, parça indirilmez
    if (ghBekle && (ghVar || !ghYolda() || simdi > ghBekle)) { ghBekle = 0; if (secili && !yolculuk(secili, true)) haritaOdak(); }
    if (ghVar) { ghKay(); evAdim(simdi); }
    if (ghUcus && !(YOLCU && !YOLCU.bitti)) { ghUcusAdim(simdi); kirli = false; sonHarita = simdi; haritaCizim(simdi); bagCiz(); return; }
    if (YOLCU && !YOLCU.bitti) { yolcuAdim(simdi); kirli = false; sonHarita = simdi; haritaCizim(simdi); bagCiz(); return; }
    const oynadi = yaklas(HV, HH2, 300);
    if (!oynadi && (azHareket.matches || simdi - sonHarita < (simdi - hareket > 15000 ? 180 : 46))) return; // durgun haritada hareketli katman saniyede ~20 kare
    sonHarita = simdi;
    haritaCizim(simdi);
    if (oynadi) bagCiz();
  }
  function yerSec(key) {
    if (api) api.dokun();
    secili = ''; iz = []; seciliYer = key; yolcuSil();
    haritaIsaretle();
    kartCiz();
    haritaOdak();
    kirli = true;
  }
  /* v48 · yer kartı: sayılarla özet; ilçelere göre yaşayanlar; burada yaşamış olup vefat edenler; burada doğup başka
     yerde yaşayanlar; soyadları ve meslekler. Hepsi kayıtlardan hesaplanır, başka hiçbir yerden bilgi alınmaz. */
  const kusUcusu = (a, b) => {
    const f = Math.PI / 180, dLat = (b.lat - a.lat) * f, dLon = (b.lon - a.lon) * f;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * f) * Math.cos(b.lat * f) * Math.sin(dLon / 2) ** 2;
    return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) / 5) * 5;
  };
  // ---------------------------------------------------------------- Ayar ve anahtar roller (v50)
  /* Ayar penceresi: "Beni göster" ve Anahtar roller. Anahtar rol kişinin kaydına yazılır (şifreli kayıt).
     Rol verilen kişinin kendi ağacı açılabilir: tablo, maket ve yakınlıklar onun gözünden kurulur;
     böylece evlilikle gelen birinin kendi anne, baba ve kardeşleri de onun ağacı olarak görünür. */
  const anahtarlar = () => [...K.values()].filter((k) => k.an).sort((a, b) => tamAd(a).localeCompare(tamAd(b), 'tr'));
  function anahtarIm() {
    const s = svgEl('svg', { viewBox: '0 0 16 16', class: 'soy-an-im', 'aria-hidden': 'true' });
    s.appendChild(svgEl('circle', { cx: 5, cy: 8, r: 3.2, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }));
    s.appendChild(svgEl('path', { d: 'M8.2,8 H14.5 M12,8 V11 M14.5,8 V10.4', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    return s;
  }
  function bakisAyarla(id) {
    if (!api || !api.acik()) return;
    api.dokun();
    bakis = id && K.has(id) ? id : '';
    kartTam = false; iz = []; secili = '';
    yenile(); listeAc(false);
    if (gorunus === 'maket') ortala(false); else if (gorunus === 'tablo') tabloSigdir(false, true); else haritaSigdir(null, false);
    api.bildir(bakis ? `${tamAd(K.get(bakis))} anahtar kişi: ağaç ve akrabalıklar ona göre` : 'Bütün aile ağacı açıldı');
  }
  function bakisCiz() {
    const k = bakis ? K.get(bakis) : null;
    $('soy-bakis').hidden = !k;
    $('soy-ayar').setAttribute('aria-pressed', String(!!k));
    $('soy-bakis-yazi').textContent = k ? `${adIlgi(tamAd(k))} ağacı · ${TARAF ? TARAF.uye.size : 0} kişi` : '';
    const sahne = tuval.parentElement, kutu = $('soy-taraf');
    sahne.classList.toggle('tarafli', !!k);
    anahtarSira();
    kutu.replaceChildren();
    if (k && TARAF) for (const [sinif, ad, n] of [['sol', 'Baba tarafı', TARAF.baba], ['sag', 'Anne tarafı', TARAF.anne]]) {
      const soyad = n ? (n.baba ? K.get(n.baba.id).soyad : n === TARAF.anne ? K.get(n.id).ad : K.get(n.id).soyad) : '', /* annenin babası yazılmamışsa kızlık soyadı bilinmez: adı yazılır */ b = dugme(sinif, ad, () => { if (api) api.dokun(); tabloKay(n.id); });
      b.appendChild(el('b', '', n ? soyad || tamAd(K.get(n.id)) : 'kayıt yok')); b.disabled = !n;
      b.setAttribute('aria-label', n ? `${ad}: ${soyad}. O tarafa git` : `${ad}: kayıt yok`);
      kutu.appendChild(b);
    }
  }
  /* 0.16.0 · anahtar kişiler sol üstten aşağıya: önce bütün aile ve ben, sonra en yaşlıdan en gence. Dokununca onun ağacı açılır */
  function anahtarSira() {
    const kutu = $('soy-anahtar'), b = asilBen(), L = [...(b ? [b] : []), ...[...K.values()].filter((k) => k.an && k !== b).sort(yasSirasi)], yer = kutu.scrollTop;
    kutu.replaceChildren();
    if (K.size < 2) return;
    const satir = (im, ad, acik, uzun, is) => { const d = dugme('soy-ana', '', is); d.append(im, el('b', '', ad)); if (acik != null) d.setAttribute('aria-pressed', String(acik)); d.setAttribute('aria-label', uzun); kutu.appendChild(d); };
    const tum = el('span', 'soy-ana-im'), im = svgEl('svg', { class: 'soy-im', 'aria-hidden': 'true' });
    im.appendChild(svgEl('use', { href: '#i-kisiler' })); tum.appendChild(im);
    satir(tum, 'Hepsi', !bakis, 'Bütün aile', () => { if (bakis) bakisAyarla(''); else { api.dokun(); butunu(false); } });
    for (const k of L) satir(rozet(k), k.ad || tamAd(k), bakis === k.id, `${tamAd(k)}${k === b ? ' (ben)' : ''}: kendi ağacı`, () => { if (bakis !== k.id) bakisAyarla(k.id); else { api.dokun(); if (gorunus === 'tablo') tabloSigdir(false, false); else butunu(false); } });
    satir(el('span', 'soy-ana-im arti', '+'), 'Ekle', null, 'Anahtar kişi ekle', () => { ayarAc(); $('soy-ay-rol').open = true; $('soy-ay-rol').scrollIntoView({ block: 'start' }); });
    kutu.scrollTop = yer;
    const s = kutu.querySelector('[aria-pressed="true"]'); // uzun listede seçilen hep görünür
    if (s && (s.offsetTop < kutu.scrollTop || s.offsetTop + s.offsetHeight > kutu.scrollTop + kutu.clientHeight - 20)) kutu.scrollTop = s.offsetTop - (kutu.clientHeight - s.offsetHeight) / 2;
  }
  async function anahtarYaz(k, ver) {
    if (!api || !api.acik()) return;
    api.dokun();
    try {
      await api.topluYaz([kayit({ ...k, an: ver })]);
      if (!ver && bakis === k.id) bakis = '';
      yenile(); ayarCiz();
      api.bildir(ver ? `${tamAd(k)} anahtar rol aldı` : `${tamAd(k)}: anahtar rol kaldırıldı`);
    } catch { api.bildir('Kaydedilemedi.'); }
  }
  /* karttan: anahtar rolü yoksa verilir (geçmişten geri alınabilir), sonra kişinin kendi ağacı açılır */
  async function anahtarYap(k) {
    if (!api || !api.acik()) return;
    if (!k.an && !k.ben) { try { await api.topluYaz([kayit({ ...k, an: true })]); } catch { api.bildir('Kaydedilemedi.'); return; } }
    bakisAyarla(k.id);
  }
  function ayarCiz() {
    $('soy-ay-surum').textContent = document.querySelector('.sa-surum').textContent;
    const b = asilBen(), L = anahtarlar(), liste = $('soy-ay-liste'), kim = $('soy-ay-kim');
    $('soy-ay-ben').hidden = !b;
    $('soy-ay-don').hidden = !bakis;
    $('soy-ay-rol').hidden = !K.size;
    /* 0.2.0 · renk, harita görünümü ve hikâye anlatımı */
    const secim = (kutu, secenekler, simdi, sec) => {
      kutu.replaceChildren();
      for (const [deger, ad, alt] of secenekler) {
        const d = dugme('soy-ay-sec1', '', () => { if (api) api.dokun(); sec(deger); ayarCiz(); const yeni = kutu.querySelector('[aria-pressed="true"]'); if (yeni) yeni.focus(); });
        d.append(el('b', '', ad), el('small', '', alt));
        d.setAttribute('aria-pressed', String(deger === simdi));
        kutu.appendChild(d);
      }
    };
    const tonlar = $('soy-ay-renk');
    tonlar.replaceChildren();
    for (const [ad, R] of Object.entries(TON)) {
      const d = dugme('soy-ay-ton', '', () => { if (api) api.dokun(); renkAyarla(ad); ayarCiz(); const yeni = tonlar.querySelector('[aria-pressed="true"]'); if (yeni) yeni.focus(); }), i = el('i');
      i.style.background = `linear-gradient(135deg, ${R.a}, ${R.b} 55%, ${R.c})`;
      d.append(i, el('span', '', R.ad));
      d.setAttribute('aria-pressed', String(ad === renk));
      tonlar.appendChild(d);
    }
    secim($('soy-ay-harita'), [['gercek', 'Gerçek harita', 'Sokaklar ve binalar, internetle'], ['cizim', 'Çizim harita', 'İnternetsiz çalışır']], ghAcik ? 'gercek' : 'cizim', gercekAyarla);
    secim($('soy-ay-cizim'), [['tam', 'Tam çizim', 'En ayrıntılı'], ['hafif', 'Hafif çizim', 'Telefon zorlanıyorsa']], HAFIF ? 'hafif' : 'tam', hafifAyarla);
    { const p = $('soy-ay-kapanma'), yazi = kapanmaYazi(); p.textContent = yazi; p.hidden = !yazi; }
    secim($('soy-ay-hikaye'), [['sahne', 'Sahne', 'Her durak bir tablo'], ['harita', 'Harita', 'Yollar harita üstünde']], hkKip, hikayeKipAyarla);
    liste.replaceChildren();
    if (!L.length) liste.appendChild(el('li', 'bos', 'Henüz kimseye anahtar rol verilmedi.'));
    for (const k of L) {
      const li = el('li'), ad = el('span', 'kim'), yazi = el('span', 'yazi'), r = b && b.id !== k.id ? bagBul(b, k, 0) : null;
      yazi.append(el('b', '', tamAd(k)), el('small', '', bakis === k.id ? 'ağacı şimdi açık' : r ? r[0] : ''));
      ad.append(rozet(k, 'kucuk'), yazi);
      const ac = dugme('btn primary', bakis === k.id ? 'Açık' : 'Ağacını aç', () => { $('dlg-soy-ayar').close(); bakisAyarla(k.id); });
      ac.disabled = bakis === k.id;
      const kaldir = dugme('btn', 'Kaldır', () => anahtarYaz(k, false));
      kaldir.setAttribute('aria-label', `${tamAd(k)}: anahtar rolü kaldır`);
      li.append(ad, ac, kaldir);
      liste.appendChild(li);
    }
    kim.replaceChildren();
    const ilk = el('option', '', 'Kişi seç');
    ilk.value = '';
    kim.appendChild(ilk);
    for (const k of [...K.values()].filter((x) => !x.an && !x.ben).sort((p, q) => tamAd(p).localeCompare(tamAd(q), 'tr'))) { const o = el('option', '', tamAd(k) + (yillar(k) ? ` (${yillar(k)})` : '')); o.value = k.id; kim.appendChild(o); }
  }
  function ayarAc() {
    if (!api || !api.acik()) return;
    api.dokun();
    ayarCiz();
    if (!$('dlg-soy-ayar').open) { for (const b of document.querySelectorAll('.soy-ab')) b.open = false; $('dlg-soy-ayar').showModal(); } // her açılışta yalnız başlıklar görünür
  }
  function ayarSil() {
    if ($('dlg-soy-ayar').open) $('dlg-soy-ayar').close();
    $('soy-ay-liste').replaceChildren(); $('soy-ay-kim').replaceChildren();
    $('soy-bakis').hidden = true; $('soy-bakis-yazi').textContent = '';
    $('soy-ayar').setAttribute('aria-pressed', 'false');
  }
  function ayarBagla() {
    $('soy-ayar').addEventListener('click', ayarAc);
    $('soy-ay-ben').addEventListener('click', () => { $('dlg-soy-ayar').close(); const b = asilBen(); if (bakis) bakisAyarla(''); else if (b) sec(b.id); });
    $('soy-ay-don').addEventListener('click', () => { $('dlg-soy-ayar').close(); bakisAyarla(''); });
    $('soy-bakis-don').addEventListener('click', () => bakisAyarla(''));
    $('soy-ay-ver').addEventListener('click', () => { const k = K.get($('soy-ay-kim').value); if (k) anahtarYaz(k, true); else $('soy-ay-kim').focus(); });
  }
  // ---------------------------------------------------------------- Bayad'dan Şambayata (v50, 0.7.0, 0.8.0; düğme adı 0.12.0)
  /* 0.8.0: Şambayat’ın hikâyesi ile Bayat boyu tek anlatımda birleşti. Haritadaki düğmeden ve kök yerin kartından açılır.
     On beş durak, her durak birkaç kısa ekran; her dokunuşta bir ekran. Kaynaklar: Faruk Sümer, "Bayat", TDV İslâm
     Ansiklopedisi; Vikipedi (Besni, Şambayat) ve DergiPark'taki Dulkadirli Türkmenleri çalışmaları. Cümleler bize aittir,
     alıntı yoktur; kaynağın "muhtemel", "mümkün" dediği yerler öyle bırakıldı. Çizimler özgündür, kodla çizilir. */
  const SHK = [
    { cag: 'Destan çağı', ad: 'Adı ve damgası', resim: [8, 0], yazi: [
      'Bayat, Oğuzların yirmi dört boyundan biridir. Kâşgarlı Mahmud onu dokuzuncu sıraya koyar, damgasını da çizer. Fahreddin Mübârek Şah’ın boy listesinde de adı geçer.',
      'Reşîdüddin Bayat’ı Bozok kolunda, Gün Han’ın soyundan sayar; adını devleti ve nimeti bol diye açıklar. Kutlu kuşu, üç boyla daha paylaştığı şahindir. Şölende payına etin sağ kürek kemiği düşerdi.',
    ] },
    { cag: 'Destan çağı', ad: 'Dede Korkut', resim: [9], yazi: [
      'Oğuzların en eski hatıralarında Bayat boyunu Dede Korkut temsil eder. Reşîdüddin’e göre o, Bayatlı Kara Hoca’nın oğludur. Bir başka eski anlatı ise onu Kayı boyundan sayar.',
      'Akıllı, bilgili ve keramet sahibi diye anlatılır. Kayı İnal Yavku’nun ve ardından gelen hükümdarların içinden çıkamadığı işler onun öğüdüyle çözülürdü.',
    ] },
    { cag: 'Selçuklu çağı', ad: 'Anadolu’yu yurt tutanlar', resim: [1, 10, 10], yazi: [
      'Oğuz boyları Selçuklularla birlikte batıya yürüdü. Büyük boylar bölünerek ayrı yerlere yerleştirildi.',
      'Selçuklu çağında Oğuz boylarının adı az geçer. 1119’da Basra’yı Sungur el-Bayâtî yönetiyordu; Bayat boyundan olduğu kesin değildir. İran’ın Luristan yöresindeki Bayat Kalesi ise adını bu boydan alır.',
      'Bayatlar Anadolu’nun yurt tutulmasına kalabalık gruplarla katıldı. 15. ve 16. yüzyılda onların adını taşıyan kırk iki yer vardı. Bu yerler Fırat’tan Ege kıyılarına kadar uzanır.',
    ] },
    { cag: '13.–14. yüzyıl', ad: 'Moğol istilası', resim: [11], yazi: [
      'Bayatların kalabalık bir bölümü ilk göçlere katılmamış, Seyhun boylarında kalmıştı. Moğol istilası onları da yerinden etti; öteki oymaklarla birlikte Anadolu’ya geldiler.',
      'İstila Anadolu’ya da yayılınca Memlük yönetimindeki Kuzey Suriye’ye geçtiler. Orada Avşar ve Beğdili boylarıyla Bozok kolunu oluşturdular. Bu Türkmenlerin kırk bin çadırı aştığı söylenir.',
    ] },
    { cag: '14.–15. yüzyıl', ad: 'Dulkadir ve Bozok', resim: [3], yazi: [
      '1337’de kurulan Dulkadir Beyliği’nin kurucuları büyük ihtimalle Bayatlardı. Maraş ve Elbistan yöresinin yeniden yurt tutulmasında da payları oldu.',
      '15. yüzyılın başında Kara Tatarlardan boşalan Yozgat yöresine Bozok oymakları yerleşti. Buradaki Bayatlar kışı Kuzey Suriye’de geçirdiği için Şam Bayatı diye anıldı. Bozok’ta kalanlar zamanla çiftçiliğe geçip köyler kurdu.',
    ] },
    { cag: '15.–20. yüzyıl', ad: 'Kaçarlar', resim: [15], yazi: [
      'Şam Bayatı’nın bir bölüğü, Akçalu ve Akça Koyunlu kollarıyla birleşip Kaçar boyunu oluşturdu ve Gence yöresine göçtü. Akçalu, Akça Koyunlu ve İnallu oymaklarının kendileri de Bayat’tan çıkmış olabilir.',
      'Kaçarların bir kolu 17. yüzyılın başında İran’ın Esterâbâd yöresine göçürüldü. İran’ı 1925’e kadar yöneten Kaçar hanedanı bu koldandır; kökünün Şam Bayatı olması mümkündür.',
    ] },
    { cag: '15.–17. yüzyıl', ad: 'İran’a gidenler', resim: [12], yazi: [
      '15. yüzyılın son çeyreğinde Akkoyunlu fethiyle önemli bir kol İran’a göçtü. Kimi Azerbaycan’a, kimi Hemedan’ın güneydoğusuna yerleşti. Hemedan kolu on bin çadıra ulaştı; yetiştirdiği cins atlar her yerde aranırdı.',
      'Şah Abbas, Bayatların bir arada durmasını sakıncalı buldu. Beylerinden bazılarını Azerbaycan’daki sancaklara atayarak onları dağıttı.',
    ] },
    { cag: '16.–19. yüzyıl', ad: 'Ak Bayat, Kara Bayat', resim: [16], yazi: [
      'Horasan’da, Nişabur çevresinde de Bayat adını taşıyanlar vardı; ama onlar Moğol kökenli Bayautlardı. Onlara Kara Bayat denirdi. Asıl Bayatlar ise Ak Bayat ya da Öz Bayat diye ayırt edilirdi.',
      '19. yüzyılın başında Ak Bayatlar üç yerde yaşıyordu: Azerbaycan’da beş bin, Tahran çevresinde üç bin, Şiraz yöresinde üç bin kişi. Nişabur’daki Kara Bayatlar ise sekiz bin kişiydi.',
    ] },
    { cag: '16.–19. yüzyıl', ad: 'Pehlivanlı ve Reyhanlı', resim: [13], yazi: [
      'Kanuni çağında Kuzey Suriye’deki ana kol yirmi küçük obaydı. Sonra boyun başındaki Bozca ailesi, halktan birçok kişiyi de alıp İran’a gitti; orada Bozcalu adıyla anıldılar.',
      'Başsız kalan obalar 17. yüzyılda iki güçlü kardeş obanın çevresinde toplandı. Pehlivanlı, on beş bin çadırla Bozok’ta oturuyordu. Üç bin çadırlık Reyhanlı yazı Sivas’ın güneyinde, kışı Amik Ovası’nda geçiriyordu.',
      '19. yüzyılda Pehlivanlıların çoğu Yozgat ile Ankara arasına yerleşti. Reyhanlılar 1865’te Amik’te yerleştirildi; Reyhanlı kasabası böyle doğdu. Kuzu Güdenli oymağı da Kayseri yöresinde toprağa bağlandı.',
    ] },
    { cag: 'Miras', ad: 'Bayat’tan kalanlar', resim: [14], yazi: [
      'Kerkük yöresindeki Bayatların bilinen geçmişi 19. yüzyıldan geriye gitmez. O yüzyılın başında Dakuk çevresinde iki bin çadırdılar. Onların da İran Bayatlarından olması muhtemeldir.',
      'Bayat, büyük adlar yetiştirmiş bir boydur. Şair Fuzûlî Bayatlıdır. Cem Sultan adına Osmanlı’nın atalarını anlatan Câm-ı Cem-âyîn’in yazarı Hasan bin Mahmûd da öyledir.',
      'Azerbaycan’da âşıkların sazla söylediği bayatî türküleri adını bu boydan alır. Bayat atları İran’da da Irak’ta da en beğenilen atlardandı.',
    ] },
    { cag: '14.–16. yüzyıl', ad: 'Şam Bayadı', resim: [2], yazi: [
      'Şimdi sözü Şambayat’a getirelim. Adı büyük ihtimalle Şam Bayatı’ndan, öteki söylenişiyle Şam Bayadı’ndan gelir.',
      'Bu obalar kışı Şam, Halep, Kilis ve Antep arasında geçirir, yazın Bozok yaylalarına çıkardı. Dulkadir Beyliği’ne bağlı oldukları için “Dulkadirli Bayadı” da dendi. O yüzyıllarda Besni çevresine pek çok Türkmen obası yerleşti.',
    ] },
    { cag: '1084 – 1516', ad: 'Behisni Kalesi', resim: [4], yazi: [
      'Besni’nin eski adı Behisni’dir; şehir kalenin eteğinde kuruluydu. Kale Selçuklu, Eyyubi, Memluk ve Dulkadirli arasında el değiştirdi.',
      '1516’da Yavuz Sultan Selim’in seferiyle Osmanlı’ya katıldı.',
    ] },
    { cag: 'Osmanlı yüzyılları', ad: 'Göçten köye', resim: [5], yazi: [
      'Konargöçer obalar zamanla kışlaklarında kalıp toprağı ekmeye başladı.',
      'Osmanlı kayıtlarında Behisni kazasının nahiyeleri arasında “Şam Bayadı” adı geçer. Ad, dilden dile Şambayat’a döndü.',
    ] },
    { cag: '1968', ad: 'Belde', resim: [6], yazi: [
      '28 Aralık 1968’de belediye kuruldu; Şambayat belde oldu. Adıyaman’a 30, Besni’ye 20 kilometre uzaklıktadır.',
      'Eski Besni de 1950 ile 1965 arasında bugünkü yerine taşınmıştı.',
    ] },
    { cag: 'Bugün', ad: 'Kök ve dallar', resim: [7], yazi: [] }, // sayılar kayıtlardan gelir
  ];
  /* 0.2.0 · iki anlatım, Ayar'dan ve pencerenin üstünden seçilir:
     "sahne": her durak tam boy bir tablodur (sahne.js), yavaşça yaklaşır.
     "harita": kabartma harita (arazi.js) üstünde durağın yolları çizilir, harita o yöreye yaklaşır.
     Dinle: durak cihazın yerel Türkçe sesiyle okunur; bitince kendiliğinden sonraki durağa geçilir. */
  const HK_KIP = ['sahne', 'harita'];
  let hkEk = 0, hkMuzik = null; // hkEk: durağın açık ekranı · hkMuzik: arkada çalan fon
  let hkNo = 0, hkKip = 'sahne', hkOynuyor = false, hkJeton = 0, hkZ = 0, hkSessiz = false, hkKare = 0, hkT0 = 0, HKH = null, HKD = null;
  const HKV = { x: 0, y: 0, s: 1 };
  try { const t = localStorage.getItem('soyagacim-hikaye'); if (HK_KIP.includes(t)) hkKip = t; } catch { /* okunamıyor */ }
  /* haritadaki duraklar: boylam, enlem */
  const HKY = {
    dogu: [44.7, 39.7], sivas: [37.02, 39.75], ankara: [32.85, 39.93], bayatC: [34.26, 40.65], bayatA: [30.92, 38.98],
    halep: [37.16, 36.2], kilis: [37.12, 36.72], antep: [37.38, 37.06], bozok: [34.81, 39.82],
    iran: [44.9, 38.2], firat: [38.8, 38.7], ege: [27.1, 38.4], reyhanli: [36.57, 36.27], kerkuk: [44.39, 35.47],
    maras: [36.94, 37.58], elbistan: [37.2, 38.2], besni: [37.86, 37.69], adiyaman: [38.28, 37.76], samb: [38.04676, 37.68441],
  };
  /* y: yollar [nereden, nereye] · n: adıyla gösterilen yerler · o: yaklaşılacak yerler (yoksa bütün harita) */
  const SHK_HARITA = [
    { y: [['dogu', 'sivas'], ['sivas', 'ankara']], n: [['dogu', 'Oğuz yurdu doğuda'], ['ankara', 'Anadolu']] },
    { y: [], n: [['dogu', 'Oğuz yurdu doğuda']] },
    { y: [['dogu', 'firat'], ['firat', 'ankara'], ['ankara', 'ege']], n: [['firat', 'Fırat'], ['ege', 'Ege kıyısı']] },
    { y: [['dogu', 'sivas'], ['sivas', 'halep']], n: [['dogu', 'Seyhun boylarından'], ['sivas', 'Anadolu'], ['halep', 'Kuzey Suriye']] },
    { y: [['halep', 'maras'], ['maras', 'elbistan'], ['halep', 'bozok']], n: [['halep', 'Kuzey Suriye · kışlak'], ['maras', 'Maraş'], ['elbistan', 'Elbistan'], ['bozok', 'Bozok · Yozgat']], o: ['halep', 'bozok', 'elbistan'] },
    { y: [['halep', 'dogu']], n: [['halep', 'Şam Bayatı'], ['dogu', 'Gence’ye doğru']] },
    { y: [['bozok', 'iran'], ['halep', 'iran']], n: [['bozok', 'Bozok'], ['halep', 'Kuzey Suriye'], ['iran', 'İran’a']] },
    { y: [], n: [['iran', 'Azerbaycan, Tahran, Şiraz ve Nişabur doğuda']] },
    { y: [['bozok', 'ankara'], ['sivas', 'reyhanli']], n: [['bozok', 'Yozgat · Pehlivanlı'], ['ankara', 'Ankara'], ['reyhanli', 'Reyhanlı']], o: ['ankara', 'sivas', 'reyhanli'] },
    { y: [], n: [['bayatC', 'Bayat · Çorum'], ['bayatA', 'Bayat · Afyon'], ['kerkuk', 'Kerkük Bayatları']] },
    { y: [['halep', 'bozok'], ['antep', 'bozok'], ['halep', 'besni']], n: [['halep', 'Halep · kışlak'], ['antep', 'Antep'], ['bozok', 'Bozok · yaylak'], ['besni', 'Besni']], o: ['halep', 'bozok', 'antep'] },
    { y: [['maras', 'besni']], n: [['besni', 'Behisni Kalesi'], ['maras', 'Maraş']], o: ['besni', 'maras', 'adiyaman'] },
    { y: [['besni', 'samb']], n: [['besni', 'Besni'], ['samb', 'Şam Bayadı → Şambayat']], o: ['besni', 'samb', 'adiyaman'] },
    { y: [['samb', 'adiyaman'], ['samb', 'besni']], n: [['adiyaman', 'Adıyaman · 30 km'], ['besni', 'Besni · 20 km'], ['samb', 'Şambayat']], o: ['besni', 'samb', 'adiyaman'] },
    null, // bugün: yerler kayıtlardan gelir
  ];
  /* 0.8.0 · tek hikâye. Her durak birkaç kısa ekrandır; durağın resim listesi ekranların tablolarıdır (sahne.js sırası; ekran
     sayısından azsa sonuncusu kalır). ses: durağın kaydı (d: dosya, s: metnin sağlaması, an: ikinci ve sonraki ekranların
     kayıttaki saniyesi). Son durak aile kayıtlarından kurulur, kaydı yoktur. */
  const hkHik = {
    durak: SHK, harita: SHK_HARITA,
    ses: [
      { d: 'bs1', s: 3433693270, an: [10.81] },
      { d: 'bs2', s: 3590082449, an: [11.87] },
      { d: 'bs3', s: 3398720141, an: [7.98, 20.72] },
      { d: 'bs4', s: 1963619621, an: [11] },
      { d: 'bs5', s: 841735130, an: [10.32] },
      { d: 'bs6', s: 1184013801, an: [13.23] },
      { d: 'bs7', s: 1039414800, an: [15.13] },
      { d: 'bs8', s: 1640391256, an: [13.4] },
      { d: 'bs9', s: 1918733901, an: [12.75, 25.72] },
      { d: 'bs10', s: 3776593953, an: [12.75, 22.79] },
      { d: 'bs11', s: 2715789767, an: [8.07] },
      { d: 'sb5', s: 3257537276, an: [10.45], k: 1.28 },
      { d: 'sb6', s: 146823015, an: [5.5], k: 1.28 },
      { d: 'sb7', s: 792666905, an: [9.25], k: 1.28 },
    ],
    kaynak: 'Kaynaklar: Faruk Sümer, “Bayat”, TDV İslâm Ansiklopedisi; Şambayat için Vikipedi ve DergiPark. Kendi cümlelerimizle yazıldı. Adın Şam Bayadı obasından geldiği eski yer adı kayıtlarına dayanır, kesin bir belge değildir. Resimler temsilîdir.',
  };
  /* son durak: ağaçtaki kişi ve yer sayıları (kilitlenince silinir) */
  function hikayeBugun() {
    const sag = [...K.values()].filter((k) => !k.vt), yer = new Set(sag.map((k) => duz(k.il || k.yer || '')).filter(Boolean));
    const c = [`Bu ağaçta ${K.size} kişi kayıtlı.`];
    if (yer.size) c.push(`Hayatta olanlar bugün ${yer.size} ayrı yerde yaşıyor.`);
    c.push('Hepsinin dalı bu kökten çıkıyor.');
    return { c, yer: yer.size };
  }
  const hkSon = (no) => no === hkHik.durak.length - 1;
  const hkEkranlar = (no) => (hkSon(no) ? [hikayeBugun().c.join(' ')] : hkHik.durak[no].yazi);
  const hkTablo = (no, ek) => { const R = hkHik.durak[no].resim; return R[Math.min(ek, R.length - 1)]; };
  /* son durağın haritası: hayatta olanların yaşadığı yerler, en kalabalık yedisi adıyla */
  function hikayeBugunYer() {
    const say = new Map();
    for (const k of K.values()) { if (k.vt) continue; const i = yerBul(k.yer, k.il, k.ilce); if (i != null && i >= 0 && i !== KOK) say.set(i, (say.get(i) || 0) + 1); }
    const L = [...say.entries()].sort((a, b) => b[1] - a[1]).map(([i]) => YERLER[i]);
    return { y: L.map((y) => ['samb', [y.lon, y.lat]]), n: [['samb', 'Şambayat'], ...L.slice(0, 7).map((y) => [[y.lon, y.lat], y.ad])] };
  }
  // ---- sahne anlatımı
  function hikayeSahne() {
    const r = $('soy-hk-resim'), w = r.clientWidth, h = r.clientHeight, a = $('soy-hk-ates');
    if (!w || !h || !window.SoySahne) return;
    const tablo = hkTablo(hkNo, hkEk);
    const s = window.SoySahne.ciz($('soy-hk-tuval'), tablo, w, h, { n: sinirla(hikayeBugun().yer || 5, 3, 9) });
    a.hidden = !s.ates;
    if (s.ates) { a.style.left = (s.ates[0] * 100).toFixed(2) + '%'; a.style.top = (s.ates[1] * 100).toFixed(2) + '%'; }
    r.classList.remove('kb', 'kb2'); void r.offsetWidth; r.classList.add((hkNo + hkEk) % 2 ? 'kb2' : 'kb'); // her durakta yavaş yaklaşma yeniden başlar
  }
  // ---- harita anlatımı
  function hkHaritaKur(w, h) {
    const A = arazi(), q = Math.min(2.2, Math.max(1.5, window.devicePixelRatio || 1), Math.sqrt(3.6e6 / (w * h)));
    const t = document.createElement('canvas');
    t.width = Math.round(w * q); t.height = Math.round(h * q);
    const c = t.getContext('2d'), R = TON[renk], g = c.createLinearGradient(0, 0, 0, t.height);
    g.addColorStop(0, R.c); g.addColorStop(0.5, R.b); g.addColorStop(1, R.c); c.fillStyle = g; c.fillRect(0, 0, t.width, t.height);
    c.scale(t.width / w, t.height / h);
    HKH = { W: w, H: h, renk, t, c, S: null, bitti: false };
    HKH.it = A.uret(c, w, h, { goz: [A.X(39.5), 8.8, A.Z(29.2)], hedef: [A.X(36.4), 0, A.Z(36.9)], fov: acilar(21, 43.6, w, h), tema: 'gun', abart: 14, duvar: true });
    HKD = null;
  }
  /* durağın yerleri, yolları ve bakılacak çerçeve; resim hazır olunca bir kez hesaplanır */
  function hkDurak(w, h) {
    const S = HKH.S, A = arazi(), veri = hkHik.harita[hkNo] || hikayeBugunYer(), yer = (a) => (typeof a === 'string' ? (a === 'samb' ? [YERLER[KOK].lon, YERLER[KOK].lat] : HKY[a]) : a);
    const D = { no: hkNo, w, h, alt: $('soy-hk-alt').offsetHeight, Y: [], N: [] };
    for (const [a, b] of veri.y) D.Y.push(A.yay(S, yer(a), yer(b), 0.26));
    for (const [a, ad] of veri.n) { const p = yer(a), g = S.nokta(p[0], p[1], 0.006); D.N.push({ ad, x: g[0], y: g[1], kok: a === 'samb', lx: 0, ly: 0 }); }
    const ust = 60, bos = Math.max(140, h - ust - D.alt), s0 = Math.max(w / HKH.W, h / HKH.H);
    let s = s0, mx = HKH.W / 2, my = HKH.H * 0.4;
    const O = (veri.o || []).map((a) => { const p = yer(a); return S.nokta(p[0], p[1], 0.006); });
    if (!O.length) for (const P of D.Y) O.push(P[0], P[P.length - 1]);
    if (O.length) {
      const xs = O.map((p) => p[0]), ys = O.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      s = sinirla(Math.min(w / ((x1 - x0) * 1.2 + 130), bos / ((y1 - y0) * 1.2 + 150)), s0, s0 * 5.5);
      mx = (x0 + x1) / 2; my = (y0 + y1) / 2 - 14 / s;
    }
    D.hedef = { s, x: sinirla(w / 2 - mx * s, w - HKH.W * s, 0), y: sinirla(ust + bos / 2 - my * s, h - HKH.H * s, 0) };
    return D;
  }
  function hkKareCiz(simdi) {
    hkKare = 0;
    if (!$('dlg-soy-hikaye').open || hkKip !== 'harita') return;
    hkKare = requestAnimationFrame(hkKareCiz);
    const r = $('soy-hk-resim'), w = r.clientWidth, h = r.clientHeight, t = $('soy-hk-tuval'), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!w || !h || !arazi()) return;
    if (!HKH || Math.abs(HKH.W - w) > 2 || Math.abs(HKH.H - h) > h * 0.12 || HKH.renk !== renk) hkHaritaKur(w, h);
    if (HKH.it) {
      const t0 = performance.now();
      let a;
      do { a = HKH.it.next(); if (a.value && !HKH.S) HKH.S = a.value; } while (!a.done && performance.now() - t0 < 14);
      if (a.done) { arazi().cizgiler(HKH.c, HKH.S, { irmak: 'rgba(60, 150, 235, .9)', sinir: 'rgba(255, 255, 255, .9)', sinirKalin: 1.4, kesik: [5, 4] }); HKH.bitti = true; HKH.it = null; }
    }
    if (t.width !== Math.round(w * dpr) || t.height !== Math.round(h * dpr)) { t.width = Math.round(w * dpr); t.height = Math.round(h * dpr); }
    const c = t.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = TON[renk].c; c.fillRect(0, 0, w, h);
    if (!HKH.S) { c.fillStyle = 'rgba(255, 255, 255, .85)'; c.font = '600 15px system-ui, "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Harita hazırlanıyor…', w / 2, h * 0.36); return; }
    let yeni = false;
    if (!HKD || HKD.no !== hkNo || HKD.w !== w || HKD.h !== h || HKD.alt !== $('soy-hk-alt').offsetHeight) { yeni = !HKD; HKD = hkDurak(w, h); }
    const D = HKD, k = yeni || azHareket.matches ? 1 : 0.07;
    HKV.x += (D.hedef.x - HKV.x) * k; HKV.y += (D.hedef.y - HKV.y) * k; HKV.s += (D.hedef.s - HKV.s) * k;
    const s = HKV.s, X = (x) => HKV.x + x * s, Y = (y) => HKV.y + y * s, zaman = azHareket.matches ? 99 : (simdi - hkT0) / 1000;
    c.imageSmoothingQuality = 'high';
    c.drawImage(HKH.t, HKV.x, HKV.y, HKH.W * s, HKH.H * s);
    /* yollar: sırayla uzar, ucunda ışık */
    c.lineCap = 'round'; c.lineJoin = 'round';
    D.Y.forEach((P, i) => {
      const p = yum((zaman - 0.7 - i * 0.55) / 1.5), n = P.length - 1, u = p * n, u0 = Math.floor(u), f = u - u0;
      if (p <= 0) return;
      const ciz = () => { c.beginPath(); c.moveTo(X(P[0][0]), Y(P[0][1])); for (let j = 1; j <= u0; j++) c.lineTo(X(P[j][0]), Y(P[j][1])); };
      const uc2 = u0 < n ? [P[u0][0] + (P[u0 + 1][0] - P[u0][0]) * f, P[u0][1] + (P[u0 + 1][1] - P[u0][1]) * f] : P[n];
      c.save();
      c.shadowColor = '#f2a81e'; c.shadowBlur = 12; ciz(); c.lineTo(X(uc2[0]), Y(uc2[1])); c.strokeStyle = '#f2a81e'; c.lineWidth = 5; c.stroke();
      c.shadowBlur = 0; ciz(); c.lineTo(X(uc2[0]), Y(uc2[1])); c.strokeStyle = '#fff6cf'; c.lineWidth = 2; c.stroke();
      c.shadowColor = '#fff'; c.shadowBlur = 12; c.beginPath(); c.arc(X(uc2[0]), Y(uc2[1]), p < 1 ? 4.2 : 3, 0, TAU); c.fillStyle = '#fff'; c.fill();
      c.restore();
    });
    /* yer adları: üst üste gelenler birbirini iter; her ad yerine ince bir çizgiyle bağlıdır */
    for (const n of D.N) { n.lx = X(n.x); n.ly = Y(n.y) - 34; }
    for (let tur = 0; tur < 10; tur++) for (let i = 0; i < D.N.length; i++) for (let j = i + 1; j < D.N.length; j++) {
      const a = D.N[i], b = D.N[j];
      let dx = (b.lx - a.lx) / 3.4, dy = b.ly - a.ly, u = Math.hypot(dx, dy);
      if (u >= 32) continue;
      if (u < 0.01) { dx = 0.3; dy = 1; u = Math.hypot(dx, dy); }
      const it = (32 - u) / u / 2;
      a.lx -= dx * 3.4 * it; a.ly -= dy * it; b.lx += dx * 3.4 * it; b.ly += dy * it;
    }
    c.font = '700 12.5px system-ui, "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    D.N.forEach((n, i) => {
      const a = sinirla((zaman - 0.25 - i * 0.4) / 0.5, 0, 1), gx = X(n.x), gy = Y(n.y);
      if (a <= 0) return;
      const gen = c.measureText(n.ad).width + 20, lx = sinirla(n.lx, 8 + gen / 2, Math.max(8 + gen / 2, w - 8 - gen / 2)), ly = sinirla(n.ly, 74, Math.max(74, h - D.alt - 6));
      c.save(); c.globalAlpha = a;
      if (n.kok) { const rr = 24 + 6 * Math.sin(zaman * 2.2), g = c.createRadialGradient(gx, gy, 0, gx, gy, rr); g.addColorStop(0, 'rgba(255, 226, 120, .95)'); g.addColorStop(1, 'rgba(255, 180, 40, 0)'); c.fillStyle = g; c.beginPath(); c.arc(gx, gy, rr, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(255, 255, 255, .9)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(gx, gy); c.lineTo(lx, ly); c.stroke();
      c.beginPath(); c.arc(gx, gy, 5, 0, TAU); c.fillStyle = n.kok ? '#f2c14e' : '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = TON[renk].k; c.stroke();
      c.shadowColor = 'rgba(0, 0, 0, .45)'; c.shadowBlur = 8; c.shadowOffsetY = 2;
      yuvarlak(c, lx - gen / 2, ly - 12, gen, 24, 12); c.fillStyle = renkli(TON[renk].k, 0.94); c.fill();
      c.shadowColor = 'transparent'; c.lineWidth = 1.5; c.strokeStyle = '#f2c14e'; c.stroke();
      c.fillStyle = n.kok ? '#ffe9b0' : '#fff'; c.fillText(n.ad, lx, ly + 0.5);
      c.restore();
    });
  }
  function hikayeResim() {
    const harita = hkKip === 'harita' && !!arazi();
    $('soy-hk-resim').classList.toggle('harita', harita);
    hkT0 = performance.now();
    if (harita) { $('soy-hk-ates').hidden = true; $('soy-hk-resim').classList.remove('kb', 'kb2'); if (!hkKare) hkKare = requestAnimationFrame(hkKareCiz); }
    else hikayeSahne();
  }
  /* ayni: durak değişmedi, yalnız yazısı ilerledi; tablo aynıysa yeniden çizilmez */
  function hikayeCiz(ayni) {
    const s = hkHik.durak[hkNo], E = hkEkranlar(hkNo), son = hkSon(hkNo) && hkEk === E.length - 1, yazi = $('soy-hk-yazi'), nok = $('soy-hk-noktalar');
    const bas = el('div', 'soy-hk-bas'), ek = el('span', 'soy-hk-ek');
    if (E.length > 1) { ek.setAttribute('aria-label', `${hkEk + 1}. ekran, toplam ${E.length}`); E.forEach((_, i) => ek.appendChild(el('i', i <= hkEk ? 'dolu' : ''))); }
    bas.append(el('small', '', `${hkNo + 1} / ${hkHik.durak.length} · ${s.cag}`), ek);
    yazi.replaceChildren(bas, el('h3', '', s.ad), el('p', '', E[hkEk]));
    if (son) {
      yazi.appendChild(el('p', 'not', hkHik.kaynak));
      if (hkHik.ses.some((_, i) => hkKayitVar(i))) yazi.appendChild(el('p', 'not', 'Sesler yapay zekâ ile üretildi. Bu son durak, kayıtların cihazdan çıkmaması için cihazın sesiyle okunur.'));
    }
    if (!ayni || !nok.childElementCount) {
      nok.replaceChildren();
      hkHik.durak.forEach((x, i) => { const li = el('li', i === hkNo ? 'simdi' : i < hkNo ? 'gecti' : ''); li.setAttribute('aria-label', `${i + 1}. durak: ${x.ad}${i === hkNo ? ' (şimdi)' : ''}`); nok.appendChild(li); });
    }
    $('soy-hk-ileri').textContent = son ? 'Bitti' : 'İleri';
    for (const kip of HK_KIP) $('soy-hk-k-' + kip).setAttribute('aria-pressed', String(kip === hkKip));
    if (!ayni || (hkKip !== 'harita' && hkTablo(hkNo, hkEk) !== hkTablo(hkNo, hkEk - ayni))) hikayeResim();
  }
  /* Dinle: durağı okur, bitince sonrakine geçer; ses yoksa yazıyı okuyacak kadar bekleyip geçer */
  function hikayeDinleYaz() {
    const d = $('soy-hk-dinle');
    d.textContent = hkOynuyor ? 'Durdur' : 'Dinle'; d.setAttribute('aria-pressed', String(hkOynuyor));
  }
  /* Kayıtlı anlatım: ilk on dört durak ses/ klasöründeki kayıtlardan çalınır (uygulama sahibinin kendi sesinin kopyasıyla,
     yapay zekâ ile üretilmiş kayıtlar). Kayıt yalnız durağın metni kayıtta okunan metinle aynıysa kullanılır (hkHik.ses[].s:
     "durak adı. durak yazısı" metninin sağlaması); metin değiştiyse, dosya yoksa ya da çalınamıyorsa durağı cihazın sesi
     okur. Son durak aile kayıtlarından kurulur: dışarıda seslendirilmedi, hep cihazın sesiyle okunur. Dinlerken arkada kısık
     bir fon döner (ses/fon.mp3); cihaz okurken biraz daha kısılır. */
  const hkSaglama = (x) => { let h = 5381; for (let i = 0; i < x.length; i++) h = (h * 33 + x.charCodeAt(i)) >>> 0; return h; };
  const hkKayitVar = (no) => no < hkHik.ses.length && hkSaglama(hkHik.durak[no].ad + '. ' + hkHik.durak[no].yazi.join(' ')) === hkHik.ses[no].s;
  /* ekranın kayıttaki başlangıcı: ölçülmüşse o an, değilse metnin uzunluğuna göre */
  function hkAn(no, ek, sure) {
    if (!ek) return 0;
    const an = hkHik.ses[no].an[ek - 1];
    if (an) return an;
    const Y = hkHik.durak[no].yazi, u = (n) => Y.slice(0, n).join(' ').length + hkHik.durak[no].ad.length + 2;
    return sure * u(ek) / u(Y.length);
  }
  const hkTampon = new Map();
  let hkKaynak = null;
  function hkKayitSus() { const k = hkKaynak; hkKaynak = null; if (k) { try { k.onended = null; k.stop(); } catch { /* durmuş */ } } }
  async function hkTamponAl(dosya) {
    let t = hkTampon.get(dosya);
    if (t) return t;
    const y = await fetch(dosya);
    if (!y.ok) return null;
    const ham = await y.arrayBuffer(), ac = sesBagi();
    t = await new Promise((ok, hata) => ac.decodeAudioData(ham, ok, hata));
    hkTampon.set(dosya, t);
    return t;
  }
  async function hkKayitCal(no, j, bitince) { // true: kayıt çalıyor (ya da bu arada durduruldu); false: cihaz sesi okusun
    const ac = sesBagi();
    if (!ac) return false;
    try {
      if (ac.state === 'suspended') await ac.resume();
      const t = await hkTamponAl(`ses/${hkHik.ses[no].d}.mp3`);
      if (!t) return false;
      if (j !== hkJeton || !hkOynuyor) return true;
      hkKayitSus();
      const k = ac.createBufferSource(), bas = hkAn(no, hkEk, t.duration), t0 = ac.currentTime;
      const g = ac.createGain(); g.gain.value = hkHik.ses[no].k || 1; // eski üç kayıt biraz kısık: yenilerle eşitlenir
      k.buffer = t; k.connect(g); g.connect(ac.destination);
      k.onended = () => { if (hkKaynak === k) { hkKaynak = null; bitince(); } };
      hkKaynak = k; k.start(0, bas);
      /* yazı sesle birlikte ilerler: sırası gelen ekran açılır */
      const izle = () => {
        if (j !== hkJeton || hkKaynak !== k) return;
        const an = bas + ac.currentTime - t0;
        if (hkEk + 1 < hkHik.durak[no].yazi.length && an >= hkAn(no, hkEk + 1, t.duration) - 0.15) { hkEk++; hikayeCiz(1); }
        if (an > t.duration + 3) { hkKaynak = null; bitince(); return; } // bitiş haberi gelmezse de ilerlenir
        hkZ = setTimeout(izle, 150);
      };
      clearTimeout(hkZ); izle();
      return true;
    } catch { return false; }
  }
  /* fon: dinleme sürdükçe döner, durunca yumuşakça söner */
  const HK_FON = 0.22;
  async function hkFonBasla() {
    const ac = sesBagi();
    if (!ac || hkMuzik) return;
    const m = hkMuzik = { g: ac.createGain(), k: null };
    try {
      const t = await hkTamponAl('ses/fon.mp3');
      if (!t || hkMuzik !== m) { if (hkMuzik === m) hkMuzik = null; return; }
      m.k = ac.createBufferSource(); m.k.buffer = t; m.k.loop = true; m.k.connect(m.g); m.g.connect(ac.destination);
      m.g.gain.setValueAtTime(0, ac.currentTime); m.g.gain.linearRampToValueAtTime(HK_FON, ac.currentTime + 2.5);
      m.k.start();
    } catch { if (hkMuzik === m) hkMuzik = null; } // fon yoksa anlatım fonsuz sürer
  }
  function hkFonSus() {
    const m = hkMuzik; hkMuzik = null;
    if (!m || !m.k) return;
    const ac = sesBagi();
    try { m.g.gain.cancelScheduledValues(ac.currentTime); m.g.gain.setValueAtTime(m.g.gain.value, ac.currentTime); m.g.gain.linearRampToValueAtTime(0, ac.currentTime + 1.2); m.k.stop(ac.currentTime + 1.3); } catch { /* durmuş */ }
  }
  function hikayeDur() {
    hkJeton++; clearTimeout(hkZ);
    if (hkOynuyor) sesSus();
    hkKayitSus(); hkFonSus();
    hkOynuyor = false; hikayeDinleYaz();
  }
  function hikayeOku() {
    const j = ++hkJeton;
    clearTimeout(hkZ);
    hkKayitSus(); sesSus();
    /* tam: kayıt durağın bütün ekranlarını okudu; değilse cihaz yalnız bu ekranı okudu */
    const ilerle = (tam) => {
      if (j !== hkJeton || !hkOynuyor) return;
      clearTimeout(hkZ);
      const sonEk = tam || hkEk === hkEkranlar(hkNo).length - 1;
      if (sonEk && hkSon(hkNo)) { hikayeDur(); return; }
      hkZ = setTimeout(() => { if (j !== hkJeton || !hkOynuyor) return; if (sonEk) { hkNo++; hkEk = 0; hikayeCiz(); } else { hkEk++; hikayeCiz(1); } hikayeOku(); }, sonEk ? 900 : 350);
    };
    const cihaz = () => {
      const metin = [...(hkEk ? [] : [hkHik.durak[hkNo].ad + '.']), hkEkranlar(hkNo)[hkEk]], uzunluk = metin.join(' ').length;
      let bir = false;
      const bitince = () => { if (!bir) { bir = true; ilerle(false); } };
      const konustu = !hkSessiz && soyle(metin, true, bitince);
      if (!konustu) hkSessiz = true;
      clearTimeout(hkZ); hkZ = setTimeout(bitince, konustu ? 5000 + 130 * uzunluk : 2400 + 60 * uzunluk); // ses bitişini bildirmezse de ilerlenir
    };
    if (hkKayitVar(hkNo)) hkKayitCal(hkNo, j, () => ilerle(true)).then((oldu) => { if (!oldu && j === hkJeton && hkOynuyor) cihaz(); });
    else cihaz();
  }
  function hikayeOyna() {
    if (api) api.dokun();
    if (hkOynuyor) { hikayeDur(); return; }
    hkOynuyor = true; hikayeDinleYaz(); hkFonBasla(); hikayeOku();
  }
  function hikayeGit(yon) {
    if (api) api.dokun();
    const n = hkEkranlar(hkNo).length;
    if (yon < 0 ? !hkNo && !hkEk : hkSon(hkNo) && hkEk === n - 1) { $('dlg-soy-hikaye').close(); return; } // ilk ekranda Geri, son ekranda Bitti: önceki yere dönülür
    if (hkEk + yon >= 0 && hkEk + yon < n) { hkEk += yon; hikayeCiz(yon); }
    else { hkNo += yon; hkEk = yon < 0 ? hkEkranlar(hkNo).length - 1 : 0; hikayeCiz(); }
    if (hkOynuyor) hikayeOku(); // dinlerken elle geçilirse oradan okunur
  }
  function hikayeKipAyarla(kip) {
    hkKip = HK_KIP.includes(kip) ? kip : 'sahne';
    try { localStorage.setItem('soyagacim-hikaye', hkKip); } catch { /* saklanamıyor */ }
    if ($('dlg-soy-hikaye').open) hikayeCiz();
  }
  function hikayeAc() {
    if (!api || !api.acik()) return;
    api.dokun();
    if (!K.size) yukle(); // giriş ekranından açılınca: son durak ağaçtaki kişi sayısını söyler
    hkNo = 0; hkEk = 0; hkSessiz = false; HKD = null;
    if (!$('dlg-soy-hikaye').open) $('dlg-soy-hikaye').showModal();
    hikayeDinleYaz();
    hikayeCiz();
  }
  function hikayeKapandi() { hikayeDur(); cancelAnimationFrame(hkKare); hkKare = 0; $('soy-hk-resim').classList.remove('kb', 'kb2'); }
  function hikayeSil() {
    if ($('dlg-soy-hikaye').open) $('dlg-soy-hikaye').close();
    hikayeKapandi();
    for (const id of ['soy-hk-yazi', 'soy-hk-noktalar']) $(id).replaceChildren();
    { const t = $('soy-hk-tuval'); t.width = t.height = 1; }
    hkNo = 0; hkEk = 0; HKD = null;
  }
  /* v49 · yer kartı: orada yaşayanların akrabalık sıradüzeni. Buradaki en büyükler üstte, eşleri yanında; çocukları ve
     torunları içeri girintili. Anne babası başka yerde olan kişi kendi satırında başlar, kimin çocuğu olduğu yazılır. */
  function yerSoyu(hepsi) {
    const S = new Set(hepsi.map((k) => k.id)), gorulen = new Set(), ul = el('ul', 'soy-yer-soy'), b0 = ben();
    const evlat = (c) => (c.c === 'e' ? 'Oğlu' : c.c === 'k' ? 'Kızı' : 'Çocuğu');
    const kisi = (k) => { const s = el('span', 'kisi'); s.appendChild(cip(k)); const y = k.ben ? 'Ben' : b0 ? yakinlik(k) : ''; if (y) s.appendChild(el('small', '', y)); return s; };
    const dal = (k, kap, bag) => {
      if (gorulen.has(k.id)) return;
      gorulen.add(k.id);
      const li = el('li'), sat = el('div', 'soy-yer-dal'), cift = [k];
      const grup = (on, x) => { const g = el('span', 'grup'); if (on) g.appendChild(on); g.appendChild(kisi(x)); return g; };
      sat.appendChild(grup(bag ? el('em', '', bag) : null, k));
      for (const e of esler(k)) if (S.has(e.id) && !gorulen.has(e.id)) { gorulen.add(e.id); cift.push(e); sat.appendChild(grup(el('i', '', 'Eşi'), e)); }
      li.appendChild(sat);
      const co = [], var2 = new Set();
      for (const p of cift) for (const c of cocuklar(p.id)) if (S.has(c.id) && !gorulen.has(c.id) && !var2.has(c.id)) { var2.add(c.id); co.push(c); }
      if (co.length) { const alt = el('ul'); for (const c of co.sort(yasSirasi)) dal(c, alt, evlat(c)); if (alt.children.length) li.appendChild(alt); }
      kap.appendChild(li);
    };
    const disBag = (k) => { const p = K.get(k.baba) || K.get(k.anne); return p ? `${adIlgi(p.ad || tamAd(p))} ${evlat(k)}` : ''; };
    /* kökler: anne babası burada olmayanlar; evlilikle gelen eş, eşinin satırında durur */
    for (const k of hepsi) { if (S.has(k.anne) || S.has(k.baba)) continue; if (esler(k).some((e) => S.has(e.id) && (S.has(e.anne) || S.has(e.baba)))) continue; dal(k, ul, disBag(k)); }
    for (const k of hepsi) dal(k, ul, disBag(k));
    return ul;
  }
  const sayim = (liste, al) => { const m = new Map(); for (const k of liste) { const a = al(k); if (a) m.set(a, (m.get(a) || 0) + 1); } return [...m].sort((p, q) => q[1] - p[1] || p[0].localeCompare(q[0], 'tr')); };
  function yerKarti(kutu, n) {
    const birak = () => { seciliYer = null; haritaIsaretle(); kartCiz(); kirli = true; }, cubuk = el('div', 'soy-kart-cubuk yer');
    cubuk.append(dugme('sa-geri', 'Geri', birak), dugme('sa-kapat', 'Kapat', birak));
    const dis = n.key === 'dis', y = dis ? null : YERLER[n.key];
    const hepsi = n.yasayan.map((id) => K.get(id)).filter(Boolean).sort(yasSirasi), sag = hepsi.filter((k) => !k.vt), olmus = hepsi.filter((k) => k.vt);
    const dogan = dis ? [] : [...K.values()].filter((k) => { const o = HM.kisi.get(k.id); return !!o && o.dogum === n.key; });
    const alt = [];
    if (n.key === KOK) alt.push('Soyun kökü: ağaç buradan büyür');
    else if (dis) alt.push('Haritada yeri bulunamayanlar');
    else {
      const b = y.ilce ? -1 : BOLGE_IL.findIndex((s) => (' ' + s + ' ').includes(' ' + y.anahtar[0] + ' '));
      alt.push(y.ilce ? `${y.il} ilçesi` : b >= 0 ? BOLGE_AD[b] + ' Bölgesi' : '', `Şambayat’a kuş uçuşu ${kusUcusu(YERLER[KOK], y)} km`);
    }
    const bas = el('div', 'soy-kim'), yazi = el('div', 'soy-kim-yazi');
    yazi.append(el('h3', '', n.ad), el('p', 'soy-omur', alt.filter(Boolean).join(' · ')));
    bas.appendChild(yazi);
    kutu.append(cubuk, bas);
    const yerIs = el('div', 'soy-yer-is');
    if (!dis) { yerIs.appendChild(googleBag(n.key)); kutu.appendChild(yerIs); }
    if (n.key === KOK) yerIs.prepend(dugme('btn primary soy-hk-kart', 'Bayad’dan Şambayata: hikâyeyi aç', () => hikayeAc()));
    if (!dis) {
      const ozet = el('div', 'soy-yer-ozet');
      for (const [sayi, ad] of [[sag.length, 'yaşıyor'], [dogan.length, 'burada doğdu'], [olmus.length, 'vefat etti']]) { const d = el('div', sayi ? '' : 'bos'); d.append(el('b', '', String(sayi)), el('span', '', ad)); ozet.appendChild(d); }
      ozet.setAttribute('aria-label', `${sag.length} kişi yaşıyor, ${dogan.length} kişi burada doğdu, ${olmus.length} kişi vefat etti`);
      kutu.appendChild(ozet);
      /* en büyük ve en küçük: yaşı bilinen, hayattaki kişiler */
      const yasli = sag.filter((k) => yasi(k) != null);
      if (yasli.length > 1) { const a = yasli[0], z = yasli[yasli.length - 1]; kutu.appendChild(el('p', 'soy-yer-satir', `En büyükleri ${tamAd(a)} (${yasi(a)} yaşında), en küçükleri ${tamAd(z)} (${yasi(z)} yaşında).`)); }
      /* 0.4.0: ilçesi bilinenler haritada kendi ilçesinde durur; il kartı onları adıyla anar */
      if (!y.ilce) { const ic = [...HM.noktalar.values()].filter((m) => m.key !== 'dis' && m.key !== n.key && YERLER[m.key].ilI === n.key && m.yasayan.length); if (ic.length) kutu.appendChild(el('p', 'soy-yer-satir', `İlçelerinde ayrıca: ${ic.map((m) => `${m.ad} (${m.yasayan.length})`).join(', ')}. Haritada ilçenin üstüne dokun.`)); }
    }
    const soylu = !dis && hepsi.length > 1;
    if (soylu) kutu.append(el('h4', 'soy-alt-baslik', 'Akrabalık sırasıyla'), yerSoyu(hepsi));
    const dl = el('dl', 'soy-yakinlar');
    const sira = (ad, liste, yan) => {
      if (!liste.length) return;
      const dd = el('dd');
      for (const k of liste) { const c = cip(k), s = yan ? yan(k) : ''; if (s) c.appendChild(el('small', '', s)); dd.appendChild(c); }
      dl.append(el('dt', '', ad), dd);
    };
    if (dis) sira('Kişiler ve yazılan yer', hepsi, (k) => k.yer || k.dy);
    else {
      /* ilde: ilçesi yazılanlar ilçe ilçe; yazılmayanlar ayrı başlıkta */
      const ilceler = y.ilce ? [] : sayim(sag, (k) => (k.ilce || '').trim());
      if (ilceler.length) {
        for (const [ilce, adet] of ilceler) sira(`${ilce} (${adet})`, sag.filter((k) => (k.ilce || '').trim() === ilce));
        const yok = sag.filter((k) => !(k.ilce || '').trim());
        sira(`İlçesi yazılmamış (${yok.length})`, yok);
      } else if (!soylu) sira('Burada yaşayanlar', sag);
      for (const [m, adet] of sayim(sag, mahYaz)) sira(`${m} (${adet})`, sag.filter((k) => mahYaz(k) === m));
      if (!soylu) sira('Burada yaşamış, vefat edenler', olmus, (k) => yillar(k));
      sira('Mezarı burada olanlar', n.yatan.map((id) => K.get(id)).filter(Boolean).sort(yasSirasi), (k) => k.mezar);
      sira('Burada doğup başka yerde yaşayanlar', n.dogan.map((id) => K.get(id)).filter(Boolean).sort(yasSirasi), (k) => k.il || k.yer);
    }
    if (dl.children.length) kutu.appendChild(dl);
    if (!dis) {
      const etiketler = (ad, liste) => {
        if (!liste.length) return;
        const p = el('p', 'soy-yer-etiketler');
        p.appendChild(el('b', '', ad));
        for (const [yazi2, adet] of liste) { const s = el('span', '', yazi2); if (adet > 1) s.appendChild(el('i', '', String(adet))); p.appendChild(s); }
        kutu.appendChild(p);
      };
      etiketler('Soyadları', sayim(hepsi, (k) => (k.soyad || '').trim()));
      etiketler('Meslekler', sayim(sag, (k) => (k.is || '').trim().toLocaleLowerCase('tr')));
    }
    if (dis) kutu.appendChild(el('p', 'soy-not', '“Yaşadığı il” alanına il adını yazarsan (örnek: İstanbul) kişi haritada o ilde görünür.'));
    else if (!hepsi.length && !n.dogan.length && !n.yatan.length) kutu.appendChild(el('p', 'soy-not', 'Şu an burada yaşadığı yazılı kimse yok.'));
  }

  // ---- görünüm seçimi ve ortak hareketler
  const IPUCU = { tablo: 'Sürükle: kaydır · tekerlek ya da iki parmak: yakınlaş · kişiye dokun: kendi soyunu aç', maket: 'Sürükle: döndür · kaydır ya da iki parmak: yakınlaş · kişiye dokun: dallanması ve kartı gelir', harita: 'İki parmakla yakınlaş: şehirler ve evler belirir · yere dokun: orada yaşayanlar' };
  function butunu(aninda) {
    if (gorunus === 'maket') ortala(aninda); else if (gorunus === 'tablo') tabloSigdir(true, aninda); else haritaSigdir(ghVar && HM ? [...HM.noktalar.keys()] : null, aninda);
  }
  function gorunumHazirla() { // seçili görünümün içeriğini kurar
    if (gorunus === 'maket') {
      if (!hazir) { hazir = true; zeminHazirla(); glKur(); maketEski = true; }
      if (maketEski) { maketEski = false; sahneKur(); etiketCiz(); }
    } else if (gorunus === 'tablo') tabloCiz();
    else { haritaKur(); haritaYerKur(); }
  }
  /* 0.10.0 · Görünüm menüsü: Tablo, 3B, Harita ve (tabloda) tablo rengi */
  function gorListe(acik) { $('soy-gor-liste').hidden = !acik; $('soy-gor').setAttribute('aria-expanded', String(acik)); }
  let gorIz = []; // 0.8.0 · Geri için: önce açık olan görünümler
  function gorunusAyarla(ad, aninda, geri) {
    if (!geri && ad !== gorunus && $('dlg-soy').open) { gorIz.push(gorunus); if (gorIz.length > 12) gorIz.shift(); }
    gorunus = ad;
    try { localStorage.setItem('soyagacim-gorunus', ad); } catch { /* saklanamıyor */ }
    const sahne = tuval.parentElement;
    for (const g of ['tablo', 'maket', 'harita']) { sahne.classList.toggle('g-' + g, g === ad); $('soy-g-' + g).setAttribute('aria-pressed', String(g === ad)); }
    if (ad === 'harita') clearTimeout(birakZ); else { ghHaber(); haritaBirak(ad === 'maket' ? 0 : 5000); }
    nobetYaz();
    tuval.hidden = ad !== 'maket'; $('soy-etiketler').hidden = ad !== 'maket';
    $('soy-tablo').hidden = ad !== 'tablo'; $('soy-harita').hidden = ad !== 'harita';
    $('soy-tema').hidden = ad !== 'tablo'; // artalan rengi yalnız tabloda
    seciliYer = null;
    boyutla();
    gorunumHazirla();
    ipucuYaz();
    kartCiz();
    if (ad === 'maket') { ortala(aninda !== false); if (secili) odakla(secili); }
    else if (ad === 'tablo') { tabloSigdir(false, true); if (secili) { tabloOdak(secili); TT.x = TH2.x; TT.y = TH2.y; TT.s = TH2.s; } }
    else haritaGir(); // karttan haritaya: yol Şambayat'tan başlar
    kirli = true; hareket = performance.now();
  }
  function ipucuYaz() {
    const ek = gorunus === 'harita' && HM && HM.yersiz ? ` · ${HM.yersiz} kişinin yeri girilmemiş` : '';
    $('soy-ipucu').textContent = (gorunus === 'harita' && ghVar ? 'İki parmakla yakınlaş: sokaklar ve binalar · yere dokun: orada yaşayanlar' : IPUCU[gorunus]) + ek;
  }
  /* tablo ve haritada sürükleme, iki parmakla ve tekerlekle yakınlaştırma */
  function surukleBagla(kutu, is) {
    const pm = new Map();
    let ara0 = 0, yol = 0;
    kutu.addEventListener('pointerdown', (e) => { pm.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pm.size === 1) yol = 0; ara0 = 0; hareket = performance.now(); if (api) api.dokun(); });
    kutu.addEventListener('pointermove', (e) => {
      const p = pm.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (pm.size === 1) { yol += Math.abs(dx) + Math.abs(dy); if (yol > 9) is.kaydir(dx, dy, e); }
      else if (pm.size === 2) {
        const [a, b] = [...pm.values()], ara = Math.hypot(a.x - b.x, a.y - b.y), r = kutu.getBoundingClientRect();
        if (ara0 && ara) is.buyut(ara / ara0, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        ara0 = ara; yol = 99;
        is.kaydir(dx / 2, dy / 2, e);
      }
    });
    const birak = (e) => {
      if (!pm.has(e.pointerId)) return;
      pm.delete(e.pointerId); ara0 = 0;
      if (yol > 9) surukleme = performance.now();
      else if (e.type === 'pointerup' && kutu.contains(e.target) && !e.target.closest('button, a')) is.bos();
    };
    kutu.addEventListener('pointerup', birak); kutu.addEventListener('pointercancel', birak);
    window.addEventListener('pointerup', birak); window.addEventListener('pointercancel', birak);
    kutu.addEventListener('wheel', (e) => { e.preventDefault(); if (api) api.dokun(); const r = kutu.getBoundingClientRect(); is.buyut(Math.exp(-e.deltaY * 0.0014), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  }
  function gorunumBagla() {
    surukleBagla($('soy-tablo'), {
      kaydir: (dx, dy) => { TH2.x += dx; TH2.y += dy; TT.x += dx; TT.y += dy; kirli = true; },
      buyut: (f, x, y) => { tabloBuyut(f, x, y); TT.x = TH2.x; TT.y = TH2.y; TT.s = TH2.s; },
      bos: () => { if (secili) sec(''); },
    });
    surukleBagla($('soy-harita'), {
      kaydir: (dx, dy, e) => {
        yolcuDur();
        if (ghVar) { // eğik bakışta tutulan yer parmağı izler
          const r = $('soy-harita').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, a = GH.ters(x - dx, y - dy), b = GH.ters(x, y);
          dx = (hx(b[0]) - hx(a[0])) * HV.s; dy = (hy(b[1]) - hy(a[1])) * HV.s;
        }
        HH2.x += dx; HH2.y += dy; HV.x += dx; HV.y += dy; kirli = true; },
      buyut: (f, x, y) => { yolcuDur(); haritaBuyut(f, x, y); HV.x = HH2.x; HV.y = HH2.y; HV.s = HH2.s; },
      bos: () => { if (secili) sec(''); else if (seciliYer != null) { seciliYer = null; haritaIsaretle(); kartCiz(); kirli = true; } },
    });
    $('soy-gor').addEventListener('click', () => { if (api) api.dokun(); listeAc(false); gorListe($('soy-gor-liste').hidden); });
    $('dlg-soy').addEventListener('pointerdown', (e) => { if (!$('soy-gor-liste').hidden && !e.target.closest('.soy-gor, .soy-gor-liste')) gorListe(false); }, true);
    for (const g of ['tablo', 'maket', 'harita']) $('soy-g-' + g).addEventListener('click', () => { if (api) api.dokun(); gorListe(false); if (gorunus !== g) gorunusAyarla(g, true); });
  }

  // ---------------------------------------------------------------- pencere
  function ac() {
    if (!api || !api.acik()) return;
    api.dokun();
    const p = $('dlg-soy');
    if (!p.open) p.showModal();
    /* 0.6.0: sayfa kendiliğinden yenilenirse (telefonda aşağı çekme, bellek boşaltma) ana ekrana atılmaz, ağaç yeniden açılır */
    try { sessionStorage.setItem('soyagacim-acik', '1'); } catch { /* saklanamıyor */ }
    yukle();
    secili = ''; iz = []; gorIz = []; seciliYer = null; yolcuSil();
    temaAyarla(tema);
    /* 0.14.0: telefonun geri hareketi sayfadan çıkmasın diye tarayıcı geçmişine bir adım konur (bkz. popstate) */
    try { if (!history.state || history.state.soy !== 1) history.pushState({ soy: 1 }, ''); } catch { /* geçmiş yok */ }
    kur(); maketEski = true; ustCiz(); listeAc(false);
    gorunusAyarla(gorunus, true);
    if (gorunus === 'maket') { kam.uz = hedef.uz * 1.45; kam.th = hedef.th - 0.55; hareket = performance.now() - 3500; } // açılışta ağaca doğru süzülür
    kirli = true;
    cancelAnimationFrame(kare);
    kare = requestAnimationFrame(kareCiz);
    if (nobetNotu) { api.bildir(nobetNotu, 6500); nobetNotu = ''; }
    taslakAc();
  }
  /* 0.14.0 · nöbet: ağaç ekrandayken cihazda küçük bir iz durur; düzgün kapanışta ve arkaya geçişte silinir. Açılışta iz
     duruyorsa telefon uygulamayı kendisi kapatmıştır: ağaç Tablo'da ve hafif çizimle açılır. Yalnız görünüm adı ve saat yazılır. */
  let nobetNotu = '';
  function nobetYaz() {
    try {
      if (PARMAKLI && $('dlg-soy').open && document.visibilityState === 'visible') localStorage.setItem('soyagacim-nobet', gorunus + '|' + Date.now());
      else localStorage.removeItem('soyagacim-nobet');
    } catch { /* saklanamıyor */ }
  }
  function nobetBak() {
    try {
      const iz2 = localStorage.getItem('soyagacim-nobet');
      if (!iz2) return;
      localStorage.removeItem('soyagacim-nobet');
      const [g, z] = iz2.split('|');
      localStorage.setItem('soyagacim-kapanma', JSON.stringify({ g: ['tablo', 'maket', 'harita'].includes(g) ? g : 'tablo', z: Number(z) || 0 }));
      HAFIF = true; localStorage.setItem('soyagacim-hafif', '1');
      gorunus = 'tablo';
      nobetNotu = 'Uygulama az önce kendiliğinden kapandı. Daha hafif çizimle açtım; Ayarlar › Görünüm’den değiştirebilirsin.';
    } catch { /* okunamıyor */ }
  }
  function kapanmaYazi() {
    try {
      const k = JSON.parse(localStorage.getItem('soyagacim-kapanma') || 'null');
      if (!k || !k.z) return '';
      const t = new Date(k.z), iki = (n) => String(n).padStart(2, '0');
      return `Son kendiliğinden kapanma: ${iki(t.getDate())}.${iki(t.getMonth() + 1)}.${t.getFullYear()} ${iki(t.getHours())}:${iki(t.getMinutes())}, ${{ tablo: 'Tablo', maket: '3B', harita: 'Harita' }[k.g]} açıkken.`;
    } catch { return ''; }
  }
  function hafifAyarla(v) {
    HAFIF = v === 'hafif';
    try { localStorage.setItem('soyagacim-hafif', HAFIF ? '1' : '0'); } catch { /* saklanamıyor */ }
    boyutla();
    if (gorunus === 'harita') { ghSil(); if ($('dlg-soy').open) ghKur(); }
    kirli = true;
  }
  let geriAc = false; // geri hareketi durdurulamadıysa pencere kapanır kapanmaz yeniden açılır
  function kapandi() {
    if (geriAc) { geriAc = false; if (A) { try { $('dlg-soy').showModal(); return; } catch { /* açılamadı: olağan kapanış */ } } }
    cancelAnimationFrame(kare); kare = 0;
    nobetYaz(); haritaBirak(0); if (tuval.width > 1) tuval.width = tuval.height = 1;
    parmak.clear(); gorListe(false); yolcuSil(); ghSil(); sesKapat(); // pencere kapalıyken harita hizmetine bağlanılmaz
    $('dlg-soy').classList.remove('tam'); $('soy-tam').setAttribute('aria-pressed', 'false'); $('soy-tam-don').hidden = true;
    try { sessionStorage.removeItem('soyagacim-acik'); } catch { /* saklanamıyor */ }
    if ($('dlg-soy-kisi').open) $('dlg-soy-kisi').close();
    if ($('dlg-soy-hizli').open) $('dlg-soy-hizli').close();
    if ($('dlg-soy-toplu').open) $('dlg-soy-toplu').close();
  }
  /* kilitlenince hiçbir ad, fotoğraf ya da çizim kalmaz */
  function temizle() {
    hizliSil();
    hikayeSil();
    eksikGor = false; eksikAkis = false;
    for (const id of ['soy-eksik', 'soy-h-eksik']) { $(id).textContent = 'Eksikler'; $(id).hidden = true; }
    $('soy-liste').classList.remove('eksik');
    if ($('dlg-soy-kisi').open) $('dlg-soy-kisi').close();
    if ($('dlg-soy').open) $('dlg-soy').close();
    cancelAnimationFrame(kare); kare = 0;
    K = new Map(); A = null; ETIKET = []; secili = ''; form = null; KATI = []; SAYDAM = []; adetKati = 0; adetSaydam = 0;
    TD = null; HM = null; YB = []; EB = []; $('soy-evler').replaceChildren(); iz = []; seciliYer = null; maketEski = true; yolcuSil(); sesKapat(); HTABAN = null; HTABAN_A = ''; HTABAN_B = null; kartTam = false; bakis = ''; ayarSil(); $('soy-kart').classList.remove('kucuk', 'tam'); coklu = false; secilenler = [];
    for (const id of ['soy-kart', 'soy-liste-ic', 'soy-etiketler', 'soy-tablo-ic', 'soy-yerler', 'soy-iliski', 'soy-toplu', 'soy-kunye', 'soy-anahtar', 'soy-t-kim', 'soy-t-ozet', 'soy-mezarlar']) $(id).replaceChildren();
    $('soy-bag').classList.add('yok'); $('soy-adet').textContent = ''; $('soy-herkes-adet').textContent = ''; $('soy-liste').hidden = true; $('soy-liste').classList.remove('acik');
    if ($('soy-ac-adet')) $('soy-ac-adet').textContent = '';
    { const t = $('soy-harita-tuval'); t.getContext('2d').clearRect(0, 0, t.width, t.height); t.width = t.height = 1; }
    $('soy-kart').hidden = true; $('soy-sayi').textContent = ''; $('soy-ara').value = '';
    $('soy-form').reset(); $('soy-foto-on').replaceChildren();
    if (gl && !kayip) {
      for (const t of [TB.kati, TB.saydam]) { gl.bindBuffer(gl.ARRAY_BUFFER, t); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(0), gl.STATIC_DRAW); }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    }
  }
  function ustCiz() {
    const say = TARAF ? TARAF.uye.size : K.size, ata = A ? A.kan.size : 0;
    $('soy-sayi').textContent = K.size ? `Ata ${ata} · Diğer ${say - ata} ` : 'Henüz kimse yok';
    if (K.size) $('soy-sayi').appendChild(el('span', '', `· ${A ? A.kusakSayisi : 1} kuşak`)); // dar ekranda yalnız Ata ve Diğer kalır
    $('soy-bos').hidden = K.size > 0;
    /* sağ altta küçük bir rakam: ağaçta kaç kişi var */
    $('soy-adet').textContent = K.size ? String(say) : '';
    $('soy-adet').setAttribute('aria-label', `Ağaçta ${say} kişi var: Ata ${ata}, Diğer ${say - ata}`);
    bakisCiz();
    $('soy-herkes').hidden = K.size < 1;
    $('soy-hizli').hidden = K.size < 1;
    $('soy-herkes-adet').textContent = String(K.size);
    rozetYaz();
  }
  /* kayıtlar değişince: düzen, sahne ve etiketler yeniden kurulur; bakış yerinde kalır */
  function yenile(sonra) {
    yukle();
    if (!K.has(secili)) secili = '';
    if (bakis && !K.has(bakis)) bakis = '';
    iz = iz.filter((id) => K.has(id)); seciliYer = null;
    kur(); maketEski = true; if (sonra) hzEski = true; else gorunumHazirla(); ustCiz(); ipucuYaz(); kartCiz();
    kirli = true;
    if ($('soy-liste').classList.contains('acik')) listeCiz();
  }
  /* kişiye dokununca: ağaç yerinde kalır, bakış ona kayar ve kartı açılır */
  function sec(id) {
    if (id && !K.has(id)) return;
    if (api) api.dokun();
    hareket = performance.now();
    secili = id || ''; seciliYer = null;
    /* gelinen yol: ana görünümden bu kişiye kadar dokunulan kişiler */
    if (!secili) iz = []; else { const i = iz.indexOf(secili); if (i >= 0) iz.length = i + 1; else iz.push(secili); }
    for (const b of $('soy-tablo-ic').querySelectorAll('.soy-hucre')) b.classList.toggle('secili', b.dataset.id === secili);
    $('soy-tablo').classList.toggle('odakli', !!secili);
    haritaIsaretle();
    for (const e of ETIKET) {
      let var_ = false;
      for (const b of e.el.children) { const s = b.dataset.id === secili; b.classList.toggle('secili', s); var_ = var_ || s; }
      if (var_ !== e.secili) e.boy = []; // seçilen etiket tam adı gösterir: boyu değişir
      e.secili = var_;
    }
    kirli = true;
    for (const b of document.querySelectorAll('#soy-etiketler.duz .soy-etiket')) b.classList.toggle('secili', b.dataset.id === secili);
    listeAc(false);
    kartCiz();
    yolcuSil(); sesSus();
    if (gorunus === 'maket') { sahneKur(); if (!secili) hedef.ph = egim; } else maketEski = true; // v48: seçilen kişinin dallanması boyanır
    if (secili) {
      if (gorunus === 'maket') odakla(secili);
      else if (gorunus === 'tablo') { tabloOdak(secili); nabiz(secili); }
      else if (!yolculuk(secili)) haritaOdak();
    }
    kirli = true;
  }
  /* tabloda seçilen kişinin kutusu bir an parlar: yeri kolay bulunsun */
  function nabiz(id) {
    for (const b of $('soy-tablo-ic').querySelectorAll('.soy-hucre')) if (b.dataset.id === id) { b.classList.remove('nabiz'); void b.offsetWidth; b.classList.add('nabiz'); }
  }

  // ---------------------------------------------------------------- kişi kartı: bilgiler, yakınlar ve akraba ekleme tek yerde
  const cip = (k) => { const b = dugme('soy-cip', tamAd(k), () => sec(k.id)); b.prepend(rozet(k, 'kucuk')); b.setAttribute('aria-label', tamAd(k) + ' kartını aç'); return b; };
  function kartCiz() {
    const kutu = $('soy-kart'), k = K.get(secili), yer = !k && gorunus === 'harita' && HM && seciliYer != null ? HM.noktalar.get(seciliYer) : null;
    let soy = null;
    kutu.replaceChildren(); kutu.classList.remove('kucuk');
    if (!k) kartTam = false;
    kutu.classList.toggle('tam', kartTam);
    kutu.hidden = !k && !yer;
    if (yer) yerKarti(kutu, yer);
    if (k) {
      const kapat = dugme('sa-kapat', 'Kapat', () => sec('')), geri = dugme('sa-geri', 'Geri', () => $('soy-geri').click());
      kapat.setAttribute('aria-label', 'Kartı kapat'); geri.setAttribute('aria-label', iz.length > 1 ? `Geri: ${tamAd(K.get(iz[iz.length - 2]) || k)}` : 'Geri');
      /* gelinen yol: ana görünümle bağ kopmaz, her adıma geri dönülebilir */
      const yol = el('nav', 'soy-yol');
      yol.setAttribute('aria-label', 'Gelinen yol');
      yol.appendChild(dugme('', gorunus === 'harita' ? 'Harita' : gorunus === 'maket' ? '3B' : 'Ana tablo', () => sec('')));
      iz.forEach((id, i) => {
        const x = K.get(id);
        if (!x) return;
        yol.appendChild(el('span', '', '›'));
        yol.appendChild(i === iz.length - 1 ? el('b', '', x.ad || tamAd(x)) : dugme('', x.ad || tamAd(x), () => sec(id)));
      });
      const kim = el('div', 'soy-kim'), yazi = el('div', 'soy-kim-yazi');
      yazi.append(el('h3', '', tamAd(k)), el('p', 'soy-omur', omur(k)));
      kim.append(rozet(k, 'buyuk'), yazi);
      const kus = el('p', 'soy-iz');
      kus.append(el('i', 'k' + renkNo(k)), document.createTextNode(`${kusakNo(k)}. kuşak`));
      const y = yakinlik(k);
      if (y) kus.appendChild(el('span', 'soy-yakinlik', y));
      if (k.an) { const a = el('span', 'soy-an-rol', 'Anahtar'); a.prepend(anahtarIm()); kus.appendChild(a); }
      /* v46: kişiyi özetleyen ses (cihazın kendi Türkçe sesiyle okunur) */
      const dinle = dugme('soy-dinle', 'Dinle', () => { if (sesKonusuyor()) sesSus(); else kisiOku(k); });
      dinle.setAttribute('aria-label', `${tamAd(k)} bilgilerini sesli dinle`);
      kus.appendChild(dinle);
      /* v50: kart tam ekran açılır; orada sayılar ve yaşam öyküsü de görünür */
      const tam = dugme('soy-dinle soy-tam-dugme', kartTam ? 'Küçült' : 'Tam ekran', () => { if (api) api.dokun(); kartTam = !kartTam; kartCiz(); });
      tam.setAttribute('aria-pressed', String(kartTam));
      tam.setAttribute('aria-label', kartTam ? 'Kartı küçült' : `${tamAd(k)} kartını tam ekran aç`);
      kus.appendChild(tam);
      /* 0.8.0: en üstte Geri, gelinen yol ve Kapat; altında ad. İkisi kaydırırken üstte sabit kalır, künye satırı kayar */
      const bas = el('div', 'soy-kart-bas'), cubuk = el('div', 'soy-kart-cubuk'), kunye = el('div', 'soy-kart-kunye');
      renkVer(bas, k.id); renkVer(kunye, k.id);
      cubuk.append(geri, yol, kapat); kunye.append(kus);
      bas.append(cubuk, kim);
      bas.addEventListener('click', (e) => { if (kutu.classList.contains('kucuk') && !e.target.closest('button')) { yolcuDur(); kartBuyut(); } });
      kutu.append(bas, kunye);
      bas.style.top = -(parseFloat(getComputedStyle(kutu).paddingTop) || 0) + 'px';
      yol.scrollLeft = yol.scrollWidth; // uzun yolda son adım görünür
      if (kartTam) {
        const yas = yasi(k), co = cocuklar(k.id).length, sn2 = sonrakiler(k.id).toplam, ka = kardesler(k).length, ozet = el('div', 'soy-yer-ozet soy-kisi-ozet');
        for (const [sayi, ad] of [[yas != null && yas >= 0 ? yas : '–', k.vt ? 'yaşında vefat' : 'yaşında'], [co, 'çocuğu'], [sn2, 'Ata: kendi soyu'], [katilanlar(k.id).length, 'Diğer: evlilikle'], [ka, 'kardeşi']]) { const d = el('div', sayi && sayi !== '–' ? '' : 'bos'); d.append(el('b', '', String(sayi)), el('span', '', ad)); ozet.appendChild(d); }
        const oyku = el('div', 'soy-kisi-not soy-oyku');
        oyku.append(el('b', '', 'Yaşam öyküsü'), el('p', '', kisiCumleleri(k).slice(1).join(' ') || 'Henüz yazılacak bilgi yok; “Bilgileri düzenle” ile ekleyebilirsin.'));
        kutu.append(ozet, oyku);
      }
      kutu.append(kendiSoyu(k));
      /* v49 · eşlerin "kendisinden sonra" sayısı tutmuyorsa nedeni: eşlerden birine bağlı olup öbürüne bağlanmamış çocuklar.
         Tek eşli çiftte, öbür ebeveyn hanesi boş çocuklar adlarıyla gösterilir ve tek dokunuşla bağlanır. */
      {
        const kopuk = (p, q) => (p.es.length === 1 && p.es[0] === q.id ? cocuklar(p.id).filter((x) => x.id !== q.id && x.anne !== q.id && x.baba !== q.id && !K.has(x.anne === p.id ? x.baba : x.anne)) : []);
        const bagKutu = (var_, yok, L, yazi, dugmeAd) => {
          const d = el('div', 'soy-kopuk');
          d.append(el('b', '', yazi), el('p', '', kisaAdlar(L) + '.'), dugme('btn primary', dugmeAd, async () => {
            if (!api.acik()) return;
            api.dokun();
            try { await api.topluYaz(L.map((x) => kayit({ ...x, [x.anne === var_.id ? 'baba' : 'anne']: yok.id }))); yenile(); sec(k.id); api.bildir(`${L.length} çocuk ${tamAd(yok)} ile bağlandı`); } catch { api.bildir('Bağlanamadı.'); }
          }));
          kutu.appendChild(d);
        };
        for (const e of esler(k)) {
          const bana = kopuk(e, k), ona = kopuk(k, e);
          if (bana.length) bagKutu(e, k, bana, `Eşi ${tamAd(e)} üzerinden kayıtlı ${bana.length} çocuk bu kişiye bağlı değil; sayıların farkı bundan.`, `${bana.length} çocuğu ${k.ad || tamAd(k)} ile de bağla`);
          if (ona.length) bagKutu(k, e, ona, `${ona.length} çocuğu eşi ${tamAd(e)} ile bağlı değil; eşlerin sayıları bu yüzden farklı çıkar.`, `${ona.length} çocuğu ${e.ad || tamAd(e)} ile de bağla`);
        }
      }
      /* v49 · eksik bilgi: kartta işaret ve tamamlama düğmesi */
      { const eks = eksigi(k); if (eks.length) { const d = el('div', 'soy-eksik-kutu'); d.append(el('span', '', 'Eksik bilgi: ' + eks.join(', ')), dugme('btn', 'Tamamla', () => formAc({ tur: 'duzenle', kisi: k }))); kutu.appendChild(d); } }
      /* 0.8.0 · aile tablosu: kişi ortada, dokunulan ortaya gelir (uygulama sahibinin seçtiği A) */
      soy = aileKutusu(k);
      if (soy) kutu.append(el('h4', 'soy-alt-baslik', 'Aile tablosu'), soy.kutu);
      /* ayrıntı: doğum tarihi gün ay yıl, yaşadığı il ve ilçe, akrabalık ve eş bilgileri */
      const b0 = ben(), onceki = iz.length > 1 ? K.get(iz[iz.length - 2]) : null, akraba = [];
      if (b0 && b0.id !== k.id && y) akraba.push(`Bana göre: ${y}`);
      if (onceki && onceki.id !== k.id && (!b0 || onceki.id !== b0.id)) { const r = bagBul(onceki, k, 0); if (r) akraba.push(`${adIlgi(tamAd(onceki))} ${buyukBas(r[1])}`); }
      const bilgi = [['Doğum tarihi', tarihYaz(k.dt)], ['Vefat tarihi', tarihYaz(k.vt)], ['Doğum yeri', k.dy], ['Yaşadığı il', k.il], ['İlçe', k.ilce || (k.il && !k.vt ? 'yazılmamış' : '')], ['Mahalle', k.mah ? mahYaz(k) + (evYok(k.id) ? ' (haritada bulunamadı, ilçe merkezi gösterilir)' : '') : k.il && !k.vt ? 'yazılmamış' : ''], ['Mezarı', k.vt ? (k.mezar ? k.mezar + (HM && HM.kisi.get(k.id) && HM.kisi.get(k.id).mezar == null ? ' (haritada bulunamadı)' : '') : 'yazılmamış') : ''], ['Mesleği', k.is], ['Akrabalık', akraba.join(' · ')]].filter((x) => x[1]);
      const dl = el('dl', 'soy-bilgi');
      for (const [a, d] of bilgi) dl.append(el('dt', '', a), el('dd', d === 'yazılmamış' ? 'soluk' : '', d));
      for (const e of esler(k)) {
        const dd = el('dd', 'soy-es');
        dd.append(cip(e), el('small', '', [e.dt || e.vt ? omur(e) : '', e.dy ? `${e.dy} doğumlu` : '', e.is].filter(Boolean).join(' · ')));
        dl.append(el('dt', '', 'Eşi'), dd);
      }
      if (dl.children.length) kutu.appendChild(dl);
      if (k.not) { const n = el('div', 'soy-kisi-not'); n.append(el('b', '', 'Not'), el('p', '', k.not)); kutu.appendChild(n); }
      if (gorunus === 'harita' && HM) {
        const o = HM.kisi.get(k.id);
        if (o && o.yer == null) kutu.appendChild(el('p', 'soy-not', 'Haritada görünmesi için doğum yeri ya da yaşadığı il yazılmalı.'));
        else if (o && o.yer === 'dis') kutu.appendChild(el('p', 'soy-not', 'Yazılan yer haritada bulunamadı. “Yaşadığı il” alanına il adını yazarsan (örnek: İstanbul) o ilde görünür.'));
      }
      /* anne baba, eş ve çocuklar ağaçta göründüğü için burada yalnız kardeşler sıralanır */
      { const kd = kardesListesi(k); if (kd) kutu.append(kd); }
      const is = el('div', 'soy-kart-is');
      is.appendChild(dugme('btn primary', 'Bilgileri düzenle', () => formAc({ tur: 'duzenle', kisi: k })));
      const kucult = () => { if (kartTam) { kartTam = false; kartCiz(); } };
      /* 0.15.0: her kişi karttan tek dokunuşla anahtar kişi olur; ağaç ve akrabalıklar ona göre kurulur */
      if (K.size > 1) { const acik = bakis === k.id, b = dugme('btn soy-an-ac', acik ? 'Bütün aileye dön' : k.an || k.ben ? 'Kendi ağacını aç' : 'Anahtar kişi yap', () => (acik ? bakisAyarla('') : anahtarYap(k))); b.prepend(anahtarIm()); is.appendChild(b); }
      { const o = gorunus === 'harita' && HM ? HM.kisi.get(k.id) : null; if (o && typeof sonDurak(o) === 'number') is.appendChild(googleBag(sonDurak(o))); }
      if (gorunus !== 'harita') is.appendChild(dugme('btn', 'Haritada göster', () => { kucult(); gorunusAyarla('harita', true); }));
      if (gorunus !== 'tablo') is.appendChild(dugme('btn', 'Tabloda göster', () => { kucult(); gorunusAyarla('tablo', true); }));
      if (K.size > 1) is.appendChild(dugme('btn', 'Akrabalık karşılaştır', () => { kucult(); coklu = true; akrabaGor = true; secilenler = [k.id]; listeAc(true); cokluIsaretle(); listeBasi(); }));
      is.appendChild(dugme('btn danger soy-kart-sil', 'Kişiyi sil', () => silAc(k)));
      const ek = el('div', 'soy-ekle'), sira = el('div');
      const ekle = (ad, tur) => sira.appendChild(dugme('soy-cip ekle', ad, () => formAc({ tur, kisi: k })));
      if (!k.anne) ekle('Anne', 'anne');
      if (!k.baba) ekle('Baba', 'baba');
      ekle('Eş', 'es'); ekle('Kardeş', 'kardes'); ekle('Çocuk', 'cocuk');
      ek.append(el('span', '', 'Akraba ekle'), sira);
      /* v48: annesi (ya da babası) boşsa ve kayıtlı ebeveyninin eşi ağaçta varsa, tek dokunuşla bağlanır (yeni kişi açılmaz) */
      if (K.has(k.anne) !== K.has(k.baba)) {
        const hane = K.has(k.anne) ? 'baba' : 'anne', aday = esler(K.get(k.anne || k.baba)).filter((e) => e.id !== k.id && (!cinsi(e) || cinsi(e) === (hane === 'anne' ? 'k' : 'e')));
        if (aday.length) {
          const bagla2 = el('div');
          for (const e of aday) bagla2.appendChild(dugme('soy-cip ekle bagla', `${tamAd(e)}: ${hane === 'anne' ? 'Annesi' : 'Babası'} olarak bağla`, async () => {
            if (!api.acik()) return;
            api.dokun();
            try { await api.topluYaz([kayit({ ...k, [hane]: e.id })]); yenile(); sec(k.id); api.bildir(`${tamAd(e)}, ${adIlgi(tamAd(k))} ${hane === 'anne' ? 'Annesi' : 'Babası'} olarak bağlandı`); } catch { api.bildir('Bağlanamadı.'); }
          }));
          ek.append(el('span', '', hane === 'anne' ? 'Annesi kayıtlı mı?' : 'Babası kayıtlı mı?'), bagla2);
        }
      }
      kutu.append(is, ek);
      kutu.scrollTop = 0;
    }
    gorunum();
    if (soy) soy.ortala();
    bagCiz();
  }

  // ---------------------------------------------------------------- 0.8.0 · kartta kendi soyu, kardeşler ve aile tablosu
  /* Kendi soyu: iki ayrı sayı (Ata: kendi soyundan gelenler · Diğer: evlilikle gelen gelinler ve damatlar; soya sayılmazlar) ve kuşak kuşak bir liste:
     kaç kişi, kaçı yaşıyor, kaçı vefat etti. Satıra dokununca o kuşağın adları açılır; her seferinde tek satır açıktır. */
  let ksBirlikte = false;
  function kendiSoyu(k) {
    const sn = sonrakiler(k.id), kt = katilanlar(k.id), kutu = el('section', 'soy-ks');
    if (!sn.toplam) { kutu.appendChild(el('p', 'soy-sonra-yok', 'Kendisinden sonra kayıtlı kimse yok.')); return kutu; }
    const sec2 = el('div', 'soy-ks-sec'), tablo = el('div', 'soy-ks-liste');
    sec2.setAttribute('role', 'group'); sec2.setAttribute('aria-label', 'Kimler sayılsın');
    const ciz = (odakla2) => {
      const birlikte = ksBirlikte && kt.length > 0;
      sec2.replaceChildren(); tablo.replaceChildren();
      for (const [deger, sayi, ad, alt] of [[false, sn.toplam, 'Ata', 'kendi soyu'], [true, kt.length, 'Diğer', 'gelinler, damatlar']]) {
        const d = dugme('', '', () => { if (api) api.dokun(); ksBirlikte = deger; ciz(true); });
        d.append(el('b', '', String(sayi)), el('span', '', ad));
        if (alt) d.lastChild.appendChild(el('small', '', ` (${alt})`));
        d.setAttribute('aria-pressed', String(deger === birlikte));
        d.disabled = deger && !kt.length;
        sec2.appendChild(d);
      }
      if (odakla2) sec2.querySelector('[aria-pressed="true"]').focus();
      const bas = el('div', 'soy-ks-bas');
      bas.append(el('span', '', ''), el('span', '', 'Toplam'), el('span', '', 'Yaşıyor'), el('span', '', 'Vefat'));
      tablo.appendChild(bas);
      const satirlar = birlikte ? [['Gelinler', kt.filter((x) => cinsi(x) === 'k')], ['Damatlar', kt.filter((x) => cinsi(x) === 'e')], ['Cinsiyeti yazılmamış', kt.filter((x) => !cinsi(x))]].filter((x) => x[1].length) : sn.kat.map((L, i) => [katAdi(i), L]);
      const sayilar = (kap, L) => { const v = L.filter((x) => x.vt).length; kap.append(el('b', '', String(L.length)), el('b', 'y', String(L.length - v)), el('b', v ? 'v' : 'v bos', String(v))); };
      for (const [ad, L] of satirlar) {
        const adlar = el('div', 'soy-ks-adlar'), d = dugme('soy-ks-satir', '', () => {
          const acik = d.getAttribute('aria-expanded') !== 'true';
          for (const x of tablo.querySelectorAll('.soy-ks-satir')) { x.setAttribute('aria-expanded', 'false'); x.nextElementSibling.hidden = true; }
          if (acik && !adlar.children.length) for (const x of L) adlar.appendChild(cip(x));
          d.setAttribute('aria-expanded', String(acik)); adlar.hidden = !acik;
        });
        adlar.hidden = true; d.setAttribute('aria-expanded', 'false');
        d.appendChild(el('span', '', ad)); sayilar(d, L);
        d.setAttribute('aria-label', `${ad}: ${L.length} kişi, ${L.filter((x) => !x.vt).length} yaşıyor, ${L.filter((x) => x.vt).length} vefat. Adlarını göster`);
        tablo.append(d, adlar);
      }
      const top = el('div', 'soy-ks-top');
      top.appendChild(el('span', '', birlikte ? 'Diğer toplamı' : 'Ata toplamı')); sayilar(top, satirlar.flatMap((x) => x[1]));
      tablo.appendChild(top);
    };
    ciz(false);
    kutu.append(sec2, tablo);
    return kutu;
  }
  /* Kardeşler: en büyükten en küçüğe alt alta; kişinin kendisi de sırasında, boyalı satırda görünür */
  function kardesListesi(k) {
    const L = kardesler(k);
    if (!L.length) return null;
    const kutu = el('section', 'soy-kd'), ol = el('ol');
    for (const x of [...L, k].sort(yasSirasi)) {
      const li = el('li'), benim = x.id === k.id, r = benim ? null : bagBul(k, x, 0), yas = yasi(x), d = benim ? el('div', 'soy-kd-k kendi') : dugme('soy-kd-k', '', () => sec(x.id));
      const yari = !benim && k.anne && x.anne && k.baba && x.baba ? (x.anne !== k.anne ? 'Baba bir' : x.baba !== k.baba ? 'Anne bir' : '') : '';
      const yazi = el('span', 'yazi');
      yazi.append(el('b', '', tamAd(x)), el('small', '', [benim ? 'Kendisi' : r ? buyukBas(r[1]) : '', yari, omur(x, true) || 'doğum tarihi yazılmamış'].filter(Boolean).join(' · ')));
      const y = el('span', 'yas' + (x.vt ? ' vefat' : ''));
      if (yas != null && yas >= 0) y.append(el('b', '', String(yas)), el('small', '', x.vt ? 'vefat' : 'yaş')); else y.append(el('b', '', '–'), el('small', '', x.vt ? 'vefat' : 'yaş'));
      d.append(rozet(x, 'kucuk'), yazi, y);
      li.appendChild(d); ol.appendChild(li);
    }
    kutu.append(el('h4', 'soy-alt-baslik', `Kardeşleri (${L.length})`), ol);
    return kutu;
  }
  /* Aile tablosu: ortada bir kişi; üstünde anne babası, yanında eşi, altında çocukları. Sağa sola kaydırma yoktur: kime
     dokunulursa o ortaya gelir, ortadakinin iki yanındaki düğmeler (ya da parmağı yana çekmek) kardeşler arasında gezdirir. */
  function aileKutusu(k0) {
    const var_ = (k) => K.has(k.anne) || K.has(k.baba) || esler(k).length || cocuklar(k.id).length;
    if (!var_(k0)) return null;
    let odak = k0.id;
    const kutu = el('div', 'soy-ap'), gec = [];
    const git = (id, yon, geri) => { if (!K.has(id) || id === odak) return; if (api) api.dokun(); if (!geri) gec.push(odak); odak = id; ciz(yon); };
    const kare2 = (x, ne, yon, sinif) => {
      const d = dugme('soy-ap-k ' + (sinif || ''), '', () => git(x.id, yon)), n = cocuklar(x.id).length, yazi = el('span', 'yazi');
      yazi.append(el('small', 'ne', ne), el('b', '', sinif === 'cocuk' ? x.ad || tamAd(x) : tamAd(x)), el('small', '', [omur(x, true), sinif === 'cocuk' && n ? `${n} Çocuk` : ''].filter(Boolean).join(' · ')));
      d.append(rozet(x, 'kucuk'), yazi);
      d.setAttribute('aria-label', `${tamAd(x)}, ${ne}. Ortaya al`);
      return d;
    };
    const kardesleri = (k) => [...kardesler(k), k].sort(yasSirasi);
    const yana = (a) => { const k = K.get(odak), L = kardesleri(k), x = L[L.indexOf(k) + a]; if (x) git(x.id, a > 0 ? 'sag' : 'sol'); };
    const ciz = (yon) => {
      const k = K.get(odak), ic = el('div', 'soy-ap-ic' + (yon && !azHareket.matches ? ' ' + yon : '')), baba = K.get(k.baba), anne = K.get(k.anne), L = kardesleri(k), i = L.indexOf(k), es = esler(k), co = cocuklar(k.id);
      const ust = el('div', 'soy-ap-sira ust');
      if (baba) ust.appendChild(kare2(baba, 'Babası', 'yukari', 'ana'));
      if (anne) ust.appendChild(kare2(anne, 'Annesi', 'yukari', 'ana'));
      if (baba || anne) ic.append(ust, el('i', 'soy-ap-dal'));
      const orta = el('div', 'soy-ap-orta'), ben2 = el('div', 'soy-ap-ben'), yazi = el('span', 'yazi'), r = k.id !== k0.id ? bagBul(k0, k, 0) : null;
      yazi.append(el('small', 'ne', r ? `${adIlgi(k0.ad || tamAd(k0))} ${buyukBas(r[1])}` : ''), el('b', '', tamAd(k)), el('small', '', [omur(k, true), L.length > 1 ? `${i + 1}. Kardeş` : ''].filter(Boolean).join(' · ')));
      ben2.append(rozet(k, ''), yazi);
      for (const [a, sinif, ok] of [[-1, 'once', 'Büyüğü'], [1, 'sonra', 'Küçüğü']]) {
        const x = L[i + a], d = dugme('soy-ap-yan ' + sinif, '', () => yana(a));
        if (x) { d.append(el('i'), el('small', '', x.ad || tamAd(x))); d.setAttribute('aria-label', `${ok}: ${tamAd(x)}`); } else { d.disabled = true; d.setAttribute('aria-hidden', 'true'); }
        if (a < 0) orta.append(d, ben2); else orta.appendChild(d);
      }
      ic.appendChild(orta);
      if (es.length) { const s = el('div', 'soy-ap-sira es'); for (const x of es) s.appendChild(kare2(x, 'Eşi', 'sag', 'es')); ic.appendChild(s); }
      if (co.length) { const s = el('div', 'soy-ap-sira alt' + (co.length > 2 ? ' cok' : '')); for (const x of co) s.appendChild(kare2(x, cins(x, 'Oğlu', 'Kızı', 'Çocuğu'), 'asagi', 'cocuk')); ic.append(el('i', 'soy-ap-dal'), s); }
      const is = el('div', 'soy-ap-is');
      if (gec.length) is.appendChild(dugme('sa-geri', 'Geri', () => git(gec.pop(), 'sol', true)));
      if (k.id !== k0.id) is.appendChild(dugme('btn primary', `${k.ad || tamAd(k)} kartını aç`, () => sec(k.id)));
      if (is.children.length) ic.appendChild(is); else ic.appendChild(el('p', 'soy-ap-not', 'Dokunduğun kişi ortaya gelir.'));
      kutu.replaceChildren(ic);
    };
    let p0 = null;
    kutu.addEventListener('pointerdown', (e) => { p0 = { x: e.clientX, y: e.clientY }; });
    kutu.addEventListener('pointerup', (e) => { if (p0) { const dx = e.clientX - p0.x; if (Math.abs(dx) > 46 && Math.abs(dx) > 1.6 * Math.abs(e.clientY - p0.y)) { surukleme = performance.now(); yana(dx < 0 ? 1 : -1); } } p0 = null; });
    kutu.addEventListener('click', (e) => { if (performance.now() - surukleme < 300) { e.stopPropagation(); e.preventDefault(); } }, true); // yana çekmenin sonundaki tıklama kişi seçmez
    kutu.setAttribute('role', 'group'); kutu.setAttribute('aria-label', `${tamAd(k0)}: aile tablosu`);
    ciz('');
    return { kutu, ortala: () => {} };
  }

  // ---------------------------------------------------------------- herkes listesi
  /* Kişiler: en yaşlıdan gence, yukarıdan aşağıya açılır. Kişiye dokununca görünümde yeri gösterilir.
     "Çoklu seç" açıkken dokunulan kişiler işaretlenir ve aralarındaki akrabalık listenin altında yazılır. */
  function listeAc(acik) {
    const l = $('soy-liste');
    if (!acik && coklu) { coklu = false; secilenler = []; cokluIsaretle(); }
    l.classList.toggle('acik', acik);
    l.hidden = !acik;
    $('soy-herkes').setAttribute('aria-expanded', String(acik));
    if (!acik) { eksikGor = false; akrabaGor = false; suz = ''; yerGor = ''; }
    if (acik) { $('soy-ara').value = ''; listeCiz(); l.scrollTop = 0; }
  }
  function listeCiz() {
    const q = duz($('soy-ara').value);
    const eksikSayi = eksikler().length;
    if (!eksikGor) eksikTur = '';
    else if (!eksikSayi && !eksikTur) eksikGor = false;
    if (eksikTur && ![...K.values()].some(eksikUyar)) eksikTur = '';
    const liste = [...K.values()].filter((k) => (!q || duz(tamAd(k)).includes(q)) && (!eksikGor || eksikUyar(k)) && (!suz || suzgec(k))).sort(yasSirasi);
    const gorunen = new Set();
    { const b = $('soy-eksik'); b.hidden = !eksikSayi; b.textContent = 'Eksikler'; b.appendChild(el('i', '', String(eksikSayi))); b.setAttribute('aria-pressed', String(eksikGor)); b.setAttribute('aria-label', `Eksikler: bilgisi eksik ${eksikSayi} kişi`); }
    const kutu = $('soy-liste-ic');
    kutu.replaceChildren();
    $('soy-coklu').setAttribute('aria-pressed', String(coklu));
    $('soy-aile').setAttribute('aria-pressed', String(aileGor));
    /* 0.12.0: burada açıklama cümlesi yok; yalnız seçili süzgecin adı ya da eksik türleri (renkli düğmeler) durur */
    $('soy-liste-not').replaceChildren(); $('soy-liste-not').hidden = !suz && !eksikGor;
    if (eksikGor) eksikTurCiz();
    if (suz && !eksikGor) { const z = el('span', 'soy-suz'); $('soy-liste-not').appendChild(z); z.append(el('b', '', `${suzAd()}: ${liste.length}`), dugme('soy-suz-kaldir', 'Herkesi göster', () => { if (api) api.dokun(); suz = ''; listeCiz(); })); }
    /* sayı sütunları: Yaş · Ata (kendisinden sonra gelen çocuk, torun… toplamı) · Diğer (onların evlilikle gelen eşleri) */
    const satir = (k, i, sira, rol) => {
      gorunen.add(k.id);
      const secik = secilenler.includes(k.id), yas = yasi(k), sn = sonrakiler(k.id).toplam, kt = sn ? katilanlar(k.id).length : 0, eks = eksikGor ? tumEksik(k) : [];
      const b = dugme(`soy-satir${k.c ? ' c-' + k.c : ''}${k.vt ? ' vefat' : ''}${secik ? ' secik' : ''}`, '', () => { if (coklu) cokluDokun(k.id); else if (eksikGor) { eksikAkis = true; formAc({ tur: 'duzenle', kisi: k }); } else { listeAc(false); sec(k.id); } });
      if (coklu) b.setAttribute('aria-pressed', String(secik));
      b.setAttribute('aria-label', `${tamAd(k)}${rol ? ', ' + rol : ''}${yas != null && yas >= 0 ? ', ' + yas + ' yaşında' : ''}, kendisinden sonra Ata ${sn}, Diğer ${kt} kişi`);
      const y = el('span', 'soy-satir-yazi');
      const adi = el('b', '', tamAd(k));
      if (k.an) adi.appendChild(el('i', 'soy-eksik-im soy-an-etiket', 'anahtar'));
      y.append(adi, eksikGor ? el('small', 'soy-eksik-ne', eks.join(' · ')) : el('small', '', [rol, tarihYaz(k.dt), k.vt ? `Vefat ${tarihYaz(k.vt)}`.trim() : (k.il || k.yer)].filter(Boolean).join(' · ')));
      if (eks.length) b.setAttribute('aria-label', b.getAttribute('aria-label') + ', eksik: ' + eks.join(', '));
      /* v46: listede ad kısaltması yok; solda çekirdek ailenin rengi (fotoğraf varsa fotoğraf) durur */
      const iz2 = k.f ? rozet(k, 'kucuk') : el('i', 'soy-renk');
      if (!k.f && aileRengi(k.id)) iz2.style.setProperty('--c', aileRengi(k.id));
      if (coklu) b.appendChild(el('i', 'soy-kutucuk', secik ? '✓' : ''));
      else if (sira) b.appendChild(el('i', 'soy-sira', String(sira)));
      b.append(iz2, y, el('em', 'soy-yas' + (yas != null && yas >= 0 ? '' : ' bos'), yas != null && yas >= 0 ? String(yas) : '–'), el('em', 'soy-soyu' + (sn ? '' : ' bos'), sn ? String(sn) : '–'), el('em', 'soy-soyu diger' + (kt ? '' : ' bos'), kt ? String(kt) : '–'));
      b.style.setProperty('--n', String(Math.min(i, 16)));
      return b;
    };
    let adet = 0;
    if (aileGor && !eksikGor && !suz) {
      /* çekirdek aile kutuları: her aile kendi renginde bir çerçevede; kendi ailesini kuran çocuk iki kutuda da görünür */
      for (const a of aileler()) {
        const uyeler = [...a.buyukler, ...a.cocuk];
        if (q && !uyeler.some((k) => duz(tamAd(k)).includes(q))) continue;
        const kap = el('section', 'soy-aile'), bas = el('header', ''), erkek = a.buyukler.find((k) => k.c === 'e') || a.buyukler[0];
        kap.style.setProperty('--c', a.renk);
        const ad = a.buyukler.length > 1 || a.cocuk.length ? `${a.buyukler.map((k) => k.ad || tamAd(k)).join(' ve ')}${erkek.soyad ? ' ' + erkek.soyad : ''} ailesi` : tamAd(erkek);
        bas.append(el('b', '', ad), el('small', '', a.cocuk.length ? `${a.cocuk.length} Çocuk` : ''));
        kap.appendChild(bas);
        if (coklu && !akrabaGor) { const ids = uyeler.map((k) => k.id), hepsi = ids.every((id) => secilenler.includes(id)); bas.appendChild(dugme('soy-aile-isaret', hepsi ? 'İşaretleri kaldır' : 'Aileyi işaretle', () => { secilenler = hepsi ? secilenler.filter((id) => !ids.includes(id)) : [...new Set([...secilenler, ...ids])]; if (api) api.dokun(); listeCiz(); cokluIsaretle(); })); }
        for (const k of a.buyukler) kap.appendChild(satir(k, adet++, 0, a.cocuk.length ? (k.c === 'e' ? 'Baba' : k.c === 'k' ? 'Anne' : 'Eş') : (a.buyukler.length > 1 ? 'Eş' : '')));
        for (const k of a.cocuk) kap.appendChild(satir(k, adet++, 0, k.c === 'e' ? 'Oğlu' : k.c === 'k' ? 'Kızı' : 'Çocuğu'));
        kutu.appendChild(kap);
      }
    } else liste.forEach((k, i) => { kutu.appendChild(satir(k, i, i + 1, '')); adet++; });
    if (!adet) kutu.appendChild(el('p', 'soy-liste-bos', 'Eşleşen kişi yok.'));
    listede = [...gorunen];
    $('soy-liste').classList.toggle('eksik', eksikGor);
    $('soy-liste').classList.toggle('isaret', coklu);
    kunyeCiz(!q && !eksikGor && !coklu);
    iliskiCiz(); topluCiz();
  }
  /* çekirdek aileler: dal grupları (anne, baba) ve çocukları; en yaşlı aileden gence */
  let aileGor = false, eksikGor = false, kartTam = false;
  /* v49 · eksik bilgi: soyadı, doğum tarihi ya da cinsiyeti yazılmamış kişiler (hızlı girişle eklenenler böyle başlar) */
  const eksigi = (k) => [!k.soyad && 'soyadı', !k.dt && 'doğum tarihi', !cinsi(k) && 'cinsiyeti'].filter(Boolean);
  /* 0.12.0 · "Eksikler" düğmesi: kişide boş olan bütün bilgiler. Tablodaki nokta ve karttaki kutu yalnız temel üçüne bakar. */
  const EKSIK_TUR = [['Soyadı', (k) => !k.soyad], ['Cinsiyeti', (k) => !cinsi(k)], ['Doğum tarihi', (k) => !k.dt], ['Doğum yeri', (k) => !k.dy], ['Yaşadığı il', (k) => !k.vt && !k.il && !k.yer], ['İlçe', (k) => !k.vt && !!k.il && !k.ilce], ['Mahalle', (k) => !k.vt && !!k.ilce && !k.mah], ['Mezarı', (k) => !!k.vt && !k.mezar], ['Annesi', (k) => !K.has(k.anne)], ['Babası', (k) => !K.has(k.baba)]];
  let eksikTur = '';
  const tumEksik = (k) => EKSIK_TUR.filter(([, yok]) => yok(k)).map(([ad]) => ad);
  /* anne baba: soyun en başındakilerde her zaman boştur; yalnız kendi düğmesine basılınca sayılır */
  const kokEksik = (ad) => ad === 'Annesi' || ad === 'Babası';
  const eksikUyar = (k) => { const L = tumEksik(k); return eksikTur ? L.includes(eksikTur) : L.some((ad) => !kokEksik(ad)); };
  const eksikler = () => [...K.values()].filter((k) => tumEksik(k).some((ad) => !kokEksik(ad))).sort(yasSirasi);
  function eksikTurCiz() {
    const kutu = el('span', 'soy-eksik-tur'), H = [...K.values()].map(tumEksik);
    const sec1 = (ad, yazi, adet) => { const b = dugme('soy-et', yazi, () => { if (api) api.dokun(); eksikTur = eksikTur === ad ? '' : ad; listeCiz(); }); b.setAttribute('aria-pressed', String(eksikTur === ad)); b.appendChild(el('i', '', String(adet))); return b; };
    kutu.appendChild(sec1('', 'Hepsi', eksikler().length));
    for (const [ad] of EKSIK_TUR) { const n = H.filter((L) => L.includes(ad)).length; if (n) kutu.appendChild(sec1(ad, ad, n)); }
    $('soy-liste-not').appendChild(kutu);
  }
  function eksikAc() { if (!K.size) return; aileGor = false; coklu = false; secilenler = []; eksikGor = true; listeAc(true); cokluIsaretle(); }
  function aileler() {
    if (!A) return [];
    const { G, kopru } = A, L = [];
    for (const g of G) {
      const cocuk = [...new Set([...g.cocuk.map((c) => G[c].capa), ...kopru.filter((q) => q.kimden === g.no).map((q) => q.kisi)])].map((id) => K.get(id)).filter(Boolean).sort(yasSirasi);
      const buyukler = g.kisiler.map((id) => K.get(id)).filter(Boolean);
      if (!buyukler.length) continue;
      if (!cocuk.length && buyukler.length < 2 && (g.ust >= 0 || kopru.some((q) => q.kisi === g.capa))) continue; // yalnız bir ailenin çocuğu: ana babasının kutusunda görünür
      const r = RENK.get(g.capa), sonra = new Set();
      for (const b of buyukler) for (const kat of sonrakiler(b.id).kat) for (const x of kat) sonra.add(x.id);
      L.push({ buyukler, cocuk, renk: AILE_R[r && r.alt >= 0 ? r.alt : r && r.ust >= 0 ? r.ust : 0], sonra: sonra.size, yas: Math.min(...buyukler.map(dogumNo)) });
    }
    return L.sort((a, b) => a.yas - b.yas);
  }
  function cokluDokun(id) {
    const i = secilenler.indexOf(id);
    if (i >= 0) secilenler.splice(i, 1);
    else if (!akrabaGor || secilenler.length < 6) secilenler.push(id);
    else { api.bildir('Akrabalık en çok 6 kişi arasında gösterilir.'); return; }
    if (api) api.dokun();
    listeCiz(); cokluIsaretle();
    if (!akrabaGor) return;
    if (secilenler.length > 1) soyle(akrabaMetni()); else sesSus(); // seçilenlerin akrabalığı sesli söylenir (Ses açıksa)
  }
  function cokluIsaretle() {
    for (const b of $('soy-tablo-ic').querySelectorAll('.soy-hucre')) b.classList.toggle('coklu', secilenler.includes(b.dataset.id));
    $('soy-tablo').classList.toggle('coklu', secilenler.length > 0);
  }
  /* seçilen kişilerin ikişer ikişer akrabalığı: her iki yönden yazılır */
  function iliskiCiz() {
    const kutu = $('soy-iliski'), S = secilenler.map((id) => K.get(id)).filter(Boolean);
    kutu.replaceChildren();
    kutu.hidden = !coklu || !akrabaGor;
    if (kutu.hidden) return;
    kutu.appendChild(el('h4', '', S.length < 2 ? 'Akrabalık' : `Akrabalık · ${S.length} kişi`));
    if (S.length > 1 && SS) kutu.firstChild.appendChild(dugme('soy-dinle', 'Dinle', () => { if (sesKonusuyor()) sesSus(); else soyle(akrabaMetni(), true); }));
    if (S.length < 2) { kutu.appendChild(el('p', 'yok', S.length ? `${tamAd(S[0])} seçildi. Bir kişi daha seç.` : 'İki ya da daha çok kişi seç.')); return; }
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      const a = S[i], b = S[j], s1 = iliskiYaz(a, b), s2 = iliskiYaz(b, a), d = el('div', 'soy-cift');
      if (s1) d.appendChild(el('p', '', s1 + '.'));
      if (s2) d.appendChild(el('p', '', s2 + '.'));
      if (!s1 && !s2) d.appendChild(el('p', 'yok', `${tamAd(a)} ile ${tamAd(b)} arasında kayıtlı bir bağ bulunamadı.`));
      kutu.appendChild(d);
    }
  }
  function listeBasi() { const l = $('soy-liste'), u = l.querySelector('.soy-liste-ust'); l.scrollTop = Math.max(0, u.offsetTop - 10); }
  /* 0.11.0 · işaretleme çubuğu: kaç kişi işaretli, tümünü işaretle, akrabalıkları, toplu değişiklik */
  function topluCiz() {
    const kutu = $('soy-toplu'), n = secilenler.length;
    kutu.replaceChildren(); kutu.hidden = !coklu;
    if (!coklu) return;
    const tazele = () => { if (api) api.dokun(); listeCiz(); cokluIsaretle(); }, ust = el('div', 'soy-toplu-ust'), hepsi = listede.length > 0 && listede.every((id) => secilenler.includes(id));
    ust.appendChild(el('b', '', n ? `${n} kişi işaretli` : 'Kimse işaretli değil'));
    if (!akrabaGor && !hepsi && listede.length) ust.appendChild(dugme('soy-coklu', `Tümünü işaretle (${listede.length})`, () => { secilenler = [...new Set([...secilenler, ...listede])]; tazele(); }));
    if (n) ust.appendChild(dugme('soy-coklu', 'Temizle', () => { secilenler = []; sesSus(); tazele(); }));
    const alt = el('div', 'soy-toplu-alt'), b = dugme('soy-toplu-yap', 'Toplu değişiklik yap', topluAc), a = dugme('soy-coklu', 'Akrabalıkları', () => { akrabaGor = !akrabaGor; if (akrabaGor) soyle(akrabaMetni()); else sesSus(); tazele(); });
    b.disabled = !n; a.disabled = !akrabaGor && (n < 2 || n > 6); a.setAttribute('aria-pressed', String(akrabaGor));
    alt.append(b, a);
    kutu.append(ust, alt);
  }
  const TOPLU = ['il', 'ilce', 'mah', 'dy', 'is', 'soyad', 'mezar'];
  const isaretliler = () => secilenler.map((id) => K.get(id)).filter(Boolean).sort(yasSirasi);
  function topluAc() {
    const L = isaretliler();
    if (!L.length || !api.acik()) return;
    api.dokun(); sesSus();
    $('soy-t-kim').replaceChildren(el('b', '', `${L.length} kişi:`), ...L.slice(0, 8).map((k) => el('span', k.c ? 'c-' + k.c : '', tamAd(k))), ...(L.length > 8 ? [el('span', '', `+${L.length - 8} kişi`)] : []));
    const olmus = L.filter((k) => k.vt);
    $('soy-t-mezar-satir').hidden = !olmus.length;
    for (const a of TOPLU) {
      const g = $('soy-t-' + a), D = new Set((a === 'mezar' ? olmus : L).map((k) => (a === 'mah' ? mahSade(k.mah) : k[a]) || '')), tek = [...D][0];
      g.value = ''; g.placeholder = D.size > 1 ? 'Şimdi farklı farklı' : tek ? `Şimdi: ${tek}` : 'Şimdi boş';
    }
    $('soy-t-hata').textContent = '';
    ilceListele('soy-t-'); mahalleListele('soy-t-'); mezarListele(); topluOzet();
    $('dlg-soy-toplu').showModal();
  }
  function topluOku() {
    const v = {};
    for (const a of TOPLU) v[a] = str($('soy-t-' + a).value);
    v.mah = mahSade(v.mah);
    if (v.il && !v.ilce && /[,;/]/.test(v.il)) { const a = yerAyir(v.il); if (a && a.ilce) { v.il = a.il; v.ilce = a.ilce; } }
    return v;
  }
  /* bir kişinin yeni hâli: il değişince eski ilçe ve mahalle, ilçe değişince eski mahalle kalmaz (yanlış yer oluşmasın) */
  function topluKisi(k, v) {
    const y = { ...k };
    for (const a of ['dy', 'is', 'soyad']) if (v[a]) y[a] = v[a];
    if (v.mezar && k.vt) y.mezar = v.mezar;
    if (v.il || v.ilce || v.mah) {
      let il = v.il;
      if (!il && v.ilce) { const i = k.il ? yerBul('', k.il, v.ilce) : -1; if (!(i >= 0 && YERLER[i].ilce)) { const a = yerAyir(v.ilce); if (a && a.ilce && duz(a.ilce) === duz(v.ilce)) il = a.il; } }
      if (il && duz(il) !== duz(k.il)) { y.il = il; y.ilce = v.ilce; y.mah = v.mah; }
      else if (v.ilce && duz(v.ilce) !== duz(k.ilce)) { y.ilce = v.ilce; y.mah = v.mah; }
      else if (v.mah) y.mah = v.mah;
      y.yer = yerBirlestir(y.il, y.ilce);
    }
    return y;
  }
  const topluFark = (v) => isaretliler().map((k) => [k, topluKisi(k, v)]).filter(([k, y]) => kayit(k).notes !== kayit(y).notes);
  function topluOzet() {
    const v = topluOku(), n = $('soy-t-ozet'), dolu = Object.values(v).some(Boolean), F = dolu ? topluFark(v) : [], c = [];
    $('soy-t-uygula').disabled = !F.length;
    $('soy-t-uygula').textContent = F.length ? `${F.length} kişiye uygula` : 'Uygula';
    $('soy-t-hata').textContent = '';
    n.hidden = !dolu;
    if (!dolu) return;
    if (!F.length) c.push('İşaretli kişilerde bu bilgiler zaten yazılı; değişecek bir şey yok.');
    else {
      const ne = [[v.il, 'yaşadığı il'], [v.ilce, 'ilçe'], [v.mah && v.mah + ' Mah.', 'mahalle'], [v.dy, 'doğum yeri'], [v.is, 'mesleği'], [v.soyad, 'soyadı'], [v.mezar, 'mezarının yeri']].filter((x) => x[0]).map(([d, ad]) => `${ad} “${d}”`);
      c.push(`${F.length} kişinin kartında ${ne.join(', ')} olacak.`);
      if (!v.il) { const iller = new Set(F.filter(([k, y]) => duz(k.il) !== duz(y.il)).map(([, y]) => y.il)); if (iller.size) c.push(`Yaşadığı il de “${[...iller].join(', ')}” olacak.`); }
      const ezilen = F.filter(([k, y]) => TOPLU.some((a) => k[a] && y[a] && k[a] !== y[a])).length;
      if (ezilen) c.push(`${ezilen} kişide daha önce yazılmış bilgi değişecek.`);
      const silinen = F.filter(([k, y]) => (k.ilce && !y.ilce) || (k.mah && !y.mah)).length;
      if (silinen) c.push(`Yer değiştiği için ${silinen} kişide eski ilçe ya da mahalle silinecek.`);
      if (v.mezar && isaretliler().some((k) => !k.vt)) c.push('Mezar yeri yalnız vefat edenlere yazılır.');
    }
    n.textContent = c.join(' ');
  }
  async function topluUygula() {
    const F = topluFark(topluOku());
    if (!F.length || !api.acik()) return;
    api.dokun();
    $('soy-t-uygula').disabled = true; // iki kez basılmasın
    try {
      await api.topluYaz(F.map(([, y]) => kayit(y)));
      $('dlg-soy-toplu').close();
      coklu = false; secilenler = []; akrabaGor = false;
      yenile(); cokluIsaretle(); listeBasi();
      api.bildir(`${F.length} kişinin kartı değişti. Geri almak için: Ayarlar › Geçmiş.`, 5600);
    } catch { $('soy-t-hata').textContent = 'Kaydedilemedi.'; $('soy-t-uygula').disabled = false; }
  }
  /* 0.11.0 · aile künyesi: sayılar ve anlatım yalnız bu cihazdaki kayıtlardan hesaplanır. Yer sayıları hayattakiler
     içindir; yeri yazılmamış olan tahmin edilmez, ayrıca söylenir. */
  function yasadigi(k) {
    if (mahAnahtar(k.mah) === 'sambayat') return { adiyaman: true, key: 'y' + KOK, ad: YERLER[KOK].ad };
    const i = yerBul(k.yer, k.il, k.ilce);
    if (i == null) return null;
    if (i < 0) { const ad = k.il || k.yer; return { adiyaman: false, key: 'd' + duz(ad), ad, ilce: k.il ? k.ilce : '' }; }
    const y = YERLER[i];
    if (i === KOK || (y.ilce && y.ilI === IL_ADIYAMAN)) return { adiyaman: true, key: 'y' + i, ad: y.ad };
    if (i === IL_ADIYAMAN) return /merkez/.test(duz(k.yer)) ? { adiyaman: true, key: 'merkez', ad: 'Adıyaman merkez' } : { adiyaman: true, key: 'ilcesiz', ad: 'Adıyaman' };
    const ilI = y.ilce ? y.ilI : i;
    return { adiyaman: false, key: 'y' + ilI, ad: YERLER[ilI].ad, ilce: y.ilce ? y.ad : k.ilce };
  }
  function kunyeHesap() {
    const T = [...K.values()], sag = T.filter((k) => !k.vt), yasli = sag.filter((k) => yasi(k) != null && yasi(k) >= 0).sort(yasSirasi), yer = new Map();
    const s = { toplam: T.length, kadin: 0, erkek: 0, sag: sag.length, vefat: T.length - sag.length, ata: T.filter(atadan).length, yasli, yas: yasli.length ? Math.round(yasli.reduce((t, k) => t + yasi(k), 0) / yasli.length) : null, disari: 0, yersiz: 0 };
    for (const k of T) { const c = cinsi(k); if (c === 'k') s.kadin++; else if (c === 'e') s.erkek++; }
    for (const k of sag) {
      const y = yasadigi(k);
      if (!y) { s.yersiz++; continue; }
      if (!y.adiyaman) s.disari++;
      if (!yer.has(y.key)) yer.set(y.key, { ...y, adet: 0, alt: new Map() });
      const o = yer.get(y.key);
      o.adet++;
      if (!y.adiyaman && y.ilce) { const a = duz(y.ilce); if (!o.alt.has(a)) o.alt.set(a, { key: y.key + '/' + a, ad: y.ilce, adet: 0 }); o.alt.get(a).adet++; }
    }
    const L = [...yer.values()].sort((a, b) => b.adet - a.adet || a.ad.localeCompare(b.ad, 'tr')), kac = (key) => (yer.get(key) || { adet: 0 }).adet;
    s.sambayat = kac('y' + KOK); s.merkez = kac('merkez'); s.ilcesiz = kac('ilcesiz');
    s.ilceler = L.filter((y) => y.adiyaman && !['y' + KOK, 'merkez', 'ilcesiz'].includes(y.key));
    s.iller = L.filter((y) => !y.adiyaman);
    return s;
  }
  const SUZ_AD = { ata: 'Ata (soydan gelenler)', diger: 'Diğer (evlilikle gelenler)', kadin: 'Kadınlar', erkek: 'Erkekler', sag: 'Yaşayanlar', vefat: 'Vefat edenler', disari: 'Adıyaman dışında yaşayanlar', adiyaman: 'Adıyaman’da yaşayanlar', yersiz: 'Yaşadığı yer yazılmamış olanlar', merkez: 'Adıyaman merkezde yaşayanlar', ilcesiz: 'Adıyaman’da, ilçesi yazılmamış olanlar' };
  const suzgec = (k) => {
    if (suz === 'kadin' || suz === 'erkek') return cinsi(k) === suz[0];
    if (suz === 'ata' || suz === 'diger') return atadan(k) === (suz === 'ata');
    if (suz === 'vefat') return !!k.vt;
    if (k.vt) return false;
    if (suz === 'sag') return true;
    const y = yasadigi(k);
    return suz === 'yersiz' ? !y : suz === 'disari' ? !!y && !y.adiyaman : suz === 'adiyaman' ? !!y && y.adiyaman : !!y && (y.key === suz || (!!y.ilce && y.key + '/' + duz(y.ilce) === suz));
  };
  const suzAd = () => { if (SUZ_AD[suz]) return SUZ_AD[suz]; const y = [...K.values()].map(yasadigi).find((q) => q && (q.key === suz || (q.ilce && q.key + '/' + duz(q.ilce) === suz))); return y ? (y.key === suz ? `${de(y.ad)} yaşayanlar`.replace("'", '’') : `${y.ad}, ${y.ilce}`) : 'Seçilenler'; };
  const yerSay = (L) => { const a = L.map((y) => `${de(y.ad)} ${y.adet}`); return a.length > 1 ? a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1] : a[0]; };
  function kunyeCumleleri(s) {
    const c = [], bilinmeyen = s.toplam - s.kadin - s.erkek;
    c.push(`Ağacımızda ${s.toplam} kişi var: ${s.kadin} kadın, ${s.erkek} erkek${bilinmeyen ? `; ${bilinmeyen} kişinin cinsiyeti yazılmamış` : ''}.`);
    if (s.ata < s.toplam) c.push(`Ata soyundan ${s.ata} kişi, evlilikle gelen Diğer ${s.toplam - s.ata} kişi var.`);
    c.push(s.vefat ? `${s.sag} kişi hayatta; vefat eden ${s.vefat} yakınımızı rahmetle anıyoruz.` : 'Çok şükür hepimiz hayattayız.');
    if (s.yas != null) {
      c.push(`Yaşayanların yaş ortalaması ${s.yas}${s.yasli.length < s.sag ? ` (yaşı bilinen ${s.yasli.length} kişiye göre)` : ''}.`);
      if (s.yasli.length > 1) { const a = s.yasli[0], z = s.yasli[s.yasli.length - 1]; c.push(`En büyüğümüz ${yasi(a)} yaşındaki ${tamAd(a)}, en küçüğümüz ${yasi(z) ? `${yasi(z)} yaşındaki` : 'daha bir yaşını doldurmamış olan'} ${tamAd(z)}.`); }
    }
    if (s.sag > s.yersiz) {
      c.push(s.sambayat ? `Ata ocağımız Şambayat'ta ${s.sambayat} kişi yaşıyor.` : "Ata ocağımız Şambayat'ta yaşadığı yazılı kimse yok.");
      const ic = [...(s.merkez ? [{ ad: 'Adıyaman merkez', adet: s.merkez }] : []), ...s.ilceler];
      if (ic.length) c.push(`${ic.map((y) => `${y.ad === 'Adıyaman merkez' ? 'Adıyaman merkezde' : de(y.ad)} ${y.adet}`).join(', ')} kişi var.`);
      if (s.ilcesiz) c.push(`Adıyaman'da yaşayan ${s.ilcesiz} kişinin ilçesi yazılmamış.`);
      if (s.disari) { const b = s.iller.slice(0, 4), o = s.iller.slice(4).reduce((t, y) => t + y.adet, 0); c.push(`${s.disari} kişi Adıyaman dışında yaşıyor: ${o ? `${b.map((y) => `${de(y.ad)} ${y.adet}`).join(', ')}, öteki yerlerde ${o} kişi` : `${yerSay(b)} kişi`}.`); }
      else c.push('Adıyaman dışında yaşadığı yazılı kimse yok.');
    }
    if (s.yersiz) c.push(`${s.yersiz} kişinin yaşadığı yer henüz yazılmamış.`);
    return c;
  }
  let kunyeAcik = true, yerGor = ''; // yerGor: '' · 'ic' (Adıyaman) · 'dis' (dışında)
  try { if (localStorage.getItem('soyagacim-kunye') === '0') kunyeAcik = false; } catch { /* okunamıyor */ }
  function kunyeCiz(goster) {
    const kutu = $('soy-kunye');
    kutu.replaceChildren(); kutu.hidden = !goster || !K.size;
    if (kutu.hidden) return;
    const s = kunyeHesap(), C = kunyeCumleleri(s), bas = el('div', 'soy-kunye-bas');
    const ac = dugme('soy-kunye-ac', 'Ailemizin künyesi', () => { if (api) api.dokun(); kunyeAcik = !kunyeAcik; try { localStorage.setItem('soyagacim-kunye', kunyeAcik ? '1' : '0'); } catch { /* saklanamıyor */ } kunyeCiz(true); });
    ac.setAttribute('aria-expanded', String(kunyeAcik));
    bas.appendChild(ac);
    if (SS) bas.appendChild(dugme('soy-dinle', 'Dinle', () => { if (api) api.dokun(); if (sesKonusuyor()) sesSus(); else soyle(['Ailemizin künyesi.', ...C], true); }));
    kutu.appendChild(bas);
    if (!kunyeAcik) { kutu.appendChild(el('p', 'soy-kunye-kisa', `${s.toplam} kişi · Ata ${s.ata}, Diğer ${s.toplam - s.ata} · ${s.kadin} kadın, ${s.erkek} erkek · ${s.sag} yaşayan, ${s.vefat} vefat eden`)); return; }
    const hazirla = (b, anahtar, adet) => { b.disabled = !adet; b.setAttribute('aria-pressed', String(suz === anahtar)); return b; };
    const suzYap = (anahtar) => () => { if (api) api.dokun(); suz = suz === anahtar ? '' : anahtar; if (suz) aileGor = false; listeCiz(); if (suz) listeBasi(); };
    const karo = (sinif, adet, ad, anahtar) => { const b = anahtar ? hazirla(dugme('soy-karo ' + sinif, '', suzYap(anahtar)), anahtar, adet) : el('div', 'soy-karo ' + sinif); b.append(el('b', '', adet == null ? '–' : String(adet)), el('span', '', ad)); return b; };
    const g = el('div', 'soy-karolar');
    g.append(karo('toplam', s.toplam, 'Kişi'), karo('ata', s.ata, 'Ata', 'ata'), karo('diger', s.toplam - s.ata, 'Diğer', 'diger'), karo('kadin', s.kadin, 'Kadın', 'kadin'), karo('erkek', s.erkek, 'Erkek', 'erkek'), karo('yas', s.yas, 'Yaş ortalaması'), karo('sag', s.sag, 'Yaşayan', 'sag'), karo('vefat', s.vefat, 'Vefat eden', 'vefat'));
    /* 0.12.0 · en büyükler: dokununca kişinin yeri gösterilir */
    const enb = el('div', 'soy-enb');
    const enBuyuk = (sinif, ad, k) => { if (!k) return; const b = dugme('soy-enb-k ' + sinif, '', () => { if (api) api.dokun(); listeAc(false); sec(k.id); }), y = el('span', 'yazi'); y.append(el('small', '', ad), el('b', '', tamAd(k))); b.append(y, el('i', '', String(yasi(k)))); b.setAttribute('aria-label', `${ad}: ${tamAd(k)}, ${yasi(k)} yaşında`); enb.appendChild(b); };
    enBuyuk('hepsi', 'En büyüğümüz', s.yasli[0]);
    enBuyuk('erkek', 'Erkeklerde en büyük', s.yasli.find((k) => cinsi(k) === 'e'));
    enBuyuk('kadin', 'Kadınlarda en büyük', s.yasli.find((k) => cinsi(k) === 'k'));
    /* 0.12.0 · iki yer düğmesi; dokunulanın altında yerler açılır, il satırında ilçeleri durur */
    const yd = el('div', 'soy-yd'), ic = s.sag - s.disari - s.yersiz;
    const yerAc = (ad, yazi, adet) => { const b = dugme('soy-yd-k ' + ad, yazi, () => { if (api) api.dokun(); yerGor = yerGor === ad ? '' : ad; suz = ''; listeCiz(); }); b.disabled = !adet; b.setAttribute('aria-expanded', String(yerGor === ad)); b.appendChild(el('b', '', String(adet))); return b; };
    yd.append(yerAc('ic', 'Adıyaman', ic), yerAc('dis', 'Adıyaman dışında', s.disari));
    const yerDugmesi = (sinif, key, ad, adet) => { const b = hazirla(dugme('soy-yc ' + sinif, ad, suzYap(key)), key, adet); b.appendChild(el('b', '', String(adet))); return b; };
    kutu.append(g, enb, yd);
    if (yerGor === 'ic' ? !ic : !s.disari) return;
    if (!yerGor) return;
    const yl = el('div', 'soy-yl ' + yerGor), eb = s.yasli.find((k) => { const y = yasadigi(k); return !!y && y.adiyaman === (yerGor === 'ic'); });
    if (yerGor === 'ic') {
      const sat = el('div', 'soy-yl-s');
      if (s.sambayat) sat.appendChild(yerDugmesi('kok', 'y' + KOK, 'Şambayat', s.sambayat));
      if (s.merkez) sat.appendChild(yerDugmesi('il', 'merkez', 'Merkez', s.merkez));
      for (const y of s.ilceler) sat.appendChild(yerDugmesi('il', y.key, y.ad, y.adet));
      if (s.ilcesiz) sat.appendChild(yerDugmesi('yok', 'ilcesiz', 'İlçesi yazılmamış', s.ilcesiz));
      yl.appendChild(sat);
    } else for (const y of s.iller) {
      const sat = el('div', 'soy-yl-s');
      sat.appendChild(yerDugmesi('il', y.key, y.ad, y.adet));
      for (const a of [...y.alt.values()].sort((p, q) => q.adet - p.adet || p.ad.localeCompare(q.ad, 'tr'))) sat.appendChild(yerDugmesi('ilce', a.key, a.ad, a.adet));
      yl.appendChild(sat);
    }
    kutu.appendChild(yl);
    if (eb) { const e2 = el('div', 'soy-enb'); const b = dugme('soy-enb-k yer', '', () => { if (api) api.dokun(); listeAc(false); sec(eb.id); }), y = el('span', 'yazi'); y.append(el('small', '', yerGor === 'ic' ? 'Adıyaman’da en büyük' : 'Adıyaman dışında en büyük'), el('b', '', tamAd(eb))); b.append(y, el('i', '', String(yasi(eb)))); e2.appendChild(b); yl.appendChild(e2); }
  }
  /* Bayat damgasının sağ altındaki küçük rakam: ağaçtaki kişi sayısı (yalnız giriş yapılmışken) */
  function rozetYaz() {
    const r = $('soy-ac-adet');
    if (!r) return;
    let n = 0;
    if (api && api.acik()) for (const e of api.kayitlar()) if (typeof e.notes === 'string' && e.notes.startsWith('{"sy":1')) n++;
    r.textContent = n ? String(n) : '';
    $('soy-ac').setAttribute('aria-label', n ? `Soyağacını aç: ${n} kişi` : 'Soyağacını aç');
  }

  // ---------------------------------------------------------------- ses (v46)
  /* Konuşma, cihazın kendi (çevrimdışı) Türkçe sesiyle yapılır: adlar ve tarihler cihazdan dışarı çıkmaz; yalnız internet
     üzerinden çalışan sesler kullanılmaz. Harita yolculuğundaki hafif rüzgâr ve varış çıngırağı tarayıcıda üretilir,
     ses dosyası yoktur. "Ses" düğmesi kapalıyken yalnız kişi kartındaki "Dinle" konuşur. */
  const SS = window.speechSynthesis || null;
  let sesAcik = true, AC = null, ruzgar = null;
  try { if (localStorage.getItem('soyagacim-ses') === '0') sesAcik = false; } catch { /* okunamıyor */ }
  let sesTut = []; // okunan cümleler: bitiş haberi gelene kadar elde tutulur
  function soyle(metin, zorla, bitince) {
    if (!SS || !metin || (!sesAcik && !zorla)) return false;
    /* v47: cihazda birden çok yerel Türkçe ses varsa en iyisi seçilir (gelişmiş / doğal sesler öne alınır);
       metin cümle cümle okunur: aralarda kısa bir nefes olur, uzun metin yarıda kesilmez */
    const hepsi = SS.getVoices(), tr = hepsi.filter((x) => /^tr([-_]|$)/i.test(x.lang));
    const puan = (x) => (/enhanced|premium|geli[sş]mi[sş]|natural|neural|do[gğ]al/i.test(x.name) ? 4 : 0) + (/google|microsoft|apple|siri/i.test(x.name) ? 1 : 0) + (x.default ? 0.5 : 0) - (/compact|eloquence|espeak/i.test(x.name) ? 3 : 0);
    const ses = tr.filter((x) => x.localService).sort((a, b) => puan(b) - puan(a))[0] || null;
    if (hepsi.length && !ses) {
      if (zorla && api) api.bildir(tr.length ? 'Bu cihazdaki Türkçe ses internet üzerinden çalışıyor; adlar dışarı gitmesin diye kullanılmıyor.' : 'Bu cihazda Türkçe ses yüklü değil.');
      return false;
    }
    SS.cancel();
    const L = Array.isArray(metin) ? metin : (metin.match(/[^.!?…]+[.!?…]*/g) || [metin]);
    sesTut = [];
    for (const s of L) {
      const c = String(s).trim();
      if (!c) continue;
      const u = new SpeechSynthesisUtterance(c);
      u.lang = 'tr-TR'; u.rate = 0.92; u.pitch = 1;
      if (ses) u.voice = ses;
      sesTut.push(u);
    }
    if (bitince && sesTut.length) { const son = sesTut[sesTut.length - 1]; son.onend = bitince; son.onerror = bitince; }
    for (const u of sesTut) SS.speak(u);
    return sesTut.length > 0;
  }
  const sesKonusuyor = () => !!SS && (SS.speaking || SS.pending);
  function sesSus() { if (SS) SS.cancel(); }
  const adlar = (L) => { const a = L.map(tamAd); return a.length > 1 ? a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1] : a[0]; };
  /* v47 · anlatım: kişinin kısa yaşam öyküsü, Türkçe eklerle kurulur ("1987'de", "Gaziantep'te", "İzmir'in Bornova
     ilçesinde"). Yaşayan için şimdiki zaman ("yaşıyor", "evli"), vefat eden için geçmiş zaman ("yaşadı", "evliydi")
     kullanılır; yazılan not öykünün sonuna eklenir. */
  const SERT = /[fstkçşhp]$/, kucuk = (s) => s.toLocaleLowerCase('tr'), kalin = (s) => 'aıou'.includes(sonUnlu(s));
  const BIRLER = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const sayiSonu = (n) => (n % 10 ? BIRLER[n % 10] : n % 100 ? ONLAR[(n % 100) / 10] : n % 1000 ? 'yüz' : n ? 'bin' : 'sıfır');
  /* ekin uyacağı söyleniş: sonu rakamsa rakamın okunuşu ("1987" → "yedi"), değilse sözün kendisi */
  const okunus = (s) => { const m = /(\d+)\s*$/.exec(s); return kucuk(m ? sayiSonu(+m[1]) : s.trim()); };
  const TAMLAMA = /(başı|ağzı|pınarı|ovası|kalesi|hisarı|köprüsü|dağı|mezarlığı|kabristanı|köyü|mahallesi|kocaeli|kırklareli)$/; // "Gölbaşı'nda", "Kocaeli'nde"
  const de = (s) => { const o = okunus(s), n = TAMLAMA.test(o); return `${s.trim()}'${n ? 'n' : ''}${!n && SERT.test(o) ? 't' : 'd'}${kalin(o) ? 'a' : 'e'}`; };
  const nin = (s) => { const o = okunus(s); return `${s.trim()}'${unluyleBiter(o) ? 'n' : ''}${unlu4(o)}n`; };
  const idi = (s) => { const o = kucuk(s.trim()); return s.trim() + (unluyleBiter(o) ? 'y' : '') + (SERT.test(o) ? 't' : 'd') + unlu4(o); };
  const tarihDe = (s) => (gun(s) ? de(tarihSoz(s)) : yil(s) ? `${yil(s)} yılında` : '');
  const yerDe = (il, ilce, mah) => (mah ? `${il && ilce ? `${nin(il)} ${ilce.trim()} ilçesi` : il || ilce}, ${mahSade(mah)} mahallesinde` : il && ilce ? `${nin(il)} ${ilce.trim()} ilçesinde` : de(il || ilce));
  const kisaAdlar = (L) => { const a = L.map((x) => x.ad || tamAd(x)); return a.length > 1 ? a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1] : a[0]; };
  function kisiCumleleri(k) {
    const c = [], y = yakinlik(k), yas = yasi(k), yasVar = yas != null && yas >= 0, an = K.get(k.anne), ba = K.get(k.baba), es = esler(k), co = cocuklar(k.id), sn = sonrakiler(k.id), oldu = !!k.vt;
    c.push(y && y !== 'Ben' ? `${tamAd(k)}, ${kucuk(y)}.` : `${tamAd(k)}.`);
    const dogum = [tarihDe(k.dt), k.dy ? de(k.dy) : ''].filter(Boolean).join(' ');
    if (dogum) c.push(`${dogum} doğdu.`);
    const vefat = () => { const v = [tarihDe(k.vt), yasVar ? `${yas} yaşında` : ''].filter(Boolean).join(', '); c.push(v ? `${v} vefat etti.` : 'Vefat etti.'); }; // önce yaşadığı yer, sonra vefatı ve mezarı
    if (!oldu && yasVar) c.push(`Şimdi ${yas} yaşında.`);
    if (k.il || k.ilce) c.push(oldu ? (k.il && !k.ilce && k.dy && duz(k.dy) === duz(k.il) ? `Ömrünü ${de(k.il)} geçirdi.` : `${yerDe(k.il, k.ilce, k.mah)} yaşadı.`) : `${yerDe(k.il, k.ilce, k.mah)} yaşıyor.`);
    if (oldu) vefat();
    if (oldu && k.mezar) c.push(`Mezarı ${de(k.mezar)}.`);
    if (k.is) { const is = /^.[a-zçğıöşü]/.test(k.is) ? kucuk(k.is.charAt(0)) + k.is.slice(1) : k.is; c.push(oldu ? `Mesleği ${idi(is)}.` : `Mesleği ${is.trim()}.`); }
    if (an && ba) c.push(`Annesi ${tamAd(an)}, babası ${tamAd(ba)}.`); else if (an) c.push(`Annesi ${tamAd(an)}.`); else if (ba) c.push(`Babası ${tamAd(ba)}.`);
    if (es.length > 1) c.push(`Eşleri ${adlar(es)}.`);
    else if (es.length) c.push(oldu ? `${tamAd(es[0])} ile evliydi.` : es[0].vt ? `Eşi ${tamAd(es[0])} vefat etti.` : `${tamAd(es[0])} ile evli.`);
    if (co.length) c.push(`${co.length} çocuğu ${oldu ? 'oldu' : 'var'}: ${kisaAdlar(co)}.`);
    if (sn.kat.length > 1) c.push(oldu ? `Ardında ${sn.toplam} kişilik bir soy bıraktı: ${sonraOzet(sn)}.` : `Soyundan toplam ${sn.toplam} kişi geliyor: ${sonraOzet(sn)}.`);
    if (k.not) { const n = k.not.replace(/\s+/g, ' ').trim(); c.push(`Hakkında yazılan not: ${n}${/[.!?…]$/.test(n) ? '' : '.'}`); }
    return c;
  }
  const kisiMetni = (k) => kisiCumleleri(k).join(' ');
  function kisiOku(k) { if (api) api.dokun(); if (!SS) { if (api) api.bildir('Bu cihaz sesli okumayı desteklemiyor.'); return; } soyle(kisiCumleleri(k), true); }
  /* çoklu seçimde: seçilenlerin akrabalığı sesli söylenir (üç kişiye kadar iki yönden, daha çoğunda tek yönden) */
  function akrabaMetni() {
    const S = secilenler.map((id) => K.get(id)).filter(Boolean), c = [];
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      const s1 = iliskiYaz(S[i], S[j]), s2 = S.length <= 3 ? iliskiYaz(S[j], S[i]) : '';
      if (s1) c.push(s1 + '.');
      if (s2) c.push(s2 + '.');
      if (!s1 && !s2) c.push(`${tamAd(S[i])} ile ${tamAd(S[j])} arasında kayıtlı bir bağ yok.`);
    }
    return c.join(' ').replace(/’/g, "'");
  }
  function sesBagi() { if (AC) return AC; const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { AC = new C(); } catch { AC = null; } return AC; }
  function cin(a, notalar, guc) {
    notalar.forEach((hz, i) => {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * 0.17;
      o.type = 'sine'; o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(guc, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 1.4);
    });
  }
  /* yolculuk sesi: yol boyunca hafif bir rüzgâr; başlarken tek, varınca iki notalık çıngırak */
  function sesYol(basla) {
    if (ruzgar && AC) { const r = ruzgar; ruzgar = null; try { r.g.gain.cancelScheduledValues(AC.currentTime); r.g.gain.setTargetAtTime(0.0001, AC.currentTime, 0.25); r.src.stop(AC.currentTime + 1.4); } catch { /* zaten durmuş */ } }
    if (!basla || !sesAcik) return;
    const a = sesBagi();
    if (!a) return;
    try {
      if (a.state === 'suspended') a.resume().catch(() => {});
      const n = a.sampleRate * 2, tampon = a.createBuffer(1, n, a.sampleRate), d = tampon.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = tampon; src.loop = true; f.type = 'bandpass'; f.frequency.value = 480; f.Q.value = 0.7;
      g.gain.value = 0.0001; g.gain.setTargetAtTime(0.03, a.currentTime, 0.9);
      f.frequency.setTargetAtTime(880, a.currentTime + 1, 3);
      src.connect(f); f.connect(g); g.connect(a.destination); src.start();
      ruzgar = { src, g };
      cin(a, [293.66], 0.05);
    } catch { ruzgar = null; }
  }
  function sesVaris(k) {
    if (!sesAcik || !k) return;
    const a = sesBagi();
    if (a) { try { cin(a, [587.33, 880], 0.06); } catch { /* ses verilemedi */ } }
    setTimeout(() => { if (secili === k.id && K.has(k.id)) soyle([tamAd(k) + '.', [k.dy ? `${de(k.dy)} doğdu` : '', k.il || k.ilce ? `${yerDe(k.il, k.ilce, k.mah)} ${k.vt ? 'yaşadı' : 'yaşıyor'}` : '', k.vt && k.mezar ? `mezarı ${de(k.mezar)}` : ''].filter(Boolean).join(', ') + '.'].filter((x) => x.length > 1)); }, 600);
  }
  function sesKapat() { sesSus(); sesYol(false); hkKayitSus(); hkTampon.clear(); if (AC) { try { AC.close(); } catch { /* kapalı */ } AC = null; } }

  // ---------------------------------------------------------------- kişi formu
  let form = null, eksikAkis = false; // { tur, kisi (ilgili kişi), f (fotoğraf), id (düzenlenen) } · eksikAkis: kayıttan sonra eksikler listesine dönülür
  const BASLIK = { ben: 'Önce kendini ekle', anne: 'Annesini ekle', baba: 'Babasını ekle', es: 'Eşini ekle', cocuk: 'Çocuğunu ekle', kardes: 'Kardeşini ekle' };
  /* 0.14.0 · formu koruma, yarım kalan yazı ve klavye */
  const FALAN = ['soy-f-ad', 'soy-f-soyad', 'soy-f-dt', 'soy-f-dy', 'soy-f-vt', 'soy-f-il', 'soy-f-ilce', 'soy-f-mah', 'soy-f-mezar', 'soy-f-not', 'soy-f-is', 'soy-f-diger'];
  const formHal = () => ({ alan: FALAN.map((id) => $(id).value), c: (document.querySelector('input[name="soy-f-c"]:checked') || {}).value || '', f: form ? form.f : '' });
  const formKirli = () => !!form && form.ilk != null && JSON.stringify(formHal()) !== form.ilk;
  function koru(d, dolu, adim) {
    let uyari = -1e9, yeniden = false;
    const not = (y) => { if (api) api.bildir(y, 5200); }, tut = (e) => { if (e.cancelable) e.preventDefault(); else yeniden = true; };
    d.addEventListener('cancel', (e) => {
      if (e.target !== d) return; // fotoğraf seçmekten vazgeçmek de bu olayı yollar
      if (adim && adim()) { tut(e); return; }
      if (dolu()) { tut(e); not('Yazdıkların duruyor. Bitirince kaydet; kaydetmeden çıkmak için yukarıdaki Geri düğmesine dokun.'); }
    });
    for (const ad of ['geri', 'kapat']) d.addEventListener(ad, (e) => {
      if (e.defaultPrevented || !dolu() || performance.now() - uyari < 7000) return;
      uyari = performance.now(); e.preventDefault();
      not('Yazdıkların henüz kaydedilmedi. Kaydetmeden çıkmak için bir kez daha dokun.');
    });
    d.addEventListener('close', (e) => {
      uyari = -1e9;
      if (!yeniden) return;
      yeniden = false; e.stopImmediatePropagation(); // tarayıcı kapanmayı durdurtmadıysa pencere yazılanlarla yeniden açılır
      try { d.showModal(); not('Yazdıkların duruyor. Bitirince kaydet; kaydetmeden çıkmak için yukarıdaki Geri düğmesine dokun.'); } catch { /* açılamadı */ }
    });
  }
  /* telefon klavyesindeki "git / enter" formu kaydedip kapatmaz: sıradaki alana geçer, son alanda klavyeyi kapatır */
  function enterBagla(f, son) {
    for (const i of f.querySelectorAll('input[type="text"]')) i.enterKeyHint = 'next';
    f.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing || e.target.tagName !== 'INPUT') return;
      e.preventDefault();
      if (e.target.type !== 'text') return;
      const L = [...f.querySelectorAll('input[type="text"], textarea, select')].filter((x) => x.offsetParent), s = L[L.indexOf(e.target) + 1];
      if (s) s.focus(); else { e.target.blur(); if (son) son(); }
    });
  }
  /* yarım kalan yazı cihaz anahtarıyla şifreli saklanır; kaydedince ya da formdan çıkınca silinir. Telefon uygulamayı
     kapatırsa ağaç yeniden açılınca form kaldığı yerden gelir. */
  let taslakZ = 0, taslakVar = false;
  function taslakYaz(hemen) {
    clearTimeout(taslakZ);
    if (!api || !api.acik()) return;
    if (!hemen) { taslakZ = setTimeout(() => taslakYaz(true), 400); return; }
    let t = null;
    if ($('dlg-soy-kisi').open && formKirli()) t = { tur: 'kisi', form: { tur: form.tur, kisi: form.kisi, id: form.id }, hal: formHal(), eksik: eksikAkis };
    else if ($('dlg-soy-hizli').open && (str($('soy-h-ad').value) || str($('soy-h-soyad').value))) t = { tur: 'hizli', ad: $('soy-h-ad').value, soyad: $('soy-h-soyad').value, kim: $('soy-h-kim').value, HZ, hzKim };
    if (t) { taslakVar = true; api.taslakYaz({ ...t, z: Date.now() }); } else taslakSil();
  }
  function taslakSil() { clearTimeout(taslakZ); if (taslakVar && api) { taslakVar = false; api.taslakYaz(null); } }
  async function taslakAc() {
    const t = await api.taslakOku();
    if (!t || !$('dlg-soy').open || ortulu()) return;
    taslakVar = true;
    if (Date.now() - t.z > 7 * 864e5) { taslakSil(); return; }
    if (t.tur === 'hizli' && K.size) {
      hizliAc();
      $('soy-h-ad').value = t.ad; $('soy-h-soyad').value = t.soyad; $('soy-h-kim').value = K.has(t.kim) ? t.kim : '';
      HZ = t.HZ; hzKim = t.hzKim; hizliCiz();
    } else if (t.tur === 'kisi' && (t.form.tur === 'ben' ? !K.size : K.has(t.form.kisi))) {
      if (t.eksik) eksikAc();
      formAc({ tur: t.form.tur, kisi: K.get(t.form.kisi) });
      if (!$('dlg-soy-kisi').open) { taslakSil(); return; }
      eksikAkis = !!t.eksik; form.f = t.hal.f;
      FALAN.forEach((id, i) => { $(id).value = t.hal.alan[i]; });
      for (const r of document.querySelectorAll('input[name="soy-f-c"]')) r.checked = r.value === t.hal.c;
      mezarSatiri(); ilceListele(); mahalleListele(); soyadNotYaz(); fotoGoster();
    } else { taslakSil(); return; }
    api.bildir('Yarım kalan yazdıkların geri geldi.', 4600);
  }
  function formAc(o) {
    if (!api.acik()) return;
    const k = o.kisi || null;
    if (o.tur === 'kardes' && !k.anne && !k.baba) { api.bildir('Kardeş eklemek için önce annesini ya da babasını ekle.'); return; }
    form = { tur: o.tur, kisi: k ? k.id : '', f: o.tur === 'duzenle' ? k.f : '', id: o.tur === 'duzenle' ? k.id : '' };
    const d = o.tur === 'duzenle' ? k : { ad: '', soyad: o.tur === 'cocuk' || o.tur === 'kardes' || o.tur === 'baba' ? k.soyad : '', c: o.tur === 'anne' ? 'k' : o.tur === 'baba' ? 'e' : o.tur === 'es' ? (k.c === 'e' ? 'k' : k.c === 'k' ? 'e' : '') : '', dt: '', dy: '', vt: '', yer: '', il: '', ilce: '', not: '', is: '' };
    $('soy-form-baslik').textContent = o.tur === 'duzenle' ? `${tamAd(k)} · düzenle` : o.tur === 'ben' ? BASLIK.ben : `${tamAd(k)}: ${BASLIK[o.tur]}`;
    $('soy-f-ad').value = d.ad; $('soy-f-soyad').value = d.soyad; $('soy-f-dt').value = tarihYaz(d.dt); $('soy-f-dy').value = d.dy; $('soy-f-vt').value = tarihYaz(d.vt); $('soy-f-il').value = d.il || ''; $('soy-f-ilce').value = d.ilce || ''; $('soy-f-mah').value = mahSade(d.mah); $('soy-f-mezar').value = d.mezar || ''; mezarSatiri(); mezarListele(); ilceListele(); mahalleListele(); $('soy-f-not').value = d.not || ''; $('soy-f-is').value = d.is;
    for (const r of document.querySelectorAll('input[name="soy-f-c"]')) r.checked = r.value === d.c;
    /* çocuk eklerken, birden çok eş varsa öbür ebeveyn sorulur */
    const es = o.tur === 'cocuk' ? esler(k) : [];
    $('soy-f-diger-satir').hidden = es.length < 2;
    $('soy-f-diger').replaceChildren(...es.map((e) => { const s = el('option', '', tamAd(e)); s.value = e.id; return s; }));
    $('soy-sil').hidden = o.tur !== 'duzenle';
    $('soy-sil').textContent = 'Kişiyi sil'; $('soy-sil').dataset.onay = '';
    $('soy-form-hata').textContent = '';
    soyadNotYaz();
    fotoGoster();
    form.ilk = JSON.stringify(formHal());
    $('dlg-soy-kisi').showModal();
    $('soy-f-ad').focus();
  }
  /* 0.11.0: mezar yeri yalnız vefat tarihi yazılınca sorulur; öneriler ailedeki mezar ve doğum yerleri */
  function mezarSatiri() { $('soy-f-mezar-satir').hidden = !str($('soy-f-vt').value); }
  function mezarListele() {
    const S = new Set(['Şambayat']);
    for (const k of K.values()) for (const x of [k.mezar, k.dy]) if (x) S.add(x);
    $('soy-mezarlar').replaceChildren(...[...S].map((ad) => { const o = el('option'); o.value = ad; return o; }));
  }
  /* 0.6.0: düzenlerken soyadı değişince, kaydetmeden önce kimlerin soyadının da değişeceği yazılır */
  function soyadNotYaz() {
    const n = $('soy-f-soyad-not'), k = form && form.tur === 'duzenle' ? K.get(form.id) : null;
    const L = k ? soyadYay(k, str($('soy-f-soyad').value), (document.querySelector('input[name="soy-f-c"]:checked') || {}).value || '') : [];
    n.hidden = !L.length;
    n.textContent = L.length ? `Kaydedince erkek soyundan gelenlerin ve aynı soyadını taşıyan eşlerinin soyadı da “${str($('soy-f-soyad').value)}” olur (${L.length} kişi): ${L.slice(0, 6).map((x) => x.ad || tamAd(x)).join(', ')}${L.length > 6 ? ` ve ${L.length - 6} kişi daha` : ''}. Başka soyadı yazılmış olanlara dokunulmaz.` : '';
  }
  function fotoGoster() {
    const kutu = $('soy-foto-on');
    kutu.replaceChildren();
    if (form && form.f) { const i = el('img'); i.src = form.f; i.alt = 'Seçilen fotoğraf'; kutu.appendChild(i); }
    $('soy-foto-sil').hidden = !(form && form.f);
    $('soy-foto-sec').textContent = form && form.f ? 'Fotoğrafı değiştir' : 'Fotoğraf seç';
  }
  /* fotoğraf 256 × 256 kareye küçültülür (ortadan kırpılır): kayıt küçük kalır, eşitlemeyi yormaz */
  async function fotoSecildi(e) {
    const dosya = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!dosya || !form) return;
    try {
      const bmp = await createImageBitmap(dosya);
      const t = document.createElement('canvas'), kenar = Math.min(bmp.width, bmp.height);
      t.width = 256; t.height = 256;
      t.getContext('2d').drawImage(bmp, (bmp.width - kenar) / 2, (bmp.height - kenar) / 2, kenar, kenar, 0, 0, 256, 256);
      if (bmp.close) bmp.close();
      form.f = t.toDataURL('image/jpeg', 0.8);
      fotoGoster(); taslakYaz();
    } catch { $('soy-form-hata').textContent = 'Bu dosya fotoğraf olarak açılamadı.'; }
  }
  async function kaydet(hizlidan) { // hizlidan: Hızlı giriş açık kalır; arkadaki ağaç pencere kapanınca bir kez yenilenir
    if (!form || !api.acik()) return;
    api.dokun();
    const al = (id) => str($(id).value);
    const cins = (document.querySelector('input[name="soy-f-c"]:checked') || {}).value || '';
    tarihBicimle($('soy-f-dt'), true); tarihBicimle($('soy-f-vt'), true);
    const v = { ad: al('soy-f-ad'), soyad: al('soy-f-soyad'), c: cins, dt: al('soy-f-dt'), dy: al('soy-f-dy'), vt: al('soy-f-vt'), il: al('soy-f-il'), ilce: al('soy-f-ilce'), mah: mahSade(al('soy-f-mah')), mezar: al('soy-f-vt') ? al('soy-f-mezar') : '', not: uzun($('soy-f-not').value), is: al('soy-f-is'), f: form.f };
    if (!v.ad && !v.soyad) { $('soy-form-hata').textContent = 'En azından adını yaz.'; return; }
    if (!tarihGecerli(v.dt) || !tarihGecerli(v.vt)) { $('soy-form-hata').textContent = 'Tarihi gün, ay, yıl olarak (12.06.1987) ya da yalnız yıl olarak (1987) yaz.'; return; }
    /* il alanına "Bornova, İzmir" yazılmışsa il ve ilçe ayrılır */
    if (v.il && !v.ilce && /[,;/]/.test(v.il)) { const a = yerAyir(v.il); if (a && a.ilce) { v.il = a.il; v.ilce = a.ilce; } }
    v.yer = yerBirlestir(v.il, v.ilce);
    const yaz = new Map(); // değişen kayıtlar
    let yeni;
    let yayilan = 0;
    if (form.tur === 'duzenle') {
      const eski = K.get(form.id);
      yeni = { ...eski, ...v };
      /* 0.6.0: soyadı değiştiyse erkek soyundan gelenlerde de güncellenir (bkz. soyadYay) */
      for (const x of soyadYay(eski, v.soyad, v.c)) { yaz.set(x.id, { ...x, soyad: v.soyad }); yayilan++; }
    } else {
      yeni = { id: ON + crypto.randomUUID(), anne: '', baba: '', es: [], ben: form.tur === 'ben', ...v };
      const k = K.get(form.kisi);
      const esle = (a, b) => { if (!a.es.includes(b.id)) a.es = [...a.es, b.id]; if (!b.es.includes(a.id)) b.es = [...b.es, a.id]; };
      if (form.tur === 'anne' || form.tur === 'baba') {
        /* "Anne" düğmesiyle eklenip cinsiyeti erkek seçilen kişi (ya da tersi) boşsa doğru haneye yazılır */
        const istenen = yeni.c === 'e' ? 'baba' : yeni.c === 'k' ? 'anne' : form.tur, hane = k[istenen] ? form.tur : istenen;
        const cocuk = { ...k, [hane]: yeni.id };
        const obur = K.get(hane === 'anne' ? k.baba : k.anne);
        if (obur) {
          /* v48: öbür ebeveynin ilk eşiyse, onun bu hanesi boş öbür çocukları (kardeşler) da yeni kişiye bağlanır */
          if (!obur.es.length) for (const x of cocuklar(obur.id)) if (x.id !== k.id && !x[hane]) yaz.set(x.id, { ...x, [hane]: yeni.id });
          const o2 = { ...obur }; esle(yeni, o2); yaz.set(o2.id, o2); // anne ile baba birbirinin eşidir
        }
        yaz.set(cocuk.id, cocuk);
      } else if (form.tur === 'es') {
        const k2 = { ...k };
        const ilk = !k2.es.length;
        esle(yeni, k2); yaz.set(k2.id, k2);
        /* ilk eşse, kişinin öbür ebeveyni boş çocukları ona bağlanır */
        const bos = yeni.c === 'k' ? 'anne' : yeni.c === 'e' ? 'baba' : k.c === 'e' ? 'anne' : k.c === 'k' ? 'baba' : '';
        if (ilk && bos) for (const x of cocuklar(k.id)) if (!x[bos]) yaz.set(x.id, { ...x, [bos]: yeni.id });
      } else if (form.tur === 'cocuk') {
        const es = esler(k), obur = es.length === 1 ? es[0] : es.find((e) => e.id === $('soy-f-diger').value);
        /* kişinin cinsiyeti yazılmamışsa eşinin cinsiyetine bakılır: anne ile baba haneleri karışmasın */
        const kc = k.c || (obur && obur.c ? (obur.c === 'e' ? 'k' : 'e') : cinsi(k));
        const rol = kc === 'k' ? 'anne' : 'baba', oburRol = rol === 'anne' ? 'baba' : 'anne';
        yeni[rol] = k.id;
        if (obur) yeni[oburRol] = obur.id;
      } else if (form.tur === 'kardes') {
        yeni.anne = k.anne; yeni.baba = k.baba;
      }
    }
    yaz.set(yeni.id, yeni);
    try {
      await api.topluYaz([...yaz.values()].map(kayit));
      $('dlg-soy-kisi').close();
      const tur = form.tur, eksikten = eksikAkis, yer = $('soy-liste').scrollTop;
      form = null;
      if (hizlidan) hzSon = yeni.id;
      yenile(hizlidan);
      if (!hizlidan && !eksikten) {
        if (tur !== 'duzenle') butunu(false); // ağaç büyüdü: önce bütünü, sonra yeni kişi
        sec(yeni.id);
      }
      if (yayilan) api.bildir(`Kaydedildi. Soyadı ${yayilan} kişide daha “${yeni.soyad}” oldu (erkek soyu ve eşleri). Geri almak için: Ayarlar › Geçmiş.`, 5600);
      else api.bildir(tur === 'duzenle' ? 'Kaydedildi' : `${tamAd(yeni)} ağaca eklendi`);
      if (eksikten) { // liste açık ve yerinde durur; bilgisi tamamlanan kişi listeden düşer
        eksikAkis = false;
        if (!eksikler().length) { listeAc(false); api.bildir('Eksik bilgi kalmadı'); } else if (!$('soy-liste').classList.contains('acik')) eksikAc(); else $('soy-liste').scrollTop = yer;
      }
    } catch { $('soy-form-hata').textContent = 'Kaydedilemedi.'; }
  }
  /* 0.4.0 · silme: kişi kartındaki "Kişiyi sil" (ve formdaki aynı düğme) bir onay penceresi açar. Kişi tamamen silinir;
     öbür kayıtlardaki anne, baba ve eş bağları kaldırılır. "Bağlı kişiler": bu kişi silinince ağacın geri kalanıyla
     (benim kolumla, ben yoksa en kalabalık kolla) bağı kopanlar; istenirse onlar da birlikte silinir.
     Her silmeden önce ağacın o anki hâli Geçmiş'e yazılır (kabuk); Ayar > Geçmiş'ten geri alınır. */
  let silKim = '';
  function bagliKisiler(id) {
    const kom = new Map(), ekle = (a, b) => { if (!a || !b || !K.has(a) || !K.has(b)) return; (kom.get(a) || kom.set(a, new Set()).get(a)).add(b); (kom.get(b) || kom.set(b, new Set()).get(b)).add(a); };
    for (const k of K.values()) { ekle(k.id, k.anne); ekle(k.id, k.baba); for (const e of k.es) ekle(k.id, e); }
    const gorulen = new Set([id]), kollar = [];
    for (const bas of kom.get(id) || []) { // kişi çıkınca komşularından başlayan kollar
      if (gorulen.has(bas)) continue;
      const kol = [], sira = [bas];
      gorulen.add(bas);
      while (sira.length) { const x = sira.pop(); kol.push(x); for (const y of kom.get(x) || []) if (!gorulen.has(y)) { gorulen.add(y); sira.push(y); } }
      kollar.push(kol);
    }
    if (kollar.length < 2) return []; // tek kol: o kol ağacın kendisidir, kimse kopmaz
    const b = asilBen();
    let ana = b && b.id !== id ? kollar.findIndex((kol) => kol.includes(b.id)) : -1;
    if (ana < 0) ana = kollar.reduce((en, kol, i) => (kol.length > kollar[en].length ? i : en), 0);
    return kollar.filter((_, i) => i !== ana).flat().map((x) => K.get(x)).sort(yasSirasi);
  }
  function silAc(k) {
    if (!k || !api || !api.acik()) return;
    silKim = k.id;
    const bagli = bagliKisiler(k.id), hepsi = $('soy-sil-hepsi'), kutu = $('soy-sil-bagli');
    $('soy-sil-baslik').textContent = `${tamAd(k)} silinsin mi?`;
    $('soy-sil-not').textContent = `${tamAd(k)} ağaçtan tamamen silinir; anne, baba ve eş bağları öbür kişilerden kaldırılır.`;
    $('soy-sil-hata').textContent = '';
    kutu.replaceChildren(); kutu.hidden = !bagli.length;
    hepsi.hidden = !bagli.length; delete hepsi.dataset.onay;
    if (bagli.length) {
      kutu.append(el('b', '', `Ağaca yalnız bu kişi üzerinden bağlı ${bagli.length} kişi var:`), el('span', '', bagli.slice(0, 8).map(tamAd).join(', ') + (bagli.length > 8 ? ` ve ${bagli.length - 8} kişi daha` : '') + '.'), el('small', '', 'Yalnız bu kişiyi silersen onlar ağaçta ayrı bir kol olarak kalır.'));
      hepsi.textContent = `Bağlı ${bagli.length} kişiyle birlikte sil`;
    }
    $('soy-sil-tek').textContent = bagli.length ? 'Yalnız bu kişiyi sil' : 'Evet, sil';
    if (!$('dlg-soy-sil').open) $('dlg-soy-sil').showModal();
  }
  function silIste() { if (form && form.tur === 'duzenle') silAc(K.get(form.id)); }
  async function silYap(hepsi) {
    const k = K.get(silKim);
    if (!k) { $('dlg-soy-sil').close(); return; }
    const ids = new Set([k.id]), d = $('soy-sil-hepsi');
    if (hepsi) {
      const bagli = bagliKisiler(k.id);
      if (!d.dataset.onay) { d.dataset.onay = '1'; d.textContent = `Emin misin? ${bagli.length + 1} kişi silinecek`; return; }
      for (const x of bagli) ids.add(x.id);
    }
    const yaz = [];
    for (const x of K.values()) {
      if (ids.has(x.id)) continue;
      if (ids.has(x.anne) || ids.has(x.baba) || x.es.some((e) => ids.has(e))) yaz.push({ ...x, anne: ids.has(x.anne) ? '' : x.anne, baba: ids.has(x.baba) ? '' : x.baba, es: x.es.filter((e) => !ids.has(e)) });
    }
    try {
      await api.topluSil([...ids], yaz.map(kayit));
      $('dlg-soy-sil').close();
      if ($('dlg-soy-kisi').open) $('dlg-soy-kisi').close();
      form = null; secili = ''; silKim = '';
      yenile();
      butunu(false);
      api.bildir(`${ids.size > 1 ? ids.size + ' kişi' : tamAd(k)} silindi. Geri almak için: Ayarlar › Geçmiş.`, 4600);
    } catch { $('soy-sil-hata').textContent = 'Silinemedi.'; }
  }
  /* v47 · Hızlı giriş: üç kısa adım (ad → kiminle ilişkili → yakınlığı). Kişi bu kadarıyla ağaca eklenir;
     doğum tarihi, yer, not gibi ayrıntılar sonra kartındaki "Düzenle" ile doldurulur. Kayıt, kişi formuyla aynı
     yoldan (kaydet) geçer: anne, baba, eş ve çocuk bağları tek yerde kurulur. */
  let HZ = 1; // hangi adımdayız
  const HZ_BAG = [['anne', 'k', 'Annesi'], ['baba', 'e', 'Babası'], ['es', '', 'Eşi'], ['cocuk', 'e', 'Oğlu'], ['cocuk', 'k', 'Kızı'], ['kardes', 'e', 'Erkek kardeşi'], ['kardes', 'k', 'Kız kardeşi']];
  let hzSon = '', hzEski = false; // son eklenen kişi · arkadaki ağaç yenilenmeyi bekliyor
  function hizliBitti() {
    const id = hzSon, eski = hzEski;
    hzSon = ''; hzEski = false;
    if (!eski || !$('dlg-soy').open) return;
    gorunumHazirla(); kirli = true;
    if (id && !$('soy-liste').classList.contains('acik')) { butunu(false); sec(id); }
  }
  let hzSecim = -1, hzKim = false; // hzKim: "Kiminle ilişkili?" adımı gösterildi
  function hizliKisiler() {
    const s = $('soy-h-kim'), eski = s.value, bos = el('option', '', 'Kişi seç…');
    bos.value = '';
    s.replaceChildren(bos, ...[...K.values()].sort((a, b) => tamAd(a).localeCompare(tamAd(b), 'tr')).map((k) => { const o = el('option', '', tamAd(k) + (yil(k.dt) ? ` (${yil(k.dt)})` : '')); o.value = k.id; return o; }));
    s.value = K.has(eski) ? eski : '';
  }
  function hizliAc() {
    if (!api.acik() || !K.size) return;
    api.dokun();
    $('soy-h-form').reset(); hizliKisiler();
    $('soy-h-kim').value = K.has(secili) ? secili : '';
    HZ = 1; hzSecim = -1; hzKim = false;
    $('soy-h-soyad-oneri').hidden = true;
    $('soy-h-not').textContent = 'Yalnız adını, kiminle ilişkili olduğunu ve yakınlığını gir; ayrıntıları sonra kartındaki “Düzenle” ile doldurursun.';
    $('soy-h-hata').textContent = '';
    hizliCiz();
    $('dlg-soy-hizli').showModal();
    $('soy-h-ad').focus();
  }
  function hizliCiz() {
    const k = K.get($('soy-h-kim').value), ad = str($('soy-h-ad').value) || str($('soy-h-soyad').value);
    $('soy-h-2').hidden = HZ < 2; $('soy-h-3').hidden = HZ < 3 || !k;
    $('soy-h-ileri').textContent = HZ >= 3 && k ? 'Ağaca ekle' : 'İleri';
    { const n = eksikler().length, b = $('soy-h-eksik'); b.hidden = !n; b.textContent = `Eksikler (${n})`; }
    const kutu = $('soy-h-bag');
    kutu.replaceChildren();
    if (HZ < 3 || !k) return;
    $('soy-h-soru').textContent = `${ad || 'Bu kişi'}, ${adIlgi(tamAd(k))} nesi?`;
    const yok = [];
    HZ_BAG.forEach(([tur, , yazi], i) => {
      const olmaz = (tur === 'anne' && k.anne) || (tur === 'baba' && k.baba) || (tur === 'kardes' && !k.anne && !k.baba);
      if (olmaz) { if (hzSecim === i) hzSecim = -1; if (tur !== 'kardes') yok.push(tur === 'anne' ? 'annesi' : 'babası'); return; }
      const b = dugme('soy-cip', yazi, () => { hzSecim = i; $('soy-h-hata').textContent = ''; hizliCiz(); });
      b.setAttribute('aria-pressed', String(hzSecim === i));
      kutu.appendChild(b);
    });
    $('soy-h-bag-not').textContent = [yok.length ? `${yok.join(' ve ')[0].toLocaleUpperCase('tr')}${yok.join(' ve ').slice(1)} zaten kayıtlı.` : '', !k.anne && !k.baba ? 'Kardeş eklemek için önce annesi ya da babası eklenmeli.' : ''].filter(Boolean).join(' ');
  }
  async function hizliIleri() {
    if (!api.acik()) return;
    api.dokun();
    const hata = $('soy-h-hata'), ad = str($('soy-h-ad').value), soyad = str($('soy-h-soyad').value), k = K.get($('soy-h-kim').value);
    hata.textContent = '';
    if (!ad && !soyad) { HZ = 1; hizliCiz(); hata.textContent = 'Önce adını yaz.'; $('soy-h-ad').focus(); return; }
    $('soy-h-soyad-oneri').hidden = true;
    if (HZ < 2) { HZ = k ? 3 : 2; hzKim = !k; hizliCiz(); (k ? $('soy-h-bag').querySelector('button') || $('soy-h-kim') : $('soy-h-kim')).focus(); return; }
    if (!k) { HZ = 2; hizliCiz(); hata.textContent = 'Kiminle ilişkili olduğunu seç.'; $('soy-h-kim').focus(); return; }
    if (HZ < 3) { HZ = 3; hizliCiz(); return; }
    if (hzSecim < 0) { hata.textContent = 'Yakınlığını seç.'; return; }
    const [tur, c] = HZ_BAG[hzSecim];
    /* kişi formunun alanları doldurulur ve aynı kayıt yolu kullanılır */
    $('soy-form').reset(); $('soy-f-diger').replaceChildren();
    form = { tur, kisi: k.id, f: '', id: '' };
    $('soy-f-ad').value = ad;
    $('soy-f-soyad').value = soyad || (tur === 'cocuk' || tur === 'kardes' || tur === 'baba' ? k.soyad : '');
    const cins = tur === 'es' ? (k.c === 'e' ? 'k' : k.c === 'k' ? 'e' : '') : c;
    for (const r of document.querySelectorAll('input[name="soy-f-c"]')) r.checked = r.value === cins;
    $('soy-form-hata').textContent = '';
    await kaydet(true);
    if (form) { form = null; hata.textContent = $('soy-form-hata').textContent || 'Kaydedilemedi.'; return; }
    const yeniAd = [ad, $('soy-f-soyad').value].filter(Boolean).join(' '), bag = HZ_BAG[hzSecim][2].toLocaleLowerCase('tr');
    $('soy-form').reset();
    taslakSil();
    hizliKisiler(); $('soy-h-kim').value = k.id;
    $('soy-h-ad').value = ''; $('soy-h-soyad').value = '';
    HZ = 1; hzSecim = -1;
    $('soy-h-not').textContent = `${yeniAd}, ${adIlgi(tamAd(k))} ${bag} olarak eklendi ve eksikler listesine alındı. Sıradaki kişiyi yazabilirsin; işin bittiyse “Bitti”.`;
    hizliCiz();
    $('soy-h-ad').focus();
  }
  /* 0.8.0 · soyadı önerisi: ilk harf yazılınca ağaçta kayıtlı soyadlarından o harfle başlayanlar, en çok geçenden başlayarak
     alanın altında düğme olur; dokununca soyadı yazılır. Hızlı girişte ve kişi formunda aynıdır. */
  function soyadOneriBagla(alan, kutu) {
    const ciz = () => {
      const a = duz(alan.value), say = new Map();
      if (a) for (const k of K.values()) if (k.soyad && duz(k.soyad).startsWith(a)) { const n = say.get(duz(k.soyad)) || { ad: k.soyad, n: 0 }; n.n++; say.set(duz(k.soyad), n); }
      const L = [...say.entries()].filter(([x]) => x !== a).map((x) => x[1]).sort((p, q) => q.n - p.n || p.ad.localeCompare(q.ad, 'tr')).slice(0, 8);
      kutu.replaceChildren(...L.map((x) => {
        const b = dugme('', '', () => { alan.value = x.ad; alan.dispatchEvent(new Event('input', { bubbles: true })); kutu.hidden = true; alan.focus(); });
        b.append(document.createTextNode(x.ad), el('small', '', String(x.n)));
        b.setAttribute('aria-label', `${x.ad}: ${x.n} kişide kayıtlı. Seç`);
        b.addEventListener('pointerdown', (e) => e.preventDefault()); // alan odakta kalsın, klavye kapanmasın
        return b;
      }));
      kutu.hidden = !L.length;
    };
    alan.addEventListener('input', ciz);
    alan.addEventListener('focus', ciz);
    alan.addEventListener('blur', () => setTimeout(() => { if (!kutu.contains(document.activeElement)) kutu.hidden = true; }, 120));
  }
  function hizliSil() {
    if ($('dlg-soy-hizli').open) $('dlg-soy-hizli').close();
    $('soy-h-form').reset(); $('soy-h-kim').replaceChildren(); $('soy-h-bag').replaceChildren();
    for (const id of ['soy-h-not', 'soy-h-hata', 'soy-h-soru', 'soy-h-bag-not']) $(id).textContent = '';
    HZ = 1; hzSecim = -1;
  }

  nobetBak(); // iz, ilk pageshow onu silmeden okunur
  function baslat(verilen) { api = verilen; }
  /* eşitlemeyle öteki cihazdan kayıt geldiğinde ağaç yeniden kurulur; açık bir form ya da pencere varsa kapanması beklenir */
  let tazeZ = 0;
  function tazele() {
    rozetYaz();
    clearTimeout(tazeZ);
    if (!$('dlg-soy').open) return;
    if (document.querySelector('dialog[open]:not(#dlg-soy)')) { tazeZ = setTimeout(tazele, 1500); return; }
    yenile();
  }
  bagla();
  return Object.freeze({ baslat, ac, temizle, rozet: rozetYaz, tazele });
})();
