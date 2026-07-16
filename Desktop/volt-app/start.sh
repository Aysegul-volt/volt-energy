#!/bin/bash
cd "$(dirname "$0")"
PORT=5500
while lsof -i :"$PORT" >/dev/null 2>&1; do
  PORT=$((PORT + 1))
done
echo "Volt prototipi başlatılıyor: http://localhost:$PORT"
echo "Durdurmak için Ctrl+C"
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "$PORT"
elif command -v python >/dev/null 2>&1; then
  python -m http.server "$PORT"
else
  echo "Python bulunamadı. index.html dosyasını bir tarayıcıda açmayı deneyin."
  exit 1
fi
