#!/usr/bin/env bash
# install-node.sh - Instala Node.js 20 LTS e PM2
# Licença: MIT
# Idempotente

set -euo pipefail

echo "=== Instalando Node.js 20 LTS e PM2 ==="

if command -v node >/dev/null 2>&1; then
  echo "Node.js já instalado: $(node -v)"
else
  if [ -f /etc/debian_version ]; then
    echo "Detectado Debian/Ubuntu"
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
  elif [ -f /etc/redhat-release ]; then
    echo "Detectado RHEL/CentOS/Fedora"
    curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
    sudo yum install -y nodejs || sudo dnf install -y nodejs
  else
    echo "Distro não reconhecida. Instale Node.js 20 manualmente."
    exit 1
  fi
fi

if ! command -v pm2 >/dev/null 2>&1; then
  echo "Instalando PM2 globalmente..."
  sudo npm install -g pm2
else
  echo "PM2 já instalado: $(pm2 -v)"
fi

echo ""
echo "=== Versões finais ==="
node -v
npm -v
pm2 -v
echo "Instalação concluída."
