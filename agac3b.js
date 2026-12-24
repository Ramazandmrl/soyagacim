/* Soy Ağacım · 3B ağacın çizimi (0.19.0): three.js (three/three.min.js, MIT). Dosya da kütüphane de yalnız 3B görünüm
   ilk açıldığında yüklenir. Ağacın düzeni, ad etiketleri ve dokunma soy.js'tedir; burası verilen gövde, dal ve yüzükleri
   Şambayat'ın üstüne çizer. Ağaç yapraksızdır (v48): kişi, dalın ucundaki etikettir.
   Gölgeler yalnız sahne değişince hesaplanır; kamera dönerken yeniden çizilmez (telefonun pili ve belleği için). */
'use strict';
window.SoyAgac3B = (tuval, { hafif, haber }) => {
  const T = window.THREE, TAU = Math.PI * 2;
  const R = new T.WebGLRenderer({ canvas: tuval, antialias: !hafif, alpha: true });
  R.setPixelRatio(1); R.setClearColor(0, 0); // boyu soy.js verir; gökyüzü sayfanın kendi artalanıdır
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false;
  const sahne = new T.Scene(), kamera = new T.PerspectiveCamera();
  const gok = new T.HemisphereLight(), gunes = new T.DirectionalLight();
  const YON = new T.Vector3(0.62, 0.74, 0.26).normalize();
  gunes.shadow.mapSize.setScalar(window.matchMedia('(pointer: coarse)').matches ? 1536 : 2048);
  gunes.shadow.bias = -0.0006; gunes.shadow.normalBias = 1.2; gunes.shadow.radius = 2;
  sahne.add(gok, gunes, gunes.target);

  const dogrusal = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); // ekran rengi → ışık hesabının rengi
  const doku = (t, sar) => { t.flipY = false; t.wrapS = t.wrapT = sar; t.magFilter = T.LinearFilter; return t; };
  const resim = (yol, sar, bitince) => {
    const t = doku(new T.Texture(), sar), i = new Image();
    t.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy());
    i.onload = () => { t.image = i; t.needsUpdate = true; bitince(); haber(); };
    i.src = yol;
    return t;
  };

  // ---------------------------------------------------------------- zemin: arazi dokusu + köyün resmi + tarlalar
  const uz = {
    uDoku: { value: null }, uKoy: { value: null }, uTarla: { value: null }, uTar: { value: new T.Vector2(0, 2) },
    uKoyR: { value: 400 }, uTon: { value: new T.Vector3() }, uPus: { value: new T.Vector3() }, uAyar: { value: new T.Vector4(0.5, 0.4, 2.5, 0) },
  };
  uz.uKoy.value = resim('img/zemin.jpg', T.ClampToEdgeWrapping, () => { uz.uAyar.value.w = 1; });
  uz.uTarla.value = resim('img/tarla.jpg', T.RepeatWrapping, () => { uz.uTar.value.x = 0.92; });
  const zeminMalz = new T.ShaderMaterial({
    uniforms: uz, side: T.DoubleSide,
    vertexShader: 'uniform float uKoyR;varying vec2 vUv;varying vec2 vKoy;void main(){vUv=uv;vKoy=position.xz/(2.*uKoyR)+.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D uDoku;uniform sampler2D uKoy;uniform sampler2D uTarla;uniform vec2 uTar;uniform vec3 uTon;uniform vec3 uPus;uniform vec4 uAyar;varying vec2 vUv;varying vec2 vKoy;void main(){vec2 d=vUv-.5;float k=length(vKoy-.5);vec3 c=texture2D(uDoku,vUv).rgb;float l=dot(c,vec3(.36,.5,.14));c=mix(c,texture2D(uTarla,vKoy*uTar.y).rgb*(l*1.5+.28),uTar.x*smoothstep(.16,.34,l));c=mix(c,texture2D(uKoy,clamp(vKoy,0.,1.)).rgb,uAyar.w*(1.-smoothstep(uAyar.y,.5,k)));if(length(d)>uAyar.x)discard;c*=uTon;c=mix(c,uPus,smoothstep(uAyar.z*.45,uAyar.z,k));gl_FragColor=vec4(c,1.);}',
  });
  const zeminG = new T.BufferGeometry();
  const golgeMalz = new T.ShadowMaterial({ depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const zemin = new T.Mesh(zeminG, zeminMalz), zeminGolge = new T.Mesh(zeminG, golgeMalz); // ikincisi yalnız düşen gölgeyi çizer
  zeminGolge.receiveShadow = true; zeminGolge.renderOrder = 1;
  zemin.frustumCulled = zeminGolge.frustumCulled = false;
  sahne.add(zemin, zeminGolge);

  // ---------------------------------------------------------------- malzemeler
  /* ağaç kabuğu: dal boyunca uzayan damarlar (resim değil, burada üretilir) */
  const kabuk = (() => {
    const n = 128, v = new Uint8Array(n * n * 4), P = [[5, 1, 0.3], [11, 2, 1.7], [23, 3, 4.1], [41, 5, 2.6]];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const a = x / n * TAU, b = y / n * TAU, kay = Math.sin(b + Math.sin(a * 2) * 0.8) * 0.5;
      let h = 0;
      for (const [k, m, f] of P) h += Math.abs(Math.sin(a * k + f + kay * m + Math.sin(b * m + f) * 0.6)) / P.length;
      const o = (y * n + x) * 4; v[o] = v[o + 1] = v[o + 2] = Math.round(h * 255); v[o + 3] = 255;
    }
    const t = doku(new T.DataTexture(v, n, n), T.RepeatWrapping);
    t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true;
    return t;
  })();
  const dalMalz = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, bumpMap: kabuk, bumpScale: 2.2 });
  const dalSade = new T.MeshLambertMaterial({ vertexColors: true });
  const altin = new T.MeshStandardMaterial({ roughness: 0.34, metalness: 0.25 });
  const koyMalz = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const halkaMalz = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 });

  // ---------------------------------------------------------------- gövde ve dallar
  let K = null; // kurulan parçanın köşeleri
  const kose = (x, y, z, nx, ny, nz, r, ton, u, v) => { K.p.push(x, y, z); K.n.push(nx, ny, nz); K.r.push(r[0] * ton, r[1] * ton, r[2] * ton); K.u.push(u, v); };
  const ag = (o, N, M) => { for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = o + i * (M + 1) + j, b = a + M + 1; K.i.push(a, a + 1, b, b, a + 1, b + 1); } };
  const isik = (r) => r.map(dogrusal);
  /* eğri boyunca incelen yuvarlak dal; yan yön bir önceki halkadan taşınır: dal burulmaz */
  function dal({ P, w0, w1, renk, N, M }) {
    const c = new T.CubicBezierCurve3(...P.map((p) => new T.Vector3(...p))), r = isik(renk), o = K.p.length / 3;
    const C = new T.Vector3(), t = new T.Vector3(), b = new T.Vector3(1, 0, 0), d = new T.Vector3(), n = new T.Vector3(), boy = c.getLength(), sar = Math.max(1, Math.round(w0 / 3));
    for (let i = 0; i <= N; i++) {
      const s = i / N, w = w0 + (w1 - w0) * s;
      c.getPoint(s, C); c.getTangent(s, t);
      b.addScaledVector(t, -b.dot(t));
      if (b.lengthSq() < 1e-6) { b.set(Math.abs(t.x) > 0.9 ? 0 : 1, Math.abs(t.x) > 0.9 ? 1 : 0, 0); b.addScaledVector(t, -b.dot(t)); }
      b.normalize(); d.crossVectors(t, b);
      for (let j = 0; j <= M; j++) {
        const a = j / M * TAU;
        n.copy(b).multiplyScalar(Math.cos(a)).addScaledVector(d, Math.sin(a));
        kose(C.x + n.x * w, C.y + n.y * w, C.z + n.z * w, n.x, n.y, n.z, r, 1 + 0.09 * Math.sin(s * 9 + a * 2 + P[3][0]), j / M * sar, s * boy / 46);
      }
    }
    ag(o, N, M);
  }
  /* gövde: tepede ince, toprağa inerken köklere doğru beş yana açılır */
  function govde({ x, y, z, boy, f, renk }, N, M) {
    const r = isik(renk), o = K.p.length / 3;
    const yer = (s, a) => {
      const h = -8 + s * (boy + 8), dip = Math.exp(-Math.max(0, h) / 26), w = f * (8.6 + 7 * (1 - s) ** 1.4 + 11 * dip) * (1 + 0.3 * dip * Math.cos(5 * (a - 0.4)) + 0.035 * (1 - s) * Math.sin(3 * a + h * 0.03));
      return new T.Vector3(x + Math.sin(a) * w, y + h, z + Math.cos(a) * w);
    };
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
      const s = (i / N) ** 1.7, a = j / M * TAU, p = yer(s, a);
      const n = yer(s, a + 0.02).sub(yer(s, a - 0.02)).cross(yer(Math.min(1, s + 0.01), a).sub(yer(Math.max(0, s - 0.01), a))).normalize();
      if (n.x * Math.sin(a) + n.z * Math.cos(a) < 0) n.negate();
      kose(p.x, p.y, p.z, n.x, n.y, n.z, r, 0.8 + 0.2 * Math.min(1, s * 4) + 0.07 * Math.sin(5 * a), j / M * 4, s * boy / 60);
    }
    ag(o, N, M);
  }
  /* boğum: dalların birleştiği yeri yuvarlar */
  function bogum({ C, r, renk }, N, M) {
    const c = isik(renk), o = K.p.length / 3;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
      const f = Math.PI * (1 - i / N), a = j / M * TAU, x = Math.sin(f) * Math.cos(a), y = Math.cos(f), z = -Math.sin(f) * Math.sin(a);
      kose(C[0] + x * r, C[1] + y * r, C[2] + z * r, x, y, z, c, 1, j / M * 2, i / N);
    }
    ag(o, N, M);
  }

  let koy = null, agac = null, golgeR = 500;
  const at = (g) => { if (!g) return; sahne.remove(g); g.traverse((x) => { if (x.isInstancedMesh) x.dispose(); if (x.geometry) x.geometry.dispose(); }); };
  const dizi = (v, n) => new T.BufferAttribute(v instanceof Float32Array ? v : new Float32Array(v), n);

  /* v: köşe başına 9 sayı (yer, yön, renk): evler ve köyün ağaçları */
  function koyKur(v) {
    at(koy); koy = null;
    const n = v.length / 9;
    if (!n) return;
    const p = new Float32Array(n * 3), y = new Float32Array(n * 3), r = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { p[i * 3 + j] = v[i * 9 + j]; y[i * 3 + j] = v[i * 9 + 3 + j]; r[i * 3 + j] = dogrusal(v[i * 9 + 6 + j]); }
    /* üçgenin dönüş yönü, verilen dışa bakan yöne uydurulur: iki yüzlü malzeme yönü yanlış çevirmesin */
    for (let i = 0; i < n * 3; i += 9) {
      const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz2 = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
      if ((uy * vz - uz2 * vy) * y[i] + (uz2 * vx - ux * vz) * y[i + 1] + (ux * vy - uy * vx) * y[i + 2] < 0) for (let j = 0; j < 3; j++) { const t = p[i + 3 + j]; p[i + 3 + j] = p[i + 6 + j]; p[i + 6 + j] = t; }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', dizi(p, 3)); g.setAttribute('normal', dizi(y, 3)); g.setAttribute('color', dizi(r, 3));
    koy = new T.Mesh(g, koyMalz); koy.castShadow = koy.receiveShadow = true;
    sahne.add(koy);
  }
  /* d: { doku, en } bir kez; p, uv, ix: arazi ağı; koyR: köyün yarıçapı */
  function zeminKur({ doku: ham, en, p, uv, ix, koyR }) {
    if (!uz.uDoku.value) { const t = doku(new T.DataTexture(new Uint8Array(ham.buffer), en, en), T.ClampToEdgeWrapping); t.minFilter = T.LinearFilter; t.needsUpdate = true; uz.uDoku.value = t; }
    zeminG.dispose();
    zeminG.setAttribute('position', dizi(p, 3)); zeminG.setAttribute('uv', dizi(uv, 2)); zeminG.setIndex(new T.BufferAttribute(ix, 1));
    zeminG.computeVertexNormals();
    uz.uKoyR.value = koyR;
  }
  /* a: { govde, dal, bogum, yuzuk, halka (köşe başına 7 sayı), R (gölgenin kapladığı yarıçap), ust }, sade: hafif çizim */
  function agacKur(a, sade) {
    at(agac); agac = new T.Group(); sahne.add(agac);
    K = { p: [], n: [], r: [], u: [], i: [] };
    for (const g of a.govde) govde(g, sade ? 10 : 22, sade ? 15 : 40);
    for (const d of a.dal) dal(sade ? { ...d, N: Math.ceil(d.N * 0.6), M: 6 } : d);
    for (const b of a.bogum) bogum(b, sade ? 4 : 7, sade ? 6 : 12);
    if (K.i.length) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', dizi(K.p, 3)); g.setAttribute('normal', dizi(K.n, 3)); g.setAttribute('color', dizi(K.r, 3)); g.setAttribute('uv', dizi(K.u, 2)); g.setIndex(K.i);
      const m = new T.Mesh(g, sade ? dalSade : dalMalz);
      m.castShadow = m.receiveShadow = true; agac.add(m);
    }
    K = null;
    if (a.yuzuk.length) { // evlilik bağı: dalın ucunu saran altın yüzük
      const m = new T.InstancedMesh(new T.TorusGeometry(1, 0.2, sade ? 5 : 10, sade ? 14 : 32), altin, a.yuzuk.length), M = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, 0)), r = new T.Color();
      a.yuzuk.forEach((y, i) => { m.setMatrixAt(i, M.compose(new T.Vector3(...y.C), q, new T.Vector3(y.r, y.r, y.r))); m.setColorAt(i, r.setRGB(...y.renk, T.SRGBColorSpace)); });
      m.castShadow = true; m.frustumCulled = false; agac.add(m);
    }
    if (a.halka.length) { // kuşak çizgileri (ve hafif çizimde yumuşak gölge)
      const n = a.halka.length / 7, p = new Float32Array(n * 3), r = new Float32Array(n * 4), g = new T.BufferGeometry();
      for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { p[i * 3 + j] = a.halka[i * 7 + j]; r[i * 4 + j] = dogrusal(a.halka[i * 7 + 3 + j]); } r[i * 4 + 3] = a.halka[i * 7 + 6]; }
      g.setAttribute('position', dizi(p, 3)); g.setAttribute('color', dizi(r, 4));
      const m = new T.Mesh(g, halkaMalz); m.renderOrder = 2; agac.add(m);
    }
    /* güneş: gölgesi köyü ve ağacın tamamını kapsar */
    golgeR = Math.max(a.R, a.ust * 0.62) * 1.12;
    gunes.target.position.set(0, a.ust * 0.3, 0); gunes.position.copy(YON).multiplyScalar(golgeR * 3).add(gunes.target.position);
    const s = gunes.shadow.camera;
    s.left = s.bottom = -golgeR; s.right = s.top = golgeR; s.near = golgeR; s.far = golgeR * 5; s.updateProjectionMatrix();
    gunes.castShadow = zeminGolge.visible = !sade;
    R.shadowMap.needsUpdate = true;
  }

  /* b: { yer, hedef, fov (derece), yakin, uzak, kay } · kay: açık kartın boş bıraktığı alana ortalama */
  function ciz(b, gece) {
    const w = tuval.width, h = tuval.height;
    if (R.domElement.width !== kamera.userData.w || h !== kamera.userData.h) { R.setSize(w, h, false); kamera.userData.w = w; kamera.userData.h = h; }
    if (gece) { uz.uTon.value.set(0.5, 0.56, 0.8); uz.uPus.value.set(0.16, 0.2, 0.42); gok.color.setRGB(0.36, 0.44, 0.72); gok.groundColor.setRGB(0.1, 0.11, 0.2); gok.intensity = 1.1; gunes.color.setRGB(0.6, 0.7, 1); gunes.intensity = 1.1; golgeMalz.opacity = 0.34; } else { uz.uTon.value.set(1.04, 1.03, 1); uz.uPus.value.set(0.66, 0.82, 0.96); gok.color.setRGB(0.8, 0.9, 1); gok.groundColor.setRGB(0.5, 0.42, 0.3); gok.intensity = 1.7; gunes.color.setRGB(1, 0.94, 0.82); gunes.intensity = 3; golgeMalz.opacity = 0.42; }
    kamera.fov = b.fov; kamera.aspect = w / h; kamera.near = b.yakin; kamera.far = b.uzak; kamera.updateProjectionMatrix();
    kamera.projectionMatrix.elements[8] -= b.kay[0]; kamera.projectionMatrix.elements[9] -= b.kay[1];
    kamera.projectionMatrixInverse.copy(kamera.projectionMatrix).invert();
    kamera.position.set(...b.yer); kamera.lookAt(...b.hedef);
    R.render(sahne, kamera);
  }
  /* kilitlenince ağaçtan iz kalmaz */
  function sil() { at(agac); agac = null; R.clear(); }
  return { zemin: zeminKur, koy: koyKur, agac: agacKur, ciz, sil, golgeTazele: () => { R.shadowMap.needsUpdate = true; } };
};
