<?php
require_once __DIR__ . '/_db.php';

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $r = $pdo->query("SELECT * FROM store_settings WHERE id = 1 LIMIT 1")->fetch();
    send_json(200, [
        'settings' => [
            'businessName' => $r['business_name'] ?? 'POEDAGAR Horology',
            'supportEmail' => $r['support_email'] ?? 'concierge@butterpapermanufacturer.com',
            'demoPricingActive' => (bool)($r['demo_pricing_active'] ?? false),
            'gatewayProvider' => $r['gateway_provider'] ?? 'not_configured',
            'gatewayEnabled' => (bool)($r['gateway_enabled'] ?? false),
            'codEnabled' => (bool)($r['cod_enabled'] ?? false),
            'shippingChargePaise' => (int)($r['shipping_charge_paise'] ?? 0),
            'freeShippingThresholdPaise' => (int)($r['free_shipping_threshold_paise'] ?? 0),
            'estimatedDeliveryDays' => $r['estimated_delivery_days'] ?? '3-5 business days',
            'whatsappNumber' => $r['whatsapp_number'] ?? '',
        ],
    ]);
}

if ($method === 'PATCH') {
    if (!is_admin_authenticated()) {
        send_json(401, ['error' => 'Unauthorized']);
    }
    $b = read_json();
    $stmt = $pdo->prepare("
        UPDATE store_settings SET
            business_name = COALESCE(?, business_name),
            support_email = COALESCE(?, support_email),
            demo_pricing_active = COALESCE(?, demo_pricing_active),
            gateway_provider = COALESCE(?, gateway_provider),
            gateway_enabled = COALESCE(?, gateway_enabled),
            cod_enabled = COALESCE(?, cod_enabled),
            shipping_charge_paise = COALESCE(?, shipping_charge_paise),
            free_shipping_threshold_paise = COALESCE(?, free_shipping_threshold_paise),
            estimated_delivery_days = COALESCE(?, estimated_delivery_days),
            whatsapp_number = COALESCE(?, whatsapp_number)
        WHERE id = 1
    ");
    $stmt->execute([
        $b['businessName'] ?? null,
        $b['supportEmail'] ?? null,
        isset($b['demoPricingActive']) ? ($b['demoPricingActive'] ? 1 : 0) : null,
        $b['gatewayProvider'] ?? null,
        isset($b['gatewayEnabled']) ? ($b['gatewayEnabled'] ? 1 : 0) : null,
        isset($b['codEnabled']) ? ($b['codEnabled'] ? 1 : 0) : null,
        isset($b['shippingChargePaise']) ? (int)$b['shippingChargePaise'] : null,
        isset($b['freeShippingThresholdPaise']) ? (int)$b['freeShippingThresholdPaise'] : null,
        $b['estimatedDeliveryDays'] ?? null,
        $b['whatsappNumber'] ?? null,
    ]);
    $r = $pdo->query("SELECT * FROM store_settings WHERE id = 1 LIMIT 1")->fetch();
    send_json(200, ['settings' => $r]);
}

send_json(405, ['error' => 'Method Not Allowed']);
