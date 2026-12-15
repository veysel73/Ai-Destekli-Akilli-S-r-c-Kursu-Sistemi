import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState } from 'react-native';
import {
  initialUserData,
  initialQuestions,
  initialNotifications,
  initialAppointments,
  initialChatMessages,
} from '../data/mockData';
import { THEMES } from '../constants/theme';
import {
  getTurkishDateInfo,
  formatDateKey,
  TR_MONTHS_SHORT,
  TR_MONTHS,
  TR_MONTHS_TITLE,
} from '../utils/dateUtils';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [activePage, setActivePage] = useState('home');
  const [user, setUser] = useState(initialUserData);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [chatMessages, setChatMessages] = useState(initialChatMessages);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);

  // Theme state
  const [themeId, setThemeId] = useState('default');
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const theme = THEMES[themeId] || THEMES.default;

  // Dynamic real date state
  const [dateInfo, setDateInfo] = useState(() => getTurkishDateInfo());

  // Appointments state
  const [appointments, setAppointments] = useState(() => {
    const now = new Date();
    const yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const prev = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 4);
    return [
      {
        id: 'default-1',
        dateKey: formatDateKey(now),
        day: String(now.getDate()).padStart(2, '0'),
        month: TR_MONTHS_SHORT[now.getMonth()],
        eyebrow: 'BUGÜN · 14:30 – 15:30',
        time: '14:30',
        title: 'Şehir içi sürüş',
        detail: 'Mert Yılmaz · Toyota Corolla',
        place: 'Kadıköy Eğitim Alanı',
        status: 'Onaylandı',
        kind: 'upcoming',
      },
      {
        id: 'past-1',
        dateKey: formatDateKey(yest),
        day: String(yest.getDate()).padStart(2, '0'),
        month: TR_MONTHS_SHORT[yest.getMonth()],
        eyebrow: `${yest.getDate()} ${TR_MONTHS[yest.getMonth()]} · 11:00 – 12:00`,
        time: '11:00',
        title: 'Park etme teknikleri',
        detail: 'Mert Yılmaz · Toyota Corolla',
        place: 'Kadıköy Eğitim Alanı',
        status: 'Tamamlandı',
        kind: 'past',
      },
      {
        id: 'past-2',
        dateKey: formatDateKey(prev),
        day: String(prev.getDate()).padStart(2, '0'),
        month: TR_MONTHS_SHORT[prev.getMonth()],
        eyebrow: `${prev.getDate()} ${TR_MONTHS[prev.getMonth()]} · 15:00 – 16:00`,
        time: '15:00',
        title: 'Kavşak ve dönüş pratiği',
        detail: 'Selin Arslan · Renault Clio',
        place: 'Kadıköy Eğitim Alanı',
        status: 'Tamamlandı',
        kind: 'past',
      },
    ];
  });

  const addAppointmentRequest = ({ dateObj, time, instructor }) => {
    const now = new Date();
    const dateKey = formatDateKey(dateObj);
    const isToday = dateKey === formatDateKey(now);
    const [h, m] = time.split(':').map(Number);
    const endTime = `${String((h + 1) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const eyebrowPrefix = isToday
      ? 'BUGÜN'
      : `${dateObj.getDate()} ${TR_MONTHS[dateObj.getMonth()]}`;
    const newAppt = {
      id: `req-${Date.now()}`,
      dateKey,
      day: String(dateObj.getDate()).padStart(2, '0'),
      month: TR_MONTHS_SHORT[dateObj.getMonth()],
      eyebrow: `${eyebrowPrefix} · ${time} – ${endTime}`,
      time,
      title: 'Şehir içi sürüş',
      detail: `${instructor.name} · ${instructor.car}`,
      place: 'Kadıköy Eğitim Alanı',
      status: 'Beklemede',
      kind: 'upcoming',
    };
    setAppointments((prev) => [newAppt, ...prev]);
    const dayTitle = `${dateObj.getDate()} ${TR_MONTHS_TITLE[dateObj.getMonth()]}`;
    showToast(`${dayTitle} ${time} için randevu talep edildi`);
  };

  const cancelAppointmentRequest = (id) => {
    setAppointments((prev) => prev.filter((item) => item.id !== id));
    showToast('Randevu talebin iptal edildi.');
  };

  useEffect(() => {
    const syncDate = () => setDateInfo(getTurkishDateInfo());
    const interval = setInterval(syncDate, 60000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncDate();
    });
    return () => {
      clearInterval(interval);
      sub?.remove?.();
    };
  }, []);

  // Quiz state
  const [questions] = useState(initialQuestions);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizScore, setQuizScore] = useState(82);
  const [quizTimer, setQuizTimer] = useState(43 * 60 + 18);

  const showToast = (msg) => {
    setToastMessage(msg);
    setToastVisible(true);
  };

  const selectTheme = (nextId) => {
    const target = THEMES[nextId] || THEMES.default;
    setThemeId(target.id);
    setThemeModalVisible(false);
    showToast(`${target.name} teması uygulandı`);
  };

  useEffect(() => {
    if (toastVisible) {
      const timer = setTimeout(() => {
        setToastVisible(false);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [toastVisible]);

  // Quiz countdown
  useEffect(() => {
    if (activePage !== 'quiz') return;
    const interval = setInterval(() => {
      setQuizTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [activePage]);

  const selectAnswer = (questionIndex, optionLetter) => {
    setQuizAnswers((prev) => ({
      ...prev,
      [questionIndex]: optionLetter,
    }));
  };

  const startQuiz = () => {
    setQuizAnswers({});
    setCurrentQuestionIndex(0);
    setQuizTimer(45 * 60);
    setActivePage('quiz');
  };

  const finishQuiz = () => {
    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correct) {
        correctCount += 1;
      }
    });
    const calculatedScore = correctCount * 10;
    setQuizScore(calculatedScore);
    showToast(`Sınav tamamlandı · ${calculatedScore} puan`);
    setActivePage('result');
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('Tüm bildirimler okundu olarak işaretlendi.');
  };

  const sendChatMessage = (text) => {
    if (!text || !text.trim()) return;
    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: text.trim(),
    };
    setChatMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      const botReply = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'Güzel soru! Bu konuyu adım adım birlikte çalışabiliriz. Son sınav sonuçlarına göre sana özel bir tekrar planı hazırladım. ✨',
      };
      setChatMessages((prev) => [...prev, botReply]);
    }, 500);
  };

  const unreadNotificationCount = notifications.filter((n) => n.unread).length;

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        user,
        setUser,
        toastMessage,
        toastVisible,
        showToast,
        notifications,
        markAllNotificationsRead,
        unreadNotificationCount,
        chatMessages,
        sendChatMessage,
        isLessonCompleted,
        setIsLessonCompleted,
        questions,
        currentQuestionIndex,
        setCurrentQuestionIndex,
        quizAnswers,
        selectAnswer,
        startQuiz,
        finishQuiz,
        quizScore,
        quizTimer,
        themeId,
        theme,
        selectTheme,
        themeModalVisible,
        setThemeModalVisible,
        dateInfo,
        appointments,
        addAppointmentRequest,
        cancelAppointmentRequest,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
