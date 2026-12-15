@echo off
title Rota Eğitmen APK Yükleyici
cd /d "%~dp0"
echo ========================================================
echo   ROTA EGITMEN MOBIL - TELEFONA APK YUKLEME ARACI
echo ========================================================
echo.
echo Telefon baglantisi kontrol ediliyor...
adb devices
echo.
echo APK telefona kuruluyor...
adb install -r ".\Rota_Egitmen_Uygulamasi.apk"
echo.
echo Uygulama telefonda baslatiliyor...
adb shell am start -n com.rotasurucu.rota_egitmen_app/com.rotasurucu.rota_egitmen_app.MainActivity
echo.
echo ========================================================
echo   ISLEM BASARIYLA TAMAMLANDI!
echo ========================================================
pause

