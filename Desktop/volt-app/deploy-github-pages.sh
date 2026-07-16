#!/bin/bash
# Volt prototipini GitHub Pages'e yükler (ücretsiz canlı link)
set -e
cd "$(dirname "$0")"

REPO_NAME="${1:-volt-prototype}"

if ! command -v gh >/dev/null 2>&1; then
  echo "GitHub CLI (gh) yüklü değil. Kurulum: brew install gh"
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "GitHub'a giriş yapmanız gerekiyor (tarayıcı açılacak)..."
  gh auth login -h github.com -p https -w
fi

echo "Depo oluşturuluyor ve dosyalar yükleniyor: $REPO_NAME"
if git remote get-url origin >/dev/null 2>&1; then
  git push -u origin main
else
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
fi

OWNER=$(gh api user -q .login)
echo "GitHub Pages etkinleştiriliyor..."
gh api -X POST "/repos/${OWNER}/${REPO_NAME}/pages" \
  -f build_type=legacy \
  -f "source[branch]=main" \
  -f "source[path]=/" 2>/dev/null \
  || gh api -X PUT "/repos/${OWNER}/${REPO_NAME}/pages" \
  -f build_type=legacy \
  -f "source[branch]=main" \
  -f "source[path]=/"

echo ""
echo "✓ Yayınlandı! 1-2 dakika içinde hazır olur:"
echo "  https://${OWNER}.github.io/${REPO_NAME}/"
echo ""
echo "Depo: https://github.com/${OWNER}/${REPO_NAME}"
