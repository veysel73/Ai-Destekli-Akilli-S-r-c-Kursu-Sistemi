import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../constants/theme';

export const ActionModals = () => {
  const {
    activeModal,
    modalPayload,
    closeModal,
    addWorkSlot,
    addEvaluation,
    addRequestNote,
    sendMessage,
    selectedStudent,
  } = useApp();

  // Local form states
  const [slotTime, setSlotTime] = useState('16:00');
  const [slotTitle, setSlotTitle] = useState('Çalışma saati');
  const [evalText, setEvalText] = useState('');
  const [requestNoteText, setRequestNoteText] = useState('');
  const [msgRecipient, setMsgRecipient] = useState('Elif Yılmaz');
  const [msgBody, setMsgBody] = useState('');

  if (!activeModal) return null;

  return (
    <Modal
      visible={!!activeModal}
      animationType="fade"
      transparent
      onRequestClose={closeModal}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.card}>
          {/* 1. ÇALIŞMA SAATİ EKLE */}
          {activeModal === 'addSlot' && (
            <View>
              <Text style={styles.modalTitle}>Çalışma Saati Ekle</Text>
              <Text style={styles.modalSub}>
                Takviminize yeni bir ders veya müsaitlik saati tanımlayın.
              </Text>

              <Text style={styles.inputLabel}>Başlangıç Saati</Text>
              <TextInput
                style={styles.input}
                value={slotTime}
                onChangeText={setSlotTime}
                placeholder="Örn: 16:00"
                placeholderTextColor={COLORS.muted}
              />

              <Text style={styles.inputLabel}>Başlık / Not</Text>
              <TextInput
                style={styles.input}
                value={slotTitle}
                onChangeText={setSlotTitle}
                placeholder="Örn: Çalışma saati veya Park dersi"
                placeholderTextColor={COLORS.muted}
              />

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.btn, styles.btnCancel]}
                  onPress={closeModal}
                >
                  <Text style={styles.btnCancelText}>Vazgeç</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, styles.btnSubmit]}
                  onPress={() => {
                    addWorkSlot(slotTime, slotTitle);
                    closeModal();
                  }}
                >
                  <Text style={styles.btnSubmitText}>Ekle</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* 2. DEĞERLENDİRME NOTU EKLE */}
          {activeModal === 'addEvaluation' && (
            <View>
              <Text style={styles.modalTitle}>Değerlendirme Ekle</Text>
              <Text style={styles.modalSub}>
                {selectedStudent?.name} için gelişim değerlendirme notu yazın.
              </Text>

              <TextInput
                style={[styles.input, styles.textArea]}
                multiline
                numberOfLines={3}
                value={evalText}
                onChangeText={setEvalText}
                placeholder="Kursiyerin park, vites veya kavşak kontrolü performansı..."
                placeholderTextColor={COLORS.muted}
              />

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.btn, styles.btnCancel]}
                  onPress={closeModal}
                >
                  <Text style={styles.btnCancelText}>Vazgeç</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, styles.btnSubmit]}
                  onPress={() => {
                    if (evalText.trim()) {
                      addEvaluation(selectedStudent.id, evalText.trim());
                    }
                    closeModal();
                  }}
                >
                  <Text style={styles.btnSubmitText}>Kaydet</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* 3. TALEBE NOT EKLE */}
          {activeModal === 'addNote' && (
            <View>
              <Text style={styles.modalTitle}>Talep Açıklaması</Text>
              <Text style={styles.modalSub}>
                {modalPayload?.studentName || 'Kursiyer'} talebine bir not veya alternatif saat ekleyin.
              </Text>

              <TextInput
                style={[styles.input, styles.textArea]}
                multiline
                numberOfLines={3}
                value={requestNoteText}
                onChangeText={setRequestNoteText}
                placeholder="Örn: 11:00 dolu, 14:00 için uygun..."
                placeholderTextColor={COLORS.muted}
              />

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.btn, styles.btnCancel]}
                  onPress={closeModal}
                >
                  <Text style={styles.btnCancelText}>Vazgeç</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, styles.btnSubmit]}
                  onPress={() => {
                    if (modalPayload?.id) {
                      addRequestNote(modalPayload.id, requestNoteText);
                    }
                    closeModal();
                  }}
                >
                  <Text style={styles.btnSubmitText}>Notu Kaydet</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* 4. YENİ MESAJ */}
          {activeModal === 'addMessage' && (
            <View>
              <Text style={styles.modalTitle}>Yeni Mesaj</Text>
              <Text style={styles.modalSub}>
                Kursiyerlerinize veya kurs yönetimine doğrudan mesaj gönderin.
              </Text>

              <Text style={styles.inputLabel}>Alıcı</Text>
              <TextInput
                style={styles.input}
                value={msgRecipient}
                onChangeText={setMsgRecipient}
                placeholder="Kursiyer veya Yönetim adı"
                placeholderTextColor={COLORS.muted}
              />

              <Text style={styles.inputLabel}>Mesajınız</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                multiline
                numberOfLines={3}
                value={msgBody}
                onChangeText={setMsgBody}
                placeholder="Ders saati, güzergah veya bilgi..."
                placeholderTextColor={COLORS.muted}
              />

              <View style={styles.btnRow}>
                <TouchableOpacity
                  style={[styles.btn, styles.btnCancel]}
                  onPress={closeModal}
                >
                  <Text style={styles.btnCancelText}>Vazgeç</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, styles.btnSubmit]}
                  onPress={() => {
                    if (msgBody.trim()) {
                      sendMessage(msgRecipient, msgBody.trim());
                    }
                    closeModal();
                  }}
                >
                  <Text style={styles.btnSubmitText}>Gönder</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 43, 74, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.paper,
    borderRadius: 20,
    padding: 20,
    ...SHADOWS.card,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.navy,
    marginBottom: 4,
  },
  modalSub: {
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 16,
    lineHeight: 16,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#f5f7fb',
    borderWidth: 1,
    borderColor: '#edf0f4',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: COLORS.ink,
    marginBottom: 14,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCancel: {
    backgroundColor: '#edf0f4',
  },
  btnCancelText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.muted,
  },
  btnSubmit: {
    backgroundColor: COLORS.blue,
    ...SHADOWS.button,
  },
  btnSubmitText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
});

