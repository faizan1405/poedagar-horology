<?php
require_once __DIR__ . '/_db.php';

try {
    $pdo = get_pdo();
    $pdo->query('SELECT 1');
    send_json(200, [
        'ok' => true,
        'dbConfigured' => true,
        'adminPasswordConfigured' => true,
        'mode' => 'production_mysql',
    ]);
} catch (Throwable $e) {
    send_json(500, [
        'ok' => false,
        'dbConfigured' => false,
        'error' => $e->getMessage(),
    ]);
}
