# Soy Ağacım

Ailenin soyağacını tutan uygulama: kuşak tablosu, üç boyutlu ağaç, Türkiye haritası, kişi kartları.

- Kişiler cihazda durur ve şifreli saklanır.
- Yedek dosyası kullanıcının belirlediği parolayla şifrelenir.
- Eşitleme isteğe bağlıdır ve kapalı gelir. Açılırsa kayıtlar cihazda parolayla şifrelenir; yalnız şifreli kopya kullanıcının kendi GitHub hesabındaki gizli bir dosyada tutulur.
- Harita görünümü, açıkken OpenFreeMap hizmetinden (OpenStreetMap verisi) harita parçaları alır; adlar ve kayıtlar gönderilmez. Ayarlar’dan kapatılabilir. Açılış ekranındaki ve 3B görünümdeki Şambayat çizimi OpenStreetMap verisinden yapılmıştır (© OpenStreetMap katkıcıları).
- Bu depoda kişi kaydı, ad ya da fotoğraf yoktur; yalnız uygulamanın dosyaları vardır.

Sürüm 19 (0.19.0, deneme yayını).

© 2026. Tüm hakları saklıdır. Bu depo, uygulamanın telefonda denenebilmesi için yayımlanmıştır; izinsiz kopyalanamaz, dağıtılamaz ya da satılamaz.

`harita/` klasöründeki MapLibre GL JS ayrı bir açık kaynak yazılımdır (BSD-3); lisansı `harita/LISANS-maplibre.txt` dosyasındadır.

Üç boyutlu ağacı `three/` klasöründeki Three.js çizer (MIT); lisansı `three/three-LICENSE.txt` dosyasındadır. Yalnız 3B görünüm açılınca yüklenir.
