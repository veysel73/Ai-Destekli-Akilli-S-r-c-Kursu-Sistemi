import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

void main() {
  runApp(const RotaEgitmenApp());
}

// -----------------------------------------------------------------------------
// RENK VE TEMA TANIMLARI
// -----------------------------------------------------------------------------
class AppColors {
  static const Color navy = Color(0xFF142B4A);
  static const Color navyDark = Color(0xFF0E1D32);
  static const Color blue = Color(0xFF3668E8);
  static const Color blueLight = Color(0xFFE4ECFF);
  static const Color blueSoft = Color(0xFFEAF0FF);
  static const Color blueText = Color(0xFF345FC6);
  static const Color mint = Color(0xFFDFF4ED);
  static const Color mintBg = Color(0xFFE6F5EE);
  static const Color mintText = Color(0xFF419475);
  static const Color ink = Color(0xFF172B47);
  static const Color muted = Color(0xFF8591A3);
  static const Color line = Color(0xFFEDF0F4);
  static const Color paper = Colors.white;
  static const Color bg = Color(0xFFF5F7FB);
  static const Color peach = Color(0xFFFFF0E5);
  static const Color peachText = Color(0xFFBD8251);
  static const Color pendingBg = Color(0xFFEEF2FF);
  static const Color pendingText = Color(0xFF6478C1);
  static const Color warningBg = Color(0xFFFFF4E4);
  static const Color warningText = Color(0xFFBF8A3C);
  static const Color dangerBadge = Color(0xFFEF786C);
  static const Color dangerBg = Color(0xFFFFF0ED);
  static const Color dangerText = Color(0xFFCF7264);
  static const Color grayBadge = Color(0xFF71819A);
  static const Color progressFill = Color(0xFF62B68D);
}

// -----------------------------------------------------------------------------
// VERİ MODELLERİ
// -----------------------------------------------------------------------------
class LessonModel {
  final String id;
  final String time;
  final String duration;
  final String studentName;
  final String fullTopic;
  String status;
  final String tone;
  final String date;
  final String timeRange;
  final String vehicle;
  final String description;

  LessonModel({
    required this.id,
    required this.time,
    required this.duration,
    required this.studentName,
    required this.fullTopic,
    required this.status,
    required this.tone,
    required this.date,
    required this.timeRange,
    required this.vehicle,
    required this.description,
  });
}

class RequestModel {
  final String id;
  final String studentName;
  final String subtitle;
  final String dateText;
  final String timeText;
  final String tone;
  String status;
  String note;

  RequestModel({
    required this.id,
    required this.studentName,
    required this.subtitle,
    required this.dateText,
    required this.timeText,
    required this.tone,
    required this.status,
    this.note = '',
  });
}

class StudentModel {
  final String id;
  final String name;
  final String license;
  final int progress;
  final int completedLessons;
  final int totalLessons;
  final String startDate;
  final String tone;
  String note;
  final List<Map<String, String>> history;

  StudentModel({
    required this.id,
    required this.name,
    required this.license,
    required this.progress,
    required this.completedLessons,
    required this.totalLessons,
    required this.startDate,
    required this.tone,
    required this.note,
    required this.history,
  });
}

class TimeSlotModel {
  final String id;
  final String time;
  final String title;
  final String status;
  final String type; // available, busy, break, closed

  TimeSlotModel({
    required this.id,
    required this.time,
    required this.title,
    required this.status,
    required this.type,
  });
}

class NotificationModel {
  final String id;
  final String title;
  final String desc;
  final String time;
  final String icon;
  final bool unread;
  final String targetPage;

  NotificationModel({
    required this.id,
    required this.title,
    required this.desc,
    required this.time,
    required this.icon,
    required this.unread,
    required this.targetPage,
  });
}

class MessageModel {
  final String id;
  final String name;
  final String text;
  final String time;
  final String tone;
  final String type; // student, admin
  final bool unread;

  MessageModel({
    required this.id,
    required this.name,
    required this.text,
    required this.time,
    required this.tone,
    required this.type,
    required this.unread,
  });
}

// -----------------------------------------------------------------------------
// ANA UYGULAMA (ROOT)
// -----------------------------------------------------------------------------
class RotaEgitmenApp extends StatelessWidget {
  const RotaEgitmenApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Rota Eğitmen',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        scaffoldBackgroundColor: AppColors.bg,
        fontFamily: GoogleFonts.dmSans().fontFamily,
        colorScheme: ColorScheme.fromSeed(
          seedColor: AppColors.blue,
          primary: AppColors.blue,
          background: AppColors.bg,
        ),
      ),
      home: const MainScreen(),
    );
  }
}

// -----------------------------------------------------------------------------
// MAIN SCREEN (SAYFA VE DURUM YÖNETİCİSİ)
// -----------------------------------------------------------------------------
class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  String _activePage = 'home';
  int _selectedDay = 2; // Çarşamba (23)

  // Veri Listeleri
  late List<LessonModel> _lessons;
  late List<RequestModel> _requests;
  late List<StudentModel> _students;
  late List<TimeSlotModel> _timeline;
  late List<NotificationModel> _notifications;
  late List<MessageModel> _messages;

  StudentModel? _selectedStudent;
  LessonModel? _selectedLesson;

  @override
  void initState() {
    super.initState();
    _initData();
  }

  void _initData() {
    _lessons = [
      LessonModel(
        id: 'les_1',
        time: '10:00',
        duration: '60 dk',
        studentName: 'Elif Yılmaz',
        fullTopic: 'B sınıfı · Park çalışması',
        status: 'Yaklaşıyor',
        tone: 'blue',
        date: '24 Ekim, Perşembe',
        timeRange: '10:00 – 11:00',
        vehicle: 'Fiat Egea · 34 ABC 123',
        description:
            'Park manevraları ve geri park pratiği. Buluşma noktası: Sürücü kursu önü.',
      ),
      LessonModel(
        id: 'les_2',
        time: '13:30',
        duration: '60 dk',
        studentName: 'Mert Kaya',
        fullTopic: 'B sınıfı · Şehir içi sürüş',
        status: 'Yaklaşıyor',
        tone: 'peach',
        date: '24 Ekim, Perşembe',
        timeRange: '13:30 – 14:30',
        vehicle: 'Fiat Egea · 34 ABC 123',
        description: 'Yoğun trafik geçişleri ve şerit değiştirme teknikleri.',
      ),
    ];

    _requests = [
      RequestModel(
        id: 'req_1',
        studentName: 'Deniz Arslan',
        subtitle: 'B sınıfı · 12 ders tamamlandı',
        dateText: '26 Ekim, Cumartesi',
        timeText: '11:00',
        tone: 'peach',
        status: 'Bekliyor',
      ),
      RequestModel(
        id: 'req_2',
        studentName: 'Zeynep Demir',
        subtitle: 'B sınıfı · Yeni kursiyer',
        dateText: '28 Ekim, Pazartesi',
        timeText: '14:30',
        tone: 'mint',
        status: 'Bekliyor',
      ),
    ];

    _students = [
      StudentModel(
        id: 'stu_1',
        name: 'Elif Yılmaz',
        license: 'B sınıfı',
        progress: 68,
        completedLessons: 14,
        totalLessons: 20,
        startDate: '2 Eylül 2024',
        tone: 'blue',
        note:
            'Park manevralarında ilerleme kaydediyor. Kavşak yaklaşımı tekrar edilmeli.',
        history: [
          {'date': '21 Eki', 'topic': 'Park çalışması · 60 dk'},
          {'date': '18 Eki', 'topic': 'Şehir içi sürüş · 60 dk'},
        ],
      ),
      StudentModel(
        id: 'stu_2',
        name: 'Mert Kaya',
        license: 'B sınıfı',
        progress: 42,
        completedLessons: 8,
        totalLessons: 20,
        startDate: '16 Eylül 2024',
        tone: 'peach',
        note: 'Vites geçişleri başarılı, ayna kontrollerine odaklanılmalı.',
        history: [
          {'date': '19 Eki', 'topic': 'Kalkış ve duruş · 60 dk'},
        ],
      ),
      StudentModel(
        id: 'stu_3',
        name: 'Deniz Arslan',
        license: 'B sınıfı',
        progress: 85,
        completedLessons: 17,
        totalLessons: 20,
        startDate: '20 Ağustos 2024',
        tone: 'mint',
        note: 'Sınava hazır düzeyde, son tekrar sürüşü planlanacak.',
        history: [
          {'date': '20 Eki', 'topic': 'Sınav simülasyonu · 60 dk'},
        ],
      ),
      StudentModel(
        id: 'stu_4',
        name: 'Zeynep Demir',
        license: 'B sınıfı',
        progress: 18,
        completedLessons: 3,
        totalLessons: 20,
        startDate: '10 Ekim 2024',
        tone: 'blue',
        note: 'Direksiyon hakimiyeti gelişiyor.',
        history: [
          {'date': '15 Eki', 'topic': 'Temel kumandalar · 60 dk'},
        ],
      ),
      StudentModel(
        id: 'stu_5',
        name: 'Can Özdemir',
        license: 'A2 sınıfı',
        progress: 55,
        completedLessons: 11,
        totalLessons: 20,
        startDate: '1 Eylül 2024',
        tone: 'peach',
        note: 'Slalom ve denge parkuru başarılı.',
        history: [
          {'date': '17 Eki', 'topic': 'Denge parkuru · 60 dk'},
        ],
      ),
    ];

    _timeline = [
      TimeSlotModel(
          id: 't1', time: '09:00', title: 'Çalışma saati', status: 'Boş', type: 'available'),
      TimeSlotModel(
          id: 't2',
          time: '10:00',
          title: 'Elif Yılmaz · Direksiyon dersi',
          status: 'Onaylandı',
          type: 'busy'),
      TimeSlotModel(
          id: 't3', time: '11:00', title: 'Çalışma saati', status: 'Boş', type: 'available'),
      TimeSlotModel(id: 't4', time: '12:00', title: 'Mola', status: '', type: 'break'),
      TimeSlotModel(
          id: 't5',
          time: '13:00',
          title: 'Mert Kaya · Direksiyon dersi',
          status: 'Onaylandı',
          type: 'busy'),
      TimeSlotModel(
          id: 't6', time: '14:00', title: 'Çalışma saati', status: 'Boş', type: 'available'),
      TimeSlotModel(
          id: 't7', time: '15:00', title: 'Uygun değil', status: 'Kapalı', type: 'closed'),
    ];

    _notifications = [
      NotificationModel(
        id: 'n1',
        title: 'Yeni ders talebi',
        desc: 'Deniz Arslan, 26 Ekim için talep gönderdi.',
        time: '12 dk önce',
        icon: 'time',
        unread: true,
        targetPage: 'requests',
      ),
      NotificationModel(
        id: 'n2',
        title: 'Yaklaşan ders',
        desc: 'Elif Yılmaz ile dersin 10:00’da başlıyor.',
        time: 'Bugün, 09:00',
        icon: 'calendar',
        unread: false,
        targetPage: 'lesson',
      ),
      NotificationModel(
        id: 'n3',
        title: 'Ders değişikliği',
        desc: 'Mert Kaya dersini 25 Ekim’e taşımak istiyor.',
        time: 'Dün, 16:42',
        icon: 'refresh',
        unread: false,
        targetPage: 'messages',
      ),
      NotificationModel(
        id: 'n4',
        title: 'Yönetimden mesaj',
        desc: 'Ekim ayı çalışma programı yayınlandı.',
        time: 'Dün, 11:20',
        icon: 'mail',
        unread: false,
        targetPage: 'messages',
      ),
    ];

    _messages = [
      MessageModel(
        id: 'm1',
        name: 'Elif Yılmaz',
        text: 'Merhaba hocam, yarınki dersimiz aynı saatte mi?',
        time: '10:42',
        tone: 'blue',
        type: 'student',
        unread: true,
      ),
      MessageModel(
        id: 'm2',
        name: 'Sürücü Kursu Yönetimi',
        text: 'Ekim ayı çalışma programı yayınlandı.',
        time: 'Dün',
        tone: 'mint',
        type: 'admin',
        unread: false,
      ),
      MessageModel(
        id: 'm3',
        name: 'Mert Kaya',
        text: 'Ders saatini değiştirebilir miyiz?',
        time: 'Dün',
        tone: 'peach',
        type: 'student',
        unread: false,
      ),
      MessageModel(
        id: 'm4',
        name: 'Deniz Arslan',
        text: 'Teşekkürler, görüşmek üzere!',
        time: 'Salı',
        tone: 'mint',
        type: 'student',
        unread: false,
      ),
    ];
  }

  void _showToast(String msg) {
    ScaffoldMessenger.of(context).removeCurrentSnackBar();
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          msg,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 12,
            fontWeight: FontWeight.w600,
          ),
          textAlign: TextAlign.center,
        ),
        backgroundColor: const Color(0xFF182D49),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        margin: const EdgeInsets.only(bottom: 24, left: 40, right: 40),
        duration: const Duration(milliseconds: 2200),
      ),
    );
  }

  void _navigateTo(String page, {StudentModel? student, LessonModel? lesson}) {
    setState(() {
      _activePage = page;
      if (student != null) _selectedStudent = student;
      if (lesson != null) _selectedLesson = lesson;
    });
  }

  // Modallar
  void _openAddSlotDialog() {
    final timeController = TextEditingController(text: '16:00');
    final titleController = TextEditingController(text: 'Çalışma saati');

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text(
          'Çalışma Saati Ekle',
          style: GoogleFonts.manrope(
            fontWeight: FontWeight.w800,
            fontSize: 18,
            color: AppColors.navy,
          ),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Başlangıç Saati',
                style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.ink)),
            const SizedBox(height: 4),
            TextField(
              controller: timeController,
              decoration: InputDecoration(
                filled: true,
                fillColor: AppColors.bg,
                contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(10),
                  borderSide: const BorderSide(color: AppColors.line),
                ),
              ),
            ),
            const SizedBox(height: 12),
            const Text('Başlık / Durum',
                style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.ink)),
            const SizedBox(height: 4),
            TextField(
              controller: titleController,
              decoration: InputDecoration(
                filled: true,
                fillColor: AppColors.bg,
                contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(10),
                  borderSide: const BorderSide(color: AppColors.line),
                ),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Vazgeç', style: TextStyle(color: AppColors.muted)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.blue,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
            ),
            onPressed: () {
              setState(() {
                _timeline.add(TimeSlotModel(
                  id: 'slot_${DateTime.now().millisecondsSinceEpoch}',
                  time: timeController.text,
                  title: titleController.text,
                  status: 'Boş',
                  type: 'available',
                ));
              });
              Navigator.pop(ctx);
              _showToast('Çalışma saati başarıyla eklendi');
            },
            child: const Text('Ekle', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }

  void _openAddEvaluationDialog() {
    final textController = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text(
          'Değerlendirme Ekle',
          style: GoogleFonts.manrope(
            fontWeight: FontWeight.w800,
            fontSize: 18,
            color: AppColors.navy,
          ),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${_selectedStudent?.name ?? "Kursiyer"} için gelişim notu girin:'),
            const SizedBox(height: 10),
            TextField(
              controller: textController,
              maxLines: 3,
              decoration: InputDecoration(
                hintText: 'Park manevraları, vites geçişi veya genel kontrol...',
                filled: true,
                fillColor: AppColors.bg,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(10),
                  borderSide: const BorderSide(color: AppColors.line),
                ),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Vazgeç', style: TextStyle(color: AppColors.muted)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.blue,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
            ),
            onPressed: () {
              if (textController.text.trim().isNotEmpty && _selectedStudent != null) {
                setState(() {
                  _selectedStudent!.note = textController.text.trim();
                });
              }
              Navigator.pop(ctx);
              _showToast('Değerlendirme notu kaydedildi');
            },
            child: const Text('Kaydet', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }

  void _openAddMessageDialog() {
    final nameController = TextEditingController(text: 'Elif Yılmaz');
    final msgController = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Text(
          'Yeni Mesaj',
          style: GoogleFonts.manrope(
            fontWeight: FontWeight.w800,
            fontSize: 18,
            color: AppColors.navy,
          ),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameController,
              decoration: InputDecoration(
                labelText: 'Alıcı',
                filled: true,
                fillColor: AppColors.bg,
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
              ),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: msgController,
              maxLines: 3,
              decoration: InputDecoration(
                hintText: 'Mesajınızı yazın...',
                filled: true,
                fillColor: AppColors.bg,
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Vazgeç', style: TextStyle(color: AppColors.muted)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.blue),
            onPressed: () {
              if (msgController.text.trim().isNotEmpty) {
                setState(() {
                  _messages.insert(
                    0,
                    MessageModel(
                      id: 'msg_${DateTime.now().millisecondsSinceEpoch}',
                      name: nameController.text,
                      text: msgController.text.trim(),
                      time: 'Şimdi',
                      tone: 'blue',
                      type: 'student',
                      unread: false,
                    ),
                  );
                });
              }
              Navigator.pop(ctx);
              _showToast('Mesaj başarıyla gönderildi');
            },
            child: const Text('Gönder', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            _buildAppHeader(),
            Expanded(child: _buildCurrentPage()),
            _buildBottomNav(),
          ],
        ),
      ),
    );
  }

  // Üst Başlık (Header)
  Widget _buildAppHeader() {
    final hasUnread = _notifications.any((n) => n.unread);

    return Container(
      height: 52,
      padding: const EdgeInsets.symmetric(horizontal: 18),
      color: AppColors.bg,
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          GestureDetector(
            onTap: () => _navigateTo('home'),
            child: Row(
              children: [
                Container(
                  width: 26,
                  height: 26,
                  decoration: BoxDecoration(
                    color: AppColors.blueLight,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  alignment: Alignment.center,
                  child: const Text('↗',
                      style: TextStyle(
                          color: AppColors.blue,
                          fontWeight: FontWeight.w800,
                          fontSize: 16)),
                ),
                const SizedBox(width: 7),
                RichText(
                  text: TextSpan(
                    style: GoogleFonts.manrope(
                      fontSize: 17,
                      fontWeight: FontWeight.w800,
                      color: AppColors.navy,
                    ),
                    children: const [
                      TextSpan(text: 'rota'),
                      TextSpan(
                        text: '.sürücü',
                        style: TextStyle(
                          color: AppColors.grayBadge,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          GestureDetector(
            onTap: () => _navigateTo('notifications'),
            child: Stack(
              children: [
                Container(
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFEDF0F4)),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.04),
                        blurRadius: 6,
                        offset: const Offset(0, 2),
                      )
                    ],
                  ),
                  alignment: Alignment.center,
                  child: const Text('♧',
                      style: TextStyle(fontSize: 18, color: Color(0xFF60728D))),
                ),
                if (hasUnread)
                  Positioned(
                    top: 8,
                    right: 8,
                    child: Container(
                      width: 7,
                      height: 7,
                      decoration: BoxDecoration(
                        color: AppColors.dangerBadge,
                        shape: BoxShape.circle,
                        border: Border.all(color: Colors.white, width: 1.5),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // Alt Gezinme Çubuğu (Bottom Navigation)
  Widget _buildBottomNav() {
    final pendingCount = _requests.where((r) => r.status == 'Bekliyor').length;
    final isHomeActive = _activePage == 'home' || _activePage == 'notifications';
    final isCalActive = _activePage == 'calendar';
    final isReqActive = _activePage == 'requests';
    final isStudentsActive =
        _activePage == 'students' || _activePage == 'student-detail';
    final isMsgActive = _activePage == 'messages';

    return Container(
      color: AppColors.bg,
      padding: const EdgeInsets.only(left: 10, right: 10, bottom: 8),
      child: Container(
        height: 64,
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(22),
          border: Border.all(color: const Color(0xFFEDF0F4)),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.04),
              blurRadius: 8,
              offset: const Offset(0, 3),
            )
          ],
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            _navItem('⌂', 'Ana sayfa', isHomeActive, () => _navigateTo('home')),
            _navItem('▦', 'Takvimim', isCalActive, () => _navigateTo('calendar')),
            // Center Elevated Button
            GestureDetector(
              onTap: () => _navigateTo('requests'),
              child: Transform.translate(
                offset: const Offset(0, -12),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Stack(
                      clipBehavior: Clip.none,
                      children: [
                        Container(
                          width: 42,
                          height: 42,
                          decoration: BoxDecoration(
                            color: AppColors.blue,
                            borderRadius: BorderRadius.circular(15),
                            boxShadow: [
                              BoxShadow(
                                color: AppColors.blue.withOpacity(0.35),
                                blurRadius: 10,
                                offset: const Offset(0, 5),
                              ),
                            ],
                          ),
                          alignment: Alignment.center,
                          child: const Text('＋',
                              style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 22,
                                  fontWeight: FontWeight.w700)),
                        ),
                        if (pendingCount > 0)
                          Positioned(
                            top: -4,
                            right: -4,
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 5, vertical: 1),
                              decoration: BoxDecoration(
                                color: AppColors.dangerBadge,
                                borderRadius: BorderRadius.circular(10),
                                border:
                                    Border.all(color: Colors.white, width: 2),
                              ),
                              child: Text(
                                '$pendingCount',
                                style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 9,
                                    fontWeight: FontWeight.w800),
                              ),
                            ),
                          ),
                      ],
                    ),
                    const SizedBox(height: 3),
                    Text(
                      'Talepler',
                      style: TextStyle(
                        fontSize: 9,
                        fontWeight:
                            isReqActive ? FontWeight.w700 : FontWeight.w600,
                        color: isReqActive ? AppColors.blue : const Color(0xFF99A4B3),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            _navItem(
                '♙', 'Kursiyerler', isStudentsActive, () => _navigateTo('students')),
            _navItem('▱', 'Mesajlar', isMsgActive, () => _navigateTo('messages')),
          ],
        ),
      ),
    );
  }

  Widget _navItem(
      String icon, String label, bool isActive, VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            icon,
            style: TextStyle(
              fontSize: 20,
              color: isActive ? AppColors.blue : const Color(0xFF99A4B3),
            ),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            style: TextStyle(
              fontSize: 9,
              fontWeight: isActive ? FontWeight.w700 : FontWeight.w600,
              color: isActive ? AppColors.blue : const Color(0xFF99A4B3),
            ),
          ),
        ],
      ),
    );
  }

  // Aktif Ekran Seçimi
  Widget _buildCurrentPage() {
    switch (_activePage) {
      case 'home':
        return _buildHomeScreen();
      case 'calendar':
        return _buildCalendarScreen();
      case 'requests':
        return _buildRequestsScreen();
      case 'students':
        return _buildStudentsScreen();
      case 'student-detail':
        return _buildStudentDetailScreen();
      case 'lesson':
        return _buildLessonDetailScreen();
      case 'notifications':
        return _buildNotificationsScreen();
      case 'messages':
        return _buildMessagesScreen();
      default:
        return _buildHomeScreen();
    }
  }

  // ---------------------------------------------------------------------------
  // 1. ANA SAYFA
  // ---------------------------------------------------------------------------
  Widget _buildHomeScreen() {
    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
      children: [
        // Greeting
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'PERŞEMBE, 24 EKİM 2024',
              style: TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w700,
                color: Color(0xFF8D9AAD),
                letterSpacing: 0.5,
              ),
            ),
            const SizedBox(height: 5),
            Text(
              'Günaydın, Ahmet 👋',
              style: GoogleFonts.manrope(
                fontSize: 23,
                fontWeight: FontWeight.w800,
                color: AppColors.navy,
                letterSpacing: -0.6,
              ),
            ),
            const SizedBox(height: 4),
            RichText(
              text: const TextSpan(
                style: TextStyle(fontSize: 12, color: Color(0xFF8390A1)),
                children: [
                  TextSpan(text: 'Bugün güzel bir gün, '),
                  TextSpan(
                    text: 'hazır mısın?',
                    style: TextStyle(
                        color: AppColors.blue, fontWeight: FontWeight.w700),
                  ),
                ],
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),

        // Stats Row
        Row(
          children: [
            Expanded(
              child: _statCard('Bugünkü ders', '4', '+1 bu hafta', '▣',
                  const Color(0xFFEEF3FF), AppColors.blue),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _statCard('Tamamlanan', '28', 'bu ay', '✓',
                  const Color(0xFFE6F5EE), AppColors.mintText),
            ),
          ],
        ),
        const SizedBox(height: 22),

        // Section: Yaklaşan Dersler
        _sectionHeading('Yaklaşan dersler',
            actionText: 'Tümünü gör →', onAction: () => _navigateTo('calendar')),
        ..._lessons.map((l) => _lessonCard(l)),

        const SizedBox(height: 16),
        // Section: Hızlı Erişim
        _sectionHeading('Hızlı erişim'),
        Row(
          children: [
            Expanded(
              child: _quickActionButton(
                '▦',
                'Takvimimi düzenle',
                AppColors.blueSoft,
                AppColors.blueText,
                () => _navigateTo('calendar'),
              ),
            ),
            const SizedBox(width: 9),
            Expanded(
              child: _quickActionButton(
                '◷',
                '2 yeni talebi incele',
                const Color(0xFFE7F5EE),
                const Color(0xFF378A68),
                () => _navigateTo('requests'),
              ),
            ),
          ],
        ),

        const SizedBox(height: 20),
        // Section: Son Bildirimler
        _sectionHeading('Son bildirimler',
            actionText: 'Tümünü gör →',
            onAction: () => _navigateTo('notifications')),
        if (_notifications.isNotEmpty)
          _notificationCard(_notifications.first),
      ],
    );
  }

  Widget _statCard(String label, String value, String sub, String icon,
      Color iconBg, Color iconColor) {
    return Container(
      padding: const EdgeInsets.all(13),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0xFFEEF1F5)),
        boxShadow: [
          BoxShadow(
              color: Colors.black.withOpacity(0.03),
              blurRadius: 6,
              offset: const Offset(0, 2))
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 23,
                height: 23,
                decoration: BoxDecoration(
                  color: iconBg,
                  borderRadius: BorderRadius.circular(8),
                ),
                alignment: Alignment.center,
                child: Text(icon,
                    style: TextStyle(
                        color: iconColor,
                        fontSize: 13,
                        fontWeight: FontWeight.w700)),
              ),
              const SizedBox(width: 7),
              Text(label,
                  style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFF75849A))),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Text(value,
                  style: GoogleFonts.manrope(
                    fontSize: 22,
                    fontWeight: FontWeight.w800,
                    color: AppColors.navy,
                  )),
              const SizedBox(width: 6),
              Text(sub,
                  style: const TextStyle(
                      fontSize: 9,
                      fontWeight: FontWeight.w700,
                      color: Color(0xFF58A883))),
            ],
          ),
        ],
      ),
    );
  }

  Widget _lessonCard(LessonModel l) {
    return GestureDetector(
      onTap: () => _navigateTo('lesson', lesson: l),
      child: Container(
        margin: const EdgeInsets.only(bottom: 9),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(15),
          border: Border.all(color: const Color(0xFFEDF0F4)),
          boxShadow: [
            BoxShadow(
                color: Colors.black.withOpacity(0.03),
                blurRadius: 6,
                offset: const Offset(0, 2))
          ],
        ),
        child: Row(
          children: [
            SizedBox(
              width: 48,
              child: Column(
                children: [
                  Text(l.time,
                      style: GoogleFonts.manrope(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: AppColors.navy)),
                  Text(l.duration,
                      style:
                          const TextStyle(fontSize: 9, color: Color(0xFF95A0AF))),
                ],
              ),
            ),
            Container(width: 1, height: 28, color: AppColors.line),
            const SizedBox(width: 10),
            _avatarCircle(l.studentName, l.tone),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(l.studentName,
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: Color(0xFF263B59))),
                  const SizedBox(height: 3),
                  Text(l.fullTopic,
                      style:
                          const TextStyle(fontSize: 10, color: Color(0xFF91A0B2))),
                ],
              ),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: l.status == 'Tamamlandı'
                    ? AppColors.mintBg
                    : AppColors.warningBg,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                l.status,
                style: TextStyle(
                  fontSize: 9,
                  fontWeight: FontWeight.w700,
                  color: l.status == 'Tamamlandı'
                      ? AppColors.mintText
                      : AppColors.warningText,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _quickActionButton(String icon, String label, Color bg, Color textColor,
      VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: bg,
          borderRadius: BorderRadius.circular(13),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(icon, style: TextStyle(fontSize: 17, color: textColor)),
            const SizedBox(height: 6),
            Text(label,
                style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: textColor)),
          ],
        ),
      ),
    );
  }

  Widget _notificationCard(NotificationModel n) {
    return GestureDetector(
      onTap: () => _navigateTo('notifications'),
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(15),
          border: Border.all(color: const Color(0xFFEDF0F4)),
        ),
        child: Row(
          children: [
            Container(
              width: 32,
              height: 32,
              decoration: BoxDecoration(
                color: AppColors.blueSoft,
                borderRadius: BorderRadius.circular(10),
              ),
              alignment: Alignment.center,
              child: const Text('◷',
                  style: TextStyle(color: AppColors.blue, fontSize: 16)),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(n.title,
                      style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: Color(0xFF2B405E))),
                  const SizedBox(height: 2),
                  Text(n.desc,
                      style:
                          const TextStyle(fontSize: 10, color: Color(0xFF8491A2))),
                  const SizedBox(height: 2),
                  Text(n.time,
                      style:
                          const TextStyle(fontSize: 9, color: Color(0xFFA0AAB8))),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ---------------------------------------------------------------------------
  // 2. TAKVİMİM
  // ---------------------------------------------------------------------------
  Widget _buildCalendarScreen() {
    final days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
      children: [
        _subhead('Ana sayfa', 'Takvimim', 'Çalışma planını kolayca yönet.',
            () => _navigateTo('home')),
        const SizedBox(height: 10),
        _tabBar(['Hafta', 'Gün', 'Ajanda'], 0, (i) {}),
        const SizedBox(height: 12),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('21 – 27 Ekim 2024',
                style: GoogleFonts.manrope(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: AppColors.navy)),
            const Text('‹   ›',
                style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: AppColors.blue)),
          ],
        ),
        const SizedBox(height: 10),
        // Day Row
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: List.generate(7, (i) {
            final isSelected = i == _selectedDay;
            return GestureDetector(
              onTap: () => setState(() => _selectedDay = i),
              child: Column(
                children: [
                  Text(days[i],
                      style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w600,
                          color: isSelected ? AppColors.blue : const Color(0xFF8995A5))),
                  const SizedBox(height: 4),
                  Container(
                    width: 32,
                    height: 32,
                    decoration: BoxDecoration(
                      color: isSelected ? AppColors.blue : Colors.transparent,
                      borderRadius: BorderRadius.circular(11),
                    ),
                    alignment: Alignment.center,
                    child: Text('${21 + i}',
                        style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: isSelected
                                ? Colors.white
                                : const Color(0xFF8995A5))),
                  ),
                ],
              ),
            );
          }),
        ),
        const SizedBox(height: 18),
        _sectionHeading('Çarşamba · 23 Ekim',
            actionText: 'Düzenle →', onAction: _openAddSlotDialog),
        const SizedBox(height: 8),

        // Timeline slots
        ..._timeline.map((slot) {
          final isBusy = slot.type == 'busy';
          final isAvail = slot.type == 'available';

          return Container(
            margin: const EdgeInsets.only(bottom: 8),
            child: Row(
              children: [
                SizedBox(
                  width: 44,
                  child: Text(slot.time,
                      style: const TextStyle(
                          fontSize: 10,
                          color: Color(0xFF93A0B0),
                          fontWeight: FontWeight.w600)),
                ),
                Expanded(
                  child: GestureDetector(
                    onTap: () {
                      if (isBusy && _lessons.isNotEmpty) {
                        _navigateTo('lesson', lesson: _lessons.first);
                      }
                    },
                    child: Container(
                      height: 42,
                      padding: const EdgeInsets.symmetric(horizontal: 12),
                      decoration: BoxDecoration(
                        color: isBusy
                            ? const Color(0xFFEAF0FF)
                            : isAvail
                                ? const Color(0xFFE8F5EE)
                                : Colors.white,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(
                          color: isBusy
                              ? const Color(0xFFDBE4FF)
                              : isAvail
                                  ? const Color(0xFFD9EFE3)
                                  : const Color(0xFFEDF0F4),
                        ),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              slot.title,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: isBusy || isAvail
                                    ? FontWeight.w700
                                    : FontWeight.normal,
                                color: isBusy
                                    ? const Color(0xFF4969BD)
                                    : isAvail
                                        ? const Color(0xFF4A9975)
                                        : const Color(0xFFA0AABA),
                              ),
                            ),
                          ),
                          if (slot.status.isNotEmpty)
                            Text(
                              slot.status,
                              style: TextStyle(
                                fontSize: 9,
                                fontWeight: FontWeight.w600,
                                color: isBusy
                                    ? const Color(0xFF4969BD)
                                    : const Color(0xFF4A9975),
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
          );
        }),

        const SizedBox(height: 14),
        _primaryButton('＋   Çalışma saati ekle', _openAddSlotDialog),
      ],
    );
  }

  // ---------------------------------------------------------------------------
  // 3. DERS TALEPLERİ
  // ---------------------------------------------------------------------------
  Widget _buildRequestsScreen() {
    final pending = _requests.where((r) => r.status == 'Bekliyor').toList();

    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
      children: [
        _subhead('Ana sayfa', 'Ders talepleri', 'Yeni talepleri inceleyip yanıtla.',
            () => _navigateTo('home')),
        const SizedBox(height: 10),
        _tabBar(['Bekleyen ${pending.length}', 'Onaylanan', 'Reddedilen'], 0,
            (i) {}),
        const SizedBox(height: 12),
        if (pending.isEmpty)
          const Padding(
            padding: EdgeInsets.all(24),
            child: Center(
              child: Text('Bekleyen talep bulunmamaktadır.',
                  style: TextStyle(fontSize: 12, color: AppColors.muted)),
            ),
          )
        else
          ...pending.map((req) => _requestCard(req)),
        const SizedBox(height: 16),
        _sectionHeading('Sonuçlanan talepler'),
        Container(
          padding: const EdgeInsets.symmetric(vertical: 24),
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: const Color(0xFFEDF0F4)),
          ),
          child: const Text('Sonuçlanan başka talep yok.',
              style: TextStyle(fontSize: 11, color: Color(0xFF8491A2))),
        ),
      ],
    );
  }

  Widget _requestCard(RequestModel req) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(13),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(15),
        border: Border.all(color: const Color(0xFFEDF0F4)),
        boxShadow: [
          BoxShadow(
              color: Colors.black.withOpacity(0.03),
              blurRadius: 6,
              offset: const Offset(0, 2))
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              _avatarCircle(req.studentName, req.tone),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(req.studentName,
                        style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: Color(0xFF263B59))),
                    const SizedBox(height: 2),
                    Text(req.subtitle,
                        style: const TextStyle(
                            fontSize: 10, color: Color(0xFF93A0AF))),
                  ],
                ),
              ),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.pendingBg,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Text('Bekliyor',
                    style: TextStyle(
                        fontSize: 9,
                        fontWeight: FontWeight.w700,
                        color: AppColors.pendingText)),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              _metaChip('▦   ${req.dateText}'),
              const SizedBox(width: 8),
              _metaChip('◷   ${req.timeText}'),
            ],
          ),
          if (req.note.isNotEmpty) ...[
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(8),
                border: const Border(
                    left: BorderSide(color: AppColors.blue, width: 3)),
              ),
              child: Text(req.note,
                  style:
                      const TextStyle(fontSize: 10, color: AppColors.ink)),
            ),
          ],
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _actionButton('✓ Onayla', const Color(0xFFE8F5EE),
                    AppColors.mintText, () {
                  setState(() => req.status = 'Onaylandı');
                  _showToast('Talep onaylandı');
                }),
              ),
              const SizedBox(width: 7),
              Expanded(
                child: _actionButton('× Reddet', const Color(0xFFFFF0ED),
                    const Color(0xFFCF7264), () {
                  setState(() => req.status = 'Reddedildi');
                  _showToast('Talep reddedildi');
                }),
              ),
              const SizedBox(width: 7),
              Expanded(
                child: _actionButton(
                    'Not ekle', const Color(0xFFF3F5F9), const Color(0xFF60728D),
                    () {
                  final textC = TextEditingController(text: req.note);
                  showDialog(
                    context: context,
                    builder: (ctx) => AlertDialog(
                      title: const Text('Talebe Not Ekle'),
                      content: TextField(
                        controller: textC,
                        decoration: const InputDecoration(
                            hintText: 'Açıklama veya alternatif saat...'),
                      ),
                      actions: [
                        TextButton(
                            onPressed: () => Navigator.pop(ctx),
                            child: const Text('Vazgeç')),
                        ElevatedButton(
                            onPressed: () {
                              setState(() => req.note = textC.text);
                              Navigator.pop(ctx);
                              _showToast('Not kaydedildi');
                            },
                            child: const Text('Kaydet')),
                      ],
                    ),
                  );
                }),
              ),
            ],
          ),
        ],
      ),
    );
  }

  // ---------------------------------------------------------------------------
  // 4. KURSİYERLERİM
  // ---------------------------------------------------------------------------
  Widget _buildStudentsScreen() {
    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
      children: [
        _subhead('Ana sayfa', 'Kursiyerlerim',
            'Aktif eğitimlerini ve ilerlemeyi takip et.',
            () => _navigateTo('home')),
        const SizedBox(height: 10),
        _tabBar(['Aktif ${_students.length}', 'Tamamlanan'], 0, (i) {}),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: Container(
                height: 38,
                padding: const EdgeInsets.symmetric(horizontal: 10),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: const Color(0xFFEDF0F4)),
                ),
                child: const Row(
                  children: [
                    Text('⌕', style: TextStyle(color: Color(0xFF8591A3))),
                    SizedBox(width: 6),
                    Text('Kursiyer ara',
                        style: TextStyle(
                            fontSize: 11, color: Color(0xFF8591A3))),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 8),
            Container(
              height: 38,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                color: const Color(0xFFF5F7FB),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: const Color(0xFFEDF0F4)),
              ),
              alignment: Alignment.center,
              child: const Text('Filtrele ⌄',
                  style: TextStyle(fontSize: 11, color: Color(0xFF60728D))),
            ),
          ],
        ),
        const SizedBox(height: 12),
        ..._students.map((s) => _studentCard(s)),
      ],
    );
  }

  Widget _studentCard(StudentModel s) {
    return GestureDetector(
      onTap: () => _navigateTo('student-detail', student: s),
      child: Container(
        margin: const EdgeInsets.only(bottom: 9),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(15),
          border: Border.all(color: const Color(0xFFEDF0F4)),
          boxShadow: [
            BoxShadow(
                color: Colors.black.withOpacity(0.03),
                blurRadius: 6,
                offset: const Offset(0, 2))
          ],
        ),
        child: Row(
          children: [
            _avatarCircle(s.name, s.tone),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(s.name,
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: Color(0xFF263B59))),
                  const SizedBox(height: 2),
                  Text('${s.license} · Eğitim devam ediyor',
                      style:
                          const TextStyle(fontSize: 10, color: Color(0xFF93A0AF))),
                  const SizedBox(height: 7),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(6),
                    child: LinearProgressIndicator(
                      value: s.progress / 100,
                      backgroundColor: const Color(0xFFEDF0F4),
                      valueColor: const AlwaysStoppedAnimation<Color>(
                          AppColors.progressFill),
                      minHeight: 5,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 10),
            Text('${s.progress}%',
                style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: Color(0xFF72829A))),
            const SizedBox(width: 4),
            const Text('›',
                style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFFAAB3C0))),
          ],
        ),
      ),
    );
  }

  // ---------------------------------------------------------------------------
  // 5. KURSİYER DETAYI
  // ---------------------------------------------------------------------------
  Widget _buildStudentDetailScreen() {
    final s = _selectedStudent ?? _students.first;

    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
      children: [
        _subhead('Kursiyerlerim', 'Kursiyer detayları', '',
            () => _navigateTo('students')),
        const SizedBox(height: 10),

        // Banner
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: const Color(0xFFEAF0FF),
            borderRadius: BorderRadius.circular(16),
          ),
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: const Color(0xFFD8E5FF),
                  borderRadius: BorderRadius.circular(16),
                ),
                alignment: Alignment.center,
                child: Text(_getInitials(s.name),
                    style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: AppColors.blue)),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(s.name,
                      style: GoogleFonts.manrope(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: AppColors.navy)),
                  const SizedBox(height: 3),
                  Text('Aktif kursiyer · ${s.license}',
                      style: const TextStyle(
                          fontSize: 11, color: Color(0xFF7484A0))),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Eğitim Durumu Kartı
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(15),
            border: Border.all(color: const Color(0xFFEDF0F4)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Eğitim durumu',
                  style: GoogleFonts.manrope(
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      color: AppColors.navy)),
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  _infoCol('Başlangıç tarihi', s.startDate),
                  _infoCol('Planlanan ders', '${s.totalLessons} ders'),
                ],
              ),
              const SizedBox(height: 12),
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: LinearProgressIndicator(
                  value: s.progress / 100,
                  backgroundColor: const Color(0xFFEDF0F4),
                  valueColor: const AlwaysStoppedAnimation<Color>(
                      Color(0xFF52AA82)),
                  minHeight: 7,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                '${s.completedLessons} / ${s.totalLessons} ders tamamlandı · %${s.progress}',
                style: const TextStyle(fontSize: 10, color: Color(0xFF93A0AF)),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),

        // Ders Geçmişi
        _sectionHeading('Ders geçmişi'),
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(15),
            border: Border.all(color: const Color(0xFFEDF0F4)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              ...s.history.map((h) => Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Row(
                      children: [
                        SizedBox(
                          width: 44,
                          child: Text(h['date']!,
                              style: const TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.navy)),
                        ),
                        _avatarCircle(s.name, 'blue', size: 30),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(s.name,
                                  style: const TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w700,
                                      color: Color(0xFF263B59))),
                              Text(h['topic']!,
                                  style: const TextStyle(
                                      fontSize: 10, color: Color(0xFF91A0B2))),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 7, vertical: 3),
                          decoration: BoxDecoration(
                            color: AppColors.mintBg,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: const Text('Tamamlandı',
                              style: TextStyle(
                                  fontSize: 9,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.mintText)),
                        ),
                      ],
                    ),
                  )),
              const Divider(color: Color(0xFFF1F4F8)),
              const SizedBox(height: 4),
              RichText(
                text: TextSpan(
                  style: const TextStyle(
                      fontSize: 11, color: Color(0xFF8591A3), height: 1.4),
                  children: [
                    const TextSpan(
                        text: 'Değerlendirme: ',
                        style: TextStyle(
                            fontWeight: FontWeight.w700,
                            color: AppColors.navy)),
                    TextSpan(text: s.note),
                  ],
                ),
              ),
            ],
          ),
        ),

        const SizedBox(height: 14),
        _primaryButton('＋   Değerlendirme ekle', _openAddEvaluationDialog),
      ],
    );
  }

  // ---------------------------------------------------------------------------
  // 6. DERS DETAYI
  // ---------------------------------------------------------------------------
  Widget _buildLessonDetailScreen() {
    final l = _selectedLesson ?? _lessons.first;

    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
      children: [
        _subhead('Takvimim', 'Ders detayları', '',
            () => _navigateTo('calendar')),
        const SizedBox(height: 10),

        // Banner
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: const Color(0xFFEAF0FF),
            borderRadius: BorderRadius.circular(16),
          ),
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: const Color(0xFFD8E5FF),
                  borderRadius: BorderRadius.circular(16),
                ),
                alignment: Alignment.center,
                child: Text(_getInitials(l.studentName),
                    style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: AppColors.blue)),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(l.studentName,
                      style: GoogleFonts.manrope(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: AppColors.navy)),
                  const SizedBox(height: 3),
                  const Text('Kursiyer · B sınıfı',
                      style: TextStyle(
                          fontSize: 11, color: Color(0xFF7484A0))),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Ders Bilgileri Kartı
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(15),
            border: Border.all(color: const Color(0xFFEDF0F4)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Ders bilgileri',
                  style: GoogleFonts.manrope(
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      color: AppColors.navy)),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  _infoCol('Tarih', l.date),
                  _infoCol('Saat', l.timeRange),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  _infoCol('Araç', l.vehicle),
                  _infoCol('Durum', l.status,
                      color: l.status == 'Tamamlandı'
                          ? AppColors.mintText
                          : AppColors.blue),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),

        // Açıklama Kartı
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(15),
            border: Border.all(color: const Color(0xFFEDF0F4)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Ders açıklaması',
                  style: GoogleFonts.manrope(
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      color: AppColors.navy)),
              const SizedBox(height: 8),
              Text(l.description,
                  style: const TextStyle(
                      fontSize: 11, color: Color(0xFF8491A2), height: 1.5)),
            ],
          ),
        ),

        const SizedBox(height: 16),
        _primaryButton(
          l.status == 'Tamamlandı'
              ? '✓   Ders Tamamlandı'
              : '✓   Dersi tamamlandı işaretle',
          () {
            setState(() => l.status = 'Tamamlandı');
            _showToast('Ders tamamlandı olarak işaretlendi');
          },
          color: l.status == 'Tamamlandı'
              ? const Color(0xFF3BB07D)
              : AppColors.blue,
        ),
      ],
    );
  }

  // ---------------------------------------------------------------------------
  // 7. BİLDİRİMLER
  // ---------------------------------------------------------------------------
  Widget _buildNotificationsScreen() {
    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
      children: [
        _subhead('Ana sayfa', 'Bildirimler', 'Güncel gelişmelerden haberdar ol.',
            () => _navigateTo('home')),
        const SizedBox(height: 10),
        Container(
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: const Color(0xFFEDF0F4)),
          ),
          child: Column(
            children: _notifications.map((n) {
              return Container(
                padding: const EdgeInsets.all(14),
                decoration: const BoxDecoration(
                  border: Border(bottom: BorderSide(color: Color(0xFFEDF0F4))),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 34,
                      height: 34,
                      decoration: BoxDecoration(
                        color: AppColors.blueSoft,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        n.icon == 'time'
                            ? '◷'
                            : n.icon == 'calendar'
                                ? '▦'
                                : n.icon == 'refresh'
                                    ? '↻'
                                    : '✉',
                        style: const TextStyle(
                            color: AppColors.blue, fontSize: 16),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(n.title,
                              style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                  color: Color(0xFF2B405E))),
                          const SizedBox(height: 3),
                          Text(n.desc,
                              style: const TextStyle(
                                  fontSize: 10, color: Color(0xFF8491A2))),
                          const SizedBox(height: 4),
                          Text(n.time,
                              style: const TextStyle(
                                  fontSize: 9, color: Color(0xFFA0AAB8))),
                        ],
                      ),
                    ),
                    if (n.unread)
                      Container(
                        width: 7,
                        height: 7,
                        decoration: const BoxDecoration(
                          color: AppColors.blue,
                          shape: BoxShape.circle,
                        ),
                      ),
                  ],
                ),
              );
            }).toList(),
          ),
        ),
      ],
    );
  }

  // ---------------------------------------------------------------------------
  // 8. MESAJLAR
  // ---------------------------------------------------------------------------
  Widget _buildMessagesScreen() {
    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
      children: [
        _subhead('Ana sayfa', 'Mesajlar', 'Kursiyerler ve yönetimle iletişimde kal.',
            () => _navigateTo('home')),
        const SizedBox(height: 10),
        _tabBar(['Tümü', 'Kursiyerler', 'Yönetim'], 0, (i) {}),
        const SizedBox(height: 12),
        ..._messages.map((m) {
          return Container(
            margin: const EdgeInsets.only(bottom: 9),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(15),
              border: Border.all(color: const Color(0xFFEDF0F4)),
            ),
            child: Row(
              children: [
                _avatarCircle(m.name, m.tone),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(m.name,
                          style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: Color(0xFF263B59))),
                      const SizedBox(height: 3),
                      Text(m.text,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                              fontSize: 10, color: Color(0xFF8491A2))),
                    ],
                  ),
                ),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text(m.time,
                        style: const TextStyle(
                            fontSize: 9, color: Color(0xFF93A0AF))),
                    if (m.unread) ...[
                      const SizedBox(height: 4),
                      Container(
                        width: 7,
                        height: 7,
                        decoration: const BoxDecoration(
                          color: AppColors.blue,
                          shape: BoxShape.circle,
                        ),
                      ),
                    ],
                  ],
                ),
              ],
            ),
          );
        }),
        const SizedBox(height: 14),
        _primaryButton('＋   Yeni mesaj', _openAddMessageDialog),
      ],
    );
  }

  // ---------------------------------------------------------------------------
  // YARDIMCI BİLEŞENLER
  // ---------------------------------------------------------------------------
  Widget _subhead(
      String backText, String title, String subtitle, VoidCallback onBack) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        GestureDetector(
          onTap: onBack,
          child: Padding(
            padding: const EdgeInsets.only(bottom: 6),
            child: Text('‹   $backText',
                style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFF71819A))),
          ),
        ),
        Text(title,
            style: GoogleFonts.manrope(
              fontSize: 22,
              fontWeight: FontWeight.w800,
              color: AppColors.navy,
              letterSpacing: -0.5,
            )),
        if (subtitle.isNotEmpty) ...[
          const SizedBox(height: 3),
          Text(subtitle,
              style: const TextStyle(fontSize: 12, color: Color(0xFF8995A5))),
        ],
      ],
    );
  }

  Widget _tabBar(List<String> tabs, int selectedIndex, Function(int) onSelect) {
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: const Color(0xFFEDF0F6),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: List.generate(tabs.length, (i) {
          final isSelected = i == selectedIndex;
          return Expanded(
            child: GestureDetector(
              onTap: () => onSelect(i),
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 8),
                decoration: BoxDecoration(
                  color: isSelected ? Colors.white : Colors.transparent,
                  borderRadius: BorderRadius.circular(8),
                  boxShadow: isSelected
                      ? [
                          BoxShadow(
                              color: Colors.black.withOpacity(0.04),
                              blurRadius: 4)
                        ]
                      : null,
                ),
                alignment: Alignment.center,
                child: Text(
                  tabs[i],
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight:
                        isSelected ? FontWeight.w700 : FontWeight.w600,
                    color: isSelected ? AppColors.blue : const Color(0xFF7C899B),
                  ),
                ),
              ),
            ),
          );
        }),
      ),
    );
  }

  Widget _sectionHeading(String title,
      {String? actionText, VoidCallback? onAction}) {
    return Padding(
      padding: const EdgeInsets.only(top: 14, bottom: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(title,
              style: GoogleFonts.manrope(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: AppColors.navy)),
          if (actionText != null)
            GestureDetector(
              onTap: onAction,
              child: Text(actionText,
                  style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: AppColors.blue)),
            ),
        ],
      ),
    );
  }

  Widget _primaryButton(String text, VoidCallback onPressed, {Color? color}) {
    return ElevatedButton(
      style: ElevatedButton.styleFrom(
        backgroundColor: color ?? AppColors.blue,
        padding: const EdgeInsets.symmetric(vertical: 13),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(13)),
        elevation: 3,
        shadowColor: AppColors.blue.withOpacity(0.35),
      ),
      onPressed: onPressed,
      child: Text(text,
          style: const TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: Colors.white)),
    );
  }

  Widget _actionButton(
      String label, Color bg, Color textColor, VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 9),
        decoration: BoxDecoration(
          color: bg,
          borderRadius: BorderRadius.circular(9),
        ),
        alignment: Alignment.center,
        child: Text(label,
            style: TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w700,
                color: textColor)),
      ),
    );
  }

  Widget _metaChip(String text) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 6),
      decoration: BoxDecoration(
        color: const Color(0xFFF5F7FB),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(text,
          style: const TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w600,
              color: Color(0xFF60728D))),
    );
  }

  Widget _infoCol(String label, String value, {Color? color}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label,
            style: const TextStyle(fontSize: 9, color: Color(0xFF8C99A9))),
        const SizedBox(height: 3),
        Text(value,
            style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                color: color ?? const Color(0xFF3C506B))),
      ],
    );
  }

  Widget _avatarCircle(String name, String tone, {double size = 36}) {
    Color bg = const Color(0xFFE9EFFF);
    Color fg = const Color(0xFF536FBC);

    if (tone == 'peach') {
      bg = const Color(0xFFFFF0E5);
      fg = const Color(0xFFBD8251);
    } else if (tone == 'mint') {
      bg = const Color(0xFFE4F5ED);
      fg = const Color(0xFF419475);
    }

    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(size * 0.33),
      ),
      alignment: Alignment.center,
      child: Text(
        _getInitials(name),
        style: TextStyle(
            fontSize: size * 0.33, fontWeight: FontWeight.w800, color: fg),
      ),
    );
  }

  String _getInitials(String name) {
    return name.split(' ').map((x) => x.isNotEmpty ? x[0] : '').take(2).join('');
  }
}
