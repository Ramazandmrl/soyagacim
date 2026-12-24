# Soy Ağacım

Ailenin soyağacını tutan uygulama: kuşak tablosu, üç boyutlu ağaç, Türkiye haritası, kişi kartları.

- Kişiler cihazda durur ve şifreli saklanır.
- Yedek dosyası kullanıcının belirlediği parolayla şifrelenir.
- Eşitleme isteğe bağlıdır ve kapalı gelir. Açılırsa kayıtlar cihazda parolayla şifrelenir; yalnız şifreli kopya kullanıcının kendi GitHub hesabındaki gizli bir dosyada tutulur.
- Harita üç boyutlu bir uydu haritasıdır; görüntüleri ve yükseklikleri uygulamanın içindedir (`yer/`). Yalnız sokaklara yaklaşınca OpenFreeMap hizmetinden (OpenStreetMap verisi) harita parçaları alır; adlar ve kayıtlar gönderilmez. Ayarlar’dan kapatılabilir.
- Açılış ekranındaki ve 3B görünümdeki Şambayat gerçek konumundadır: arazi ve zemin uydudan, evlerin yeri OpenStreetMap’tendir. Duvarlar, pencereler ve kat sayıları temsilîdir.
- Bu depoda kişi kaydı, ad ya da fotoğraf yoktur; yalnız uygulamanın dosyaları vardır.

Sürüm 20 (0.20.0, deneme yayını).

© 2026. Tüm hakları saklıdır. Bu depo, uygulamanın telefonda denenebilmesi için yayımlanmıştır; izinsiz kopyalanamaz, dağıtılamaz ya da satılamaz.

`harita/` klasöründeki MapLibre GL JS ayrı bir açık kaynak yazılımdır (BSD-3); lisansı `harita/LISANS-maplibre.txt` dosyasındadır.

Üç boyutlu ağacı ve haritayı `three/` klasöründeki Three.js çizer (MIT); lisansı `three/three-LICENSE.txt` dosyasındadır. Yalnız bu görünümler açılınca yüklenir.

`yer/` klasöründeki verilerin kaynakları:

- Uydu görüntüsü: © ESA WorldCover projesi 2021 / işlenmiş Copernicus Sentinel-2 verisi (2021) içerir (CC BY 4.0). Renkleri ve gölgelemesi düzenlenmiştir.
- Yükseklik: Copernicus DEM (30 m) © DLR e.V. 2010–2014 ve © Airbus Defence and Space GmbH 2014–2018, Avrupa Birliği ve ESA tarafından Copernicus kapsamında sağlanmıştır; uzak çevre için AWS Terrain Tiles.
- Türkiye dışındaki uzak çevre: NASA Blue Marble (kamu malı).
- Meşe kabuğu dokusu: Poly Haven (CC0), ez-tree paketinden (MIT).
- Evlerin ve yolların yeri: © OpenStreetMap katkıcıları (ODbL).
