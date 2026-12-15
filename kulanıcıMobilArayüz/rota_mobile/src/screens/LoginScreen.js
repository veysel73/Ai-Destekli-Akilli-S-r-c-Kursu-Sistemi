import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

export const LoginScreen = () => {
  const { setActivePage, showToast, theme, setThemeModalVisible } = useApp();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [email, setEmail] = useState('ayse.demir@email.com');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    showToast('Giriş başarılı! Hoş geldin Ayşe.');
    setActivePage('home');
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Login Visual Art */}
        <View style={styles.loginArt}>
          <View style={styles.loginSun} />
          <View style={styles.loginRoad}>
            <View style={styles.roadStripe} />
          </View>
          <View style={styles.loginCar}>
            <Text style={styles.carArrow}>↗</Text>
          </View>
          <TouchableOpacity
            style={styles.themeFloatingBtn}
            activeOpacity={0.8}
            onPress={() => setThemeModalVisible(true)}
            accessibilityLabel="Tema seç"
          >
            <Feather name="moon" size={19} color={theme.ink} />
          </TouchableOpacity>
        </View>

        {/* Login Form Content */}
        <View style={styles.formContent}>
          {/* Brand */}
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Text style={styles.brandMarkR}>r</Text>
              <Text style={styles.brandMarkArrow}>↗</Text>
            </View>
            <Text style={styles.brandText}>rota</Text>
          </View>

          <Text style={styles.eyebrow}>KURSİYER GİRİŞİ</Text>
          <Text style={styles.title}>
            Yolculuğuna{'\n'}
            <Text style={styles.titleSpan}>devam et.</Text>
          </Text>
          <Text style={styles.subtitle}>
            Hesabına giriş yap, kaldığın yerden devam et.
          </Text>

          {/* Email field */}
          <Text style={styles.fieldLabel}>E-POSTA VEYA TELEFON</Text>
          <TextInput
            style={styles.inputField}
            placeholder="ornek@email.com"
            placeholderTextColor={theme.placeholder}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />

          {/* Password field */}
          <Text style={styles.fieldLabel}>ŞİFRE</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              style={styles.inputField}
              placeholder="Şifreni gir"
              placeholderTextColor={theme.placeholder}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              style={styles.toggleBtn}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.toggleText}>
                {showPassword ? 'Gizle' : 'Göster'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Forgot Password */}
          <TouchableOpacity
            style={styles.forgotBtn}
            onPress={() => showToast('Şifre sıfırlama bağlantısı e-postana gönderildi.')}
          >
            <Text style={styles.forgotText}>Şifremi unuttum</Text>
          </TouchableOpacity>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.primaryBtn}
            activeOpacity={0.8}
            onPress={handleLogin}
          >
            <Text style={styles.primaryBtnText}>Giriş yap →</Text>
          </TouchableOpacity>

          {/* Secure & Help */}
          <Text style={styles.secureText}>▣ Bilgilerin güvenle korunur</Text>

          <View style={styles.helpRow}>
            <Text style={styles.helpText}>Yardıma mı ihtiyacın var? </Text>
            <TouchableOpacity onPress={() => showToast('Destek hattına yönlendiriliyorsun…')}>
              <Text style={styles.helpLink}>Bize ulaş</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    keyboardContainer: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    container: {
      flex: 1,
    },
    content: {
      paddingBottom: 24,
    },
    loginArt: {
      height: 180,
      backgroundColor: theme.loginArtBg,
      position: 'relative',
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'center',
    },
    themeFloatingBtn: {
      position: 'absolute',
      top: 12,
      right: 14,
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: theme.surface2,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loginSun: {
      position: 'absolute',
      right: 50,
      top: 28,
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.loginSunBg,
    },
    loginRoad: {
      position: 'absolute',
      bottom: -80,
      width: 440,
      height: 180,
      borderRadius: 180,
      backgroundColor: theme.loginRoadBg,
      alignItems: 'center',
    },
    roadStripe: {
      width: 3,
      height: 100,
      borderStyle: 'dashed',
      borderWidth: 1.5,
      borderColor: '#e4efdf',
      marginTop: 8,
    },
    loginCar: {
      position: 'absolute',
      bottom: 46,
      width: 44,
      height: 30,
      borderRadius: 10,
      backgroundColor: theme.loginCarBg,
      justifyContent: 'center',
      alignItems: 'center',
      transform: [{ rotate: '-8deg' }],
      shadowColor: '#234936',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    carArrow: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.loginCarText,
    },
    formContent: {
      paddingHorizontal: 24,
      paddingTop: 20,
    },
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 16,
    },
    brandMark: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: theme.green,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    brandMarkR: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '800',
      marginTop: -2,
    },
    brandMarkArrow: {
      position: 'absolute',
      color: '#ffffff',
      fontSize: 8,
      fontWeight: '700',
      top: 4,
      right: 5,
    },
    brandText: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.ink,
      letterSpacing: -1,
    },
    eyebrow: {
      color: theme.muted,
      fontSize: 9,
      letterSpacing: 1.2,
      fontWeight: '800',
      marginBottom: 6,
    },
    title: {
      fontSize: 28,
      lineHeight: 33,
      fontWeight: '800',
      color: theme.ink,
      letterSpacing: -1,
    },
    titleSpan: {
      color: theme.greenText,
    },
    subtitle: {
      fontSize: 12,
      color: theme.muted,
      marginTop: 4,
      marginBottom: 18,
    },
    fieldLabel: {
      fontSize: 9,
      fontWeight: '800',
      color: theme.muted,
      letterSpacing: 1,
      marginTop: 12,
      marginBottom: 6,
    },
    inputField: {
      height: 44,
      backgroundColor: theme.inputBg,
      borderWidth: 1,
      borderColor: theme.inputBorder,
      borderRadius: 12,
      paddingHorizontal: 14,
      fontSize: 12,
      color: theme.ink,
    },
    passwordWrap: {
      position: 'relative',
      justifyContent: 'center',
    },
    toggleBtn: {
      position: 'absolute',
      right: 14,
      padding: 6,
    },
    toggleText: {
      color: theme.greenText,
      fontSize: 11,
      fontWeight: '700',
    },
    forgotBtn: {
      alignSelf: 'flex-end',
      marginTop: 10,
      padding: 4,
    },
    forgotText: {
      color: theme.greenText,
      fontSize: 11,
      fontWeight: '700',
    },
    primaryBtn: {
      height: 48,
      borderRadius: 14,
      backgroundColor: theme.green,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 18,
      shadowColor: theme.green,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 3,
    },
    primaryBtnText: {
      color: '#ffffff',
      fontSize: 13,
      fontWeight: '700',
    },
    secureText: {
      textAlign: 'center',
      fontSize: 10,
      color: theme.muted,
      marginTop: 16,
    },
    helpRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 22,
    },
    helpText: {
      fontSize: 11,
      color: theme.muted,
    },
    helpLink: {
      fontSize: 11,
      color: theme.greenText,
      fontWeight: '700',
    },
  });
