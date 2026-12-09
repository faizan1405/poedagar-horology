<?php
require_once dirname(__DIR__) . '/_db.php';

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $orderCode = trim((string)($_GET['orderCode'] ?? ''));
    $contact = strtolower(trim((string)($_GET['contact'] ?? '')));
    if (!$orderCode || !$contact) {
        send_json(400, ['error' => 'Order ID and email or mobile number are required.']);
    }
    $stmt = $pdo->prepare("
        SELECT * FROM orders
        WHERE UPPER(order_code) = UPPER(?)
          AND (LOWER(customer_email) = ? OR customer_mobile = ?)
        LIMIT 1
    ");
    $stmt->execute([$orderCode, $contact, $contact]);
    $o = $stmt->fetch();
    if (!$o) {
        send_json(404, ['error' => 'No matching order found for that Order ID and contact.']);
    }
    $itStmt = $pdo->prepare("SELECT product_id, product_name, unit_price_paise, quantity FROM order_items WHERE order_id = ?");
    $itStmt->execute([$o['id']]);
    $items = $itStmt->fetchAll();

    send_json(200, [
        'order' => [
            'orderCode' => $o['order_code'],
            'customerName' => $o['customer_name'],
            'customerEmail' => $o['customer_email'],
            'customerMobile' => $o['customer_mobile'],
            'shippingAddress' => $o['shipping_address'],
            'billingAddress' => $o['billing_address'],
            'indianPin' => $o['indian_pin'],
            'indianState' => $o['indian_state'],
            'subtotalPaise' => (int)$o['subtotal_paise'],
            'discountPaise' => (int)$o['discount_paise'],
            'shippingPaise' => (int)$o['shipping_paise'],
            'totalPaise' => (int)$o['total_paise'],
            'status' => $o['status'],
            'paymentMethod' => $o['payment_method'],
            'courierName' => $o['courier_name'],
            'trackingNumber' => $o['tracking_number'],
            'returnStatus' => $o['return_status'],
            'returnReason' => $o['return_reason'],
            'createdAt' => $o['created_at'],
            'items' => array_map(fn($it) => [
                'productId' => $it['product_id'],
                'productName' => $it['product_name'],
                'unitPricePaise' => (int)$it['unit_price_paise'],
                'quantity' => (int)$it['quantity'],
            ], $items),
        ],
    ]);
}

send_json(405, ['error' => 'Method Not Allowed']);
