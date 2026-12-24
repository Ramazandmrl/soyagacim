/* Soy Ağacım · üç boyutlu uydu haritası (0.20.0): three.js ile çizilen gerçek arazi. Görüntüler Sentinel-2 uydusundan,
   yükseklikler Copernicus ve AWS arazi verisindendir; hepsi uygulamanın kendi klasöründedir (yer/), dışarıya bağlanılmaz.
   Sokaklara inilince ve internet varsa gercek.js (OpenStreetMap) yumuşakça üstüne gelir. İkisi aynı kamerayla bakar:
   işaretler, dallar ve yollar soy.js'te, üstteki tuvalde çizilir ve bakış değişince yerinden oynamaz. */
'use strict';
window.SoyHarita3B = (kutu, haber, ayar) => { // haber(yalniz): true ise yalnız yeniden çizilir · ayar(): { hafif, oran, parca, koyu, sokak, yerler, hareketsiz }
  const FOV = 0.6435011087932844, RAD = Math.PI / 180, CEVRE = 40075016.686;
  const sinirla = (x, a, b) => Math.min(b, Math.max(a, x)), yum = (a, b, x) => { const t = sinirla((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mx = (lon) => (lon + 180) / 360, my = (lat) => 0.5 - Math.asinh(Math.tan(lat * RAD)) / (2 * Math.PI);
  const lonu = (x) => x * 360 - 180, latu = (y) => Math.atan(Math.sinh((0.5 - y) * 2 * Math.PI)) / RAD;
  const kare = (lo0, lo1, la0, la1) => ({ x: mx(lo0), y: my(la1), w: mx(lo1) - mx(lo0), h: my(la0) - my(la1) });
  const TR = kare(19, 52, 31, 47), CEV = kare(-10, 80, 2, 64);
  /* ayrıntı katları: klasör, karo düzeyi, görünmeye başladığı yakınlık, dolu olduğu aralık */
  const KAT = [{ yol: 'yer/u/', Z: 9, az: 6.8, x: [291, 320], y: [189, 201] }, { yol: 'yer/s11/', Z: 11, az: 9, x: [1239, 1241], y: [791, 793] }, { yol: 'yer/s12/', Z: 12, az: 10.2, x: [2477, 2484], y: [1581, 1587] }];
  let T = null, R = null, kurulum = null, hazirMi = false, bozuk = false, tuval = null, kamera = null;
  let sahne = [], ortak = null, taban = null, cevre = null, bulut = null, isik = null, YUK = null, cografya = null, karoG = null;
  const KARO = new Map(), YOKTU = new Set('296_189 296_201 297_189 297_190 297_201 298_189 298_190 299_189 299_190 299_201 300_189 300_190 300_201 301_189 301_201 302_189 304_189 305_200 307_189 308_189 308_190 309_189 309_190 310_189 310_190 311_189 311_190 312_189 312_190 313_189 313_190 314_189 314_190'.split(' ').map((a) => `yer/u/${a}.webp`)); // YOKTU: baştan sona deniz olan karolar
  let B = null, VP = null, son = '', yuklenen = 0;
  let sokak = null, sokakKutu = null, pay = 0, payAn = 0;

  // ---------------------------------------------------------------- gölgelendiriciler
  const VERT = `uniform vec4 uYer,uHY;uniform sampler2D uYuk;uniform float uKat,uOrta,uYukVar;varying vec2 vUv;varying vec2 vP;varying float vW;
void main(){vUv=uv;vec2 p=uYer.xy+uv*uYer.zw;vP=p;float h=uYukVar>.5?texture2D(uYuk,uHY.xy+uv*uHY.zw).r:uOrta;vec4 q=projectionMatrix*viewMatrix*vec4(p.x,-p.y,(h-uOrta)*uKat,1.);vW=q.w;gl_Position=q;}`;
  const BL = `float bl(vec2 g){g+=(texture2D(uGur,mat2(.6,.8,-.8,.6)*g*.9).rg-.5)*.1+(texture2D(uGur,g.yx*2.7+.5).gr-.5)*.035;float a=texture2D(uGur,mat2(.80,.60,-.60,.80)*g*.73).r,k=texture2D(uGur,mat2(.31,-.95,.95,.31)*g*.29+.17).r;return a*.42+k*.5+texture2D(uGur,mat2(.45,.89,-.89,.45)*g*3.1+.3).g*.2+texture2D(uGur,g*8.3).g*.07-.1;}`; // bulut örtüsü: kıvrılmış, dönük dört kat gürültü (gölgesi de aynı hesaptan)
  const FRAG = `precision highp float;uniform sampler2D uResim,uGur;uniform vec4 uBul,uKen,uDet;uniform vec3 uPus,uTon;uniform float uAlfa,uGece,uZaman,uUzak,uNet,uBulut;varying vec2 vUv;varying vec2 vP;varying float vW;
${BL}
void main(){vec3 c=texture2D(uResim,vUv).rgb;float su=smoothstep(.05,.13,c.b-c.r*1.22);
vec2 g=uBul.xy+vP*uBul.z,e=uDet.xy+vP*uDet.z;float n1=texture2D(uGur,e+.5).r,n2=texture2D(uGur,e*4.+.21).g;
c*=1.+(n1+n2-1.)*uNet*(1.-su);
float w=texture2D(uGur,e*4.+vec2(uZaman*.006,uZaman*.004)).g+texture2D(uGur,e*7.-vec2(uZaman*.005,uZaman*.007)).g-1.;
float par=pow(clamp(.5+w*1.1,0.,1.),5.);c+=su*(w*.03+par*.09*vec3(.8,.92,1.));
float b=uBulut>.01?smoothstep(.62,.82,bl(g+vec2(.006,.008))):0.;c*=1.-b*uBulut*.36;
c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.2,.27,.46)+vec3(.012,.02,.05),uGece);c*=uTon;
c=mix(c,uPus,smoothstep(uUzak*.95,uUzak*2.6,vW)*.62);
float ke=uKen.x>0.?smoothstep(0.,uKen.x,vUv.x)*smoothstep(0.,uKen.x,1.-vUv.x)*smoothstep(0.,uKen.y,vUv.y)*smoothstep(0.,uKen.y,1.-vUv.y):1.;
gl_FragColor=vec4(c,uAlfa*ke);}`;
  const BVERT = 'uniform vec4 uYer;uniform float uYukB;varying vec2 vP;void main(){vec2 p=uYer.xy+uv*uYer.zw;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,-p.y,uYukB,1.);}';
  const BFRAG = `precision highp float;uniform sampler2D uGur;uniform vec4 uBul;uniform float uBulut,uGece;varying vec2 vP;
${BL}
void main(){vec2 g=uBul.xy+vP*uBul.z;float a=bl(g),b=bl(g+vec2(-.005,-.007)),y=smoothstep(.62,.95,a);float i=clamp(.93+(a-b)*1.5,.66,1.04);gl_FragColor=vec4(mix(vec3(i,i,i*1.01),vec3(.16,.2,.32),uGece),y*uBulut);}`;

  // ---------------------------------------------------------------- veriler
  /* yükseklik dosyası: satır içi farklar, 16 bit, sıkıştırılmış; açılamazsa harita düz kalır */
  async function yukOku(yol, en) {
    const y = await fetch(yol);
    if (!y.ok || !window.DecompressionStream) return null;
    const b = new Uint8Array(await new Response(y.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = b.length / 2, v = new Float32Array(n);
    for (let i = 0, t = 0; i < n; i++) { if (i % en === 0) t = 0; t += ((b[i] | b[n + i] << 8) << 16) >> 16; v[i] = t; }
    return { v, en, boy: n / en };
  }
  const resim = (yol) => new Promise((ok, ret) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => ret(new Error(yol)); i.src = yol; });
  function doku(i) { const t = new T.Texture(i); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; }
  function gurultu() { // kenarları birleşen bulut ve dalga dokusu
    const n = 256, v = new Uint8Array(n * n * 4), h = (x, y, k) => { let a = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(k, 1442695041); a = Math.imul(a ^ (a >>> 13), 1274126177); return ((a ^ (a >>> 16)) >>> 0) / 4294967296; };
    const vn = (x, y, m, k) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, w = y - Y, a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w), q = (i, j) => h((X + i) % m, (Y + j) % m, k); return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b; };
    const f = (x, y, m, k) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < 5; i++) { s += a * vn(x * m / n, y * m / n, m, k + i); t += a; a *= 0.55; m *= 2; } return s / t; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4; v[o] = sinirla((f(x, y, 5, 1) - 0.5) * 1.7 + 0.5, 0, 1) * 255; v[o + 1] = sinirla((f(x, y, 16, 9) - 0.5) * 1.5 + 0.5, 0, 1) * 255; v[o + 3] = 255; }
    const t = new T.DataTexture(v, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  const izgara = (nx, ny) => { const g = new T.PlaneGeometry(1, 1, nx, ny), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); return g; };
  function zemin(yer, g, dokusu, ek = {}) {
    const m = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: T.DoubleSide, uniforms: { ...ortak, uYer: { value: new T.Vector4() }, uHY: { value: new T.Vector4((yer.x - TR.x) / TR.w, (yer.y - TR.y) / TR.h, yer.w / TR.w, yer.h / TR.h) }, uResim: { value: dokusu }, uAlfa: { value: 1 }, uNet: { value: 0 }, uKen: { value: new T.Vector4() }, uYukVar: { value: YUK ? 1 : 0 }, ...ek } });
    const a = new T.Mesh(g, m); a.frustumCulled = false; a.userData.yer = yer;
    return a;
  }

  function kur() {
    if (kurulum) return kurulum;
    bozuk = false;
    kurulum = (async () => {
      if (!window.THREE) await ayar().betik('three/three.min.js');
      T = window.THREE;
      tuval = document.createElement('canvas'); tuval.className = 'soy-uydu';
      const hf = ayar().hafif;
      R = new T.WebGLRenderer({ canvas: tuval, antialias: !hf, alpha: false, powerPreference: 'low-power' });
      R.setPixelRatio(1); R.autoClear = false;
      tuval.addEventListener('webglcontextlost', (e) => { e.preventDefault(); });
      tuval.addEventListener('webglcontextrestored', () => { son = ''; haber(true); });
      kutu.prepend(tuval);
      const bu = R, [i1, i2, y] = await Promise.all([resim('yer/tr.webp'), resim('yer/cevre.webp'), yukOku('yer/yuk.bin', 1200).catch(() => null)]);
      if (R !== bu) return; // bu arada kapatıldı
      let yt = null;
      if (y) {
        const v = new Uint16Array(y.v.length); for (let i = 0; i < v.length; i++) { y.v[i] *= 4; v[i] = T.DataUtils.toHalfFloat(y.v[i]); }
        yt = new T.DataTexture(v, y.en, y.boy, T.RedFormat, T.HalfFloatType); yt.minFilter = yt.magFilter = T.LinearFilter; yt.needsUpdate = true;
      }
      YUK = y;
      ortak = { uYuk: { value: yt }, uKat: { value: 1 }, uOrta: { value: 0 }, uGur: { value: gurultu() }, uBul: { value: new T.Vector4() }, uPus: { value: new T.Vector3() }, uTon: { value: new T.Vector3(1, 1, 1) }, uGece: { value: 0 }, uZaman: { value: 0 }, uUzak: { value: 1 }, uBulut: { value: 0 }, uDet: { value: new T.Vector4() } };
      sahne = [0, 1, 2, 3, 4].map(() => new T.Scene());
      kamera = new T.PerspectiveCamera();
      cografya = izgara(hf ? 200 : 420, hf ? 126 : 264); karoG = izgara(hf ? 16 : 40, hf ? 16 : 40);
      cevre = zemin(CEV, izgara(24, 24), doku(i2), { uYukVar: { value: 0 } }); cevre.material.uniforms.uOrta = { value: 0 };
      taban = zemin(TR, cografya, doku(i1)); taban.material.uniforms.uKen.value.set(0.05, 0.07, 0, 0);
      cevre.renderOrder = 0; cevre.material.depthWrite = false; taban.renderOrder = 1;
      sahne[0].add(cevre, taban);
      bulut = new T.Mesh(izgara(1, 1), new T.ShaderMaterial({ vertexShader: BVERT, fragmentShader: BFRAG, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, uniforms: { ...ortak, uYer: { value: new T.Vector4() }, uYukB: { value: 0 } } }));
      bulut.frustumCulled = false; sahne[4].add(bulut);
      isiklar();
      hazirMi = true; son = ''; haber();
    })().catch(() => { sil(); bozuk = true; haber(); });
    return kurulum;
  }
  /* koyu görünümde şehir ışıkları: illerin ve ilçelerin yerinde */
  function isiklar() {
    const L = ayar().yerler || [];
    if (!L.length) return;
    const g = new T.BufferGeometry(), p = new Float32Array(L.length * 3), b = new Float32Array(L.length);
    L.forEach((y, i) => { p[i * 3] = mx(y.lon) - TR.x; p[i * 3 + 1] = my(y.lat) - TR.y; p[i * 3 + 2] = yukseklik(y.lon, y.lat); b[i] = y.b; });
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aB', new T.BufferAttribute(b, 1));
    isik = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { ...ortak, uYer: { value: new T.Vector4() }, uBoy: { value: 4 } },
      vertexShader: 'uniform vec4 uYer;uniform float uKat,uOrta,uBoy;attribute float aB;varying float vB;void main(){vec2 p=uYer.xy+position.xy*uYer.z;vB=aB;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,-p.y,(position.z-uOrta)*uKat,1.);gl_PointSize=uBoy*aB;}',
      fragmentShader: 'uniform float uGece;varying float vB;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*5.)*.75+exp(-d*d*40.);gl_FragColor=vec4(vec3(1.,.78,.42)*a*uGece*smoothstep(1.,.7,d),1.);}' }));
    isik.frustumCulled = false; sahne[4].add(isik);
  }
  function yukseklik(lon, lat) {
    if (!YUK) return 0;
    const x = sinirla((mx(lon) - TR.x) / TR.w * YUK.en - 0.5, 0, YUK.en - 1.001), y = sinirla((my(lat) - TR.y) / TR.h * YUK.boy - 0.5, 0, YUK.boy - 1.001), X = x | 0, Y = y | 0, u = x - X, v = y - Y, o = Y * YUK.en + X, h = YUK.v;
    return (h[o] * (1 - u) + h[o + 1] * u) * (1 - v) + (h[o + YUK.en] * (1 - u) + h[o + YUK.en + 1] * u) * v;
  }

  // ---------------------------------------------------------------- bakış
  /* uzaktan bakınca dağlar seçilsin diye yükseklik büyütülür; yaklaştıkça gerçeğine iner, sokak haritasında düzleşir */
  const abart = (z) => { const D = [[4, 11], [6, 7], [8, 3.6], [10, 2], [12, 1.5]]; if (z <= 4) return 11; for (let i = 1; i < D.length; i++) if (z <= D[i][0]) { const t = (z - D[i - 1][0]) / (D[i][0] - D[i - 1][0]); return D[i - 1][1] + (D[i][1] - D[i - 1][1]) * t; } return 1.5; };
  function bak(lon, lat, z, egim, cx, cy, w, h, cizme, yon = 0) {
    if (!hazirMi || !w || !h) return;
    const dunya = 512 * 2 ** z, d = 0.5 * h / Math.tan(FOV / 2), p = egim * RAD, b = yon * RAD, mPx = dunya / (CEVRE * Math.cos(lat * RAD));
    kamera.fov = FOV / RAD; kamera.aspect = w / h; kamera.near = d * 0.12; kamera.far = d * 14; kamera.updateProjectionMatrix();
    kamera.projectionMatrix.elements[8] -= 2 * cx / w - 1; kamera.projectionMatrix.elements[9] -= 1 - 2 * cy / h;
    kamera.projectionMatrixInverse.copy(kamera.projectionMatrix).invert();
    const ix = Math.sin(b), iy = Math.cos(b);
    kamera.up.set(ix * Math.cos(p), iy * Math.cos(p), Math.sin(p));
    kamera.position.set(-ix * Math.sin(p) * d, -iy * Math.sin(p) * d, Math.cos(p) * d);
    kamera.lookAt(0, 0, 0); kamera.updateMatrixWorld();
    VP = new T.Matrix4().multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse);
    B = { lon, lat, z, egim, yon, cx, cy, w, h, dunya, X: mx(lon), Y: my(lat), kat: mPx * abart(z) * (1 - pay), mPx, d, orta: yukseklik(lon, lat), ters: VP.clone().invert() };
    if (sokak && sokakVar(z)) sokak.bak(lon, lat, z, egim, cx, cy, w, h, cizme, yon);
    if (!cizme) ciz();
  }
  function izdus(x, y, zz) { const e = VP.elements, w = e[3] * x + e[7] * y + e[11] * zz + e[15]; return [(e[0] * x + e[4] * y + e[8] * zz + e[12]) / w, (e[1] * x + e[5] * y + e[9] * zz + e[13]) / w, w]; }
  /* kaldir: yerden yükseklik, ekran noktası olarak (havadaki dal ve yollar için) */
  function nokta(lon, lat, kaldir = 0, taban = yukseklik(lon, lat)) {
    const q = izdus((mx(lon) - B.X) * B.dunya, -(my(lat) - B.Y) * B.dunya, (taban - B.orta) * B.kat + kaldir);
    return [(q[0] + 1) / 2 * B.w, (1 - q[1]) / 2 * B.h, q[2]];
  }
  function ters(x, y) {
    const e = B.ters.elements, nx = 2 * x / B.w - 1, ny = 1 - 2 * y / B.h, f = (k) => { const w = e[3] * nx + e[7] * ny + e[11] * k + e[15]; return [(e[0] * nx + e[4] * ny + e[8] * k + e[12]) / w, (e[1] * nx + e[5] * ny + e[9] * k + e[13]) / w, (e[2] * nx + e[6] * ny + e[10] * k + e[14]) / w]; };
    const a = f(-1), b = f(1); let zz = 0, s = [0, 0];
    for (let i = 0; i < 4; i++) {
      const t = (zz - a[2]) / (b[2] - a[2]); s = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      if (!YUK || B.kat === 0) break;
      zz = (yukseklik(lonu(B.X + s[0] / B.dunya), latu(sinirla(B.Y - s[1] / B.dunya, 0.05, 0.95))) - B.orta) * B.kat;
    }
    return [lonu(B.X + s[0] / B.dunya), latu(sinirla(B.Y - s[1] / B.dunya, 0.02, 0.98))];
  }

  // ---------------------------------------------------------------- ayrıntı karoları
  function karolar(simdi) {
    let sonmedi = false;
    const K = [[0, 0], [B.w / 2, 0], [B.w, 0], [0, B.h], [B.w, B.h], [0, B.h / 2], [B.w, B.h / 2]].map(([x, y]) => ters(x, y)).map((q) => [mx(q[0]), my(q[1])]);
    const x0 = Math.min(...K.map((k) => k[0])), x1 = Math.max(...K.map((k) => k[0])), y0 = Math.min(...K.map((k) => k[1])), y1 = Math.max(...K.map((k) => k[1])), a = ayar();
    for (const k of KARO.values()) k.ag && (k.ag.visible = false);
    KAT.forEach((kat, no) => {
      if (B.z < kat.az + (a.hafif ? 0.6 : 0)) return;
      const n = 2 ** kat.Z, L = [];
      for (let x = Math.max(kat.x[0], Math.floor(x0 * n)); x <= Math.min(kat.x[1], Math.floor(x1 * n)); x++) for (let y = Math.max(kat.y[0], Math.floor(y0 * n)); y <= Math.min(kat.y[1], Math.floor(y1 * n)); y++) L.push([x, y, Math.hypot(x + 0.5 - B.X * n, y + 0.5 - B.Y * n)]);
      L.sort((p, q) => p[2] - q[2]);
      for (const [x, y] of L.slice(0, a.hafif ? 24 : 90)) {
        const ad = `${kat.yol}${x}_${y}.webp`; let k = KARO.get(ad);
        if (!k) {
          if (yuklenen >= 8 || YOKTU.has(ad)) continue;
          k = { ag: null, t0: 0 }; KARO.set(ad, k); yuklenen++;
          const bu = R;
          resim(ad).then((i) => {
            yuklenen--;
            if (R !== bu || KARO.get(ad) !== k) return;
            k.ag = zemin({ x: x / n, y: y / n, w: 1 / n, h: 1 / n }, karoG, doku(i)); k.ag.material.uniforms.uResim.value.generateMipmaps = true; k.t0 = performance.now(); sahne[1 + no].add(k.ag); haber(true);
          }, () => { yuklenen--; if (KARO.get(ad) === k) KARO.delete(ad); if (navigator.onLine !== false) YOKTU.add(ad); });
          continue;
        }
        k.son = simdi;
        if (!k.ag) continue;
        const f = a.hareketsiz ? 1 : sinirla((simdi - k.t0) / 420, 0, 1);
        if (f < 1) sonmedi = true;
        k.ag.visible = true; k.ag.material.uniforms.uAlfa.value = f; k.ag.material.uniforms.uNet.value = 0.3 * yum(kat.Z + 0.6, kat.Z + 2.4, B.z);
      }
    });
    const cok = a.hafif ? 36 : 130;
    if (KARO.size > cok) for (const [ad] of [...KARO].filter(([, k]) => k.ag && !k.ag.visible).sort((p, q) => p[1].son - q[1].son).slice(0, KARO.size - cok)) karoAt(ad);
    return sonmedi;
  }
  function karoAt(ad) { const k = KARO.get(ad); KARO.delete(ad); if (k && k.ag) { k.ag.removeFromParent(); k.ag.material.uniforms.uResim.value.dispose(); k.ag.material.dispose(); } }

  // ---------------------------------------------------------------- sokak haritası (yalnız yaklaşınca, internet varken)
  const sokakVar = (z) => z > 9.3 && !!ayar().sokak && navigator.onLine !== false;
  function sokakBak(simdi) {
    const ister = sokakVar(B.z);
    if (ister && !sokak && window.SoyGercek) {
      sokakKutu = document.createElement('div'); sokakKutu.className = 'soy-sokak'; kutu.appendChild(sokakKutu);
      sokak = window.SoyGercek(sokakKutu, () => haber(), ayar);
      sokak.adlar(adlari); sokak.kur();
    }
    const hedef = ister && sokak && sokak.hazir() ? yum(10.2, 11.2, B.z) : 0, dt = Math.min(100, simdi - payAn); payAn = simdi;
    const adim = ayar().hareketsiz ? 1 : dt / 500, eski = pay;
    pay = Math.abs(hedef - pay) <= adim ? hedef : pay + Math.sign(hedef - pay) * adim;
    if (sokakKutu) { sokakKutu.style.opacity = pay.toFixed(3); sokakKutu.style.visibility = pay > 0 ? 'visible' : 'hidden'; }
    return pay !== eski || pay !== hedef;
  }
  let adlari = [];

  // ---------------------------------------------------------------- çizim
  function ciz() {
    const simdi = performance.now(), a = ayar(), oy = sokakBak(simdi);
    if (oy) B.kat = B.mPx * abart(B.z) * (1 - pay);
    if (pay >= 1) { son = ''; return; } // sokak haritası tam örttü: arkasını çizmeye gerek yok
    const w = Math.round(B.w * a.oran), h = Math.round(B.h * a.oran);
    if (tuval.width !== w || tuval.height !== h) R.setSize(w, h, false);
    const o = ortak, gece = a.koyu ? 1 : 0, yer = (g, v) => g.material.uniforms.uYer.value.set((v.x - B.X) * B.dunya, (v.y - B.Y) * B.dunya, v.w * B.dunya, v.h * B.dunya);
    o.uKat.value = B.kat; o.uOrta.value = B.orta; o.uGece.value = gece; o.uZaman.value = a.hareketsiz ? 0 : (simdi / 1000) % 1000; o.uUzak.value = B.d;
    if (gece) o.uPus.value.set(0.05, 0.08, 0.17); else o.uPus.value.set(0.62, 0.74, 0.85);
    o.uBulut.value = (a.bulutsuz ? 0 : 0.72) * (1 - yum(6.4, 8.2, B.z));
    const bk = 900 / 512 / 32 * 1.4, f = (x) => x - Math.floor(x); // bulut dokusu dünyaya bağlıdır, batıdan doğuya süzülür
    o.uBul.value.set(B.X * 512 * bk - o.uZaman.value * 0.0006, B.Y * 512 * bk, bk * 512 / B.dunya, 0);
    const ds = 1.6 * 2 ** Math.round(B.z); o.uDet.value.set(f(B.X * ds), f(B.Y * ds), ds / B.dunya, 0); // ince doku da dünyaya bağlıdır: harita kayınca yüzmez
    yer(cevre, CEV); yer(taban, TR); taban.material.uniforms.uNet.value = 0.22 * yum(7, 8.5, B.z);
    const son2 = karolar(simdi);
    for (const k of KARO.values()) if (k.ag && k.ag.visible) yer(k.ag, k.ag.userData.yer);
    const by = Math.min(B.d * 0.12, 5200 * B.kat); bulut.visible = o.uBulut.value > 0.01; bulut.material.uniforms.uYukB.value = by; bulut.material.uniforms.uYer.value.set(-B.w * 4, -B.h * 4, B.w * 8, B.h * 8);
    if (isik) { isik.visible = !!gece; isik.material.uniforms.uYer.value.set((TR.x - B.X) * B.dunya, (TR.y - B.Y) * B.dunya, B.dunya, 0); isik.material.uniforms.uBoy.value = a.oran * sinirla(4 + (B.z - 4) * 3.2, 4, 40); }
    R.setClearColor(gece ? 0x0a1226 : 0x0a2a4a, 1); R.clear();
    sahne.forEach((s, i) => { if (i) R.clearDepth(); if (i !== 1 && i !== 2 && i !== 3 || s.children.some((c) => c.visible)) R.render(s, kamera); });
    if (son2 || oy) haber(true);
  }
  function sil() {
    if (sokak) sokak.sil(); sokak = null; if (sokakKutu) sokakKutu.remove(); sokakKutu = null; pay = 0;
    for (const ad of [...KARO.keys()]) karoAt(ad);
    if (R) { sahne.forEach((s) => s.traverse((x) => { if (x.geometry) x.geometry.dispose(); if (x.material) { if (x.material.uniforms.uResim) x.material.uniforms.uResim.value.dispose(); x.material.dispose(); } })); if (ortak) { ortak.uGur.value.dispose(); if (ortak.uYuk.value) ortak.uYuk.value.dispose(); } R.dispose(); R.forceContextLoss(); }
    if (tuval) tuval.remove();
    R = tuval = taban = cevre = bulut = isik = YUK = B = null; sahne = []; hazirMi = false; kurulum = null; yuklenen = 0;
  }
  return {
    kur, sil, bak, nokta, ters, hazir: () => hazirMi, yukseklik,
    get bozuk() { return bozuk; },
    yeniden() { if (bozuk) { bozuk = false; return kur(); } if (sokak) sokak.yeniden(); return null; },
    boyut() { if (sokak) sokak.boyut(); },
    adlar(L) { adlari = L; if (sokak) sokak.adlar(L); },
    yerler: () => (sokak && sokak.hazir() && B && sokakVar(B.z) ? sokak.yerler() : []),
    /* sokak haritası gelebilir mi (internet var, ayar açık, hizmet yanıt veriyor) · şu an ne kadarı görünüyor */
    sokakli: () => !!ayar().sokak && navigator.onLine !== false && !(sokak && sokak.bozuk), sokakPay: () => pay, yuklendi: () => hazirMi && yuklenen === 0,
    tuval: () => tuval,
  };
};
