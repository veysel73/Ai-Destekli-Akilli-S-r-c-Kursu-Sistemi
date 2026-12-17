# Rota yönetici paneli · SürücüDB2 bağlantısı

Uygulamanın API bağlantısı `DESKTOP-T20P6DA\SQLEXPRESS` üzerindeki mevcut `SürücüDB2` veritabanına yöneliktir. Windows kimlik doğrulaması kullanılır; API veya uygulama başlangıcında şema kurulumu, tablo oluşturma, örnek veri ekleme ya da başka bir veritabanına yazma yapılmaz.

## Mevcut tablolara yazma eşlemesi

- Kursiyer: `dbo.Kursiyerler`
- Eğitmen: `dbo.Egitmenler`
- Araç: `dbo.Araclar`
- Ders: `dbo.DireksiyonDersleri`
- Ödeme ve gider: `dbo.Odemeler`, `dbo.Giderler`
- Eğitim içeriği, soru ve deneme sınavı: `dbo.EgitimIcerikleri`, `dbo.SoruHavuzu`, `dbo.DenemeSinavlari`
- Mesaj ve bildirim: `dbo.Mesajlar`, `dbo.Bildirimler`
- Yönetici profili, kullanıcı ve ayarlar: `dbo.Kullanicilar`, `dbo.SistemAyarlari`
- Yönetim paneli işlem kaydı ve talepler: `dbo.IslemKayitlari`, `dbo.RandevuTalepleri`

Kayıt işlemleri yeni uygulama tablolarına veya genel bir kayıt tablosuna yönlendirilmez. `database\SurucuDB2.sql` bir şema kurulum dosyasıdır; mevcut veritabanına tablo veya başlangıç verisi eklememek için bu projeyi başlatırken çalıştırılmaz.

## Başlatma ve bağlantı kontrolü

`Baslat.bat` API'yi `http://localhost:5082` adresinde çalıştırır ve `/api/health` yanıtında `SürücüDB2` veritabanını arar. Elle başlatmak için:

```powershell
dotnet run --project .\Api.csproj --urls http://localhost:5082
```

Tarayıcıda `http://localhost:5082` adresini açın. SQL Server örneği erişilebilir değilse API, kayıtları kaydedemez. Bağlantı dizesi `appsettings.json` içindeki `ConnectionStrings:Default` değerindedir. Başlangıç başarısız olursa betik SQL sağlık yanıtını ve `.api-startup-error.log` içeriğini hata metnine ekler.
