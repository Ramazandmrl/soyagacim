/* Soy Ağacım · 3B görünüm (0.20.0): three.js (three/three.min.js, MIT). Dosya da kütüphane de yalnız 3B ilk açıldığında
   yüklenir. Ağacın düzeni, ad etiketleri ve dokunma soy.js'tedir; burası ağacı gerçek Şambayat'ın üstüne çizer:
   arazi Copernicus yükseklik verisi, zemin Sentinel-2 uydu görüntüsü, evlerin yeri OpenStreetMap, çatı tonları ve
   ağaçlıklar uydudandır; duvar, pencere ve kat sayısı temsilîdir. Ağaç yapraksızdır (v48).
   Gölgeler yalnız sahne değişince hesaplanır; kamera dönerken yeniden çizilmez (telefonun pili ve belleği için). */
'use strict';
window.SoyAgac3B = async (tuval, { hafif, haber }) => {
  const T = window.THREE, TAU = Math.PI * 2, MP = 0.97, KY = 397.8, UZAK = 32500, YAKIN = 6000; // MP: köy karesinin bir noktası kaç metre · KY: köyün yarıçapı (birim)
  const PARMAK = window.matchMedia('(pointer: coarse)').matches;
  /* arazinin yükseklikleri (çeyrek metre; 65 km ve 12 km'lik iki kare): satır içi farklar, 16 bit, sıkıştırılmış. Açılamazsa zemin düzdür */
  const yuk = await (async () => {
    const y = await fetch('yer/koy-yuk.bin'), b = new Uint8Array(await new Response(y.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = b.length / 2, v = new Float32Array(n);
    for (let i = 0, t = 0; i < n; i++) { if (i % 256 === 0) t = 0; t += ((b[i] | b[n + i] << 8) << 16) >> 16; v[i] = t; }
    return v;
  })().catch(() => null);
  const R = new T.WebGLRenderer({ canvas: tuval, antialias: !hafif, alpha: false, powerPreference: 'low-power' });
  R.setPixelRatio(1); R.setClearColor(0x9cc4e4, 1); // boyu soy.js verir
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.shadowMap.autoUpdate = false;
  const sahne = new T.Scene(), kamera = new T.PerspectiveCamera();
  const gok = new T.HemisphereLight(), gunes = new T.DirectionalLight();
  const YON = new T.Vector3(-0.62, 0.62, 0.42).normalize(); // öğleden sonra güneşi: güneybatıdan
  gunes.shadow.mapSize.setScalar(PARMAK ? 1536 : 2048);
  gunes.shadow.bias = -0.0006; gunes.shadow.normalBias = 1.2; gunes.shadow.radius = 3;
  sahne.add(gok, gunes, gunes.target); sahne.fog = new T.FogExp2(0xffffff, 1e-5);
  let KZ = 1, geceVar = null;

  const dogrusal = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); // ekran rengi → ışık hesabının rengi
  const kar = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const EN = R.capabilities.getMaxAnisotropy();
  const resim = (yol, renkli, sar = T.ClampToEdgeWrapping) => {
    const t = new T.Texture(), i = new Image();
    t.flipY = false; t.wrapS = t.wrapT = sar; t.anisotropy = Math.min(8, EN); if (renkli) t.colorSpace = T.SRGBColorSpace;
    i.onload = () => { t.image = i; t.needsUpdate = true; haber(); }; i.src = yol;
    return t;
  };
  const boyali = (w, h, ciz, renkli = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Math.min(8, EN); if (renkli) t.colorSpace = T.SRGBColorSpace; return t; };

  // ---------------------------------------------------------------- arazi
  /* metre cinsinden yer (x doğu, z güney; köy karesinin ortasından) → köyün ortasına göre yükseklik, metre */
  const hOku = (kat, x, z) => {
    if (!yuk) return 0;
    const yari = kat ? YAKIN : UZAK, n = 256, u = Math.min(n - 1.001, Math.max(0, (x + yari) / (2 * yari) * (n - 1))), v = Math.min(n - 1.001, Math.max(0, (z + yari) / (2 * yari) * (n - 1))), X = u | 0, Z = v | 0, a = u - X, b = v - Z, o = (kat * n + Z) * n + X;
    return ((yuk[o] * (1 - a) + yuk[o + 1] * a) * (1 - b) + (yuk[o + n] * (1 - a) + yuk[o + n + 1] * a) * b) / 4;
  };
  const H0 = hOku(1, 0, 0);
  const metre = (x, z) => { const r = Math.max(Math.abs(x), Math.abs(z)), w = Math.min(1, Math.max(0, (r - YAKIN * 0.8) / (YAKIN * 0.18))); return (w < 1 ? hOku(1, x, z) * (1 - w) : 0) + (w > 0 ? hOku(0, x, z) * w : 0) - H0; };
  const birim = () => KY * KZ / (500 * MP); // bir metre kaç birim
  const yukseklik = (x, z) => { const b = birim(); return metre(x / b, z / b) * b * 1.35; };

  const uz = { uKoy: { value: resim('yer/koy.webp', true) }, uYak: { value: resim('yer/yakin.webp', true) }, uUzk: { value: resim('yer/uzak.webp', true) }, uGr: { value: null }, uB: { value: 1 }, uTn: { value: 1 } };
  uz.uGr.value = (() => { // toprağın ince dokusu
    const n = 256, v = new Uint8Array(n * n * 4), vn = (x, y, m, k) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), q = (i, j) => kar((X + i) % m + k * 977, (Y + j) % m); return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - w) + (q(0, 1) * (1 - u) + q(1, 1) * u) * w; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4; let s = 0, a = 0.5; for (let i = 0, m = 8; i < 5; i++, m *= 2, a *= 0.62) s += a * vn(x * m / n, y * m / n, m, i); v[o] = v[o + 1] = v[o + 2] = Math.min(255, s * 205); v[o + 3] = 255; }
    const t = new T.DataTexture(v, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, EN); t.needsUpdate = true; return t;
  })();
  const zeminMalz = new T.MeshLambertMaterial({ side: T.DoubleSide });
  zeminMalz.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uz);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vYr;uniform float uB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYr=position.xz/uB;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vYr;uniform sampler2D uKoy,uYak,uUzk,uGr;uniform float uTn;').replace('#include <map_fragment>', `
      vec2 k1=vYr/970.+.5,k2=vYr/12000.+.5,k3=vYr/65000.+.5;float r=length(vYr);
      vec3 z=texture2D(uUzk,k3).rgb;vec2 a2=abs(k2-.5);z=mix(z,texture2D(uYak,k2).rgb,1.-smoothstep(.42,.495,max(a2.x,a2.y)));
      vec2 a1=abs(k1-.5);z=mix(z,texture2D(uKoy,k1).rgb,1.-smoothstep(.43,.497,max(a1.x,a1.y)));
      mat2 dn=mat2(.8,.6,-.6,.8),dm=mat2(.36,.93,-.93,.36);float g=texture2D(uGr,dn*vYr/61.).r*.4+texture2D(uGr,dm*vYr/277.+.3).r*.6;z*=1.+(g-.5)*.7*(1.-smoothstep(1500.,6000.,r));
      if(r>32300.)discard;diffuseColor.rgb*=z*uTn;`);
  };
  const zeminG = new T.BufferGeometry(), zemin = new T.Mesh(zeminG, zeminMalz);
  zemin.receiveShadow = true; zemin.frustumCulled = false; sahne.add(zemin);
  /* iç içe halkalar: köyde sık, ufka doğru seyrek */
  function zeminKur(kz) {
    KZ = kz;
    const N = hafif ? 72 : 132, M = hafif ? 96 : 200, b = birim(), p = new Float32Array((N + 1) * (M + 1) * 3), n = new Float32Array(p.length), ix = [];
    for (let i = 0; i <= N; i++) { const t = i / N, r = 700 * t + (UZAK - 700) * t ** 4.2; for (let j = 0; j <= M; j++) { const a = j / M * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r, o = (i * (M + 1) + j) * 3; p[o] = x * b; p[o + 1] = metre(x, z) * b * 1.35; p[o + 2] = z * b; n[o + 1] = 1; } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, c = a + M + 1; ix.push(a, a + 1, c, c, a + 1, c + 1); }
    zeminG.dispose(); zeminG.setAttribute('position', new T.BufferAttribute(p, 3)); zeminG.setAttribute('normal', new T.BufferAttribute(n, 3)); zeminG.setIndex(ix); // normal yukarıdır: yamaçların ışığı görüntünün içindedir
    uz.uB.value = b; sahne.fog.density = 6.5e-5 / KZ;
  }

  // ---------------------------------------------------------------- gökyüzü
  const gokMalz = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, toneMapped: false, uniforms: { uG: { value: YON }, uGece: { value: 0 }, uGr: uz.uGr },
    vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);p.z=0.;gl_Position=p;}',
    fragmentShader: `varying vec3 vD;uniform vec3 uG;uniform float uGece;uniform sampler2D uGr;
      float h1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
      void main(){vec3 d=normalize(vD);float y=max(d.y,0.),s=max(dot(d,uG),0.);
      vec3 c=mix(vec3(.80,.87,.92),vec3(.50,.69,.89),smoothstep(0.,.2,y));c=mix(c,vec3(.17,.38,.70),smoothstep(.12,.75,y));
      c+=vec3(1.,.82,.55)*(pow(s,7.)*.16*(1.-y*.6)+pow(s,60.)*.25)+vec3(1.,.95,.85)*smoothstep(.9994,.9998,s);
      if(d.y>.012){vec2 q=d.xz/(d.y+.09)*.13;float a=texture2D(uGr,q*.5).r*.62+texture2D(uGr,q*1.7+.4).r*.38,b=texture2D(uGr,(q+uG.xz*.02)*.5).r*.62+texture2D(uGr,(q+uG.xz*.02)*1.7+.4).r*.38;
      float k=smoothstep(.5,.72,a)*smoothstep(.012,.16,d.y);vec3 bl=mix(vec3(.74,.79,.86),vec3(1.,.985,.95),clamp(.62+(a-b)*3.,0.,1.));c=mix(c,bl,k*.82);}
      vec3 g=mix(vec3(.10,.15,.29),vec3(.012,.022,.07),smoothstep(0.,.55,y));vec3 i=floor(d*210.);float yl=step(.985,h1(i));g+=yl*h1(i+3.)*smoothstep(.0,.22,y)*1.3*(1.-smoothstep(.15,.6,length(fract(d*210.)-.5)));
      g+=vec3(.95,.93,.84)*smoothstep(.99945,.9996,s)+vec3(.35,.42,.6)*pow(s,40.)*.35;
      c=mix(c,g,uGece);if(d.y<0.)c=mix(c,mix(vec3(.55,.5,.42),vec3(.03,.04,.08),uGece),smoothstep(0.,-.3,d.y));gl_FragColor=vec4(c,1.);}` });
  const gokKure = new T.Mesh(new T.IcosahedronGeometry(1, 5), gokMalz); gokKure.frustumCulled = false; gokKure.renderOrder = -10; sahne.add(gokKure);
  /* gökyüzünün kendisi de ışık verir: kabuk ve altın yüzükler çevreyi yansıtır */
  function cevreIsigi() {
    if (hafif) return;
    const s = new T.Scene(), m = new T.Mesh(gokKure.geometry, gokMalz.clone()); m.material.uniforms.uG.value = YON; m.material.uniforms.uGece.value = gokMalz.uniforms.uGece.value; m.material.uniforms.uGr = uz.uGr; m.frustumCulled = false; s.add(m);
    const p = new T.PMREMGenerator(R), eski = sahne.environment; sahne.environment = p.fromScene(s, 0.02, 0.1, 10).texture; p.dispose(); m.material.dispose(); if (eski) eski.dispose();
  }

  // ---------------------------------------------------------------- malzemeler
  const kabukRenk = resim('yer/kabuk-color.webp', true, T.RepeatWrapping), kabukYon = hafif ? null : resim('yer/kabuk-normal.webp', false, T.RepeatWrapping);
  const KB = [0.105, 0.062, 0.036]; // kabuk resminin ortalama rengi: dalın rengi buna bölünür, aile renkleri damarların üstünde okunur
  const dalMalz = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0, map: kabukRenk, normalMap: kabukYon, normalScale: new T.Vector2(1.5, 1.5), envMapIntensity: 0.55 });
  const dalSade = new T.MeshLambertMaterial({ vertexColors: true, map: kabukRenk });
  const altin = new T.MeshStandardMaterial({ roughness: 0.24, metalness: 0.92, envMapIntensity: 1.5 });
  const halkaMalz = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, toneMapped: false });
  /* sıva ve pencere: bir karo bir pencere eni, bir kat boyu */
  const PENCERE = [[34, 34, 46, 58], [162, 34, 46, 58], [290, 26, 60, 88], [418, 34, 46, 58]];
  const duvarD = boyali(512, 128, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${kar(i, 1) < 0.5 ? '90,75,55' : '255,255,255'},${kar(i, 2) * 0.07})`; c.fillRect(kar(i, 3) * w, kar(i, 4) * h, 1 + kar(i, 5) * 16, 1 + kar(i, 6) * 5); }
    c.fillStyle = 'rgba(90,75,60,.28)'; c.fillRect(0, h - 5, w, 5);
    PENCERE.forEach(([x, y, a, b], i) => { c.fillStyle = 'rgba(70,58,45,.5)'; c.fillRect(x - 3, y - 2, a + 6, b + 7); c.fillStyle = '#e9e6de'; c.fillRect(x - 3, y - 4, a + 6, b + 5); const g = c.createLinearGradient(x, y, x + a, y + b); g.addColorStop(0, '#5b7388'); g.addColorStop(0.5, '#2b3a47'); g.addColorStop(1, '#415567'); c.fillStyle = g; c.fillRect(x, y, a, b); c.fillStyle = '#e9e6de'; c.fillRect(x + a / 2 - 1.5, y, 3, b); if (i === 2) c.fillRect(x, y + 26, a, 3); });
  });
  const pencereD = boyali(512, 128, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); PENCERE.forEach(([x, y, a, b], i) => { if (i === 1) return; c.fillStyle = ['#ffc56e', '', '#b98a4c', '#ffdf9c'][i]; c.fillRect(x, y, a, b); }); });
  const kiremitD = boyali(128, 128, (c, w, h) => { c.fillStyle = '#c9bdb4'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const t = 0.8 + kar(x, y) * 0.32, g = c.createLinearGradient(x * 16, 0, x * 16 + 16, 0), v = (q) => { const n = Math.min(255, Math.round(215 * t * q)); return `rgb(${n},${n},${n})`; }; g.addColorStop(0, v(0.6)); g.addColorStop(0.45, v(1.18)); g.addColorStop(1, v(0.62)); c.fillStyle = g; c.fillRect(x * 16, y * 16, 16, 16); c.fillStyle = 'rgba(30,15,8,.5)'; c.fillRect(x * 16, y * 16 + 13.5, 16, 2.5); } });
  const damD = boyali(128, 128, (c, w, h) => { c.fillStyle = '#eee'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${kar(i, 21) < 0.65 ? '70,62,50' : '255,255,255'},${kar(i, 22) * 0.12})`; const r = 1 + kar(i, 23) * 9; c.fillRect(kar(i, 24) * w, kar(i, 25) * h, r, r * (0.4 + kar(i, 26))); } });
  const evMalz = [new T.MeshLambertMaterial({ vertexColors: true, map: duvarD, emissiveMap: pencereD, emissive: 0 }), new T.MeshLambertMaterial({ vertexColors: true, map: kiremitD }), new T.MeshLambertMaterial({ vertexColors: true, map: damD })];
  const yaprakMalz = new T.MeshLambertMaterial({ vertexColors: true });
  /* yaprak kümeleri: yüzeyde benekli ışık, kenarlarda tırtıklı siluet */
  yaprakMalz.onBeforeCompile = (s) => {
    s.uniforms.uGr = uz.uGr;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYp,vYn,vYb;varying float vYt;').replace('#include <project_vertex>', `#include <project_vertex>
      vYp=position;vYt=fract(dot(instanceMatrix[3].xz,vec2(.137,.311)));vYn=normalize(normalMatrix*mat3(instanceMatrix)*(position-vec3(0.,.95,0.)));vYb=normalize(-mvPosition.xyz);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vYp,vYn,vYb;varying float vYt;uniform sampler2D uGr;').replace('#include <color_fragment>', `#include <color_fragment>
      vec2 yk=vec2(atan(vYp.z,vYp.x)*.32,vYp.y*.45)+vYt;float yb=texture2D(uGr,yk*.9).r*.45+texture2D(uGr,yk*2.3+.37).r*.55;
      if(dot(normalize(vYn),normalize(vYb))<(yb-.2)*.85)discard;diffuseColor.rgb*=.35+yb*1.35;`);
  };

  // ---------------------------------------------------------------- gövde ve dallar
  let K = null; // kurulan parçanın köşeleri
  const kose = (x, y, z, nx, ny, nz, r, ton, u, v) => { K.p.push(x, y, z); K.n.push(nx, ny, nz); K.r.push(r[0] * ton / KB[0], r[1] * ton / KB[1], r[2] * ton / KB[2]); K.u.push(u, v); };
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

  let koy = null, agac = null, golgeR = 500, koyKz = 0;
  /* gölge haritası ağacı da köyü de kapsar */
  function golgeKur(r, ust) {
    golgeR = Math.max(r * 1.12, ust * 0.7, KY * KZ * 1.2);
    gunes.target.position.set(0, ust * 0.3, 0); gunes.position.copy(YON).multiplyScalar(golgeR * 3).add(gunes.target.position);
    const s = gunes.shadow.camera;
    s.left = s.bottom = -golgeR; s.right = s.top = golgeR; s.near = golgeR; s.far = golgeR * 5; s.updateProjectionMatrix();
    gunes.castShadow = !hafif;
  }
  const at = (g) => { if (!g) return; sahne.remove(g); g.traverse((x) => { if (x.isInstancedMesh) x.dispose(); if (x.geometry) x.geometry.dispose(); }); };
  const dizi = (v, n) => new T.BufferAttribute(v instanceof Float32Array ? v : new Float32Array(v), n);

  // ---------------------------------------------------------------- köy: evler ve ağaçlıklar
  const onluk = (h) => [1, 3, 5].map((i) => dogrusal(parseInt(h.slice(i, i + 2), 16) / 255));
  const SIVA = ['#efe6d6', '#e6d6bc', '#f4f1ea', '#d9cdb8', '#dfe2df', '#e9cfb4', '#cfc4b2', '#f0dfc3'].map(onluk), KIREMIT = ['#a4553a', '#b5644a', '#93492f', '#bd7355'].map(onluk), DAM = ['#a9a094', '#bdb5a8', '#d0cabf', '#e4e1da'].map(onluk);
  function koyKur() {
    if (koyKz === KZ || !window.SoyKoy) return;
    koyKz = KZ; at(koy); koy = new T.Group(); sahne.add(koy);
    const ek = window.SoySambayat || { ek: '', cati: '', agac: '' }, m = birim(), o = m * MP, L = [0, 1, 2].map(() => ({ p: [], n: [], r: [], u: [], i: [] }));
    const yuz = (no, a, b, c, d, r, u, v) => { // dört köşe (dışarıdan bakınca saat yönünün tersine)
      const g = L[no], k = g.p.length / 3, e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(...n) || 1;
      [a, b, c, d].forEach((q, j) => { g.p.push(...q); g.n.push(n[0] / l, n[1] / l, n[2] / l); g.r.push(...r); g.u.push(j === 1 || j === 2 ? u[1] : u[0], j > 1 ? v[1] : v[0]); }); g.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    const evler = [...window.SoyKoy.ev.split(';'), ...ek.ek.split(';')].filter(Boolean);
    evler.forEach((t, i) => {
      const [px, py, en, boy, aci] = t.split(',').map(Number), x = (px - 500) * o, z = (py - 500) * o, uzun = en >= boy, a = aci * Math.PI / 180 + (uzun ? 0 : Math.PI / 2), A = Math.max(en, boy) * o / 2 * 0.96, B = Math.min(en, boy) * o / 2 * 0.96, cs = Math.cos(a), sn = Math.sin(a);
      const tur = +(ek.cati[i] || 0), kat = Math.min(3, 1 + (kar(i, 3) < 0.55 ? 1 : 0) + (en * boy > 260 && kar(i, 4) < 0.45 ? 1 : 0)), H = kat * 3.1 * m, y = yukseklik(x, z), n = (u, v, h) => [x + u * cs - v * sn, h, z + u * sn + v * cs], ust = y + H, dip = y - 2.5 * m;
      const f = 0.86 + kar(i, 7) * 0.2, sv = SIVA[Math.floor(kar(i, 1) * SIVA.length)].map((q) => q * f), k = [[A, -B], [-A, -B], [-A, B], [A, B]], kay = Math.floor(kar(i, 8) * 4) / 4;
      for (let j = 0; j < 4; j++) { const p = k[j], q = k[(j + 1) % 4], s = Math.max(1, Math.round((j % 2 ? 2 * B : 2 * A) / (3.6 * m))) / 4; yuz(0, n(p[0], p[1], dip), n(q[0], q[1], dip), n(q[0], q[1], ust), n(p[0], p[1], ust), sv, [kay, kay + s], [2.5 / 3.1, -kat]); }
      if (tur > 3) { // kiremit çatı
        const c = KIREMIT[tur - 4].map((q) => q * (0.85 + kar(i, 9) * 0.3)), s = 0.5 * m, e = Math.min(3.2 * m, (B + s) * 0.52), t2 = ust + e, sa = ust - 0.12 * m, U = (A + s) / (2 * m), V = (B + s) / (2 * m), kr = A > B * 1.25 ? A - B * 0.75 : 0; // kırma çatı
        yuz(1, n(A + s, -B - s, sa), n(-A - s, -B - s, sa), n(-kr, 0, t2), n(kr, 0, t2), c, [0, U], [V, 0]); yuz(1, n(-A - s, B + s, sa), n(A + s, B + s, sa), n(kr, 0, t2), n(-kr, 0, t2), c, [0, U], [V, 0]);
        yuz(1, n(-A - s, -B - s, sa), n(-A - s, B + s, sa), n(-kr, 0, t2), n(-kr, 0, t2), c, [0, V], [V, 0]); yuz(1, n(A + s, B + s, sa), n(A + s, -B - s, sa), n(kr, 0, t2), n(kr, 0, t2), c, [0, V], [V, 0]);
      } else { // düz dam, çevresinde alçak duvar; kiminde su deposu ya da güneş paneli
        const c = DAM[tur].map((q) => q * (0.9 + kar(i, 9) * 0.2)), pr = 0.55 * m, ic = 0.25 * m, U = A / (3 * m), V = B / (3 * m);
        yuz(2, n(-A, B, ust), n(A, B, ust), n(A, -B, ust), n(-A, -B, ust), c, [0, U], [0, V]);
        for (let j = 0; j < 4; j++) { const p = k[j], q = k[(j + 1) % 4], d = (w) => [w[0] - Math.sign(w[0]) * ic, w[1] - Math.sign(w[1]) * ic], p2 = d(p), q2 = d(q); yuz(2, n(p[0], p[1], ust), n(q[0], q[1], ust), n(q[0], q[1], ust + pr), n(p[0], p[1], ust + pr), sv, [0, 1], [0, 0.1]); yuz(2, n(p[0], p[1], ust + pr), n(q[0], q[1], ust + pr), n(q2[0], q2[1], ust + pr), n(p2[0], p2[1], ust + pr), c, [0, 1], [0, 0.05]); yuz(2, n(q2[0], q2[1], ust), n(p2[0], p2[1], ust), n(p2[0], p2[1], ust + pr), n(q2[0], q2[1], ust + pr), c, [0, 1], [0, 0.1]); }
        if (kar(i, 11) < 0.55 && B > 2.4 * m) { const u = A * (kar(i, 12) - 0.5), v = B * (kar(i, 13) - 0.5) * 0.8, w = 0.95 * m, r = kar(i, 14) < 0.5 ? [0.55, 0.57, 0.6] : [0.05, 0.08, 0.14], h = ust + (r[0] > 0.3 ? 1.5 : 1.1) * m, g = [[w, -w], [-w, -w], [-w, w], [w, w]].map((q) => [u + q[0], v + q[1]]);
          for (let j = 0; j < 4; j++) yuz(2, n(...g[j], ust), n(...g[(j + 1) % 4], ust), n(...g[(j + 1) % 4], h), n(...g[j], h), r, [0, 0.2], [0, 0.2]); yuz(2, n(...g[2], h), n(...g[3], h), n(...g[0], h), n(...g[1], h), r, [0, 0.2], [0, 0.2]); }
      }
    });
    L.forEach((g, i) => { if (!g.i.length) return; const b = new T.BufferGeometry(); b.setAttribute('position', dizi(g.p, 3)); b.setAttribute('normal', dizi(g.n, 3)); b.setAttribute('color', dizi(g.r, 3)); b.setAttribute('uv', dizi(g.u, 2)); b.setIndex(g.i); const w = new T.Mesh(b, evMalz[i]); w.castShadow = w.receiveShadow = true; koy.add(w); });
    /* ağaçlıklar: yaprak topları alttan koyu, üstten aydınlık */
    const ag = [...window.SoyKoy.agac.split(';'), ...ek.agac.split(';')].filter(Boolean), sec = ag.filter((_, i) => !hafif ? !PARMAK || i % 2 === 0 : i % 5 === 0);
    if (sec.length) {
      const g = new T.IcosahedronGeometry(1, hafif ? 0 : 1), p = g.attributes.position, c = new Float32Array(p.count * 3), y = new Float32Array(p.count * 3), v = new T.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const s = 0.8 + kar(Math.round(v.x * 50), Math.round(v.y * 50) * 131 + Math.round(v.z * 50)) * 0.42, t = 0.5 + 0.5 * (v.y * 0.5 + 0.5); y.set([v.x, v.y * 0.8 + 0.35, v.z], i * 3); p.setXYZ(i, v.x * s, v.y * s * 0.92 + 0.95, v.z * s); c.fill(t, i * 3, i * 3 + 3); }
      g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('normal', new T.BufferAttribute(y, 3));
      const w = new T.InstancedMesh(g, yaprakMalz, sec.length), M = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), r = new T.Color(), YE = ['#56663f', '#5f7046', '#47583a', '#6f7a4e', '#7c8259'];
      sec.forEach((t, i) => { const [px, py] = t.split(',').map(Number), x = (px - 500) * o, z = (py - 500) * o, b = (2.1 + kar(i, 5) * 2.3) * m, h = b * (0.95 + kar(i, 8) * 0.75); w.setMatrixAt(i, M.compose(new T.Vector3(x, yukseklik(x, z), z), q.setFromAxisAngle(Y, kar(i, 9) * TAU), new T.Vector3(b, h, b))); w.setColorAt(i, r.set(YE[Math.floor(kar(i, 6) * YE.length)]).multiplyScalar(0.8 + kar(i, 10) * 0.5)); });
      w.castShadow = w.receiveShadow = true; w.frustumCulled = false; koy.add(w);
    }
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
    golgeKur(a.R, a.ust);
    gunes.castShadow = !sade;
    R.shadowMap.needsUpdate = true;
  }


  /* b: { yer, hedef, fov (derece), yakin, uzak, kay } · kay: açık kartın boş bıraktığı alana ortalama */
  function ciz(b, gece) {
    const w = tuval.width, h = tuval.height;
    if (w !== kamera.userData.w || h !== kamera.userData.h) { R.setSize(w, h, false); kamera.userData.w = w; kamera.userData.h = h; }
    if (geceVar !== gece) {
      geceVar = gece; gokMalz.uniforms.uGece.value = gece ? 1 : 0;
      if (gece) { uz.uTn.value = 0.5; sahne.fog.color.setRGB(0.10, 0.15, 0.29, T.SRGBColorSpace); gok.color.setRGB(0.3, 0.4, 0.75); gok.groundColor.setRGB(0.1, 0.11, 0.2); gok.intensity = 0.9; gunes.color.setRGB(0.55, 0.68, 1); gunes.intensity = 1.1; evMalz[0].emissive.setRGB(1, 0.72, 0.34); evMalz[0].emissiveIntensity = 1.5; }
      else { uz.uTn.value = 1; sahne.fog.color.setRGB(0.78, 0.86, 0.92, T.SRGBColorSpace); gok.color.setRGB(0.72, 0.85, 1); gok.groundColor.setRGB(0.42, 0.33, 0.24); gok.intensity = 1.0; gunes.color.setRGB(1, 0.89, 0.72); gunes.intensity = 2.75; evMalz[0].emissive.setRGB(0, 0, 0); }
      cevreIsigi();
    }
    kamera.fov = b.fov; kamera.aspect = w / h; kamera.near = b.yakin; kamera.far = b.uzak; kamera.updateProjectionMatrix();
    kamera.projectionMatrix.elements[8] -= b.kay[0]; kamera.projectionMatrix.elements[9] -= b.kay[1];
    kamera.projectionMatrixInverse.copy(kamera.projectionMatrix).invert();
    kamera.position.set(...b.yer); kamera.lookAt(...b.hedef);
    R.render(sahne, kamera);
  }
  /* kilitlenince ağaçtan iz kalmaz */
  function sil() { at(agac); agac = null; R.clear(); }
  return { zemin: zeminKur, golge: golgeKur, koy: koyKur, agac: agacKur, yuk: (x, z, kz) => { const e = KZ; KZ = kz; const y = yukseklik(x, z); KZ = e; return y; }, ciz, sil, golgeTazele: () => { geceVar = null; R.shadowMap.needsUpdate = true; } };
};
