<?php
require_once __DIR__ . '/_db.php';

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    if (!is_admin_authenticated()) send_json(401, ['error' => 'Unauthorized']);
    $rows = $pdo->query("SELECT * FROM orders ORDER BY id DESC")->fetchAll();
    $itemStmt = $pdo->prepare("SELECT product_id, product_name, unit_price_paise, quantity FROM order_items WHERE order_id = ?");
    $orders = [];
    foreach ($rows as $r) {
        $itemStmt->execute([$r['id']]);
        $items = $itemStmt->fetchAll();
        $orders[] = [
            'id' => (int)$r['id'],
            'orderCode' => $r['order_code'],
            'customerName' => $r['customer_name'],
            'customerEmail' => $r['customer_email'],
            'customerMobile' => $r['customer_mobile'],
            'shippingAddress' => $r['shipping_address'],
            'indianPin' => $r['indian_pin'],
            'indianState' => $r['indian_state'],
            'totalPaise' => (int)$r['total_paise'],
            'status' => $r['status'],
            'isDemoOrder' => (bool)$r['is_demo_order'],
            'items' => array_map(fn($it) => [
                'productId' => $it['product_id'],
                'productName' => $it['product_name'],
                'unitPricePaise' => (int)$it['unit_price_paise'],
                'quantity' => (int)$it['quantity'],
            ], $items),
            'createdAt' => $r['created_at'],
        ];
    }
    send_json(200, ['orders' => $orders]);
}

if ($method === 'POST') {
    $s = $pdo->query("SELECT gateway_enabled, cod_enabled FROM store_settings WHERE id = 1 LIMIT 1")->fetch();
    if (empty($s['gateway_enabled']) && empty($s['cod_enabled'])) {
        send_json(503, [
            'error' => 'Live customer orders and payments are disabled until payment methods and shipping policies are approved.',
            'ordersDisabled' => true,
        ]);
    }
    send_json(400, ['error' => 'Checkout payload validation required.']);
}

if ($method === 'PATCH') {
    if (!is_admin_authenticated()) send_json(401, ['error' => 'Unauthorized']);
    $b = read_json();
    $orderCode = trim((string)($b['orderCode'] ?? ''));
    $status = trim((string)($b['status'] ?? ''));
    if (!$orderCode || !$status) send_json(400, ['error' => 'orderCode and status are required.']);
    $stmt = $pdo->prepare("UPDATE orders SET status = ? WHERE order_code = ?");
    $stmt->execute([$status, $orderCode]);
    send_json(200, ['ok' => true, 'orderCode' => $orderCode, 'status' => $status]);
}

send_json(405, ['error' => 'Method Not Allowed']);
