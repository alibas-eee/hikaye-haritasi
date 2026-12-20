# Hikâye Haritası — proje yapısı

Orijinal tek dosya (v43) davranışı değiştirilmeden bölündü. Derlenen çıktı orijinalle bayt bayt aynıdır.

## Çalıştırma
- Geliştirme: `index.html` dosyasını doğrudan tarayıcıda aç (modül/sunucu gerekmez).
- Tek dosya üretmek (paylaşım/yayın için): `node build.js` → `dist/hikaye-haritasi.html`

## Dosya haritası (yükleme sırası önemlidir)
| Dosya | İçerik |
|---|---|
| css/style.css | Tüm stiller |
| js/01-sabitler-yardimcilar | Sabitler, arazi/nesne tabloları, yer keyframe'leri, `fresh()`, `clamp`, `remapCell`, olay yardımcıları |
| js/02-veri-semasi-paketleme | `ensureIds`, `unpackMap/packMap`, `unpackStory/packStory` |
| js/03-durum-kayit | Global durum `S`, `save`, `pushPart`, `load`, dosya indirme |
| js/04-sahne-isik | three.js sahnesi, gökyüzü, dokular, malzemeler, atmosfer |
| js/05-arazi-mesh | Gürültü, hücre köşeleri, chunk üretimi (arazi/su/nesneler), `refresh` |
| js/06-katmanlar-build | Etiketler, olay okları, yer adları, `build`, `place` |
| js/07-kamera-girdi-arac | Yürüme, `draw`, kamera, seçme, fare/klavye, araç çubuğu, `setMode` |
| js/08-gunler-haber | Gün kayıtları, zaman arayüzü, `seek`, haber kartı |
| js/09-yol-bulma-oynatma | Arazi maliyeti, yol bulma, yolculuk zamanlaması, oynatma kamerası, `stop` |
| js/10-zaman-cizelgesi-olay-editoru | Çizelge, olay formu (`story()`), karakter/sır/mektup/neden bağlama |
| js/11-karakter-emanet-yer | Karakter, emanet ve yer yönetimi, `drawCast/Letters/Items` |
| js/12-ice-aktarma-png | JSON içe aktarma, PNG'den harita |
| js/13-disa-aktarma | Markdown taslağı, Kaydet menüsü, dosya indirme/yükleme |
| js/14-yazar-araclari | Karakter dosyası, ansiklopedi, denetmen, hızlı arama |
| js/15-gorunum-modu-baslatma | Görüntü modu ve uygulamanın başlatılması (`load()` çağrısı) |
| js/16-botlar | Canlı dünya botları (şehir insanları, orman hayvanları) ve Ayarlar menüsü |
| js/17-nesne-tasarimci | Uygulama içi 3D Nesne Tasarımcısı, hazır şablonlar ve JSON içe/dışa aktarma |
| js/18-nesne-kutuphanesi | Ayrı dosya olarak hazır 3D nesne kütüphanesi (`OBJECT_LIBRARY`) ve kütüphane penceresi |
| js/19-akilli-nesneler | Akıllı Nesne Kütüphanesi (`SMART_OBJECT_LIBRARY`), canlı davranış/script motoru ve animasyon döngüsü |
| js/20-dunyalar-portallar | Çoklu dünya (`S.worlds`), portallar (`S.portals`), Gez/Tıkla/Oynatma portal geçişleri |
| js/21-oyun-modu | Oyun Modu: 3D elde taşınan 8 alet (balta, kazma, kürek, olta, sepet, çekiç, kılıç, ok), envanter ve inşa |

## Önemli not
Dosyalar klasik `<script>` olarak yüklenir ve global kapsamı paylaşır; bu yüzden sıra değiştirilmemeli.
Bir sonraki adım ES modüllerine geçmek olabilir (her dosyaya `import/export`), ama bu davranış riski taşır.
