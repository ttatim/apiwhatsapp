# Arquitetura

## Visão geral

O sistema é dividido em duas partes independentes que se comunicam via HTTP local:

1. **Cliente PHP 8.3** (`php-client/WhatsAppAutoSender.php`)
   - Classe pura, tipada, sem dependências externas.
   - Responsável por disparar o envio a partir do sistema principal do usuário.
   - Usa apenas `curl` (nativo do PHP).

2. **Microserviço Node.js** (`node-bridge/server.js`)
   - Mantém a sessão persistente do WhatsApp Web usando `@whiskeysockets/baileys`.
   - Expõe uma API HTTP simples (`/send`, `/status`, `/logout`).
   - Reconecta automaticamente em caso de queda.
   - Persiste a autenticação em arquivos (`auth_info_baileys/`).

## Fluxo de envio

1. O código PHP chama `$sender->send($numero, $mensagem)`.
2. O método sanitiza o número e faz um `POST` para `http://127.0.0.1:3000/send`.
3. O bridge valida a API key, formata o JID (`numero@s.whatsapp.net`) e usa Baileys para enviar.
4. A resposta JSON é retornada ao PHP.

## Por que não usar a API oficial?

- A Meta Cloud API exige aprovação de negócios, templates pré-aprovados e tem custo por mensagem.
- Para muitos casos de uso internos (notificações, alertas, automações simples) a complexidade e o custo são desnecessários.
- Baileys permite uso gratuito e imediato, com o trade-off do risco de banimento.

## Limitações conhecidas

- Protocolo não oficial → risco de banimento.
- Não suporta envio de mídia neste v1.0.0 (apenas texto).
- A sessão precisa ser escaneada manualmente na primeira vez (QR Code).
- Depende de um processo Node.js sempre rodando (PM2 ou systemd).

## Decisões técnicas

- **Multi-file auth state**: mais estável que single-file para reconexões.
- **Express + Pino**: leve e com logs configuráveis.
- **Segurança mínima**: API key ou restrição a localhost.
- **PHP sem Composer**: atende ao requisito de ambiente restrito do usuário.
