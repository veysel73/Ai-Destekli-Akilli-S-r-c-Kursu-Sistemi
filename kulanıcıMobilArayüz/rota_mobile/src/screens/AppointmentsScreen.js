import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { SHADOWS } from '../constants/theme';
import { useApp } from '../context/AppContext';
import {
  TR_DAYS_SHORT,
  TR_DAYS_TITLE,
  TR_MONTHS,
  TR_MONTHS_TITLE,
  formatDateKey,
} from '../utils/dateUtils';

const INSTRUCTORS = [
  {
    id: 'mert',
    name: 'Mert Yılmaz',
    initial: 'M',
    role: 'Direksiyon eğitmeni · 4.9 ★',
    car: 'Toyota Corolla',
  },
  {
    id: 'selin',
    name: 'Selin Arslan',
    initial: 'S',
    role: 'Direksiyon eğitmeni · 4.8 ★',
    car: 'Renault Clio',
  },
  {
    id: 'caner',
    name: 'Caner Kaya',
    initial: 'C',
    role: 'Direksiyon eğitmeni · 4.9 ★',
    car: 'Hyundai i20',
  },
];

const SLOTS = ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00', '19:30', '21:00'];

const slotToMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

export const AppointmentsScreen = () => {
  const {
    showToast,
    theme,
    dateInfo,
    appointments,
    addAppointmentRequest,
    cancelAppointmentRequest,
  } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const scrollRef = useRef(null);
  const [bookingY, setBookingY] = useState(0);

  const [activeTab, setActiveTab] = useState('upcoming');
  const [selectedInstructor, setSelectedInstructor] = useState(INSTRUCTORS[0]);
  const [instructorMenuOpen, setInstructorMenuOpen] = useState(false);
  const [selectedDayOffset, setSelectedDayOffset] = useState(0);
  const [selectedTime, setSelectedTime] = useState(null);
  const [stepNum, setStepNum] = useState(1);
  const [modalAppt, setModalAppt] = useState(null);

  const upcomingList = useMemo(
    () => appointments.filter((a) => a.kind === 'upcoming'),
    [appointments]
  );
  const pastList = useMemo(
    () => appointments.filter((a) => a.kind === 'past'),
    [appointments]
  );

  const days = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 7 }, (_, offset) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
      return {
        offset,
        dateObj: d,
        dateKey: formatDateKey(d),
        dayName: TR_DAYS_SHORT[d.getDay()],
        num: String(d.getDate()).padStart(2, '0'),
      };
    });
  }, [dateInfo.todayKey]);

  const isSlotAvailable = (dateObj, timeStr) => {
    const dateKey = formatDateKey(dateObj);
    if (dateKey === dateInfo.todayKey) {
      if (slotToMinutes(timeStr) <= dateInfo.nowMinutes) {
        return false;
      }
    }
    const alreadyBooked = upcomingList.some(
      (a) => a.dateKey === dateKey && a.time === timeStr
    );
    return !alreadyBooked;
  };

  useEffect(() => {
    const d0 = days[0]?.dateObj;
    if (d0 && selectedDayOffset === 0) {
      const hasAnyToday = SLOTS.some((s) => isSlotAvailable(d0, s));
      if (!hasAnyToday) {
        setSelectedDayOffset(1);
        return;
      }
    }
    const currentDay = days[selectedDayOffset]?.dateObj || d0;
    if (currentDay && (!selectedTime || !isSlotAvailable(currentDay, selectedTime))) {
      const firstValid = SLOTS.find((s) => isSlotAvailable(currentDay, s)) || null;
      setSelectedTime(firstValid);
    }
  }, [selectedDayOffset, dateInfo.nowMinutes, dateInfo.todayKey, upcomingList]);

  const selectedDayObj = days[selectedDayOffset]?.dateObj || new Date();
  const visibleAppointments = activeTab === 'upcoming' ? upcomingList : pastList;

  const handleBooking = () => {
    if (!selectedTime || !isSlotAvailable(selectedDayObj, selectedTime)) {
      showToast('Seçili gün için uygun saat kalmadı, lütfen başka bir gün seç.');
      return;
    }
    addAppointmentRequest({
      dateObj: selectedDayObj,
      time: selectedTime,
      instructor: selectedInstructor,
    });
    setActiveTab('upcoming');
    setStepNum(1);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Page Title */}
      <View style={styles.pageTitle}>
        <Text style={styles.eyebrow}>DİREKSİYON DERSLERİN</Text>
        <Text style={styles.title}>
          Randevular<Text style={styles.titleDot}>.</Text>
        </Text>
        <Text style={styles.subtitle}>Direksiyon başına geçmeye hazır mısın?</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'upcoming' && styles.tabBtnActive]}
          onPress={() => setActiveTab('upcoming')}
        >
          <Text style={[styles.tabText, activeTab === 'upcoming' && styles.tabTextActive]}>
            Yaklaşan <Text style={styles.tabCount}>{upcomingList.length}</Text>
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'past' && styles.tabBtnActive]}
          onPress={() => setActiveTab('past')}
        >
          <Text style={[styles.tabText, activeTab === 'past' && styles.tabTextActive]}>
            Geçmiş <Text style={styles.tabCount}>{pastList.length}</Text>
          </Text>
        </TouchableOpacity>
      </View>

      {/* Appointments List */}
      <View style={styles.apptListWrap}>
        {visibleAppointments.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              {activeTab === 'upcoming'
                ? 'Yaklaşan randevun bulunmuyor. Aşağıdan yeni randevu talebi oluşturabilirsin.'
                : 'Henüz geçmiş ders kaydı bulunmuyor.'}
            </Text>
          </View>
        ) : (
          visibleAppointments.map((item) => {
            const isPending = item.status === 'Beklemede';
            const isCompleted = item.status === 'Tamamlandı';
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.nextCard, SHADOWS.card]}
                activeOpacity={item.kind === 'upcoming' ? 0.78 : 1}
                onPress={() => {
                  if (item.kind === 'upcoming') setModalAppt(item);
                }}
              >
                <View style={styles.dateBadge}>
                  <Text style={styles.dateNum}>{item.day}</Text>
                  <Text style={styles.dateMonth}>{item.month}</Text>
                </View>

                <View style={styles.appointmentMain}>
                  <Text style={styles.eyebrowMini}>{item.eyebrow}</Text>
                  <Text style={styles.appointmentTitle}>{item.title}</Text>
                  <Text style={styles.appointmentSub}>{item.detail}</Text>
                  <Text style={styles.appointmentPlace}>⌖ {item.place}</Text>
                  {item.kind === 'upcoming' ? (
                    <Text style={styles.tapHint}>Detay ve iptal için dokun</Text>
                  ) : null}
                </View>

                <View
                  style={[
                    styles.statusPill,
                    isPending && styles.statusPillPending,
                    isCompleted && styles.statusPillCompleted,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      isPending && styles.statusPillTextPending,
                      isCompleted && styles.statusPillTextCompleted,
                    ]}
                  >
                    {isPending ? '◷ ' : '✓ '}
                    {item.status}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Action Buttons */}
      {activeTab === 'upcoming' && upcomingList.length > 0 ? (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => showToast('Kadıköy Eğitim Alanı konumu haritada açılıyor…')}
          >
            <Text style={styles.actionText}>↗ Konum</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => {
              scrollRef.current?.scrollTo({ y: bookingY, animated: true });
              showToast('Aşağıdan yeni gün ve saat seçerek talep oluşturabilirsin.');
            }}
          >
            <Text style={styles.actionText}>⋯ Değişiklik iste</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Section: Yeni ders planla */}
      <View
        style={styles.sectionHeading}
        onLayout={(e) => setBookingY(e.nativeEvent.layout.y)}
      >
        <Text style={styles.sectionTitle}>Yeni ders planla</Text>
        <Text style={styles.stepText}>{stepNum} / 3</Text>
      </View>

      {/* Booking Card */}
      <View style={[styles.bookingCard, SHADOWS.card]}>
        <Text style={styles.formLabel}>EĞİTMENİNİ SEÇ</Text>

        <TouchableOpacity
          style={styles.selectField}
          activeOpacity={0.8}
          onPress={() => setInstructorMenuOpen(!instructorMenuOpen)}
        >
          <View style={styles.instructorAvatar}>
            <Text style={styles.instructorInitial}>{selectedInstructor.initial}</Text>
          </View>
          <View style={styles.instructorInfo}>
            <Text style={styles.instructorName}>{selectedInstructor.name}</Text>
            <Text style={styles.instructorRole}>{selectedInstructor.role}</Text>
          </View>
          <Text style={styles.chevron}>⌄</Text>
        </TouchableOpacity>

        {instructorMenuOpen ? (
          <View style={styles.instructorMenu}>
            {INSTRUCTORS.map((inst) => {
              const isAct = inst.id === selectedInstructor.id;
              return (
                <TouchableOpacity
                  key={inst.id}
                  style={[styles.instructorOption, isAct && styles.instructorOptionActive]}
                  onPress={() => {
                    setSelectedInstructor(inst);
                    setInstructorMenuOpen(false);
                    setStepNum(2);
                  }}
                >
                  <View style={styles.instructorAvatar}>
                    <Text style={styles.instructorInitial}>{inst.initial}</Text>
                  </View>
                  <View style={styles.instructorInfo}>
                    <Text style={styles.instructorName}>{inst.name}</Text>
                    <Text style={styles.instructorRole}>
                      {inst.role} · {inst.car}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}

        <View style={styles.calendarLabelRow}>
          <Text style={styles.formLabel}>GÜNÜNÜ SEÇ</Text>
          <Text style={styles.calendarMonth}>
            {TR_MONTHS[selectedDayObj.getMonth()]} {selectedDayObj.getFullYear()}
          </Text>
        </View>

        {/* Calendar Week */}
        <View style={styles.calendarWeek}>
          {days.map((d) => {
            const isSelected = selectedDayOffset === d.offset;
            return (
              <TouchableOpacity
                key={d.dateKey}
                style={[styles.dayBtn, isSelected && styles.dayBtnSelected]}
                onPress={() => {
                  setSelectedDayOffset(d.offset);
                  setStepNum(2);
                }}
              >
                <Text style={[styles.dayName, isSelected && styles.dayTextSelected]}>
                  {d.dayName}
                </Text>
                <Text style={[styles.dayNum, isSelected && styles.dayTextSelected]}>
                  {d.num}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Time Slots Label */}
        <View style={styles.calendarLabelRow}>
          <Text style={styles.formLabel}>UYGUN SAATLER</Text>
          <Text style={styles.calendarMonth}>
            {TR_DAYS_TITLE[selectedDayObj.getDay()]}, {selectedDayObj.getDate()}{' '}
            {TR_MONTHS_TITLE[selectedDayObj.getMonth()]} · Saat {dateInfo.timeNow}
          </Text>
        </View>

        {/* Time Slots Grid */}
        <View style={styles.timeSlotsGrid}>
          {SLOTS.map((slot) => {
            const available = isSlotAvailable(selectedDayObj, slot);
            const isSelected = available && selectedTime === slot;
            return (
              <TouchableOpacity
                key={slot}
                disabled={!available}
                style={[
                  styles.slotBtn,
                  !available && styles.slotUnavailable,
                  isSelected && styles.slotSelected,
                ]}
                onPress={() => {
                  setSelectedTime(slot);
                  setStepNum(3);
                }}
              >
                <Text
                  style={[
                    styles.slotText,
                    !available && styles.slotTextUnavailable,
                    isSelected && styles.slotTextSelected,
                  ]}
                >
                  {slot}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Create Booking Request Button */}
        <TouchableOpacity
          style={styles.primaryBtn}
          activeOpacity={0.8}
          onPress={handleBooking}
        >
          <Text style={styles.primaryBtnText}>Randevu talebi oluştur →</Text>
        </TouchableOpacity>
      </View>

      {/* Section: Durumlar nasıl işler? */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Durumlar nasıl işler?</Text>
      </View>

      {/* Status Legend */}
      <View style={[styles.legendCard, SHADOWS.card]}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.yellowBadge }]} />
          <Text style={styles.legendText}>Beklemede</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.lightGreenBadge }]} />
          <Text style={styles.legendText}>Onaylandı</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.red }]} />
          <Text style={styles.legendText}>Reddedildi</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: theme.gray }]} />
          <Text style={styles.legendText}>Tamamlandı</Text>
        </View>
      </View>

      {/* Section: Son derslerin */}
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Son derslerin</Text>
        <TouchableOpacity
          style={styles.textLink}
          onPress={() => {
            setActiveTab('past');
            scrollRef.current?.scrollTo({ y: 0, animated: true });
          }}
        >
          <Text style={styles.textLinkText}>Tümü →</Text>
        </TouchableOpacity>
      </View>

      {/* Past Lesson Row */}
      <View style={styles.historyRow}>
        <View style={styles.historyBadge}>
          <Text style={styles.historyBadgeText}>⌁</Text>
        </View>
        <View style={styles.historyInfo}>
          <Text style={styles.historyTitle}>Park etme teknikleri</Text>
          <Text style={styles.historySub}>1 Kasım · Mert Yılmaz</Text>
        </View>
        <View style={styles.passedBadge}>
          <Text style={styles.passedText}>Tamamlandı</Text>
        </View>
      </View>

      <View style={{ height: 24 }} />

      {/* Appointment Detail / Cancel Modal */}
      <Modal
        visible={Boolean(modalAppt)}
        transparent
        animationType="fade"
        onRequestClose={() => setModalAppt(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setModalAppt(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.modalEyebrow}>{modalAppt?.eyebrow}</Text>
                <Text style={styles.sheetTitle}>{modalAppt?.title}</Text>
              </View>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setModalAppt(null)}
              >
                <Text style={styles.closeText}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalText}>Eğitmen & Araç: {modalAppt?.detail}</Text>
              <Text style={styles.modalText}>Konum: {modalAppt?.place}</Text>
              <Text style={styles.modalStatus}>Durum: {modalAppt?.status}</Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.dangerBtn}
                onPress={() => {
                  const id = modalAppt?.id;
                  setModalAppt(null);
                  if (id) cancelAppointmentRequest(id);
                }}
              >
                <Text style={styles.dangerBtnText}>✕ Randevuyu iptal et</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.keepBtn}
                onPress={() => setModalAppt(null)}
              >
                <Text style={styles.keepBtnText}>Kapat</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 24,
    },
    pageTitle: {
      paddingVertical: 12,
    },
    eyebrow: {
      color: theme.muted,
      fontSize: 10,
      letterSpacing: 1.2,
      fontWeight: '700',
      marginBottom: 6,
    },
    title: {
      fontSize: 28,
      fontWeight: '800',
      color: theme.ink,
      letterSpacing: -1,
    },
    titleDot: {
      color: theme.titleDot,
    },
    subtitle: {
      fontSize: 12,
      color: theme.muted,
      marginTop: 4,
    },
    tabRow: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      marginBottom: 14,
    },
    tabBtn: {
      paddingVertical: 10,
      paddingHorizontal: 14,
    },
    tabBtnActive: {
      borderBottomWidth: 2,
      borderBottomColor: theme.green,
    },
    tabText: {
      fontSize: 12,
      color: theme.muted,
      fontWeight: '600',
    },
    tabTextActive: {
      color: theme.greenText,
      fontWeight: '700',
    },
    tabCount: {
      fontSize: 10,
      backgroundColor: theme.mintBg,
      color: theme.mintText,
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 7,
    },
    apptListWrap: {
      gap: 10,
    },
    emptyCard: {
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: theme.border,
      backgroundColor: theme.cardBg,
    },
    emptyText: {
      fontSize: 11,
      color: theme.muted,
      textAlign: 'center',
      lineHeight: 17,
    },
    nextCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
      padding: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      position: 'relative',
    },
    dateBadge: {
      width: 46,
      height: 52,
      borderRadius: 12,
      backgroundColor: theme.mintBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    dateNum: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.mintText,
      lineHeight: 22,
    },
    dateMonth: {
      fontSize: 8,
      fontWeight: '800',
      color: theme.mintText,
      letterSpacing: 0.8,
    },
    appointmentMain: {
      flex: 1,
      gap: 3,
    },
    eyebrowMini: {
      fontSize: 8,
      fontWeight: '700',
      color: theme.muted,
      letterSpacing: 0.8,
    },
    appointmentTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.ink,
    },
    appointmentSub: {
      fontSize: 10,
      color: theme.muted,
    },
    appointmentPlace: {
      fontSize: 10,
      color: theme.greenText,
      fontWeight: '600',
    },
    tapHint: {
      fontSize: 9,
      color: theme.muted,
      marginTop: 2,
    },
    statusPill: {
      position: 'absolute',
      top: 12,
      right: 12,
      backgroundColor: theme.mintBg,
      paddingVertical: 4,
      paddingHorizontal: 7,
      borderRadius: 8,
    },
    statusPillPending: {
      backgroundColor: theme.peach,
    },
    statusPillCompleted: {
      backgroundColor: theme.surface2,
    },
    statusPillText: {
      fontSize: 9,
      color: theme.mintText,
      fontWeight: '700',
    },
    statusPillTextPending: {
      color: theme.peachText,
    },
    statusPillTextCompleted: {
      color: theme.muted,
    },
    actionRow: {
      flexDirection: 'row',
      gap: 10,
      marginVertical: 10,
    },
    actionBtn: {
      paddingVertical: 6,
      paddingHorizontal: 10,
    },
    actionText: {
      fontSize: 11,
      color: theme.muted,
      fontWeight: '600',
    },
    sectionHeading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 18,
      marginBottom: 10,
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.ink,
      letterSpacing: -0.3,
    },
    stepText: {
      fontSize: 10,
      color: theme.muted,
    },
    textLink: {
      padding: 4,
    },
    textLinkText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.greenText,
    },
    bookingCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
      padding: 14,
    },
    formLabel: {
      fontSize: 9,
      fontWeight: '800',
      color: theme.muted,
      letterSpacing: 1,
    },
    selectField: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface3,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 11,
      padding: 8,
      marginTop: 8,
      marginBottom: 12,
      gap: 10,
    },
    instructorMenu: {
      gap: 6,
      marginBottom: 14,
    },
    instructorOption: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface3,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 10,
      padding: 8,
      gap: 10,
    },
    instructorOptionActive: {
      borderColor: theme.green,
      backgroundColor: theme.mintBg,
    },
    instructorAvatar: {
      width: 36,
      height: 36,
      borderRadius: 11,
      backgroundColor: '#e4d4c6',
      justifyContent: 'center',
      alignItems: 'center',
    },
    instructorInitial: {
      fontSize: 14,
      fontWeight: '800',
      color: '#694f3d',
    },
    instructorInfo: {
      flex: 1,
      gap: 2,
    },
    instructorName: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    instructorRole: {
      fontSize: 10,
      color: theme.muted,
    },
    chevron: {
      fontSize: 18,
      color: theme.muted,
      marginRight: 4,
    },
    calendarLabelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 4,
      marginBottom: 8,
    },
    calendarMonth: {
      fontSize: 10,
      color: theme.ink,
    },
    calendarWeek: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    dayBtn: {
      width: 40,
      height: 52,
      borderRadius: 11,
      backgroundColor: theme.surface3,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 4,
    },
    dayBtnSelected: {
      backgroundColor: theme.green,
    },
    dayName: {
      fontSize: 9,
      color: theme.muted,
      fontWeight: '600',
    },
    dayNum: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.ink,
    },
    dayTextSelected: {
      color: '#ffffff',
    },
    timeSlotsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 6,
      marginBottom: 14,
    },
    slotBtn: {
      width: '31%',
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 9,
      paddingVertical: 10,
      alignItems: 'center',
      backgroundColor: theme.cardBg,
    },
    slotSelected: {
      backgroundColor: theme.mintBg,
      borderColor: theme.green,
    },
    slotUnavailable: {
      backgroundColor: theme.surface3,
      borderColor: theme.border,
      opacity: 0.65,
    },
    slotText: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.ink,
    },
    slotTextSelected: {
      color: theme.mintText,
      fontWeight: '700',
    },
    slotTextUnavailable: {
      color: theme.muted,
      textDecorationLine: 'line-through',
    },
    primaryBtn: {
      height: 48,
      borderRadius: 14,
      backgroundColor: theme.green,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 6,
    },
    primaryBtnText: {
      color: '#ffffff',
      fontSize: 13,
      fontWeight: '700',
    },
    legendCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    legendDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
    },
    legendText: {
      fontSize: 10,
      color: theme.muted,
    },
    historyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    historyBadge: {
      width: 36,
      height: 36,
      borderRadius: 11,
      backgroundColor: theme.mintBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    historyBadgeText: {
      color: theme.mintText,
      fontSize: 18,
      fontWeight: '700',
    },
    historyInfo: {
      flex: 1,
      gap: 3,
    },
    historyTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.ink,
    },
    historySub: {
      fontSize: 10,
      color: theme.muted,
    },
    passedBadge: {
      backgroundColor: theme.mintBg,
      paddingVertical: 5,
      paddingHorizontal: 8,
      borderRadius: 8,
    },
    passedText: {
      fontSize: 10,
      color: theme.mintText,
      fontWeight: '600',
    },
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 20, 0.45)',
      justifyContent: 'flex-end',
      padding: 14,
    },
    sheet: {
      backgroundColor: theme.cardBg,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 16,
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    modalEyebrow: {
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1,
      color: theme.muted,
      marginBottom: 2,
    },
    sheetTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.ink,
    },
    closeBtn: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: theme.surface2,
      justifyContent: 'center',
      alignItems: 'center',
    },
    closeText: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.ink,
    },
    modalBody: {
      backgroundColor: theme.surface3,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 12,
      gap: 6,
      marginBottom: 14,
    },
    modalText: {
      fontSize: 12,
      color: theme.ink,
    },
    modalStatus: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.greenText,
      marginTop: 2,
    },
    modalActions: {
      flexDirection: 'row',
      gap: 10,
    },
    dangerBtn: {
      flex: 1.4,
      height: 44,
      borderRadius: 12,
      backgroundColor: theme.rose,
      justifyContent: 'center',
      alignItems: 'center',
    },
    dangerBtnText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.roseText,
    },
    keepBtn: {
      flex: 1,
      height: 44,
      borderRadius: 12,
      backgroundColor: theme.mintBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    keepBtnText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.mintText,
    },
  });
