/**
 * WhatsApp Bridge - Microserviço Node.js com Baileys
 * Licença: MIT
 * Copyright (c) 2026 Thiago Macagnan Tatim
 *
 * Mantém sessão do WhatsApp Web e expõe API HTTP local para envio de mensagens.
 * ATENÇÃO: Usa protocolo não oficial. Risco de banimento se usado para spam.
 */

import express from 'express';
import { Boom } from '@hapi/boom';
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} from '@whiskeysockets/baileys';
import qrcode from 'qrcode-terminal';
import pino from 'pino';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configurações via ambiente
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const API_KEY = process.env.BRIDGE_API_KEY || '';
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const AUTH_DIR = path.join(__dirname, 'auth_info_baileys');

const logger = pino({ level: LOG_LEVEL });

let sock = null;
let isConnected = false;
let userInfo = null;

/**
 * Inicia a conexão com o WhatsApp via Baileys
 */
async function startSock() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    logger,
    printQRInTerminal: false,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    generateHighQualityLinkPreview: true,
  });

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      logger.info('QR Code gerado. Escaneie com o WhatsApp:');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'close') {
      const shouldReconnect = (lastDisconnect?.error instanceof Boom)
        ? lastDisconnect.error.output.statusCode !== DisconnectReason.loggedOut
        : true;

      logger.warn({ error: lastDisconnect?.error }, 'Conexão fechada');
      isConnected = false;
      userInfo = null;

      if (shouldReconnect) {
        logger.info('Reconectando...');
        startSock();
      } else {
        logger.info('Desconectado permanentemente (logout).');
      }
    } else if (connection === 'open') {
      isConnected = true;
      userInfo = sock.user;
      logger.info({ user: userInfo }, 'WhatsApp conectado com sucesso!');
    }
  });

  sock.ev.on('creds.update', saveCreds);
}

/**
 * Valida e formata o número de telefone para JID
 */
function formatJid(phone) {
  // Remove tudo que não for dígito
  let cleaned = phone.replace(/\D/g, '');

  // Exige pelo menos DDI + DDD + número (mínimo 10 dígitos, ideal 12-13)
  if (cleaned.length < 10 || cleaned.length > 15) {
    throw new Error('Número inválido. Use formato internacional (DDI+DDD+número), ex: 5511999999999');
  }

  return `${cleaned}@s.whatsapp.net`;
}

// Express
const app = express();
app.use(express.json());

/**
 * Middleware de autenticação mínima
 */
function authMiddleware(req, res, next) {
  if (API_KEY) {
    const key = req.headers['x-api-key'];
    if (key !== API_KEY) {
      return res.status(401).json({ success: false, error: 'API Key inválida' });
    }
  } else {
    // Sem API key, só permite localhost
    const ip = req.ip || req.connection.remoteAddress;
    if (!ip.includes('127.0.0.1') && !ip.includes('::1')) {
      return res.status(403).json({ success: false, error: 'Acesso permitido apenas de localhost' });
    }
  }
  next();
}

app.use(authMiddleware);

/**
 * GET /status
 */
app.get('/status', (req, res) => {
  res.json({
    connected: isConnected,
    user: userInfo ? (userInfo.id || userInfo.name || 'desconhecido') : null,
  });
});

/**
 * POST /send
 * body: { to: "5511999999999", message: "texto" }
 */
app.post('/send', async (req, res) => {
  try {
    const { to, message } = req.body;

    if (!to || !message) {
      return res.status(400).json({ success: false, error: 'Campos "to" e "message" são obrigatórios' });
    }

    if (!isConnected || !sock) {
      return res.status(503).json({ success: false, error: 'WhatsApp não está conectado' });
    }

    const jid = formatJid(to);

    await sock.sendMessage(jid, { text: message });

    logger.info({ to: jid }, 'Mensagem enviada');

    res.json({ success: true, jid });
  } catch (err) {
    logger.error({ err }, 'Erro ao enviar mensagem');
    res.status(500).json({ success: false, error: err.message || 'Erro interno' });
  }
});

/**
 * POST /logout
 */
app.post('/logout', async (req, res) => {
  try {
    if (sock) {
      await sock.logout();
    }
    // Remove pasta de autenticação
    if (fs.existsSync(AUTH_DIR)) {
      fs.rmSync(AUTH_DIR, { recursive: true, force: true });
    }
    isConnected = false;
    userInfo = null;
    sock = null;

    logger.info('Logout realizado e sessão removida');
    res.json({ success: true });

    // Reinicia para gerar novo QR
    setTimeout(() => startSock(), 1000);
  } catch (err) {
    logger.error({ err }, 'Erro no logout');
    res.status(500).json({ success: false, error: err.message });
  }
});

// Inicia servidor e conexão
app.listen(PORT, HOST, () => {
  logger.info(`Bridge rodando em http://${HOST}:${PORT}`);
  startSock().catch((err) => logger.error({ err }, 'Falha ao iniciar WhatsApp'));
});
