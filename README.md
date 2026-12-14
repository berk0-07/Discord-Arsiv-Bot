# ✨ Kalradia System

Discord sunucunuz için günlük içerik paylaşan ve kurulumu menülerle kolaylaştıran
bir bot.

| Özellik | Açıklama |
| --- | --- |
| 📜 **Tarihte bugün** | Her gün Türkçe tarihî olayları kaynak bağlantılarıyla paylaşır. |
| 🗳️ **Günün anketi** | Siyaset, spor, bilim, ekonomi ve farklı kategorilerden anket açar; açık kalma süresi gönderim aralığıyla aynıdır. |
| 🔊 **Ses kanalı** | `.env` dosyasında belirlediğiniz ses kanalında kalmaya çalışır. |
| 🎮 **Bot durumu** | **"Yine Baharlar Gelicek..."** yazısı ve animasyonlu özel emoji görünür. |
| ⚙️ **Menüyle kurulum** | Gönderi kanallarını Discord menülerinden seçmenizi sağlar. |

## 🚀 Hızlı başlangıç

### 1. Gereksinimleri hazırlayın

- Node.js **20 veya üzeri**
- Botu ekleyebileceğiniz bir Discord sunucusu
- Botun mesaj göndereceği kanallara erişim izni

### 2. Bağımlılıkları yükleyin

Proje klasöründe terminal açın ve çalıştırın:

```bash
npm install
```

### 3. Bot bilgilerini `.env` dosyasına girin

Proje kökünde `.env` dosyası hazırdır. `DISCORD_TOKEN` satırına Discord
Developer Portal’dan aldığınız bot token’ını ekleyin:

```env
DISCORD_TOKEN=bot_tokeniniz
```

Token’ınızı kimseyle paylaşmayın ve `.env` dosyasını GitHub’a yüklemeyin.
Ses bağlantısı kullanacaksanız `VOICE_CHANNEL_ID` satırına ses kanalının ID’sini
ekleyin. Kullanmayacaksanız boş bırakabilirsiniz.

### 4. Discord izinlerini açın

Discord Developer Portal → **Bot** bölümünden **Message Content Intent**
seçeneğini etkinleştirin. `.system-kur` ve `.test` komutlarının algılanması için
bu izin gereklidir.

Botun sunucuda şu izinlere sahip olduğundan emin olun:

- Kanalları görüntüleme
- Mesaj gönderme ve bağlantı ekleme
- Gönderi kanallarında **@everyone, @here ve tüm rollerden bahsetme**
- Uygulama komutlarını kullanma / menülerle etkileşim
- Ses bağlantısı kullanacaksanız kanalı görüntüleme ve bağlanma

### 5. Botu çalıştırın

Windows'ta botu başlatmak için `start.bat` dosyasına çift tıklayın. Bot,
başlığında **Kalradia Arsiv** yazan ve başlangıç ekranı bulunan konsolda çalışır.
Kapatmak için `stop.bat` dosyasını kullanın. Alternatif olarak terminalden
`npm start` komutuyla çalıştırabilirsiniz.

```bash
npm start
```

## ⚙️ Kanalları ayarlama

Sunucuda yönetici olarak `.system-kur` yazın. Açılan menülerden **Tarihte bugün**
ve **günlük anket** kanallarını seçin. İki içerik aynı kanala gönderilebilir.

## 🧪 Sistemleri deneme

Yönetici olarak `.test` yazın ve açılan menüden bir test seçin:

| Menü seçeneği | Test sonucu |
| --- | --- |
| **Tarihte bugün** | Ayarlanan kanala güncel tarih mesajı gönderir. |
| **Günlük anket** | Ayarlanan kanalda, seçili gönderim aralığı kadar açık kalan gerçek bir anket başlatır. |
Test menüsünü yalnızca `.test` komutunu yazan kişi kullanabilir. Tarih ve anket
testleri mesajı seçilen kanala gerçekten gönderir. Botun ses kanalında kalması
özelliği normal çalışır; ses bağlantısı `.test` menüsünden tetiklenmez.

## ⏱️ Gönderim aralıkları

`.system-kur` menüsündeki **Tarihte bugün aralığı** ve **Anket aralığı**
menülerinden her sistemin sıklığını birbirinden bağımsız ayarlayın. Hazır
seçenekler **1, 3, 6, 12** ve **24 saat**tir. Daha farklı bir süre için
**Özel süre gir** seçeneğini kullanın. Tarih mesajı için **1–8760 saat**,
anket için Discord sınırı nedeniyle **1–768 saat** arasında tam sayı
belirleyebilirsiniz. Anketin açık kalma süresi, seçtiğiniz anket gönderim
aralığıyla birebir aynı olur; örneğin aralık 12 saatse anket de 12 saat açık
kalır. Aralık değiştiğinde sayaç yeniden başlar ve sonraki içerik seçtiğiniz
süre dolunca gönderilir.

Zamanlama sunucuya göre kaydedilir. Daha önce kanal ayarı yapılmış sunucularda
ilk aralık varsayılan olarak **24 saat** olur. `TIMEZONE` ayarı yalnızca tarih
mesajında gösterilen günün belirlenmesinde kullanılır. Tarihî olaylar Türkçe
Vikipedi’nin günlük olay API’sinden alınır ve mesajda kaynak bağlantısı yer alır.

## 📁 Proje yapısı

Botun JavaScript dosyaları proje kök dizinindedir; `src` klasörü kullanılmaz.
Ayarlar `.env` dosyasında, seçilen mesaj kanalları ise `data/settings.json`
dosyasında saklanır.
