# WhatsApp Bridge (custo zero, sem API oficial)

Sistema completo para envio **automático** de mensagens WhatsApp a partir de um backend PHP 8.3 puro (sem Composer, sem frameworks), usando um microserviço Node.js com a biblioteca **Baileys**.

## ⚠️ Aviso importante

Este projeto utiliza o protocolo **não oficial** do WhatsApp Web (via Baileys).  
**Há risco real de banimento da conta** se for usado para spam, envio em massa ou comportamento automatizado agressivo.  
Recomendamos fortemente o uso de um **número de WhatsApp dedicado** (não o seu número pessoal).

Não usamos Meta Cloud API, Twilio, Z-API ou qualquer serviço pago.

## Arquitetura

```
[ PHP 8.3 (seu sistema) ] 
        │
        │  HTTP POST/GET (localhost)
        ▼
[ Node.js Bridge (Baileys) ]
        │
        │  WebSocket (WhatsApp Web)
        ▼
[ WhatsApp ]
```

## Pré-requisitos

- Linux (Ubuntu/Debian ou RHEL/CentOS/Fedora)
- PHP 8.3+ com extensão `curl` habilitada
- Node.js 20 LTS
- Um número de WhatsApp dedicado
- PM2 (instalado pelos scripts)

## Instalação rápida

```bash
git clone https://github.com/ttatim/apiwhatsapp.git
cd apiwhatsapp

# Instala Node.js 20 + PM2 (se necessário)
sudo bash scripts/install-node.sh

# Instala dependências, cria .env e inicia o serviço
bash scripts/setup.sh
```

### Primeira execução – escanear QR Code

```bash
pm2 logs whatsapp-bridge
```

Escaneie o QR Code que aparece no terminal com o WhatsApp do número dedicado (WhatsApp → Aparelhos conectados → Conectar um aparelho).

Após a conexão, a sessão é salva em `node-bridge/auth_info_baileys/` e reconecta automaticamente.

## Uso do cliente PHP

```php
require_once 'php-client/WhatsAppAutoSender.php';

$sender = new WhatsAppAutoSender(
    baseUrl: 'http://127.0.0.1:3000',
    apiKey: 'troque-esta-chave' // valor do BRIDGE_API_KEY
);

$result = $sender->send('5511999999999', 'Mensagem automática');
```

Veja o exemplo completo em `php-client/example.php`.

## Teste com curl

```bash
curl -X POST http://127.0.0.1:3000/send \
  -H "Content-Type: application/json" \
  -H "X-Api-Key: troque-esta-chave" \
  -d '{"to":"5511999999999","message":"Teste via curl"}'
```

## Gerenciamento com PM2

```bash
pm2 status
pm2 logs whatsapp-bridge
pm2 restart whatsapp-bridge
pm2 stop whatsapp-bridge

# Startup no boot
pm2 startup
# (execute o comando sugerido)
pm2 save
```

## Documentação adicional

- [Arquitetura detalhada](docs/ARCHITECTURE.md)
- [Deploy e produção](docs/DEPLOY.md)
- [Solução de problemas](docs/TROUBLESHOOTING.md)

## Segurança

- Por padrão o servidor escuta apenas em `127.0.0.1`.
- Defina `BRIDGE_API_KEY` no `.env` do node-bridge.
- Nunca exponha a porta 3000 publicamente.

## Licença

MIT – veja o arquivo [LICENSE](LICENSE).
