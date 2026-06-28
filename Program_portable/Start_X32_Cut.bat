@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
if not exist "app\x32_wav_importer.exe" (
  echo X32 Cut application was not found.
  echo Expected: app\x32_wav_importer.exe
  pause
  exit /b 1
)
if not exist "app\ffmpeg.exe" (
  echo WARNING: ffmpeg.exe was not found in the app folder.
  echo MP3, FLAC and OGG export may not work.
  echo.
  pause
)
start "" "app\x32_wav_importer.exe"
exit /b 0
