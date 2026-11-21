#!/usr/bin/env bash
# Linux sunucuda (ör. Minecraft sunucusunun makinesinde) botu çalıştırır:  bash baslat.sh
# Kapanırsa 5 sn sonra yeniden başlatır; ayar hatasında (çıkış kodu 2) durur.
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Node.js yok. Kur: https://nodejs.org (22 LTS) ya da: curl -fsSL https://deb.nodesource.com/setup_22.x | sudo bash - && sudo apt install -y nodejs"; exit 1; }
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)" || { echo "Node.js 22.13+ gerekli, kurulu: $(node -v)"; exit 1; }
[ -f .env ] || { cp .env.example .env; echo ".env oluşturuldu: içini doldurup tekrar çalıştır (nano .env)"; exit 1; }
[ -f node_modules/discord.js/package.json ] || npm install --no-audit --no-fund || exit 1
while true; do
  node src/index.js
  [ $? -eq 2 ] && { echo "Ayar hatası: yukarıdaki mesajı oku, .env'i düzelt."; exit 2; }
  echo "Bot kapandı, 5 sn sonra yeniden başlatılıyor..."; sleep 5
done
