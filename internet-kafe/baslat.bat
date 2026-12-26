@echo off
title NEON VARDIYA
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0sunucu.ps1"
pause
