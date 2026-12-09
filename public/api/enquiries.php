<?php
require_once __DIR__ . '/_db.php';

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    if (!is_admin_authenticated()) {
        send_json(401, ['error' => 'Unauthorized']);
    }
    $rows = $pdo->query("SELECT * FROM enquiries ORDER BY id DESC")->fetchAll();
    send_json(200, [
        'enquiries' => array_map(fn($r) => [
            'id' => (int)$r['id'],
            'productName' => $r['product_name'],
            'customerName' => $r['customer_name'],
            'customerEmail' => $r['customer_email'],
            'customerMobile' => $r['customer_mobile'],
            'message' => $r['message'],
            'status' => $r['status'],
            'createdAt' => $r['created_at'],
        ], $rows),
    ]);
}

if ($method === 'POST') {
    $b = read_json();
    $name = trim((string)($b['customerName'] ?? ''));
    $email = trim((string)($b['customerEmail'] ?? ''));
    if (!$name || !$email) {
        send_json(400, ['error' => 'Name and email are required.']);
    }
    $stmt = $pdo->prepare("INSERT INTO enquiries (product_name, customer_name, customer_email, customer_mobile, message) VALUES (?,?,?,?,?)");
    $stmt->execute([
        trim((string)($b['productName'] ?? 'General')),
        $name,
        $email,
        trim((string)($b['customerMobile'] ?? '')),
        trim((string)($b['message'] ?? '')),
    ]);
    send_json(201, ['ok' => true, 'id' => (int)$pdo->lastInsertId()]);
}

send_json(405, ['error' => 'Method Not Allowed']);
