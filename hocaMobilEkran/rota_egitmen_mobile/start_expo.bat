@echo off
title Rota Eğitmen - Expo Sunucusu
cd /d "%~dp0"
echo ========================================================
echo   ROTA - Egitmen Mobil Uygulamasi Expo Sunucusu
echo ========================================================
echo.
echo Sunucu baslatiliyor, lutfen bekleyin...
echo.
set NODE_OPTIONS=-r ./polyfill.js
npx expo start
pause

