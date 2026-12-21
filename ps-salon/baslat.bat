@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Ilk calistirma: paketler yukleniyor...
  call npm install
)
call npm start
