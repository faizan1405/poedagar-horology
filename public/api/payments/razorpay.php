<?php
require_once dirname(__DIR__) . '/_db.php';

define('RAZORPAY_KEY_ID', 'rzp_live_U9tpW6J01w2yqm');
define('RAZORPAY_KEY_SECRET', '2gmKyCYIzgN7wIrBYb24nlan');

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

if ($method !== 'POST') {
    send_json(405, ['error' => 'Method Not Allowed']);
}

$b = read_json();

if ($action === 'create-order') {
    $items = $b['items'] ?? [];
    if (!is_array($items) || count($items) === 0) {
        send_json(400, ['error' => 'Cart is empty.']);
    }

    $subtotal = 0;
    $resolvedItems = [];
    $stmt = $pdo->prepare("SELECT id, name, price_paise, discount_paise, stock_qty, is_archived FROM products WHERE id = ? LIMIT 1");
    foreach ($items as $it) {
        $pid = (string)($it['productId'] ?? '');
        $qty = max(1, (int)($it['quantity'] ?? 1));
        $stmt->execute([$pid]);
        $prod = $stmt->fetch();
        if (!$prod || $prod['is_archived']) {
            send_json(400, ['error' => "Product $pid is unavailable."]);
        }
        if ((int)$prod['stock_qty'] < $qty) {
            send_json(400, ['error' => "Insufficient stock for {$prod['name']}."]);
        }
        $unit = max(0, (int)$prod['price_paise'] - (int)$prod['discount_paise']);
        $subtotal += $unit * $qty;
        $resolvedItems[] = ['id' => $prod['id'], 'name' => $prod['name'], 'unit' => $unit, 'qty' => $qty];
    }

    $s = $pdo->query("SELECT shipping_charge_paise, free_shipping_threshold_paise FROM store_settings WHERE id = 1 LIMIT 1")->fetch();
    $shipCharge = (int)($s['shipping_charge_paise'] ?? 0);
    $freeThresh = (int)($s['free_shipping_threshold_paise'] ?? 0);
    $shipping = ($freeThresh > 0 && $subtotal >= $freeThresh) ? 0 : $shipCharge;
    $totalPaise = $subtotal + $shipping;

    if ($totalPaise < 100) {
        send_json(400, ['error' => 'Minimum order amount is ₹1.']);
    }

    $ch = curl_init('https://api.razorpay.com/v1/orders');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_USERPWD => RAZORPAY_KEY_ID . ':' . RAZORPAY_KEY_SECRET,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode([
            'amount' => $totalPaise,
            'currency' => 'INR',
            'receipt' => 'pdg_' . bin2hex(random_bytes(4)),
        ]),
        CURLOPT_TIMEOUT => 15,
    ]);
    $resp = curl_exec($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlErr = curl_error($ch);
    curl_close($ch);

    if ($curlErr || $httpCode < 200 || $httpCode >= 300) {
        send_json(502, ['error' => 'Razorpay order creation failed: ' . ($curlErr ?: $resp)]);
    }

    $rzp = json_decode((string)$resp, true);
    send_json(200, [
        'keyId' => RAZORPAY_KEY_ID,
        'razorpayOrderId' => $rzp['id'],
        'amountPaise' => (int)$rzp['amount'],
        'currency' => 'INR',
        'subtotalPaise' => $subtotal,
        'shippingPaise' => $shipping,
    ]);
}

if ($action === 'verify') {
    $rzpOrderId = (string)($b['razorpay_order_id'] ?? '');
    $rzpPaymentId = (string)($b['razorpay_payment_id'] ?? '');
    $rzpSignature = (string)($b['razorpay_signature'] ?? '');

    if (!$rzpOrderId || !$rzpPaymentId || !$rzpSignature) {
        send_json(400, ['error' => 'Missing Razorpay payment verification fields.']);
    }

    $expectedSig = hash_hmac('sha256', $rzpOrderId . '|' . $rzpPaymentId, RAZORPAY_KEY_SECRET);
    if (!hash_equals($expectedSig, $rzpSignature)) {
        send_json(400, ['error' => 'Invalid Razorpay payment signature.']);
    }

    $customerName = trim((string)($b['customerName'] ?? 'Customer'));
    $customerEmail = trim((string)($b['customerEmail'] ?? ''));
    $customerMobile = trim((string)($b['customerMobile'] ?? ''));
    $shippingAddress = trim((string)($b['shippingAddress'] ?? ''));
    $billingAddress = trim((string)($b['billingAddress'] ?? $shippingAddress));
    $indianPin = trim((string)($b['indianPin'] ?? ''));
    $indianState = trim((string)($b['indianState'] ?? ''));
    $items = $b['items'] ?? [];

    $pdo->beginTransaction();
    try {
        $subtotal = 0;
        $resolved = [];
        $pStmt = $pdo->prepare("SELECT id, name, price_paise, discount_paise, stock_qty FROM products WHERE id = ? FOR UPDATE");
        $dStmt = $pdo->prepare("UPDATE products SET stock_qty = stock_qty - ? WHERE id = ? AND stock_qty >= ?");
        foreach ($items as $it) {
            $pid = (string)($it['productId'] ?? '');
            $qty = max(1, (int)($it['quantity'] ?? 1));
            $pStmt->execute([$pid]);
            $prod = $pStmt->fetch();
            if (!$prod || (int)$prod['stock_qty'] < $qty) {
                throw new RuntimeException('Insufficient stock during verification.');
            }
            $dStmt->execute([$qty, $pid, $qty]);
            $unit = max(0, (int)$prod['price_paise'] - (int)$prod['discount_paise']);
            $subtotal += $unit * $qty;
            $resolved[] = ['id' => $pid, 'name' => $prod['name'], 'unit' => $unit, 'qty' => $qty];
        }

        $s = $pdo->query("SELECT shipping_charge_paise, free_shipping_threshold_paise FROM store_settings WHERE id = 1 LIMIT 1")->fetch();
        $shipCharge = (int)($s['shipping_charge_paise'] ?? 0);
        $freeThresh = (int)($s['free_shipping_threshold_paise'] ?? 0);
        $shipping = ($freeThresh > 0 && $subtotal >= $freeThresh) ? 0 : $shipCharge;
        $total = $subtotal + $shipping;

        $cStmt = $pdo->prepare("INSERT INTO customers (full_name, email, mobile) VALUES (?,?,?)");
        $cStmt->execute([$customerName, $customerEmail, $customerMobile]);
        $custId = (int)$pdo->lastInsertId();

        $orderCode = 'PDG-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(3)));
        $oStmt = $pdo->prepare("
            INSERT INTO orders (
                order_code, customer_id, customer_name, customer_email, customer_mobile,
                shipping_address, billing_address, indian_pin, indian_state,
                subtotal_paise, discount_paise, shipping_paise, total_paise,
                status, payment_method, is_demo_order
            ) VALUES (?,?,?,?,?,?,?,?,?,?,0,?,?,'confirmed','paid',0)
        ");
        $oStmt->execute([
            $orderCode, $custId, $customerName, $customerEmail, $customerMobile,
            $shippingAddress, $billingAddress, $indianPin, $indianState,
            $subtotal, $shipping, $total,
        ]);
        $orderId = (int)$pdo->lastInsertId();

        $iStmt = $pdo->prepare("INSERT INTO order_items (order_id, product_id, product_name, unit_price_paise, quantity) VALUES (?,?,?,?,?)");
        foreach ($resolved as $r) {
            $iStmt->execute([$orderId, $r['id'], $r['name'], $r['unit'], $r['qty']]);
        }

        $pdo->commit();
        send_json(201, ['ok' => true, 'orderCode' => $orderCode, 'totalPaise' => $total]);
    } catch (Throwable $e) {
        $pdo->rollBack();
        send_json(500, ['error' => $e->getMessage()]);
    }
}

send_json(400, ['error' => 'Invalid action']);
