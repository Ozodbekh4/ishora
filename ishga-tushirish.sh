#!/bin/sh
# Ishora -> Matn: mahalliy serverni ishga tushiradi.
# Kamera faqat https:// yoki localhost manzilida ishlaydi.
PORT=8000
cd "$(dirname "$0")" || exit 1
echo "Server ishga tushdi."
echo "Brauzerda oching:  http://localhost:$PORT"
echo "To'xtatish: Ctrl+C"
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server $PORT
elif command -v python >/dev/null 2>&1; then
  python -m http.server $PORT
elif command -v npx >/dev/null 2>&1; then
  npx --yes serve -l $PORT .
else
  echo "Python yoki Node.js topilmadi. Birini o'rnating."
  exit 1
fi
