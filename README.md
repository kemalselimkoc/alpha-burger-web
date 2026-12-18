# Alpha Burger & Makarna · Web sitesi

Yeni yıl temalı, kış modlu tek sayfa site. Saf HTML + CSS + JavaScript; kütüphane, derleme adımı ya da sunucu tarafı kod yok. Klasörü olduğu gibi herhangi bir hostinge yüklemek yeterli.

## Bölümler

1. **Açılış perdesi**: logo ve 2026 → 2027 sayacı.
2. **Hero**: katmanlı 3D parallax; kemer içinde kendiliğinden dönen kareler (`.arch__slide`). Fare ve kaydırmayla derinliğe göre hareket eder.
3. **Alfa şeritleri**: kaydırma hızına göre akan çapraz bantlar.
4. **Sahne**: kaydırdıkça kameranın Z ekseninde ilerlediği 3D tünel; fotoğraflar ve başlık havuzundan cümleler, sonda 2027.
5. **Burger mı, makarna mı?**: eşit iki panel, dekupe ürünler, fareyle eğilen 3D kartlar.
6. **Mutfak**: dekupe ürünler kaydırdıkça sırayla sahneye çıkar; küçük resimlere tıklanır, tabak fareyle çevrilir.
7. **Sadakat kartı**: gerçek A kartı (Zümrüt) kaydırdıkça döner, damgalar dolar.
8. **2027**: Türkiye saatiyle 1 Ocak 2027 00:00'a geri sayım ve havai fişek (dokununca fişek atılır).
9. **Bilgi** ve **footer**.

Ekran boyunca kar yağar. Sağ üstteki **Kış modu** düğmesi renkleri gece mavisi, kar beyazı ve kırmızıya çevirir, kartlara kar örtüsü ekler, karı yoğunlaştırır ve kızak zili çalar (ses Web Audio ile sentezlenir, dosya yok). Seçim tarayıcıda hatırlanır.

**Kış modu görselleri:** kış görsellerini `img/kis/` klasörüne koyup `js/main.js` başındaki `WINTER_IMAGES` listesine `'normal yol': 'kış yolu'` olarak eklemek yeterli; kış modu açılınca o görseller yer değiştirir.

`prefers-reduced-motion` açık olan cihazlarda animasyonlar kapanır.

## Dosyalar

- `index.html`: sayfa
- `css/style.css`: renkler, yazılar, yerleşim (marka kitabındaki renk ve fontlar)
- `js/main.js`: tüm 3D, parallax, susam, havai fişek ve geri sayım
- `img/kesik/`: arka planı silinmiş ürün fotoğrafları (PNG, 720 px)
- `img/`: 1600 px'e indirilmiş ürün fotoğrafları (konum bilgisi silinmiş), sadakat kartı yüzleri, `logo.svg`

## Müşteriden beklenenler

Sitede şu an yalnızca kesin bilinen bilgiler var. Gelince eklenecek:

- Açık adres ve harita bağlantısı (şimdilik "Polatlı, Ankara" + Instagram DM)
- Çalışma saatleri ve yılbaşı programı (şimdilik Instagram'a yönlendiriyor)
- Telefon ve paket servis platformları
- Menü ve fiyatlar (uydurma ürün yazılmadı)

## Yayına alma

Şimdilik GitHub Pages'te yayında. Domain ve hosting alınınca bu klasörün içeriği (index.html, css, js, img) hostingin `public_html` klasörüne yüklenir. Paylaşım görseli (`og:image`) için tam domain adresi `index.html` içinde güncellenmeli.

Yerelde denemek için klasörde bir statik sunucu açın, örneğin:

```
npx serve .
```

Hazırlayan: **Kemal Selim Koç**
