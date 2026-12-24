/* Soy Ağacım · gerçek harita (0.9.0): OpenStreetMap verisi, OpenFreeMap hizmeti, MapLibre çizimi (web/harita/).
   Yalnız harita açıkken ve Ayar'da "Gerçek harita" seçiliyken internete bağlanır; tek adres tiles.openfreemap.org.
   Hizmet internet adresini ve bakılan bölgeyi görür. Aile adı, kayıt ya da işaret GÖNDERİLMEZ: işaretler bu haritanın
   üstündeki tuvalde, cihazda çizilir. İnternet yoksa ya da hizmet yanıt vermezse soy.js çizim haritayı gösterir. */
'use strict';
window.SoyGercek = (kutu, haber, ayar) => { // ayar(): { hafif, oran (çizim sıklığı), parca (bellekte tutulan parça) }
  const ADRES = 'https://tiles.openfreemap.org';
  let H = null, kurulum = null, yuklendi = false, parca = false, bozuk = false, hataSay = 0, adlar = [], son = '';
  const ad = ['coalesce', ['get', 'name:tr'], ['get', 'name']];
  const z = (...d) => ['interpolate', ['exponential', 1.4], ['zoom'], ...d];
  const sinif = (...s) => ['match', ['get', 'class'], s, true, false];
  /* 0.20.0 · doğal renkler: altındaki uydu görüntüsüyle uyumlu toprak, orman ve su */
  function stil() {
    const K = 'openmaptiles', L = [];
    const alan = (id, kat, renk, sart, ek) => L.push({ id, type: 'fill', source: K, 'source-layer': kat, ...(sart ? { filter: sart } : {}), paint: { 'fill-color': renk, ...ek } });
    const cizgi = (id, kat, renk, en, sart, ek = {}, enAz = 0) => L.push({ id, type: 'line', source: K, 'source-layer': kat, minzoom: enAz, ...(sart ? { filter: sart } : {}), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': renk, 'line-width': en, ...ek } });
    L.push({ id: 'zemin', type: 'background', paint: { 'background-color': '#d9cdb4' } });
    L.push({ id: 'kabartma', type: 'raster', source: 'kabartma', maxzoom: 8, paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 5.5, 0.85, 8, 0], 'raster-saturation': 0.55, 'raster-contrast': 0.12 } });
    alan('orman', 'landcover', '#6f8a5c', sinif('wood'), { 'fill-opacity': 0.72 });
    alan('cayir', 'landcover', '#a9b585', sinif('grass', 'wetland'), { 'fill-opacity': 0.75 });
    alan('tarla', 'landcover', '#cdbd92', sinif('farmland'), { 'fill-opacity': 0.5 });
    alan('mahalle', 'landuse', '#e2d8c6', sinif('residential', 'suburb', 'neighbourhood'), { 'fill-opacity': 0.8 });
    alan('okul', 'landuse', '#ddcdb0', sinif('school', 'university', 'college', 'kindergarten', 'hospital'), { 'fill-opacity': 0.8 });
    alan('mezarlik', 'landuse', '#93a583', sinif('cemetery'));
    alan('saha', 'landuse', '#7f9f73', sinif('pitch', 'stadium', 'playground'));
    alan('park', 'park', '#8fa877', null, { 'fill-opacity': 0.45 });
    alan('su', 'water', '#2c5f80', ['!=', ['get', 'brunnel'], 'tunnel']);
    cizgi('akarsu', 'waterway', '#3c7091', z(8, 0.6, 14, 2.6, 18, 9), ['!=', ['get', 'brunnel'], 'tunnel'], {}, 7);
    const yollar = [['patika', ['path'], '#a08a68', [14, 0.7, 18, 3], 14], ['ara', ['service', 'track'], '#f1ece2', [13, 0.6, 16, 3, 18, 8], 13], ['sokak', ['minor'], '#ffffff', [12, 0.6, 15, 3.4, 18, 17], 12],
      ['cadde', ['secondary', 'tertiary'], '#f3e2ae', [9, 0.7, 14, 4, 18, 21], 8], ['anayol', ['primary', 'trunk'], '#e6b876', [6, 0.7, 10, 2, 14, 5, 18, 25], 6], ['otoyol', ['motorway'], '#d08a5c', [5, 0.8, 10, 2.6, 14, 6.5, 18, 28], 5]];
    const kat = (d, k, e) => d.map((v, i) => (i % 2 ? v * k + e : v));
    for (const [id, s, , en, enAz] of yollar) if (id !== 'patika') cizgi('kenar-' + id, 'transportation', '#9a8a72', z(...kat(en, 1.12, 1.1)), sinif(...s), { 'line-opacity': 0.75 }, Math.max(enAz, 9));
    for (const [id, s, renk, en, enAz] of yollar) cizgi('yol-' + id, 'transportation', renk, z(...en), sinif(...s), id === 'patika' ? { 'line-dasharray': [2, 1.6] } : {}, enAz);
    cizgi('demiryolu', 'transportation', '#5b4a66', z(9, 0.6, 14, 1.6, 18, 4), sinif('rail', 'transit'), { 'line-dasharray': [4, 2] }, 9);
    cizgi('il-siniri', 'boundary', '#8a7560', z(5, 0.7, 10, 1.8), ['all', ['==', ['get', 'admin_level'], 4], ['!=', ['get', 'maritime'], 1]], { 'line-dasharray': [3, 2], 'line-opacity': 0.75 }, 5);
    cizgi('ulke-siniri', 'boundary', '#8c1d3a', z(3, 1.2, 6, 2.4, 12, 4), ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]]);
    if (!ayar().hafif) L.push({ id: 'bina', type: 'fill-extrusion', source: K, 'source-layer': 'building', minzoom: 13, filter: ['!=', ['get', 'hide_3d'], true], paint: {
      'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 5], 0, '#d8c8b0', 5, '#ddd0bc', 9, '#d6cabb', 15, '#ccc4ba', 27, '#bcbab8', 50, '#a9b0b8'],
      'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.2, ['coalesce', ['get', 'render_height'], 5]], 'fill-extrusion-base': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.2, ['coalesce', ['get', 'render_min_height'], 0]], 'fill-extrusion-opacity': 0.95, 'fill-extrusion-vertical-gradient': true } });
    else alan('bina', 'building', '#cbbba4', null, { 'fill-opacity': 0.85 }); // hafif çizim: binalar düz
    const yazi = (id, katman, sart, boy, font, renk, enAz, ek = {}, enCok = 24) => L.push({ id, type: 'symbol', source: K, 'source-layer': katman, minzoom: enAz, maxzoom: enCok, filter: sart, layout: { 'text-field': ad, 'text-font': [font], 'text-size': boy, 'text-max-width': 8, ...ek }, paint: { 'text-color': renk, 'text-halo-color': 'rgba(255,250,232,.95)', 'text-halo-width': 1.7 } });
    const yolda = { 'symbol-placement': 'line', 'text-rotation-alignment': 'map' };
    yazi('yazi-sokak', 'transportation_name', sinif('minor', 'service'), 11, 'Noto Sans Regular', '#5a3414', 15.2, yolda);
    yazi('yazi-cadde', 'transportation_name', sinif('primary', 'secondary', 'tertiary', 'trunk', 'motorway'), 12, 'Noto Sans Bold', '#5a2a08', 13, yolda);
    yazi('yazi-akarsu', 'waterway', ['has', 'name'], 11, 'Noto Sans Italic', '#124a9c', 10, yolda);
    yazi('yazi-su', 'water_name', ['has', 'name'], z(4, 11, 10, 14), 'Noto Sans Italic', '#0f3f8c', 3);
    yazi('yazi-yer', 'poi', ['all', sinif('school', 'place_of_worship', 'hospital', 'town_hall', 'park', 'cemetery', 'college', 'railway', 'bus', 'stadium'), ['<=', ['coalesce', ['get', 'rank'], 99], 25]], 11, 'Noto Sans Italic', '#4a2a7a', 15.5);
    yazi('yazi-mahalle', 'place', sinif('suburb', 'neighbourhood', 'quarter', 'hamlet', 'isolated_dwelling'), 11, 'Noto Sans Italic', '#6a3a1a', 12);
    yazi('yazi-koy', 'place', sinif('village'), z(9, 10, 14, 14), 'Noto Sans Regular', '#3a1f08', 9.5);
    yazi('yazi-ilce', 'place', sinif('town'), z(7, 10.5, 12, 16), 'Noto Sans Bold', '#3a1f08', 7);
    yazi('yazi-il', 'place', sinif('city'), z(4, 10.5, 7, 13, 11, 19), 'Noto Sans Bold', '#3a0a1c', 4.2);
    yazi('yazi-ulke', 'place', sinif('country'), z(3, 10, 6, 16), 'Noto Sans Bold', '#6e1430', 2, {}, 7.5);
    return { version: 8, glyphs: ADRES + '/fonts/{fontstack}/{range}.pbf', sources: { [K]: { type: 'vector', url: ADRES + '/planet' }, kabartma: { type: 'raster', tileSize: 256, maxzoom: 6, tiles: [ADRES + '/natural_earth/ne2sr/{z}/{x}/{y}.png'] } }, light: { anchor: 'map', position: [1.3, 315, 38], intensity: 0.42 }, layers: L };
  }
  /* aileden birinin bulunduğu yerin adı zaten kendi işaretinde yazar; haritada ikinci kez yazılmaz (süzme cihazda yapılır) */
  const YER_YAZI = { 'yazi-mahalle': sinif('suburb', 'neighbourhood', 'quarter', 'hamlet', 'isolated_dwelling'), 'yazi-koy': sinif('village'), 'yazi-ilce': sinif('town'), 'yazi-il': sinif('city') };
  function suz() { if (H && yuklendi) for (const id in YER_YAZI) H.setFilter(id, ['all', YER_YAZI[id], ['!', ['in', ['coalesce', ['get', 'name'], ''], ['literal', adlar]]]]); }
  const hazir = () => !!H && yuklendi && parca && !bozuk && navigator.onLine !== false;
  function boz() { if (bozuk) return; bozuk = true; haber(); }
  function kur() {
    if (kurulum) return kurulum;
    bozuk = false; hataSay = 0;
    kurulum = (async () => {
      const M = await import('./harita/maplibre-gl.js');
      M.setWorkerUrl(new URL('harita/maplibre-gl-worker.js', document.baseURI).href);
      H = new M.Map({ container: kutu, style: stil(), center: [35.2, 39], zoom: 5, interactive: false, attributionControl: false, renderWorldCopies: false, maxPitch: 60, fadeDuration: 160, pixelRatio: ayar().oran, maxTileCacheSize: ayar().parca, refreshExpiredTiles: false });
      H.on('error', () => { if (++hataSay >= 4 || navigator.onLine === false) boz(); });
      H.on('sourcedata', (e) => { if (e.tile && e.tile.state === 'loaded') { hataSay = 0; if (!parca || (bozuk && yuklendi)) { parca = true; bozuk = false; haber(); } } });
      H.on('webglcontextlost', boz);
      H.on('idle', haber);
      await new Promise((ok, ret) => { const s = setTimeout(() => ret(new Error('zaman')), 15000); H.once('load', () => { clearTimeout(s); ok(); }); });
      yuklendi = true; suz(); haber();
    })().catch(() => { sil(); bozuk = true; haber(); });
    return kurulum;
  }
  function sil() { if (H) { try { H.remove(); } catch { /* zaten kapalı */ } } H = null; kurulum = null; yuklendi = false; parca = false; son = ''; kutu.replaceChildren(); }
  return {
    kur, sil, hazir,
    get bozuk() { return bozuk || navigator.onLine === false; },
    yeniden() { if (bozuk && !yuklendi) { bozuk = false; return kur(); } if (bozuk) { bozuk = false; hataSay = 0; haber(); } return null; },
    boyut() { if (H) { H.resize(); son = ''; } },
    adlar(L) { const y = [...new Set(L)].sort(); if (y.join() !== adlar.join()) { adlar = y; suz(); } },
    /* bakış: (cx, cy) ekranda boş alanın ortasıdır; kart açıkken eğik bakış da oraya göre kurulur */
    bak(lon, lat, yakinlik, egim, cx, cy, w, h, cizme, yon = 0) { // yon: bakış yönü (derece, 0 kuzey; 0.18.0'dan beri sokakta -45, çapraz)
      const a = [lon.toFixed(6), lat.toFixed(6), yakinlik.toFixed(4), egim.toFixed(2), yon.toFixed(2), cx | 0, cy | 0, w, h].join();
      if (!H || a === son) return;
      son = a;
      H.jumpTo({ center: [lon, lat], zoom: yakinlik, pitch: egim, bearing: yon, padding: { left: Math.max(0, 2 * cx - w), right: Math.max(0, w - 2 * cx), top: Math.max(0, 2 * cy - h), bottom: Math.max(0, h - 2 * cy) } });
      if (!cizme) H.redraw();
    },
    nokta(lon, lat) { const p = H.project([lon, lat]); return [p.x, p.y]; },
    ters(x, y) { const p = H.unproject([x, y]); return [p.lng, p.lat]; },
    /* yerin gerçek konumu: ekrandaki harita parçalarında aynı adlı en yakın yerleşim */
    yerler() {
      if (!hazir()) return [];
      const S = { city: 0, town: 1, suburb: 2, village: 2, quarter: 3, neighbourhood: 3, hamlet: 4 };
      return H.querySourceFeatures('openmaptiles', { sourceLayer: 'place' }).filter((f) => f.properties.class in S && f.geometry.type === 'Point').map((f) => ({ ad: f.properties.name || '', sira: S[f.properties.class], lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));
    },
    harita: () => H,
  };
};
