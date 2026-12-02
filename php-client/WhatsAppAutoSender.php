<?php
/**
 * WhatsAppAutoSender - Cliente PHP puro para o bridge Node.js
 * Licença: MIT
 * Copyright (c) 2026 Thiago Macagnan Tatim
 *
 * Envia mensagens WhatsApp de forma automática via HTTP local.
 * Sem dependências externas (sem Composer).
 */

declare(strict_types=1);

class WhatsAppBridgeException extends Exception
{
}

class WhatsAppAutoSender
{
    private string $baseUrl;
    private string $apiKey;
    private int $timeout;

    public function __construct(
        string $baseUrl = 'http://127.0.0.1:3000',
        string $apiKey = '',
        int $timeout = 30
    ) {
        $this->baseUrl = rtrim($baseUrl, '/');
        $this->apiKey = $apiKey;
        $this->timeout = $timeout;
    }

    /**
     * Envia uma mensagem de texto
     */
    public function send(string $phone, string $message): array
    {
        $phone = $this->sanitizePhone($phone);

        $payload = json_encode([
            'to' => $phone,
            'message' => $message,
        ]);

        $response = $this->request('POST', '/send', $payload);

        return [
            'success' => ($response['http_code'] >= 200 && $response['http_code'] < 300),
            'http_code' => $response['http_code'],
            'response' => $response['body'],
        ];
    }

    /**
     * Consulta o status da conexão
     */
    public function status(): array
    {
        $response = $this->request('GET', '/status');

        return [
            'success' => ($response['http_code'] >= 200 && $response['http_code'] < 300),
            'http_code' => $response['http_code'],
            'response' => $response['body'],
        ];
    }

    /**
     * Encerra a sessão no bridge
     */
    public function logout(): bool
    {
        $response = $this->request('POST', '/logout');

        return $response['http_code'] >= 200 && $response['http_code'] < 300;
    }

    /**
     * Sanitiza o número: remove +, espaços, parênteses, hífens
     */
    private function sanitizePhone(string $phone): string
    {
        return preg_replace('/\D+/', '', $phone) ?? '';
    }

    /**
     * Realiza a requisição HTTP via cURL
     */
    private function request(string $method, string $path, ?string $body = null): array
    {
        $url = $this->baseUrl . $path;

        $ch = curl_init($url);
        if ($ch === false) {
            throw new WhatsAppBridgeException('Falha ao inicializar cURL');
        }

        $headers = ['Content-Type: application/json'];
        if ($this->apiKey !== '') {
            $headers[] = 'X-Api-Key: ' . $this->apiKey;
        }

        curl_setopt_array($ch, [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeout,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_POSTFIELDS => $body,
        ]);

        $raw = curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);

        if ($raw === false) {
            throw new WhatsAppBridgeException('Erro de rede: ' . $error);
        }

        if ($httpCode >= 500) {
            throw new WhatsAppBridgeException('Erro no servidor bridge (HTTP ' . $httpCode . '): ' . $raw);
        }

        $decoded = json_decode($raw, true);
        $bodyResult = is_array($decoded) ? $decoded : ['raw' => $raw];

        return [
            'http_code' => $httpCode,
            'body' => $bodyResult,
        ];
    }
}
