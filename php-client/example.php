<?php
/**
 * Exemplo de uso do WhatsAppAutoSender
 * Licença: MIT
 */

declare(strict_types=1);

require_once __DIR__ . '/WhatsAppAutoSender.php';

try {
    $sender = new WhatsAppAutoSender(
        baseUrl: 'http://127.0.0.1:3000',
        apiKey: 'troque-esta-chave', // igual ao BRIDGE_API_KEY do .env
        timeout: 30
    );

    // Verifica status
    $status = $sender->status();
    echo "Status: " . json_encode($status, JSON_PRETTY_PRINT) . PHP_EOL;

    // Envia mensagem (substitua o número)
    $result = $sender->send('5511999999999', 'Olá! Mensagem automática via bridge.');
    echo "Envio: " . json_encode($result, JSON_PRETTY_PRINT) . PHP_EOL;

} catch (WhatsAppBridgeException $e) {
    echo "Erro no bridge: " . $e->getMessage() . PHP_EOL;
} catch (Throwable $e) {
    echo "Erro inesperado: " . $e->getMessage() . PHP_EOL;
}
