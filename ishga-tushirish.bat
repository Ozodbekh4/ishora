@echo off
REM Ishora -> Matn: mahalliy serverni ishga tushiradi.
REM Kamera faqat https:// yoki localhost manzilida ishlaydi.
cd /d "%~dp0"
echo Server ishga tushdi.
echo Brauzerda oching:  http://localhost:8000
echo To'xtatish: Ctrl+C
python -m http.server 8000 || py -m http.server 8000
pause
