export const initialUserData = {
  name: 'Ayşe Demir',
  shortName: 'Ayşe',
  avatarInitial: 'A',
  since: "12 Ağustos 2026'dan beri Rota'da",
  licenseClass: 'B',
  licenseTitle: 'B SINIFI EHLİYET',
  birthDate: '14 Mart 2004',
  tcNo: '•••••••••42',
  email: 'ayse.demir@email.com',
  phone: '+90 532 ••• •• 48',
  address: 'Moda, Kadıköy / İstanbul',
  regNo: 'RT-2026-0842',
  regDate: '12 Ağustos 2026',
  status: 'Teorik eğitim devam ediyor',
  profileCompletion: 85,
  overallProgress: 68,
  debtRemaining: '₺4.250',
  debtTotal: '₺12.500',
  debtPaid: '₺8.250',
  installmentsRemaining: '2 / 4',
  lastExamScore: 82,
};

export const initialQuestions = [
  {
    id: 1,
    text: 'Trafik ışıklarıyla kontrol edilmeyen kavşaklarda, sürücüler hangi araca ilk geçiş hakkını vermelidir?',
    options: ['Sağdan gelen araca', 'Soldan gelen araca', 'Büyük araca', 'Hızlı gelen araca'],
    correct: 'A',
  },
  {
    id: 2,
    text: 'Aşağıdakilerden hangisi takip mesafesinin korunmasının temel amacıdır?',
    options: ['Yakıt tüketimini azaltmak', 'Ani frenlerde çarpışmayı önlemek', 'Yolculuk süresini kısaltmak', 'Motoru soğutmak'],
    correct: 'B',
  },
  {
    id: 3,
    text: 'Kaza yerinde ilk yardım uygulamasına başlamadan önce ilk yapılması gereken nedir?',
    options: ['Yaralıyı ayağa kaldırmak', 'Güvenliği sağlayıp olay yerini değerlendirmek', 'Yaralıya su vermek', 'Aracı hareket ettirmek'],
    correct: 'B',
  },
  {
    id: 4,
    text: 'Kırmızı ışıkta sürücünün yapması gereken nedir?',
    options: ['Yavaşlayıp devam etmek', 'Dur çizgisini geçmeden durmak', 'Korna çalarak geçmek', 'Yalnızca yayalara yol vermek'],
    correct: 'B',
  },
  {
    id: 5,
    text: 'Motor yağı seviyesini ölçerken araç nasıl olmalıdır?',
    options: ['Motor çalışır durumda', 'Düz zeminde ve motor durmuşken', 'Yokuş aşağı park edilmiş', 'Hareket halinde'],
    correct: 'B',
  },
  {
    id: 6,
    text: 'Yaralıda solunum yoksa hangi temel yaşam desteği uygulanır?',
    options: ['Sadece su verilir', '112 aranır ve temel yaşam desteğine başlanır', 'Yaralı yürütülür', 'Beklenir'],
    correct: 'B',
  },
  {
    id: 7,
    text: 'Kontrolsüz yaya geçidine yaklaşırken ne yapılmalıdır?',
    options: ['Hız artırılmalıdır', 'Yayalara geçiş hakkı verilmelidir', 'Selektör yapılıp geçilmelidir', 'Şerit değiştirilmelidir'],
    correct: 'B',
  },
  {
    id: 8,
    text: 'Dönüş yapmadan önce sürücü ne yapmalıdır?',
    options: ['Sinyal vermeli ve çevre kontrolü yapmalı', 'Yalnızca hızlanmalı', 'Kornaya basmalı', 'Farları kapatmalı'],
    correct: 'A',
  },
  {
    id: 9,
    text: 'Lastik hava basıncının düşük olması neye yol açabilir?',
    options: ['Yakıt tüketiminin artmasına', 'Frenlerin güçlenmesine', 'Motor gücünün artmasına', 'Dönüşlerin kolaylaşmasına'],
    correct: 'A',
  },
  {
    id: 10,
    text: 'Emniyet kemeri hangi durumda kullanılmalıdır?',
    options: ['Sadece uzun yolda', 'Araçtaki tüm yolculuklarda', 'Yalnızca sürücü tarafından', 'Şehir dışında'],
    correct: 'B',
  },
];

export const initialNotifications = [
  {
    id: 'n1',
    dayGroup: 'BUGÜN',
    dateText: '05 KASIM',
    title: 'Direksiyon dersin onaylandı',
    desc: 'Mert Yılmaz ile 5 Kasım saat 14:30 dersin onaylandı.',
    time: '09:12 · Randevu',
    unread: true,
    dotType: 'mint',
    icon: '⌁',
  },
  {
    id: 'n2',
    dayGroup: 'BUGÜN',
    dateText: '05 KASIM',
    title: 'Taksit ödemen yaklaşıyor',
    desc: '₺2.125 tutarındaki taksidinin son ödeme tarihi 25 Kasım.',
    time: '08:30 · Ödeme',
    unread: true,
    dotType: 'peach',
    icon: '◷',
  },
  {
    id: 'n3',
    dayGroup: 'DÜN',
    dateText: '04 KASIM',
    title: 'Yeni eğitim içeriği yayında',
    desc: '“Kavşaklarda geçiş önceliği” dersini şimdi izleyebilirsin.',
    time: '16:20 · Eğitim',
    unread: false,
    dotType: 'lilac',
    icon: '✳',
  },
  {
    id: 'n4',
    dayGroup: 'DÜN',
    dateText: '04 KASIM',
    title: 'Yeni duyuru: Sınav takvimi',
    desc: 'Kasım ayı teorik sınav başvuruları açıldı. Son tarih 15 Kasım.',
    time: '11:05 · Duyuru',
    unread: false,
    dotType: 'blue',
    icon: '▣',
  },
  {
    id: 'n5',
    dayGroup: '2 KASIM',
    dateText: '',
    title: 'Deneme sınavı sonucunuz hazır',
    desc: '82 puan aldın! Önceki sınavından 8 puan daha yüksek.',
    time: '10:42 · Sınav',
    unread: false,
    dotType: 'mint',
    icon: '✳',
    hasLink: true,
    linkText: 'Sonucunu gör →',
    linkTarget: 'result',
  },
  {
    id: 'n6',
    dayGroup: '2 KASIM',
    dateText: '',
    title: 'Randevu talebin onaylandı',
    desc: '1 Kasım park etme dersi için talebin onaylandı.',
    time: '1 Kasım · Randevu',
    unread: false,
    dotType: 'rose',
    icon: '↗',
  },
];

export const courseCategories = [
  {
    id: 'cat1',
    title: 'Trafik ve çevre bilgisi',
    subtitle: '6 ders · %75 tamamlandı',
    iconBg: 'lavender',
    iconText: '✳',
    courses: [
      { id: 'c1', title: 'Trafik işaretlerini tanıyalım', type: 'Video · 18 dk', status: 'done' },
      { id: 'c2', title: 'Kavşaklarda geçiş önceliği', type: 'Video · 12 dk', status: 'current' },
      { id: 'c3', title: 'Hız kuralları ve takip mesafesi', type: 'Video · 15 dk', status: 'lock' },
    ],
  },
  {
    id: 'cat2',
    title: 'İlk yardım bilgisi',
    subtitle: '4 ders · %50 tamamlandı',
    iconBg: 'mint',
    iconText: '⌁',
    courses: [
      { id: 'c4', title: 'Temel ilk yardım', type: 'Video · 10 dk', status: 'done' },
      { id: 'c5', title: 'Yaralanmalarda ilk yardım', type: 'Video · 14 dk', status: 'current' },
    ],
  },
  {
    id: 'cat3',
    title: 'Araç tekniği',
    subtitle: '2 ders · Sırada',
    iconBg: 'peach',
    iconText: '◈',
    courses: [],
  },
];

export const instructors = [
  { id: 'i1', name: 'Mert Yılmaz', role: 'Direksiyon eğitmeni · 4.9 ★', initial: 'M' },
  { id: 'i2', name: 'Selin Arslan', role: 'Teorik eğitim eğitmeni', initial: 'S' },
];

export const initialAppointments = [
  {
    id: 'a1',
    day: '05',
    month: 'KAS',
    eyebrow: 'BUGÜN · 14:30 – 15:30',
    title: 'Şehir içi sürüş',
    detail: 'Mert Yılmaz · Toyota Corolla',
    place: 'Kadıköy Eğitim Alanı',
    status: 'Onaylandı',
  },
];

export const initialChatMessages = [
  {
    id: 'm1',
    sender: 'bot',
    text: 'Günaydın Ayşe! 🌱 Bugün 15 dakikalık bir kavşak tekrarı ve ardından 5 soruluk mini test öneriyorum. Hazır mısın?',
  },
  {
    id: 'm2',
    sender: 'user',
    text: 'Kontrolsüz kavşaklarda geçiş sırası nasıl belirleniyor?',
  },
  {
    id: 'm3',
    sender: 'bot',
    text: 'Güzel soru! Kontrolsüz kavşakta sağdan gelen araca ilk geçiş hakkı verilir. Kavşağa yaklaşırken hızını azaltıp sağını kontrol et. 🚘',
    hasAction: true,
  },
  {
    id: 'm4',
    sender: 'user',
    text: 'Haftalık çalışma programı hazırla.',
  },
  {
    id: 'm5',
    sender: 'bot',
    text: 'İşte sana özel, dengeli bir plan ✨',
    schedule: [
      { day: 'PZT', title: 'Kavşak kuralları', desc: '15 dk · Konu tekrarı', done: true },
      { day: 'ÇAR', title: 'İlk yardım testi', desc: '20 dk · 10 soru', done: false },
      { day: 'CUM', title: 'Genel mini deneme', desc: '25 dk · 25 soru', done: false },
    ],
  },
];

