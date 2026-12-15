# Rota Eğitmen — Mobil Uygulaması (Expo / React Native)

Bu proje, Sürücü Kursu Yönetim Sistemi bünyesindeki **Eğitmen (Hoca) Mobil Uygulaması**'nın arayüzüdür.
`hocaMobilEkran` klasöründeki HTML/CSS/JS prototipinin birebir renkleri, logoları, butonları ve akışları korunarak modern React Native ve Expo altyapısına taşınmıştır.

---

## 📱 Ekranlar ve Özellikler

1. **Ana Sayfa (`home`)**:
   - Kişisel karşılama mesajı: *"Günaydın, Ahmet 👋"* ve tarih etiketi
   - İstatistik kartları: *"Bugünkü ders: 4 (+1 bu hafta)"* ve *"Tamamlanan: 28 (bu ay)"*
   - Yaklaşan dersler listesi (Elif Yılmaz, Mert Kaya vb.)
   - Hızlı erişim butonları (Takvimi düzenle, 2 yeni talebi incele)
   - Son bildirimler özeti

2. **Takvimim (`calendar`)**:
   - Hafta, Gün ve Ajanda sekmeleri
   - 21–27 Ekim haftalık gün seçici şeridi
   - Saatlik çalışma çizelgesi (09:00 - 15:00): Boş çalışma saatleri, onaylı direksiyon dersleri, mola ve kapalı saatler
   - *"＋ Çalışma saati ekle"* butonu ve interaktif saat tanımlama modalı
   - Ders detayına doğrudan geçiş

3. **Ders Talepleri (`requests`)**:
   - Bekleyen, Onaylanan ve Reddedilen sekme filtreleri
   - Talep kartları (Deniz Arslan, Zeynep Demir)
   - Tarih ve saat çipleri
   - *"✓ Onayla"*, *"× Reddet"* ve *"Not ekle"* (modal ile açıklama ekleme) aksiyonları

4. **Kursiyerlerim (`students`)**:
   - Aktif (8) ve Tamamlanan kursiyer sekmeleri
   - Kursiyer arama kutusu ve sınıf filtreleme
   - Kursiyer kartları: B sınıfı / A2 sınıfı, ilerleme yüzdesi ve renkli progress bar
   - Kursiyer detay ekranına geçiş

5. **Kursiyer Detayları (`student-detail`)**:
   - Kursiyer profil kartı (başlangıç tarihi, planlanan 20 ders, %68 ilerleme)
   - Tamamlanan ders geçmişi listesi
   - Eğitmen değerlendirme notu alanı
   - *"＋ Değerlendirme ekle"* modalı ve kaydetme

6. **Ders Detayları (`lesson`)**:
   - Kursiyer, ehliyet sınıfı, tarih, saat, araç bilgisi (`Fiat Egea · 34 ABC 123`)
   - Ders açıklaması ve buluşma noktası
   - *"✓ Dersi tamamlandı işaretle"* aksiyonu

7. **Bildirimler (`notifications`)**:
   - Yeni ders talepleri, yaklaşan dersler, değişiklikler ve yönetim mesajları
   - Okunmamış bildirim indikatörleri ve ilgili ekrana yönlendirme

8. **Mesajlar (`messages`)**:
   - Tümü, Kursiyerler ve Yönetim sekmeleri
   - Mesajlaşma kartları ve okunmamış mesaj bildirimleri
   - *"＋ Yeni mesaj"* butonu ve mesaj gönderme modalı

---

## 🔌 Yönetici Web Paneli ve Backend Entegrasyonuna Hazırlık

Uygulama, `src/services/instructorService.js` servis katmanına sahiptir.
İleride geliştirilecek yönetici web paneline veya backend API'ye bağlanırken yalnızca `BASE_URL` girilerek tüm işlemler (talep onaylama, saat ekleme, ders tamamlama, mesaj gönderme vb.) gerçek REST/GraphQL servisleriyle çalışır hale getirilebilir.

---

## 🚀 Telefonunuzda Nasıl Çalıştırırsınız?

1. Masaüstündeki veya klasördeki **`QR_KOD_ILE_TELEFONDA_CALISTIR.html`** dosyasını tarayıcınızda açın.
2. Bilgisayarınız ve telefonunuzun **aynı Wi-Fi ağına** bağlı olduğundan emin olun.
3. **Android:** *Expo Go* uygulamasını açıp *"Scan QR code"* diyerek ekrandaki QR kodu taratın.
4. **iOS:** iPhone'unuzun normal Kamera uygulamasını QR koda tutun ve Expo Go üzerinden açın.
5. İleride sunucuyu tekrar açmak istediğinizde klasördeki **`Uygulamayi_Baslat.bat`** dosyasına çift tıklamanız yeterlidir.

