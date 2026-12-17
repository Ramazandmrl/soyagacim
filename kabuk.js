/* Soy Ağacım · kabuk: bağımsız uygulamanın deposu, açılışı, yedeği ve isteğe bağlı eşitlemesi.
   Kayıtlar bu cihazda, IndexedDB içinde AES-GCM ile şifreli durur; şifreleme anahtarı cihazdan dışarı alınamaz
   (extractable: false). Ağaç motoru (soy.js) kayıtlara yalnız aşağıdaki "api" üzerinden erişir.
   Eşitleme kapalıyken hiçbir ağ isteği yapılmaz. Açılırsa kayıtlar bu cihazda eşitleme parolasıyla şifrelenir ve
   yalnız şifreli kopya, kullanıcının kendi GitHub hesabındaki gizli bir dosyaya (gist) yazılır.
   Başka hiçbir uygulamayla ortak depo ya da ortak dosya yoktur. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const DB_AD = 'soyagaci', DB_SURUM = 1, ON = 'hb-sy-';
  let db = null, anahtar = null, E = [], SIL = {}, hazir = false, tostZ = 0; // SIL: silinen kaydın kimliği → silinme zamanı (eşitleme için iz)

  // ---------------------------------------------------------------- depo
  const iste = (r) => new Promise((ok, hata) => { r.onsuccess = () => ok(r.result); r.onerror = () => hata(r.error); });
  const bitti = (t) => new Promise((ok, hata) => { t.oncomplete = () => ok(); t.onerror = () => hata(t.error); t.onabort = () => hata(t.error); });
  const dbAc = () => new Promise((ok, hata) => {
    const r = indexedDB.open(DB_AD, DB_SURUM);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains('ayar')) d.createObjectStore('ayar');
      if (!d.objectStoreNames.contains('kayit')) d.createObjectStore('kayit', { keyPath: 'id' });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => hata(r.error);
  });
  async function anahtarAl() {
    let k = await iste(db.transaction('ayar', 'readonly').objectStore('ayar').get('anahtar'));
    if (!k) {
      k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      const t = db.transaction('ayar', 'readwrite');
      t.objectStore('ayar').put(k, 'anahtar');
      await bitti(t);
    }
    return k;
  }
  async function sifrele(nesne) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const veri = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, new TextEncoder().encode(JSON.stringify(nesne)));
    return { iv, veri };
  }
  const coz = async (s) => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: s.iv }, anahtar, s.veri)));
  async function hepsiniOku() {
    const L = await iste(db.transaction('kayit', 'readonly').objectStore('kayit').getAll());
    const sonuc = [];
    for (const s of L) { try { sonuc.push(await coz(s)); } catch { /* bozuk kayıt atlanır */ } }
    return sonuc;
  }
  /* küçük ayarlar (silinenlerin izi, eşitleme bağlantısı) da cihaz anahtarıyla şifreli durur */
  async function ayarOku(ad) {
    const s = await iste(db.transaction('ayar', 'readonly').objectStore('ayar').get(ad));
    if (!s || !s.iv) return null;
    try { return await coz(s); } catch { return null; }
  }
  let taslakSira = Promise.resolve(); // taslak yazmaları sıraya girer: silme, kendinden önceki yazmanın önüne geçmez
  async function ayarYaz(ad, nesne) {
    const s = nesne == null ? null : await sifrele(nesne);
    const t = db.transaction('ayar', 'readwrite'), d = t.objectStore('ayar');
    if (s) d.put(s, ad); else d.delete(ad);
    await bitti(t);
  }
  const gecerli = (k) => !!k && typeof k.id === 'string' && k.id.startsWith(ON) && k.id.length < 80 && typeof k.notes === 'string' && k.notes.length < 400000;
  /* Tek değişiklik: yazılacak kayıtlar ve silinecek kimlikler tek işlemde depoya girer. Değişmeden ÖNCE, dokunulan
     kayıtların o anki hâli Geçmiş'e yazılır (aşağıda).
     tur: 'yerel' (bu cihazda yapılan), 'geri' (Geçmiş'ten dönüş), 'esit' (öteki cihazdan gelen: değişme zamanı
     korunur ve yeniden gönderim tetiklenmez). */
  let kuyruk = Promise.resolve(); // değişiklikler sırayla işlenir: yerel kayıt ile öteki cihazdan gelen iç içe girmesin
  function degistir(liste, silIds, tur = 'yerel') {
    const p = kuyruk.then(() => degistirSirada(liste, silIds, tur));
    kuyruk = p.catch(() => {});
    return p;
  }
  async function degistirSirada(liste, silIds, tur) {
    if (!hazir) return 0;
    const ham = tur === 'esit', gec = (liste || []).filter(gecerli), sl = [...new Set(silIds || [])].filter((id) => E.some((x) => x.id === id));
    if (!gec.length && !sl.length) return 0;
    try { await gecmisAl([...gec.map((k) => k.id), ...sl], tur); } catch { /* geçmiş yazılamasa da kayıt engellenmez */ }
    const yaz = [];
    let sira = 0;
    for (const k of gec) {
      const kayit = { id: k.id, title: String(k.title || ''), notes: k.notes, updatedAt: ham && k.updatedAt > 0 ? k.updatedAt : Date.now() + sira++ };
      yaz.push([kayit, await sifrele(kayit)]);
    }
    const t = db.transaction('kayit', 'readwrite'), d = t.objectStore('kayit');
    for (const [kayit, s] of yaz) d.put({ id: kayit.id, iv: s.iv, veri: s.veri });
    for (const id of sl) d.delete(id);
    await bitti(t);
    let izDegisti = false;
    for (const [kayit] of yaz) {
      E = E.filter((x) => x.id !== kayit.id).concat(kayit);
      if (SIL[kayit.id]) { delete SIL[kayit.id]; izDegisti = true; }
    }
    if (sl.length) {
      const ids = new Set(sl);
      E = E.filter((x) => !ids.has(x.id));
      for (const id of sl) SIL[id] = Date.now() + sira++; // iz kalır: öteki cihaz bu kişiyi geri getirmesin
      izDegisti = true;
    }
    if (izDegisti) await ayarYaz('silinen', SIL);
    try { await gecmisKapat(); } catch { /* özet yazılamadı: satır "Değişiklik" diye görünür */ }
    evCiz();
    if (!ham) esitPlanla();
    return yaz.length + sl.length;
  }
  const topluYaz = (liste, ham) => degistir(liste, [], ham ? 'esit' : 'yerel');
  const sil = (id) => degistir([], [id]);

  // ---------------------------------------------------------------- geçmiş
  /* Her değişiklikten (kayıt, silme, yedekten yükleme, öteki cihazdan gelen) önce, değişecek kayıtların o anki hâli
     saklanır. ayar deposunda: 'gecmis' = sıra listesi [{ z, tur, ozet, o }] (en yeni başta), 'gecmis-<z>' =
     { once: [{ id, k: önceki kayıt ya da null (o sırada yoktu) }] }. Hepsi cihaz anahtarıyla şifrelidir, yalnız bu
     cihazda durur, eşitlemeye ve yedeğe girmez. Son GC_EN değişiklik tutulur; kısa arayla gelenler tek satır olur.
     Bir değişikliğin öncesine dönmek: o değişikliğin ve ondan sonrakilerin "önceki hâlleri" geri yazılır. Dönüşün
     kendisi de yeni bir değişiklik olarak saklanır (o da geri alınabilir) ve eşitleme açıksa öteki cihaza gider. */
  const GC_EN = 30, GC_ARA = 1500;
  let GC = [], gcAcik = null, gcTum = false, gcOnay = 0, gcZ = 0;
  async function gecmisAl(ids, tur) {
    const simdi = Date.now();
    if (!gcAcik || gcAcik.tur !== tur || simdi - gcAcik.son > GC_ARA || !GC.length || GC[0].z !== gcAcik.z) gcAcik = { z: Math.max(simdi, GC.length ? GC[0].z + 1 : 0), tur, once: new Map(), son: simdi, o: E.length };
    gcAcik.son = simdi;
    let yeni = false;
    for (const id of ids) if (!gcAcik.once.has(id)) { gcAcik.once.set(id, E.find((x) => x.id === id) || null); yeni = true; }
    if (!yeni) return;
    await ayarYaz('gecmis-' + gcAcik.z, { once: [...gcAcik.once].map(([id, k]) => ({ id, k })) });
    if (!GC.length || GC[0].z !== gcAcik.z) { GC.unshift({ z: gcAcik.z, tur, ozet: '', o: gcAcik.o }); await ayarYaz('gecmis', GC); }
  }
  async function gecmisKapat() { // değişiklik depoya girdi: satırın özeti yazılır, eskiler budanır
    if (!gcAcik || !GC.length || GC[0].z !== gcAcik.z) return;
    const ek = [], sl = [], dg = [];
    for (const [id, once] of gcAcik.once) {
      const simdi = E.find((x) => x.id === id);
      if (!once && simdi) ek.push(simdi.title); else if (once && !simdi) sl.push(once.title); else if (once && simdi && (once.notes !== simdi.notes || once.title !== simdi.title)) dg.push(simdi.title);
    }
    if (!ek.length && !sl.length && !dg.length) { // hiçbir şey değişmedi: satır tutulmaz
      const z = GC.shift().z; gcAcik = null;
      await ayarYaz('gecmis-' + z, null); await ayarYaz('gecmis', GC);
      gecmisCiz();
      return;
    }
    const say = (L, son) => (L.length === 1 ? `${L[0] || 'Adsız kişi'} ${son}` : `${L.length} kişi ${son}`);
    const parca = [sl.length ? say(sl, 'silindi') : '', ek.length ? say(ek, 'eklendi') : '', dg.length && !sl.length && !ek.length ? say(dg, 'değişti') : ''].filter(Boolean).join(', ');
    GC[0].ozet = (gcAcik.tur === 'esit' ? 'Öteki cihazdan: ' : gcAcik.tur === 'geri' ? 'Geri dönüş: ' : '') + parca;
    while (GC.length > GC_EN) await ayarYaz('gecmis-' + GC.pop().z, null);
    await ayarYaz('gecmis', GC);
    gecmisCiz();
  }
  async function gecmisDon(z) {
    const i = GC.findIndex((e) => e.z === z);
    if (!hazir || i < 0) return 0;
    const hedef = new Map();
    for (let j = i; j >= 0; j--) { // eskiden yeniye: bir kaydın en eski "önceki hâli" geçerlidir
      const v = await ayarOku('gecmis-' + GC[j].z);
      if (!v || !Array.isArray(v.once)) throw new Error('eksik');
      for (const o of v.once) if (o && typeof o.id === 'string' && !hedef.has(o.id)) hedef.set(o.id, gecerli(o.k) ? o.k : null);
    }
    const yaz = [], silL = [];
    for (const [id, k] of hedef) {
      const simdi = E.find((x) => x.id === id);
      if (k) { if (!simdi || simdi.notes !== k.notes || simdi.title !== k.title) yaz.push(k); } else if (simdi) silL.push(id);
    }
    gcAcik = null; // dönüş kendi satırında saklanır
    const n = await degistir(yaz, silL, 'geri');
    gcAcik = null;
    return n;
  }
  function gecmisCiz() {
    const kutu = $('sa-gc-liste'), L = gcTum ? GC : GC.slice(0, 4), yap = (ad, sinif, yazi) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi) e.textContent = yazi; return e; };
    $('sa-gc-bos').hidden = !!GC.length;
    kutu.replaceChildren();
    L.forEach((e, i) => {
      const li = yap('li'), y = yap('span'), b = yap('button', 'btn' + (gcOnay === e.z ? ' danger' : ''), gcOnay === e.z ? (i ? `Emin misin? Son ${i + 1} değişiklik geri alınır` : 'Emin misin? Evet, geri al') : i ? 'Öncesine dön' : 'Geri al');
      y.append(yap('b', '', e.ozet || 'Değişiklik'), yap('small', '', `${zamanYaz(e.z)} · öncesinde ${e.o} kişi`));
      b.type = 'button';
      b.addEventListener('click', () => gecmisIste(e.z));
      li.append(y, b);
      kutu.appendChild(li);
    });
    $('sa-gc-tum').hidden = gcTum || GC.length <= 4;
  }
  async function gecmisIste(z) {
    clearTimeout(gcZ);
    if (gcOnay !== z) { // yanlışlıkla dokunmaya karşı ikinci dokunuş istenir
      gcOnay = z; gecmisCiz();
      const d = [...$('sa-gc-liste').querySelectorAll('button')].find((x) => x.classList.contains('danger')); if (d) d.focus();
      gcZ = setTimeout(() => { gcOnay = 0; gecmisCiz(); }, 5000);
      return;
    }
    gcOnay = 0;
    try {
      const n = await gecmisDon(z);
      gecmisCiz();
      if (!n) { bildir('Ağaç zaten o hâlinde.'); return; }
      if ($('dlg-soy-ayar').open) $('dlg-soy-ayar').close();
      if (window.AnahtarSoy) window.AnahtarSoy.tazele();
      bildir(`Ağaç ${zamanYaz(z)} öncesindeki hâline döndü. Bu da Ayarlar › Geçmiş’ten geri alınabilir.`, 5200);
    } catch (e) {
      gecmisCiz();
      bildir(e && e.message === 'eksik' ? 'Bu kadar eskiye dönülemiyor: geçmiş kaydı eksik.' : 'Geri yüklenemedi.');
    }
  }
  async function gecmisYukle() {
    const L = await ayarOku('gecmis');
    GC = (Array.isArray(L) ? L : []).filter((e) => e && e.z > 0).map((e) => ({ z: e.z, tur: String(e.tur || 'yerel'), ozet: String(e.ozet || ''), o: Number(e.o) || 0 })).slice(0, GC_EN);
  }
  // ---------------------------------------------------------------- bildirim
  function bildir(yazi, sure = 2800) {
    const t = $('toast'), ev = [...document.querySelectorAll('dialog[open]')].pop() || document.body; // üst üste pencerede bildirim üsttekinde
    if (t.parentNode !== ev) ev.appendChild(t);
    t.textContent = yazi;
    t.classList.add('show');
    clearTimeout(tostZ);
    tostZ = setTimeout(() => t.classList.remove('show'), sure);
  }

  // ---------------------------------------------------------------- ana ekran, yedek
  function evCiz() {
    const n = E.length;
    $('sa-durum').textContent = n ? `Ağaçta ${n} kişi var.` : 'Ağaç seninle başlar.';
    $('sa-yedek').hidden = !n;
    if (window.AnahtarSoy) window.AnahtarSoy.rozet();
  }
  /* Yedek dosyası parolayla şifrelenir: PBKDF2-SHA256 (310 000 tur) → AES-GCM 256.
     Aynı biçimi başka bir cihazdan ya da eski bir kaynaktan gelen taşıma dosyası ve eşitleme dosyası da kullanır. */
  const TUR = 310000;
  const b64 = (buf) => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
  const b64Coz = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function parolaAnahtari(parola, tuz, is) {
    const ham = await crypto.subtle.importKey('raw', new TextEncoder().encode(parola), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: tuz, iterations: TUR, hash: 'SHA-256' }, ham, { name: 'AES-GCM', length: 256 }, false, [].concat(is));
  }
  let bekleyen = null; // { kip: 'yedek' } ya da { kip: 'yukle', dosya: çözülecek içerik }
  function parolaSor(durum) {
    bekleyen = durum;
    const yedek = durum.kip === 'yedek';
    $('sa-p-baslik').textContent = yedek ? 'Yedek parolası' : 'Dosyanın parolası';
    $('sa-p-not').textContent = yedek ? 'Yedek dosyası bu parolayla şifrelenir. Parolayı unutursan dosya açılamaz.' : 'Bu dosya parolayla şifreli. Dosyayı hazırlarken yazdığın parolayı gir.';
    $('sa-p2-satir').hidden = !yedek;
    $('sa-p1').autocomplete = yedek ? 'new-password' : 'off';
    $('sa-p-tamam').textContent = yedek ? 'Yedeği indir' : 'Aç ve yükle';
    parolaTemizle();
    if (!$('dlg-sa-parola').open) $('dlg-sa-parola').showModal();
    $('sa-p1').focus();
  }
  const parolaTemizle = () => { $('sa-p1').value = ''; $('sa-p2').value = ''; $('sa-p-hata').textContent = ''; };
  function indir(govde, ad) {
    const url = URL.createObjectURL(new Blob([govde], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = ad;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  const kisiKaydi = (k) => { if (!gecerli(k)) return false; try { return JSON.parse(k.notes).sy === 1; } catch { return false; } };
  async function iceAl(liste) {
    const L = (Array.isArray(liste) ? liste : []).filter(kisiKaydi);
    if (!L.length) { bildir('Bu dosyada soyağacı kaydı bulunamadı.'); return; }
    const n = await topluYaz(L);
    bildir(`${n} kişi yüklendi.`);
    if (window.AnahtarSoy) window.AnahtarSoy.ac();
  }
  async function parolaTamam() {
    if (!hazir || !bekleyen) return;
    const p1 = $('sa-p1').value, hata = $('sa-p-hata'), d = $('sa-p-tamam');
    hata.textContent = '';
    if (bekleyen.kip === 'yedek') {
      if (p1.length < 8) { hata.textContent = 'Parola en az 8 karakter olmalı.'; return; }
      if (p1 !== $('sa-p2').value) { hata.textContent = 'İki parola aynı değil.'; return; }
    } else if (!p1) { hata.textContent = 'Parolayı yaz.'; return; }
    d.disabled = true;
    try {
      if (bekleyen.kip === 'yedek') {
        const tuz = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
        const veri = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await parolaAnahtari(p1, tuz, 'encrypt'), new TextEncoder().encode(JSON.stringify({ kayitlar: E.map((k) => ({ id: k.id, title: k.title, notes: k.notes })) })));
        indir(JSON.stringify({ uygulama: 'soyagaci', bicim: 2, sifreli: 1, tur: `PBKDF2-SHA256-${TUR}/AES-GCM-256`, tarih: new Date().toISOString(), tuz: b64(tuz), iv: b64(iv), veri: b64(veri) }), `soyagacim-yedek-${new Date().toISOString().slice(0, 10)}.json`);
        $('dlg-sa-parola').close();
        bildir('Şifreli yedek indirildi. Parolayı unutma; onsuz açılamaz.', 4600);
      } else {
        const v = bekleyen.dosya;
        let ic;
        try { ic = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64Coz(v.iv) }, await parolaAnahtari(p1, b64Coz(v.tuz), 'decrypt'), b64Coz(v.veri)))); }
        catch { hata.textContent = 'Parola yanlış ya da dosya bozuk.'; d.disabled = false; return; }
        $('dlg-sa-parola').close();
        await iceAl(ic && ic.kayitlar);
      }
    } catch { hata.textContent = 'İşlem tamamlanamadı.'; }
    d.disabled = false;
  }
  function yedekAl() { if (hazir && E.length) parolaSor({ kip: 'yedek' }); }
  async function yedekYukle(dosya) {
    if (!hazir || !dosya) return;
    try {
      if (dosya.size > 80 * 1024 * 1024) throw new Error('büyük');
      const v = JSON.parse(await dosya.text());
      if (!v || v.uygulama !== 'soyagaci') { bildir('Bu dosya bir soyağacı yedeği değil.'); return; }
      if (v.sifreli === 1 && typeof v.tuz === 'string' && typeof v.iv === 'string' && typeof v.veri === 'string') parolaSor({ kip: 'yukle', dosya: v });
      else await iceAl(v.kayitlar); // eski, şifresiz biçim
    } catch { bildir('Dosya okunamadı.'); }
  }

  // ---------------------------------------------------------------- eşitleme (isteğe bağlı)
  /* Yöntem: bütün kayıtlar tek bir zarfa konur, eşitleme parolasından türetilen anahtarla (yedekle aynı biçim)
     şifrelenir ve kullanıcının GitHub hesabındaki gizli bir gist'te tek dosya olarak durur. Her cihaz önce uzaktaki
     kopyayı okur, kayıt kayıt birleştirir (en son değişen kazanır; silinenler iz bırakır), fark varsa geri yazar.
     GitHub anahtarı (token) bu cihazda, cihaz anahtarıyla şifreli saklanır; hiçbir yere yazdırılmaz. */
  const GH = 'https://api.github.com', DOSYA = 'soyagacim-esit.json', BEKLE = 2500;
  const ES = { acik: false, token: '', gist: '', tuz: '', anahtar: null, son: 0, surum: '', hata: '', calisiyor: false, tekrar: false, z: 0, bakis: 0 };
  const rast = (n) => crypto.getRandomValues(new Uint8Array(n));
  const girisTemiz = (e) => {
    if (!e || typeof e.id !== 'string' || !e.id.startsWith(ON) || e.id.length >= 80) return null;
    const z = Number(e.updatedAt) > 0 ? Number(e.updatedAt) : 0;
    if (e.silindi === 1) return { id: e.id, silindi: 1, updatedAt: z };
    return gecerli(e) ? { id: e.id, title: String(e.title || ''), notes: e.notes, updatedAt: z } : null;
  };
  const yerelGiris = (id) => { const k = E.find((x) => x.id === id); return k ? { id: k.id, title: k.title, notes: k.notes, updatedAt: k.updatedAt || 0 } : (SIL[id] ? { id, silindi: 1, updatedAt: SIL[id] } : null); };
  const yerelListe = () => { const var_ = new Set(E.map((k) => k.id)); return E.map((k) => yerelGiris(k.id)).concat(Object.keys(SIL).filter((id) => !var_.has(id)).map((id) => ({ id, silindi: 1, updatedAt: SIL[id] }))); };
  const dizi = (e) => JSON.stringify(e.silindi ? [e.id, 1, e.updatedAt] : [e.id, 0, e.updatedAt, e.title, e.notes]);
  /* en son değişen kazanır; zamanlar eşitse iki cihaz da aynı sonuca varır */
  const sec = (x, y) => (x.updatedAt !== y.updatedAt ? (y.updatedAt > x.updatedAt ? y : x) : (dizi(y) > dizi(x) ? y : x));
  function birlestir(A, B) {
    const m = new Map();
    for (const e of A) m.set(e.id, e);
    for (const e of B) { const c = m.get(e.id); m.set(e.id, c ? sec(c, e) : e); }
    return [...m.values()];
  }
  const duz = (L) => JSON.stringify(L.map(dizi).sort());
  async function gh(yol, token, { method = 'GET', body } = {}) {
    let y;
    try {
      y = await fetch(GH + yol, {
        method, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
        headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch { throw new Error('GitHub’a ulaşılamadı. İnternet bağlantını kontrol et.'); }
    if (!y.ok) {
      if (y.status === 401) throw new Error('GitHub anahtarı geçersiz ya da süresi dolmuş.');
      if (y.status === 404) throw new Error('Eşitleme dosyası bulunamadı (kimlik yanlış ya da anahtar ona erişemiyor).');
      if (y.status === 403 || y.status === 429) throw new Error('GitHub isteği geri çevirdi (anahtarın yetkisi ya da istek sınırı).');
      throw new Error('GitHub hatası: ' + y.status);
    }
    return y.json();
  }
  async function uzakOku(gist, token) {
    const g = await gh('/gists/' + gist, token), f = g.files && g.files[DOSYA];
    if (!f) return null;
    let metin = f.content;
    if (f.truncated) { // büyük dosyanın tamamı ayrı adresten okunur
      if (!/^https:\/\/gist\.githubusercontent\.com\//.test(String(f.raw_url))) throw new Error('Eşitleme dosyası okunamadı.');
      let r;
      try { r = await fetch(f.raw_url, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }); } catch { throw new Error('GitHub’a ulaşılamadı. İnternet bağlantını kontrol et.'); }
      if (!r.ok) throw new Error('Eşitleme dosyası indirilemedi: ' + r.status);
      metin = await r.text();
    }
    let v;
    try { v = JSON.parse(metin); } catch { throw new Error('GitHub’daki eşitleme dosyası bozuk.'); }
    if (!v || v.uygulama !== 'soyagaci' || v.sifreli !== 1 || typeof v.tuz !== 'string' || typeof v.iv !== 'string' || typeof v.veri !== 'string') throw new Error('Bu dosya Soy Ağacım’a ait değil.');
    return v;
  }
  const uzakOlustur = async (zarf, token) => (await gh('/gists', token, { method: 'POST', body: { description: 'Soy Ağacım: şifreli eşitleme dosyası (elle düzenleme)', public: false, files: { [DOSYA]: { content: JSON.stringify(zarf) } } } })).id;
  const uzakYaz = (gist, zarf, token) => gh('/gists/' + gist, token, { method: 'PATCH', body: { files: { [DOSYA]: { content: JSON.stringify(zarf) } } } });
  const kimlikAyikla = (s) => { const m = String(s || '').trim().match(/([0-9a-f]{20,64})\/?(?:[?#].*)?$/i); return m ? m[1].toLowerCase() : ''; };
  async function zarfYap(liste) {
    const iv = rast(12), veri = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, ES.anahtar, new TextEncoder().encode(JSON.stringify({ kayitlar: liste })));
    return { uygulama: 'soyagaci', bicim: 2, sifreli: 1, esit: 1, tur: `PBKDF2-SHA256-${TUR}/AES-GCM-256`, tarih: new Date().toISOString(), tuz: ES.tuz, iv: b64(iv), veri: b64(veri) };
  }
  async function zarfAc(v, k) {
    const ic = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64Coz(v.iv) }, k, b64Coz(v.veri))));
    return (ic && Array.isArray(ic.kayitlar) ? ic.kayitlar : []).map(girisTemiz).filter(Boolean);
  }
  /* uzaktan gelenlerden yereldekinden yeni olanlar cihaza işlenir; ekranda değişen kayıt sayısı döner */
  async function yereleUygula(U) {
    const yazL = [], silL = [];
    for (const u of U) {
      const simdi = yerelGiris(u.id);
      if (simdi && sec(simdi, u) === simdi) continue;
      (u.silindi ? silL : yazL).push(u);
    }
    const n = await degistir(yazL, silL.map((u) => u.id), 'esit');
    if (silL.length) { // izler öteki cihazdaki silinme zamanını taşır
      for (const u of silL) SIL[u.id] = u.updatedAt;
      await ayarYaz('silinen', SIL);
    }
    return n;
  }
  async function esitKaydet() {
    if (ES.acik) await ayarYaz('esit', { token: ES.token, gist: ES.gist, tuz: ES.tuz, son: ES.son, surum: ES.surum });
  }
  async function esitAnahtarYaz(k) {
    const t = db.transaction('ayar', 'readwrite'), d = t.objectStore('ayar');
    if (k) d.put(k, 'esit-anahtar'); else d.delete('esit-anahtar');
    await bitti(t);
  }
  /** Uzaktaki kopyayla birleştirir, gerekirse yükler. Hata yazısı ya da null döner. arka: sessiz denetim. */
  async function esitle({ sessiz = true, arka = false } = {}) {
    if (!hazir || !ES.acik) return null;
    if (ES.calisiyor) { ES.tekrar = true; return null; }
    ES.calisiyor = true;
    if (!arka) esitCiz();
    try {
      const uzak = await uzakOku(ES.gist, ES.token);
      let U = null, degisen = 0;
      if (uzak) {
        if (uzak.tuz !== ES.tuz) throw new Error('Eşitleme parolası başka bir cihazda değişmiş. Eşitlemeyi kapatıp yeniden bağlan.');
        try { U = await zarfAc(uzak, ES.anahtar); } catch { throw new Error('GitHub’daki kopya açılamadı (dosya bozulmuş olabilir).'); }
        degisen = await yereleUygula(U);
      }
      if (!ES.acik) return null; // bu sırada kapatıldıysa yazılmaz
      const M = U ? birlestir(yerelListe(), U) : yerelListe();
      if (!U || duz(M) !== duz(U)) await uzakYaz(ES.gist, await zarfYap(M), ES.token); // uzakta eksik ya da eski bir şey varsa yüklenir
      ES.son = Date.now(); ES.hata = '';
      await esitKaydet();
      if (degisen && window.AnahtarSoy && window.AnahtarSoy.tazele) window.AnahtarSoy.tazele();
      return null;
    } catch (e) {
      ES.hata = (e && e.message) || 'Eşitlenemedi.';
      if (!sessiz) bildir(ES.hata, 4600);
      return ES.hata;
    } finally {
      ES.calisiyor = false;
      esitCiz();
      if (ES.tekrar) { ES.tekrar = false; esitPlanla(); }
    }
  }
  function esitPlanla() {
    clearTimeout(ES.z);
    if (ES.acik) ES.z = setTimeout(() => esitle(), BEKLE);
  }
  /* öteki cihazda yazılan kısa sürede gelsin: uygulama açıkken dakikada bir (ve ekrana dönünce) yalnız dosyanın
     son sürüm numarasına bakılır; değişmişse eşitlenir */
  async function uzakBak() {
    if (!hazir || !ES.acik || ES.calisiyor || document.visibilityState !== 'visible' || navigator.onLine === false) return;
    if (Date.now() - ES.bakis < 15000) return;
    ES.bakis = Date.now();
    if (ES.hata) { await esitle({ arka: true }); return; } // son deneme başarısızsa gönderilmemiş değişiklik olabilir: yeniden denenir
    try {
      const g = await gh(`/gists/${ES.gist}/commits?per_page=1`, ES.token), s = Array.isArray(g) && g[0] ? String(g[0].version || '') : '';
      if (!s || s === ES.surum) return;
      if (!(await esitle({ arka: true })) && ES.acik) { ES.surum = s; await esitKaydet(); }
    } catch { /* bir sonraki turda yine denenir */ }
  }
  const iki = (n) => String(n).padStart(2, '0');
  const zamanYaz = (ms) => { const d = new Date(ms); return `${iki(d.getDate())}.${iki(d.getMonth() + 1)}.${d.getFullYear()} ${iki(d.getHours())}:${iki(d.getMinutes())}`; };
  /* durum: Ayar'daki satır, ana ekrandaki not ve damganın ışığı (eşit: yeşil, eşitlenemedi: kırmızı) */
  function esitCiz() {
    const durum = !ES.acik ? '' : ES.calisiyor ? 'is' : ES.hata ? 'hata' : 'ok', kok = document.documentElement;
    if (durum) kok.dataset.saesit = durum; else delete kok.dataset.saesit;
    $('sa-es-durum').textContent = !ES.acik ? 'Kapalı. Kayıtların yalnız bu cihazda duruyor.'
      : durum === 'is' ? 'Eşitleniyor…'
        : durum === 'hata' ? `Eşitlenemedi: ${ES.hata}`
          : `Açık. Son eşitleme: ${ES.son ? zamanYaz(ES.son) : 'henüz yok'}.`;
    $('sa-es-durum').classList.toggle('hata', durum === 'hata');
    $('sa-es-kur').hidden = ES.acik;
    for (const id of ['sa-es-simdi', 'sa-es-kimlik', 'sa-es-kapat']) $(id).hidden = !ES.acik;
    $('sa-es-simdi').disabled = ES.calisiyor;
    $('sa-not').textContent = ES.acik
      ? 'Kayıtların bu cihazda şifreli durur. Eşitleme açık: parolanla şifrelenmiş bir kopyası GitHub hesabındaki gizli dosyada tutulur.'
      : 'Kayıtların yalnız bu cihazda durur ve şifreli saklanır; hiçbir sunucuya gönderilmez.';
  }
  function esitKurAc() {
    if (!hazir) return;
    for (const id of ['sa-es-token', 'sa-es-kimlik-gir', 'sa-es-p1', 'sa-es-p2']) $(id).value = '';
    $('sa-es-hata').textContent = '';
    $('sa-es-form').hidden = false; $('sa-es-sonuc').hidden = true;
    $('sa-es-p2-satir').hidden = false;
    if (!$('dlg-sa-esit').open) $('dlg-sa-esit').showModal();
  }
  async function esitBaglan() {
    if (!hazir || ES.acik) return;
    const hata = $('sa-es-hata'), d = $('sa-es-baglan'), token = $('sa-es-token').value.trim(), yazi = $('sa-es-kimlik-gir').value.trim(), p1 = $('sa-es-p1').value;
    const kimlik = yazi ? kimlikAyikla(yazi) : '';
    hata.textContent = '';
    if (!token) { hata.textContent = 'GitHub anahtarını yapıştır.'; return; }
    if (yazi && !kimlik) { hata.textContent = 'Eşitleme kimliği tanınmadı. Öteki cihazdaki kimliği olduğu gibi yapıştır.'; return; }
    if (!kimlik) {
      if (p1.length < 10) { hata.textContent = 'Eşitleme parolası en az 10 karakter olmalı.'; return; }
      if (p1 !== $('sa-es-p2').value) { hata.textContent = 'İki parola aynı değil.'; return; }
    } else if (!p1) { hata.textContent = 'Eşitleme parolasını yaz.'; return; }
    d.disabled = true; d.textContent = 'Bağlanıyor…';
    try {
      if (kimlik) { // başka cihazda kurulmuş eşitlemeye katıl: bu cihazdaki kayıtlar silinmez, uzaktakiyle birleşir
        const uzak = await uzakOku(kimlik, token);
        if (!uzak) throw new Error('Bu kimlikte eşitleme dosyası yok.');
        const k = await parolaAnahtari(p1, b64Coz(uzak.tuz), ['encrypt', 'decrypt']);
        try { await zarfAc(uzak, k); } catch { throw new Error('Eşitleme parolası yanlış.'); }
        Object.assign(ES, { acik: true, token, gist: kimlik, tuz: uzak.tuz, anahtar: k, son: 0, surum: '', hata: '' });
      } else { // ilk cihaz: gizli dosya oluşturulur
        const tuz = rast(16);
        Object.assign(ES, { tuz: b64(tuz), anahtar: await parolaAnahtari(p1, tuz, ['encrypt', 'decrypt']) });
        const yeni = await uzakOlustur(await zarfYap(yerelListe()), token);
        Object.assign(ES, { acik: true, token, gist: String(yeni), son: Date.now(), surum: '', hata: '' });
      }
      await esitAnahtarYaz(ES.anahtar);
      await esitKaydet();
      for (const id of ['sa-es-token', 'sa-es-p1', 'sa-es-p2']) $(id).value = '';
      if (kimlik) await esitle();
      $('sa-es-form').hidden = true; $('sa-es-sonuc').hidden = false;
      $('sa-es-kimlik-goster').value = ES.gist;
      $('sa-es-sonuc-not').textContent = ES.hata ? `Bağlandı ama ilk eşitleme tamamlanamadı: ${ES.hata}` : kimlik ? 'Bu cihaz bağlandı; kayıtlar birleştirildi.' : 'Eşitleme açıldı. Öteki cihazında Ayarlar > Eşitlemeyi kur’a gir; aynı GitHub anahtarını, aşağıdaki kimliği ve aynı parolayı yaz.';
    } catch (e) {
      if (!ES.acik) Object.assign(ES, { token: '', gist: '', tuz: '', anahtar: null });
      hata.textContent = (e && e.message) || 'Bağlanılamadı.';
    }
    d.disabled = false; d.textContent = 'Bağlan';
    esitCiz();
  }
  async function kimlikKopyala() {
    if (!ES.acik) return;
    try { await navigator.clipboard.writeText(ES.gist); bildir('Eşitleme kimliği kopyalandı.'); }
    catch { bildir(`Kopyalanamadı. Kimlik: ${ES.gist}`, 9000); }
  }
  let kapatZ = 0;
  async function esitKapat() {
    const d = $('sa-es-kapat');
    if (!ES.acik) return;
    if (!d.dataset.onay) { // yanlışlıkla dokunmaya karşı ikinci dokunuş istenir
      d.dataset.onay = '1'; d.textContent = 'Kapatmak için yeniden dokun';
      clearTimeout(kapatZ); kapatZ = setTimeout(() => { delete d.dataset.onay; d.textContent = 'Eşitlemeyi kapat'; }, 4000);
      return;
    }
    clearTimeout(kapatZ); delete d.dataset.onay; d.textContent = 'Eşitlemeyi kapat';
    clearTimeout(ES.z);
    Object.assign(ES, { acik: false, token: '', gist: '', tuz: '', anahtar: null, son: 0, surum: '', hata: '', tekrar: false });
    try { await ayarYaz('esit', null); await esitAnahtarYaz(null); } catch { /* bir sonraki açılışta yine kapalı görünür */ }
    esitCiz();
    bildir('Eşitleme bu cihazda kapatıldı. GitHub’daki şifreli kopya silinmedi.', 4600);
  }
  async function esitYukle() {
    SIL = (await ayarOku('silinen')) || {};
    const a = await ayarOku('esit'), k = await iste(db.transaction('ayar', 'readonly').objectStore('ayar').get('esit-anahtar'));
    if (a && k && typeof a.token === 'string' && a.token && kimlikAyikla(a.gist) && typeof a.tuz === 'string') Object.assign(ES, { acik: true, token: a.token, gist: kimlikAyikla(a.gist), tuz: a.tuz, anahtar: k, son: Number(a.son) || 0, surum: String(a.surum || '') });
  }

  /* 0.10.0 · Çıkış: ağaç kapanır ve uygulamanın penceresi kapatılır. Bazı tarayıcılar (iPhone, elle açılmış sekme) sayfanın
     kendini kapatmasına izin vermez; o zaman ana ekranda nasıl kapatılacağı yazar. */
  function cikis() {
    for (const d of [...document.querySelectorAll('dialog[open]')].reverse()) d.close();
    setTimeout(() => { try { window.close(); } catch { /* izin yok */ } }, 60);
    setTimeout(() => { if (!window.closed && !$('dlg-soy').open) $('sa-durum').textContent = 'Çıkış yapıldı. Şimdi uygulamanın penceresini kapatabilirsin.'; }, 500);
  }

  // ---------------------------------------------------------------- açılış
  async function basla() {
    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { const d = b.closest('dialog'); if (d.dispatchEvent(new Event('kapat', { cancelable: true }))) d.close(); }));
    /* 0.8.0 · pencere başlığı: Geri bir önceki ekrana döner ("geri" olayı durdurulursa pencerenin kendi içinde bir adım geri gidilmiştir);
       Kapat, ağacın üstünde açık olan pencerelerin hepsini kapatır */
    document.querySelectorAll('[data-geri]').forEach((b) => b.addEventListener('click', () => { const d = b.closest('dialog'); if (d.dispatchEvent(new Event('geri', { cancelable: true }))) d.close(); }));
    document.querySelectorAll('[data-kapat]').forEach((b) => b.addEventListener('click', () => { for (const d of [...document.querySelectorAll('dialog[open]:not(#dlg-soy)')].reverse()) { if (!d.dispatchEvent(new Event('kapat', { cancelable: true }))) return; d.close(); } }));
    $('soy-cikis').addEventListener('click', cikis);
    $('sa-yedek').addEventListener('click', yedekAl);
    $('sa-yukle').addEventListener('click', () => $('sa-dosya').click());
    $('sa-dosya').addEventListener('change', (e) => { const d = e.target.files && e.target.files[0]; e.target.value = ''; yedekYukle(d); });
    $('sa-p-tamam').addEventListener('click', parolaTamam);
    $('sa-p1').addEventListener('keydown', (e) => { if (e.key === 'Enter' && bekleyen && bekleyen.kip === 'yukle') parolaTamam(); });
    $('dlg-sa-parola').addEventListener('close', () => { parolaTemizle(); bekleyen = null; });
    $('sa-es-kur').addEventListener('click', esitKurAc);
    $('sa-es-baglan').addEventListener('click', esitBaglan);
    $('sa-es-kimlik-gir').addEventListener('input', () => { $('sa-es-p2-satir').hidden = !!$('sa-es-kimlik-gir').value.trim(); });
    $('sa-es-simdi').addEventListener('click', async () => { if (!(await esitle({ sessiz: false })) && ES.acik) bildir('Eşitlendi.'); });
    $('sa-es-kimlik').addEventListener('click', kimlikKopyala);
    $('sa-es-kopya').addEventListener('click', kimlikKopyala);
    $('sa-es-kapat').addEventListener('click', esitKapat);
    $('dlg-sa-esit').addEventListener('close', () => { for (const id of ['sa-es-token', 'sa-es-kimlik-gir', 'sa-es-p1', 'sa-es-p2', 'sa-es-kimlik-goster']) $(id).value = ''; $('sa-es-hata').textContent = ''; });
    try {
      db = await dbAc();
      anahtar = await anahtarAl();
      E = await hepsiniOku();
      await esitYukle();
      await gecmisYukle();
      hazir = true;
    } catch {
      $('sa-durum').textContent = 'Bu tarayıcıda kayıt deposu açılamadı. Gizli sekmede olabilirsin.';
      return;
    }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // tarayıcı kayıtları kendiliğinden silmesin
    window.AnahtarSoy.baslat(Object.freeze({
      acik: () => hazir,
      kayitlar: () => (hazir ? E.slice() : []),
      topluYaz: (liste) => topluYaz(liste),
      sil: (id) => sil(id),
      topluSil: (ids, yaz) => degistir(yaz || [], ids),
      bildir,
      /* yarım kalan form: cihaz anahtarıyla şifreli, yalnız bu cihazda; eşitlemeye ve yedeğe girmez */
      taslakYaz: (t) => { taslakSira = taslakSira.then(() => ayarYaz('taslak', t)).catch(() => {}); },
      taslakOku: () => taslakSira.then(() => ayarOku('taslak')).catch(() => null),
      dokun: () => {},
    }));
    $('sa-gc-tum').addEventListener('click', () => { gcTum = true; gecmisCiz(); });
    $('dlg-soy-ayar').addEventListener('close', () => { gcTum = false; gcOnay = 0; clearTimeout(gcZ); gecmisCiz(); });
    gecmisCiz();
    evCiz(); // açılışta yalnız "Ağaca giriş" görünür; ağaç o düğmeyle açılır
    /* 0.6.0: ağaç açıkken sayfa kendiliğinden yenilendiyse (telefonda aşağı çekme, belleğin boşaltılması) ana ekrana atılmaz */
    try { if (sessionStorage.getItem('soyagacim-acik') === '1') window.AnahtarSoy.ac(); } catch { /* okunamıyor */ }
    esitCiz();
    /* eşitleme açıksa: açılışta, dakikada bir ve ekrana dönünce uzaktaki kopyaya bakılır (kapalıyken hiçbiri ağa çıkmaz) */
    esitle();
    setInterval(uzakBak, 60000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') uzakBak(); });
    window.addEventListener('online', esitPlanla);
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
