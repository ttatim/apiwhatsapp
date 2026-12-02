#!/usr/bin/env bash
# setup.sh - Instala dependências e inicia o bridge com PM2
# Licença: MIT

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
BRIDGE_DIR="$ROOT_DIR/node-bridge"

echo "=== Configurando WhatsApp Bridge ==="

cd "$BRIDGE_DIR"

if [ ! -f .env ]; then
  echo "Copiando .env.example para .env"
  cp .env.example .env
  echo "Edite $BRIDGE_DIR/.env e defina BRIDGE_API_KEY"
fi

echo "Instalando dependências npm..."
npm install

echo "Iniciando com PM2..."
pm2 start server.js --name whatsapp-bridge || pm2 restart whatsapp-bridge
pm2 save

echo ""
echo "=== Pronto! ==="
echo "Para ver o QR Code e logs:"
echo "  pm2 logs whatsapp-bridge"
echo ""
echo "Para configurar startup no boot:"
echo "  pm2 startup"
echo "  # execute o comando que o PM2 indicar"
echo "  pm2 save"
