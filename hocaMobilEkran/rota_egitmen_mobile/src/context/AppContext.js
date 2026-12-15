import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  INITIAL_INSTRUCTOR,
  INITIAL_STATS,
  UPCOMING_LESSONS,
  DAYS_OF_WEEK,
  INITIAL_TIMELINE,
  INITIAL_REQUESTS,
  INITIAL_STUDENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_MESSAGES,
} from '../data/mockData';
import { instructorService } from '../services/instructorService';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [activePage, setActivePage] = useState('home');
  const [instructor, setInstructor] = useState(INITIAL_INSTRUCTOR);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [upcomingLessons, setUpcomingLessons] = useState(UPCOMING_LESSONS);
  const [selectedDay, setSelectedDay] = useState(2); // Çarşamba (23)
  const [timeline, setTimeline] = useState(INITIAL_TIMELINE);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);

  const [selectedStudent, setSelectedStudent] = useState(INITIAL_STUDENTS[0]);
  const [selectedLesson, setSelectedLesson] = useState(UPCOMING_LESSONS[0]);

  const [toastMessage, setToastMessage] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [modalPayload, setModalPayload] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  const hideToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const navigateTo = useCallback((page, params = {}) => {
    if (params.student) {
      setSelectedStudent(params.student);
    }
    if (params.lesson) {
      setSelectedLesson(params.lesson);
    }
    setActivePage(page);
  }, []);

  const openModal = useCallback((type, payload = null) => {
    setActiveModal(type);
    setModalPayload(payload);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
    setModalPayload(null);
  }, []);

  // Request actions
  const approveRequest = useCallback(async (requestId) => {
    await instructorService.approveRequest(requestId);
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
    setStats((prev) => ({
      ...prev,
      pendingRequestsCount: Math.max(0, prev.pendingRequestsCount - 1),
    }));
    showToast('Talep onaylandı');
  }, [showToast]);

  const rejectRequest = useCallback(async (requestId) => {
    await instructorService.rejectRequest(requestId);
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
    setStats((prev) => ({
      ...prev,
      pendingRequestsCount: Math.max(0, prev.pendingRequestsCount - 1),
    }));
    showToast('Talep reddedildi');
  }, [showToast]);

  const addRequestNote = useCallback(async (requestId, note) => {
    await instructorService.addRequestNote(requestId, note);
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, note } : r))
    );
    showToast('Açıklama notu eklendi');
  }, [showToast]);

  // Timeline / Work slot actions
  const addWorkSlot = useCallback(async (time, title = 'Çalışma saati') => {
    await instructorService.addWorkSlot({ time, title, status: 'Boş' });
    setTimeline((prev) => [
      ...prev,
      {
        id: 'slot_' + Date.now(),
        time,
        title,
        status: 'Boş',
        type: 'available',
      },
    ]);
    showToast('Çalışma saati başarıyla eklendi');
  }, [showToast]);

  // Lesson actions
  const completeLesson = useCallback(async (lessonId) => {
    await instructorService.completeLesson(lessonId);
    setUpcomingLessons((prev) =>
      prev.map((l) => (l.id === lessonId ? { ...l, status: 'Tamamlandı' } : l))
    );
    setStats((prev) => ({
      ...prev,
      completedMonth: prev.completedMonth + 1,
    }));
    showToast('Ders tamamlandı olarak işaretlendi');
  }, [showToast]);

  // Student evaluation
  const addEvaluation = useCallback(async (studentId, noteText) => {
    await instructorService.addEvaluation(studentId, noteText);
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, note: noteText } : s))
    );
    if (selectedStudent && selectedStudent.id === studentId) {
      setSelectedStudent((prev) => ({ ...prev, note: noteText }));
    }
    showToast('Değerlendirme notu kaydedildi');
  }, [selectedStudent, showToast]);

  // Message actions
  const sendMessage = useCallback(async (recipientName, text, tone = 'blue') => {
    await instructorService.sendMessage(recipientName, text);
    const newMsg = {
      id: 'msg_' + Date.now(),
      name: recipientName,
      text,
      time: 'Şimdi',
      tone,
      type: 'student',
      unread: false,
    };
    setMessages((prev) => [newMsg, ...prev]);
    showToast('Mesaj başarıyla gönderildi');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        activePage,
        instructor,
        stats,
        upcomingLessons,
        daysOfWeek: DAYS_OF_WEEK,
        selectedDay,
        setSelectedDay,
        timeline,
        requests,
        students,
        notifications,
        messages,
        selectedStudent,
        selectedLesson,
        toastMessage,
        activeModal,
        modalPayload,
        navigateTo,
        showToast,
        hideToast,
        openModal,
        closeModal,
        approveRequest,
        rejectRequest,
        addRequestNote,
        addWorkSlot,
        completeLesson,
        addEvaluation,
        sendMessage,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);

