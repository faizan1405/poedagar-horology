<?php
require_once __DIR__ . '/_db.php';

if (!is_admin_authenticated()) {
    send_json(401, ['error' => 'Unauthorized']);
}

$pdo = get_pdo();
$custs = $pdo->query("SELECT id, full_name, email, mobile, created_at FROM customers ORDER BY id DESC")->fetchAll();
$ords = $pdo->query("SELECT customer_id, order_code, shipping_address, billing_address, indian_pin, indian_state, total_paise, status, created_at FROM orders ORDER BY id DESC")->fetchAll();

$byCust = [];
foreach ($ords as $o) {
    $byCust[(int)$o['customer_id']][] = $o;
}

$result = [];
foreach ($custs as $c) {
    $cid = (int)$c['id'];
    $list = $byCust[$cid] ?? [];
    $latest = $list[0] ?? null;
    $completed = 0;
    foreach ($list as $o) {
        if ($o['status'] !== 'cancelled') {
            $completed += (int)$o['total_paise'];
        }
    }
    $result[] = [
        'id' => $cid,
        'name' => $c['full_name'],
        'email' => $c['email'],
        'mobile' => $c['mobile'],
        'shippingAddress' => $latest['shipping_address'] ?? '—',
        'billingAddress' => $latest['billing_address'] ?? '—',
        'indianPin' => $latest['indian_pin'] ?? '—',
        'indianState' => $latest['indian_state'] ?? '—',
        'totalOrders' => count($list),
        'completedPurchasePaise' => $completed,
        'lastOrderAt' => $latest['created_at'] ?? $c['created_at'],
        'orders' => array_map(fn($o) => [
            'orderCode' => $o['order_code'],
            'totalPaise' => (int)$o['total_paise'],
            'status' => $o['status'],
            'createdAt' => $o['created_at'],
        ], $list),
    ];
}

send_json(200, ['customers' => $result]);
