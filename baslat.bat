@echo off
chcp 65001 >nul
title AuraCraft Discord Botu
cd /d "%~dp0"

rem Windows 8.1 / Server 2012 R2 gibi eski sistemlerde Node.js "yalnizca Windows 10 ve ustu" deyip kapanir.
rem Bu ayar o kontrolu atlar; bot ve paket kurulumu boylece calisir.
set NODE_SKIP_PLATFORM_CHECK=1

where node >nul 2>nul
if errorlevel 1 goto NODEYOK
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)"
if errorlevel 1 goto NODEESKI

if not exist .env (
  copy .env.example .env >nul
  echo [BILGI] .env dosyasi olusturuldu. Not Defteri acilacak: DISCORD_TOKEN, GUILD_ID ve KOPRU satirlarini doldurup kaydet, sonra bu dosyayi tekrar ac.
  notepad .env
  pause
  exit /b
)

rem Yarim kalmis kurulumlari da yakala: discord.js klasoru yoksa paketleri yeniden kur
if not exist node_modules\discord.js\package.json (
  echo Paketler kuruluyor, bu birkac dakika surebilir...
  call npm install --no-audit --no-fund
  if not exist node_modules\discord.js\package.json goto KURULAMADI
)

set SAYAC=0
:BASLA
node src/index.js
if "%errorlevel%"=="2" goto AYARHATASI
set /a SAYAC+=1
if %SAYAC% GEQ 5 goto COKKAPANDI
echo.
echo Bot kapandi. 5 saniye sonra yeniden baslatilacak. Kapatmak icin bu pencereyi kapat.
timeout /t 5 >nul
goto BASLA

:AYARHATASI
echo.
echo Bot bir ayar hatasi yuzunden durdu. Yukaridaki mesaji oku, .env dosyasini duzelt ve bu dosyayi tekrar ac.
pause
exit /b

:COKKAPANDI
echo.
echo Bot ust uste 5 kez kapandi. Yukaridaki hata mesajinin ekran goruntusunu gonder.
pause
set SAYAC=0
goto BASLA

:NODEYOK
echo [HATA] Node.js kurulu degil. https://nodejs.org adresinden 22 LTS surumunu kur, sonra bu dosyayi tekrar ac.
pause
exit /b

:NODEESKI
echo [HATA] Node.js surumu cok eski. Gereken: 22.13 veya ustu. Kurulu olan:
node -v
echo https://nodejs.org adresinden 22 LTS surumunu kur.
pause
exit /b

:KURULAMADI
echo.
echo [HATA] Paketler kurulamadi. Internet baglantisini kontrol et; yukaridaki hatanin ekran goruntusunu gonder.
pause
exit /b
