# Deploy

## Instalação em Ubuntu/Debian

```bash
sudo apt update
sudo apt install -y curl php8.3-cli php8.3-curl git

git clone https://github.com/ttatim/apiwhatsapp.git
cd apiwhatsapp
sudo bash scripts/install-node.sh
bash scripts/setup.sh
```

## Instalação em RHEL/CentOS/Fedora

```bash
sudo dnf install -y curl php-cli php-curl git   # ou yum

git clone https://github.com/ttatim/apiwhatsapp.git
cd apiwhatsapp
sudo bash scripts/install-node.sh
bash scripts/setup.sh
```

## Firewall

O bridge escuta por padrão apenas em `127.0.0.1:3000`.  
**Não abra a porta 3000** para o mundo externo.

Se precisar acessar de outra máquina na rede local, altere `HOST=0.0.0.0` no `.env` e restrinja por firewall + API key forte.

## systemd vs PM2

Os scripts usam **PM2** por simplicidade e facilidade de logs/restart.

Para usar systemd (alternativa):

Crie `/etc/systemd/system/whatsapp-bridge.service`:

```ini
[Unit]
Description=WhatsApp Bridge
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/caminho/para/apiwhatsapp/node-bridge
ExecStart=/usr/bin/node server.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now whatsapp-bridge
```

## Backup da sessão

A pasta `node-bridge/auth_info_baileys/` contém as credenciais da sessão.  
Faça backup regular dela (e proteja as permissões). Se for perdida, será necessário escanear o QR Code novamente.
