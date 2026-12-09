<?php
require_once dirname(__DIR__) . '/_db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    send_json(200, ['authenticated' => is_admin_authenticated()]);
}

if ($method === 'POST') {
    $body = read_json();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $pass = (string)($body['password'] ?? '');
    if (!hash_equals(ADMIN_EMAIL, $email) || !hash_equals(ADMIN_PASS, $pass)) {
        send_json(401, ['error' => 'Invalid admin email or password']);
    }
    set_admin_cookie();
    send_json(200, ['authenticated' => true]);
}

if ($method === 'DELETE') {
    clear_admin_cookie();
    send_json(200, ['authenticated' => false]);
}

send_json(405, ['error' => 'Method Not Allowed']);
