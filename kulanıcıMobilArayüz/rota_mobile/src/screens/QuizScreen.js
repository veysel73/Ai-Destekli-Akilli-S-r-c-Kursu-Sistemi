import React, { useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useApp } from '../context/AppContext';

export const QuizScreen = () => {
  const {
    setActivePage,
    questions,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    quizAnswers,
    selectAnswer,
    finishQuiz,
    quizTimer,
    showToast,
    theme,
  } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const currentQ = questions[currentQuestionIndex] || questions[0];
  const minutes = Math.floor(quizTimer / 60);
  const seconds = quizTimer % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const handleNext = () => {
    if (currentQuestionIndex === questions.length - 1) {
      finishQuiz();
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Bar */}
      <View style={styles.quizTop}>
        <TouchableOpacity
          onPress={() => setActivePage('exams')}
          style={styles.exitBtn}
        >
          <Text style={styles.exitText}>× Sınavdan çık</Text>
        </TouchableOpacity>
        <Text style={styles.quizMode}>GENEL DENEME</Text>
      </View>

      {/* Timer Card */}
      <View style={styles.timerCard}>
        <Text style={styles.timerEyebrow}>◷ KALAN SÜRE</Text>
        <Text style={styles.timerTime}>{timeFormatted}</Text>
        <Text style={styles.timerBlocks}>▰▰▰▰▰▰▰▱▱▱</Text>
      </View>

      {/* Question Meta */}
      <View style={styles.questionMeta}>
        <Text style={styles.questionNumber}>
          SORU {String(currentQuestionIndex + 1).padStart(2, '0')}{' '}
          <Text style={styles.questionTotal}>/ 10</Text>
        </Text>
        <TouchableOpacity
          style={styles.flagBtn}
          onPress={() => showToast('Soru işaretlendi ⚑')}
        >
          <Text style={styles.flagIcon}>⚑</Text>
        </TouchableOpacity>
      </View>

      {/* Question Text */}
      <Text style={styles.questionText}>{currentQ.text}</Text>

      {/* Answer List */}
      <View style={styles.answerList}>
        {currentQ.options.map((optText, optIdx) => {
          const letter = String.fromCharCode(65 + optIdx);
          const isSelected = quizAnswers[currentQuestionIndex] === letter;

          return (
            <TouchableOpacity
              key={letter}
              style={[styles.answerBtn, isSelected && styles.answerBtnSelected]}
              activeOpacity={0.8}
              onPress={() => selectAnswer(currentQuestionIndex, letter)}
            >
              <View
                style={[
                  styles.letterBadge,
                  isSelected && styles.letterBadgeSelected,
                ]}
              >
                <Text
                  style={[
                    styles.letterText,
                    isSelected && styles.letterTextSelected,
                  ]}
                >
                  {letter}
                </Text>
              </View>
              <Text
                style={[
                  styles.answerText,
                  isSelected && styles.answerTextSelected,
                ]}
              >
                {optText}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Question Dots */}
      <View style={styles.dotsRow}>
        {questions.map((_, i) => {
          const isCurrent = i === currentQuestionIndex;
          const isAnswered = quizAnswers[i] !== undefined;

          return (
            <TouchableOpacity
              key={i}
              style={[
                styles.dotBtn,
                isAnswered && styles.dotAnswered,
                isCurrent && styles.dotCurrent,
              ]}
              onPress={() => setCurrentQuestionIndex(i)}
            >
              <Text
                style={[
                  styles.dotText,
                  isAnswered && styles.dotTextAnswered,
                  isCurrent && styles.dotTextCurrent,
                ]}
              >
                {i + 1}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Quiz Footer */}
      <View style={styles.quizFooter}>
        <TouchableOpacity
          style={[
            styles.secondaryBtn,
            currentQuestionIndex === 0 && { opacity: 0.5 },
          ]}
          disabled={currentQuestionIndex === 0}
          onPress={handlePrev}
        >
          <Text style={styles.secondaryBtnText}>← Önceki</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={handleNext}
        >
          <Text style={styles.primaryBtnText}>
            {currentQuestionIndex === questions.length - 1
              ? 'Sınavı Tamamla'
              : 'Sonraki soru →'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Finish Link */}
      <TouchableOpacity
        style={styles.finishLink}
        onPress={finishQuiz}
      >
        <Text style={styles.finishLinkText}>Sınavı bitir</Text>
      </TouchableOpacity>

      <View style={{ height: 20 }} />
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
    quizTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
    },
    exitBtn: {
      paddingVertical: 4,
    },
    exitText: {
      color: theme.greenText,
      fontSize: 12,
      fontWeight: '600',
    },
    quizMode: {
      fontSize: 10,
      letterSpacing: 1,
      color: theme.muted,
      fontWeight: '700',
    },
    timerCard: {
      backgroundColor: theme.lavender,
      borderRadius: 14,
      alignItems: 'center',
      padding: 14,
      marginVertical: 12,
      gap: 4,
    },
    timerEyebrow: {
      fontSize: 9,
      letterSpacing: 1,
      color: theme.lavenderText,
      fontWeight: '700',
    },
    timerTime: {
      fontSize: 26,
      fontWeight: '800',
      color: theme.ink,
    },
    timerBlocks: {
      fontSize: 12,
      letterSpacing: 2,
      color: theme.lavenderText,
    },
    questionMeta: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 8,
      marginBottom: 12,
    },
    questionNumber: {
      color: theme.greenText,
      fontSize: 11,
      letterSpacing: 1,
      fontWeight: '800',
    },
    questionTotal: {
      color: theme.muted,
      fontWeight: '500',
    },
    flagBtn: {
      backgroundColor: theme.surface2,
      borderRadius: 8,
      paddingVertical: 5,
      paddingHorizontal: 8,
    },
    flagIcon: {
      color: theme.muted,
      fontSize: 14,
    },
    questionText: {
      fontSize: 17,
      lineHeight: 24,
      fontWeight: '700',
      color: theme.ink,
      letterSpacing: -0.3,
      marginBottom: 18,
    },
    answerList: {
      gap: 10,
    },
    answerBtn: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 13,
    },
    answerBtnSelected: {
      borderWidth: 1.5,
      borderColor: theme.answerSelectedBorder,
      backgroundColor: theme.answerSelectedBg,
    },
    letterBadge: {
      width: 28,
      height: 28,
      borderRadius: 9,
      backgroundColor: theme.surface2,
      justifyContent: 'center',
      alignItems: 'center',
    },
    letterBadgeSelected: {
      backgroundColor: theme.green,
    },
    letterText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.muted,
    },
    letterTextSelected: {
      color: '#ffffff',
    },
    answerText: {
      flex: 1,
      fontSize: 12,
      color: theme.answerText,
      fontWeight: '500',
    },
    answerTextSelected: {
      color: theme.answerSelectedText,
      fontWeight: '600',
    },
    dotsRow: {
      flexDirection: 'row',
      gap: 7,
      justifyContent: 'center',
      marginVertical: 20,
      flexWrap: 'wrap',
    },
    dotBtn: {
      width: 25,
      height: 25,
      borderRadius: 7,
      backgroundColor: theme.dotBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    dotAnswered: {
      backgroundColor: theme.dotAnsweredBg,
    },
    dotCurrent: {
      backgroundColor: theme.green,
    },
    dotText: {
      fontSize: 9,
      color: theme.muted,
      fontWeight: '700',
    },
    dotTextAnswered: {
      color: theme.dotAnsweredText,
    },
    dotTextCurrent: {
      color: '#ffffff',
    },
    quizFooter: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 6,
    },
    secondaryBtn: {
      flex: 1,
      height: 46,
      borderRadius: 13,
      backgroundColor: theme.mintBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    secondaryBtnText: {
      color: theme.mintText,
      fontSize: 12,
      fontWeight: '700',
    },
    primaryBtn: {
      flex: 1,
      height: 46,
      borderRadius: 13,
      backgroundColor: theme.green,
      justifyContent: 'center',
      alignItems: 'center',
    },
    primaryBtnText: {
      color: '#ffffff',
      fontSize: 12,
      fontWeight: '700',
    },
    finishLink: {
      marginTop: 14,
      alignSelf: 'center',
      padding: 6,
    },
    finishLinkText: {
      color: theme.overdueLabel,
      textDecorationLine: 'underline',
      fontSize: 11,
      fontWeight: '600',
    },
  });
