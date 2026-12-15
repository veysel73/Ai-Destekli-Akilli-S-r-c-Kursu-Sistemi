/**
 * Rota Eğitmen - Servis Katmanı (Service Layer)
 * 
 * Bu dosya, mobil uygulamanın yönetici web paneli ve backend sistemine
 * bağlanabilmesi için gereken API arayüzünü tanımlar.
 * 
 * İleriki aşamada backend hazır olduğunda:
 * - BASE_URL güncellenir.
 * - Fonksiyonlar mock veriler yerine gerçek REST/GraphQL istekleri atacak şekilde aktif edilir.
 */

const BASE_URL = 'https://api.rotasurucu.com/v1'; // Gelecekteki backend adresi
const IS_MOCK = true;

export const instructorService = {
  // Profil ve İstatistikler
  getProfile: async () => {
    if (IS_MOCK) return null;
    const res = await fetch(`${BASE_URL}/instructor/profile`);
    return res.json();
  },

  getStats: async () => {
    if (IS_MOCK) return null;
    const res = await fetch(`${BASE_URL}/instructor/stats`);
    return res.json();
  },

  // Ders Talepleri
  approveRequest: async (requestId) => {
    console.log(`[API] Talep onaylandı: ${requestId}`);
    if (IS_MOCK) return { success: true };
    const res = await fetch(`${BASE_URL}/requests/${requestId}/approve`, { method: 'POST' });
    return res.json();
  },

  rejectRequest: async (requestId, reason = '') => {
    console.log(`[API] Talep reddedildi: ${requestId}, gerekçe: ${reason}`);
    if (IS_MOCK) return { success: true };
    const res = await fetch(`${BASE_URL}/requests/${requestId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    return res.json();
  },

  addRequestNote: async (requestId, note) => {
    console.log(`[API] Talebe not eklendi: ${requestId}, not: ${note}`);
    if (IS_MOCK) return { success: true };
    const res = await fetch(`${BASE_URL}/requests/${requestId}/note`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note }),
    });
    return res.json();
  },

  // Takvim ve Çalışma Saatleri
  addWorkSlot: async (slotData) => {
    console.log(`[API] Yeni çalışma saati eklendi:`, slotData);
    if (IS_MOCK) return { success: true };
    const res = await fetch(`${BASE_URL}/instructor/schedule`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slotData),
    });
    return res.json();
  },

  // Ders Durumu Güncelleme
  completeLesson: async (lessonId) => {
    console.log(`[API] Ders tamamlandı olarak işaretlendi: ${lessonId}`);
    if (IS_MOCK) return { success: true };
    const res = await fetch(`${BASE_URL}/lessons/${lessonId}/complete`, { method: 'POST' });
    return res.json();
  },

  // Kursiyer Değerlendirme
  addEvaluation: async (studentId, evaluationText) => {
    console.log(`[API] Kursiyere değerlendirme eklendi: ${studentId}`, evaluationText);
    if (IS_MOCK) return { success: true };
    const res = await fetch(`${BASE_URL}/students/${studentId}/evaluation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: evaluationText }),
    });
    return res.json();
  },

  // Mesajlaşma
  sendMessage: async (recipientId, text) => {
    console.log(`[API] Mesaj gönderildi:`, { recipientId, text });
    if (IS_MOCK) return { success: true };
    const res = await fetch(`${BASE_URL}/messages/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipientId, text }),
    });
    return res.json();
  },
};

