# Troubleshooting

## QR Code não aparece

- Rode `pm2 logs whatsapp-bridge` e aguarde.
- Verifique se o processo está rodando: `pm2 status`.
- Apague a pasta `auth_info_baileys/` e reinicie se a sessão estiver corrompida.

## Sessão expirada / desconectado

- O bridge tenta reconectar automaticamente.
- Se pedir logout, use o endpoint `POST /logout` ou apague a pasta de autenticação e reinicie.

## ECONNREFUSED ao chamar do PHP

- Verifique se o bridge está rodando (`pm2 status`).
- Confirme a URL (`http://127.0.0.1:3000`).
- Teste com `curl http://127.0.0.1:3000/status`.

## Banimento da conta

- Sinais: mensagens não chegam, conta bloqueada, QR não conecta mais.
- Solução: use outro número dedicado. Evite envio em massa, mensagens idênticas e horários noturnos excessivos.
- Este projeto **não** pode recuperar contas banidas.

## Erro 401 / API Key

- Confirme que o header `X-Api-Key` é igual ao valor de `BRIDGE_API_KEY` no `.env`.
- Reinicie o bridge após alterar o `.env`: `pm2 restart whatsapp-bridge`.

## Logs úteis

```bash
pm2 logs whatsapp-bridge --lines 100
```

Nível de log pode ser alterado com `LOG_LEVEL=debug` no `.env`.
