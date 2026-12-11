/* Soy Ağacım · kabuk: bağımsız uygulamanın deposu ve açılışı.
   Başka hiçbir uygulamaya ya da sunucuya bağlı değildir.
   Kayıtlar bu cihazda, IndexedDB içinde AES-GCM ile şifreli durur; şifreleme anahtarı cihazdan dışarı alınamaz
   (extractable: false). Ağaç motoru (soy.js) kayıtlara yalnız aşağıdaki "api" üzerinden erişir. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const DB_AD = 'soyagaci', DB_SURUM = 1, ON = 'hb-sy-';
  let db = null, anahtar = null, E = [], hazir = false, tostZ = 0;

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
  const gecerli = (k) => !!k && typeof k.id === 'string' && k.id.startsWith(ON) && k.id.length < 80 && typeof k.notes === 'string' && k.notes.length < 400000;
  async function topluYaz(liste) {
    if (!hazir) return 0;
    const yaz = [];
    let sira = 0;
    for (const k of liste) {
      if (!gecerli(k)) continue;
      const kayit = { id: k.id, title: String(k.title || ''), notes: k.notes, updatedAt: Date.now() + sira++ };
      yaz.push([kayit, await sifrele(kayit)]);
    }
    if (!yaz.length) return 0;
    const t = db.transaction('kayit', 'readwrite'), d = t.objectStore('kayit');
    for (const [kayit, s] of yaz) d.put({ id: kayit.id, iv: s.iv, veri: s.veri });
    await bitti(t);
    for (const [kayit] of yaz) E = E.filter((x) => x.id !== kayit.id).concat(kayit);
    evCiz();
    return yaz.length;
  }
  async function sil(id) {
    if (!hazir || !E.some((x) => x.id === id)) return;
    const t = db.transaction('kayit', 'readwrite');
    t.objectStore('kayit').delete(id);
    await bitti(t);
    E = E.filter((x) => x.id !== id);
    evCiz();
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
     Aynı biçimi başka bir cihazdan ya da eski bir kaynaktan gelen taşıma dosyası da kullanır. */
  const TUR = 310000;
  const b64 = (buf) => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
  const b64Coz = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function parolaAnahtari(parola, tuz, is) {
    const ham = await crypto.subtle.importKey('raw', new TextEncoder().encode(parola), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: tuz, iterations: TUR, hash: 'SHA-256' }, ham, { name: 'AES-GCM', length: 256 }, false, [is]);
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

  // ---------------------------------------------------------------- açılış
  async function basla() {
    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
    $('sa-yedek').addEventListener('click', yedekAl);
    $('sa-yukle').addEventListener('click', () => $('sa-dosya').click());
    $('sa-dosya').addEventListener('change', (e) => { const d = e.target.files && e.target.files[0]; e.target.value = ''; yedekYukle(d); });
    $('sa-p-tamam').addEventListener('click', parolaTamam);
    $('sa-p1').addEventListener('keydown', (e) => { if (e.key === 'Enter' && bekleyen && bekleyen.kip === 'yukle') parolaTamam(); });
    $('dlg-sa-parola').addEventListener('close', () => { parolaTemizle(); bekleyen = null; });
    try {
      db = await dbAc();
      anahtar = await anahtarAl();
      E = await hepsiniOku();
      hazir = true;
    } catch {
      $('sa-durum').textContent = 'Bu tarayıcıda kayıt deposu açılamadı. Gizli sekmede olabilirsin.';
      return;
    }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // tarayıcı kayıtları kendiliğinden silmesin
    window.AnahtarSoy.baslat(Object.freeze({
      acik: () => hazir,
      kayitlar: () => (hazir ? E.slice() : []),
      topluYaz,
      sil,
      bildir,
      dokun: () => {},
    }));
    evCiz(); // açılışta yalnız "Ağaca giriş" görünür; ağaç o düğmeyle açılır
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
