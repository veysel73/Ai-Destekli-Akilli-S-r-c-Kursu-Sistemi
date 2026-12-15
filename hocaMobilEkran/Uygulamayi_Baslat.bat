@echo off
title Rota Eğitmen Mobil - Başlatıcı
cd /d "%~dp0\rota_egitmen_mobile"
echo ========================================================
echo   ROTA EGITMEN MOBIL UYGULAMASI (EXPO)
echo ========================================================
echo.
echo Sunucu baslatiliyor ve QR kod olusturuluyor...
echo.
set NODE_OPTIONS=-r ./polyfill.js
npx expo start
pause

