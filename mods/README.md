# Harici Modlar (`mods/`)

Bu klasördeki `.js` mod dosyaları çekirdek uygulamaya (`dist/hikaye-haritasi.html`) gömülmez; çalışma zamanında dışarıdan yüklenir.

## Mod Nasıl Yüklenir?
1. Uygulamada üst menüden **`Mod`** sekmesine geçin.
2. **`📂 Mod Yükle`** düğmesine tıklayıp bu klasörden `savas-modu.js` (veya kendi `.js` mod dosyanızı) seçin — ya da dosyayı doğrudan harita penceresine sürükleyip bırakın.
3. Yerel sunucu (HTTP) üzerinden çalıştırıyorsanız `mods/index.json` içindeki modlar otomatik yüklenir veya **`🌐 URL`** düğmesiyle yol/adres girilebilir.
4. Savaş Modu açıkken özel bir birim `.json` dosyası (`{"birimler": [...]}`) yüklerseniz asker değerleri anında güncellenir.

## Kendi Modunu Yazma Şablonu
```js
HaritaMods.register({
  id: 'benim-modum',
  name: 'Örnek Mod',
  icon: '⚡',
  version: '1.0',
  styles: `/* isteğe bağlı CSS */`,
  mount(api) {
    // api.THREE, api.scene, api.cam, api.S, api.hudHost, api.dockHost, api.dlgHost, api.notify(...)
    api.notify('Örnek mod etkinleştirildi!');
  },
  unmount(api) {
    // 3D nesneleri ve döngüleri temizle
  },
  onMapClick(e) { return false; },
  onRightClick(e) { return false; },
  onKeydown(key, e) { return false; }
});
```
