#!/bin/bash
# SSH ile GitHub'a push + Pages (repo önce github.com/new'den oluşturulmalı)
set -e
cd "$(dirname "$0")"
REPO="git@github.com:aysegulyildizz/Volt-energy-.git"

if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "$REPO"
fi

echo "Dosyalar yükleniyor..."
git push -u origin main

echo ""
echo "GitHub Actions Pages yayını başlatıldı."
echo "1-3 dakika sonra canlı link:"
echo "  https://aysegulyildizz.github.io/Volt-energy-/"
echo ""
echo "Durum: https://github.com/aysegulyildizz/Volt-energy-/actions"
