<?php
declare(strict_types=1);

define('ADMIN_EMAIL', 'admin@butterpapermanufacturer.com');
define('ADMIN_PASS', 'Poedagar#2026!Secure');
define('SESSION_SECRET', 'poedagar_hostinger_hmac_2026_secret_key');
define('ADMIN_COOKIE', 'poedagar_admin_session');

function send_json(int $status, array $data): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function is_admin_authenticated(): bool {
    $token = $_COOKIE[ADMIN_COOKIE] ?? '';
    if (!$token || strpos($token, '.') === false) return false;
    [$payload, $sig] = explode('.', $token, 2);
    $expected = hash_hmac('sha256', $payload, SESSION_SECRET);
    if (!hash_equals($expected, $sig)) return false;
    $data = json_decode(base64_decode($payload), true);
    if (!is_array($data) || empty($data['exp'])) return false;
    return time() < (int)$data['exp'];
}

function set_admin_cookie(): void {
    $payload = base64_encode(json_encode(['role' => 'admin', 'exp' => time() + 86400 * 7]));
    $sig = hash_hmac('sha256', $payload, SESSION_SECRET);
    $token = $payload . '.' . $sig;
    setcookie(ADMIN_COOKIE, $token, [
        'expires' => time() + 86400 * 7,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
    ]);
}

function clear_admin_cookie(): void {
    setcookie(ADMIN_COOKIE, '', [
        'expires' => time() - 3600,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function get_pdo(): PDO {
    static $pdo = null;
    if ($pdo !== null) return $pdo;

    $dsn = 'mysql:host=localhost;dbname=u183631205_poedagar;charset=utf8mb4';
    $pdo = new PDO($dsn, 'u183631205_poedagar', 'PoedagarDb2026m9', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    ensure_schema($pdo);
    return $pdo;
}

function ensure_schema(PDO $pdo): void {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS store_settings (
            id INT PRIMARY KEY,
            business_name VARCHAR(255) NOT NULL DEFAULT 'POEDAGAR Horology',
            support_email VARCHAR(255) NOT NULL DEFAULT 'concierge@butterpapermanufacturer.com',
            demo_pricing_active TINYINT(1) NOT NULL DEFAULT 0,
            gateway_provider VARCHAR(64) NOT NULL DEFAULT 'not_configured',
            gateway_enabled TINYINT(1) NOT NULL DEFAULT 0,
            cod_enabled TINYINT(1) NOT NULL DEFAULT 0,
            shipping_charge_paise INT NOT NULL DEFAULT 0,
            free_shipping_threshold_paise INT NOT NULL DEFAULT 0,
            estimated_delivery_days VARCHAR(128) NOT NULL DEFAULT '3-5 business days',
            whatsapp_number VARCHAR(64) NOT NULL DEFAULT '',
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS products (
            id VARCHAR(128) PRIMARY KEY,
            slug VARCHAR(128) UNIQUE NOT NULL,
            edition_index VARCHAR(16) NOT NULL,
            name VARCHAR(255) NOT NULL,
            subtitle VARCHAR(255) NOT NULL,
            tagline TEXT NOT NULL,
            editorial_story TEXT NOT NULL,
            dial_color VARCHAR(255) NOT NULL,
            bezel_finish VARCHAR(255) NOT NULL,
            bracelet_finish VARCHAR(255) NOT NULL,
            accent_hex VARCHAR(32) NOT NULL,
            price_paise INT NOT NULL,
            discount_paise INT NOT NULL DEFAULT 0,
            is_demo_price TINYINT(1) NOT NULL DEFAULT 0,
            stock_qty INT NOT NULL DEFAULT 10,
            is_archived TINYINT(1) NOT NULL DEFAULT 0,
            primary_image VARCHAR(512) NOT NULL,
            gallery_json LONGTEXT NOT NULL,
            specs_json LONGTEXT NOT NULL,
            macro_highlights_json LONGTEXT NOT NULL,
            spec_disclaimer TEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS customers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            full_name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            mobile VARCHAR(32) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS orders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            order_code VARCHAR(64) UNIQUE NOT NULL,
            customer_id INT NOT NULL,
            customer_name VARCHAR(255) NOT NULL,
            customer_email VARCHAR(255) NOT NULL,
            customer_mobile VARCHAR(32) NOT NULL,
            shipping_address TEXT NOT NULL,
            billing_address TEXT NOT NULL,
            indian_pin VARCHAR(16) NOT NULL,
            indian_state VARCHAR(128) NOT NULL,
            subtotal_paise INT NOT NULL,
            discount_paise INT NOT NULL DEFAULT 0,
            shipping_paise INT NOT NULL DEFAULT 0,
            total_paise INT NOT NULL,
            status VARCHAR(32) NOT NULL DEFAULT 'pending',
            payment_method VARCHAR(32) NOT NULL DEFAULT 'gateway_pending',
            is_demo_order TINYINT(1) NOT NULL DEFAULT 0,
            courier_name VARCHAR(128) NOT NULL DEFAULT '',
            tracking_number VARCHAR(128) NOT NULL DEFAULT '',
            return_status VARCHAR(32) NOT NULL DEFAULT 'none',
            return_reason TEXT NOT NULL DEFAULT '',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS order_items (
            id INT AUTO_INCREMENT PRIMARY KEY,
            order_id INT NOT NULL,
            product_id VARCHAR(128) NOT NULL,
            product_name VARCHAR(255) NOT NULL,
            unit_price_paise INT NOT NULL,
            quantity INT NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS enquiries (
            id INT AUTO_INCREMENT PRIMARY KEY,
            product_name VARCHAR(255) NOT NULL,
            customer_name VARCHAR(255) NOT NULL,
            customer_email VARCHAR(255) NOT NULL,
            customer_mobile VARCHAR(32) NOT NULL DEFAULT '',
            message TEXT NOT NULL DEFAULT '',
            status VARCHAR(32) NOT NULL DEFAULT 'new',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS product_images (
            id VARCHAR(128) PRIMARY KEY,
            mime_type VARCHAR(64) NOT NULL,
            data LONGBLOB NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $pdo->exec("INSERT IGNORE INTO store_settings (id, business_name, support_email, gateway_provider, gateway_enabled) VALUES (1, 'POEDAGAR Horology', 'concierge@butterpapermanufacturer.com', 'razorpay', 1)");

    $count = (int)$pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();
    if ($count === 0) {
        $seed = [
            [
                'black-gold-two-tone', 'black-gold-two-tone', '01', 'Noir & Gold Two-Tone',
                'Day-Date · Roman & Crystal Dial',
                'Contrast of matte black, gold-tone Roman numerals, and two-tone steel.',
                'Anchored by a 41mm stainless steel case and polished gold-tone bezel, the Noir & Gold edition frames a matte black dial with applied gold Roman numerals at XII, III, VI, and IX, crystal hour markers, an inner 05–60 minute track, and a Day-Date aperture at 3 o’clock.',
                'Matte Black with Gold Roman Numerals & Crystal Markers', 'Polished Gold-Tone Bezel',
                'Two-Tone Silver & Gold Multi-Link Stainless Steel', '#B8924A', 100000, 0, 0, 12, 0,
                '/assets/watch-gold-front.jpg',
                json_encode([
                    ['id' => 'gold-1', 'src' => '/assets/watch-gold-front.jpg', 'label' => '01 · Studio Front', 'alt' => 'Noir & Gold Studio Front'],
                    ['id' => 'gold-2', 'src' => '/assets/watch-gold-macro.png', 'label' => '02 · Dial Macro', 'alt' => 'Noir & Gold Dial Macro'],
                    ['id' => 'gold-3', 'src' => '/assets/watch-gold-assembled.jpg', 'label' => '03 · Three-Quarter Profile', 'alt' => 'Noir & Gold Three-Quarter'],
                ]),
                json_encode([
                    ['label' => 'Case Diameter', 'value' => '41 mm'],
                    ['label' => 'Case Material', 'value' => 'Stainless Steel (Two-Tone)'],
                    ['label' => 'Crystal', 'value' => 'Hardened Mineral Glass'],
                    ['label' => 'Water Resistance', 'value' => '30M (3 ATM)'],
                    ['label' => 'Complication', 'value' => 'Day-Date Aperture'],
                    ['label' => 'Bracelet', 'value' => 'Multi-Link Stainless Steel'],
                ]),
                json_encode(['Matte black dial with gold Roman numerals', 'Crystal-set hour indices', 'Two-tone multi-link steel bracelet']),
                'Specifications are based on current catalog documentation.'
            ],
            [
                'midnight-blue-sunburst', 'midnight-blue-sunburst', '02', 'Midnight Blue Sunburst',
                'Date Aperture · Brushed Steel',
                'Radial midnight-blue dial paired with polished silver-tone steel.',
                'Designed around a deep midnight-blue sunburst dial, this edition pairs faceted silver-tone markers at the cardinal hours with dot indices, a framed date window at 3 o’clock, and a multi-link stainless steel bracelet.',
                'Deep Midnight Blue Sunburst', 'Polished Silver-Tone Bezel',
                'Silver-Tone Multi-Link Stainless Steel', '#3A5E9C', 100000, 0, 0, 14, 0,
                '/assets/watch-blue-travertine.jpg',
                json_encode([
                    ['id' => 'blue-1', 'src' => '/assets/watch-blue-travertine.jpg', 'label' => '01 · Studio Front', 'alt' => 'Midnight Blue Studio Front'],
                    ['id' => 'blue-2', 'src' => '/assets/watch-blue-macro.png', 'label' => '02 · Dial Macro', 'alt' => 'Midnight Blue Dial Macro'],
                    ['id' => 'blue-3', 'src' => '/assets/watch-blue-angle.jpg', 'label' => '03 · Three-Quarter Profile', 'alt' => 'Midnight Blue Three-Quarter'],
                ]),
                json_encode([
                    ['label' => 'Case Diameter', 'value' => '41 mm'],
                    ['label' => 'Case Material', 'value' => 'Brushed & Polished Steel'],
                    ['label' => 'Crystal', 'value' => 'Hardened Mineral Glass'],
                    ['label' => 'Water Resistance', 'value' => '30M (3 ATM)'],
                    ['label' => 'Complication', 'value' => 'Framed Date Aperture'],
                    ['label' => 'Bracelet', 'value' => 'Multi-Link Stainless Steel'],
                ]),
                json_encode(['Radial midnight-blue sunburst dial', 'Faceted silver-tone cardinal markers', 'Framed date window at 3 o’clock']),
                'Specifications are based on current catalog documentation.'
            ],
            [
                'burgundy-plum-sunburst', 'burgundy-plum-sunburst', '03', 'Burgundy Sunburst',
                'Date Aperture · Brushed Steel',
                'Rich plum-burgundy sunburst dial framed in polished steel.',
                'A study in warm tonal depth, the Burgundy Sunburst edition catches ambient light across its plum-red radial dial, accented by faceted silver cardinal markers, a framed date aperture at 3 o’clock, and a multi-link steel bracelet.',
                'Deep Burgundy-Plum Sunburst', 'Polished Silver-Tone Bezel',
                'Silver-Tone Multi-Link Stainless Steel', '#8E3E5D', 100000, 0, 0, 9, 0,
                '/assets/watch-burgundy-front.jpg',
                json_encode([
                    ['id' => 'burg-1', 'src' => '/assets/watch-burgundy-front.jpg', 'label' => '01 · Studio Front', 'alt' => 'Burgundy Studio Front'],
                    ['id' => 'burg-2', 'src' => '/assets/watch-burgundy-macro.png', 'label' => '02 · Dial Macro', 'alt' => 'Burgundy Dial Macro'],
                    ['id' => 'burg-3', 'src' => '/assets/watch-burgundy-studio.jpg', 'label' => '03 · Studio Profile', 'alt' => 'Burgundy Studio Profile'],
                ]),
                json_encode([
                    ['label' => 'Case Diameter', 'value' => '41 mm'],
                    ['label' => 'Case Material', 'value' => 'Brushed & Polished Steel'],
                    ['label' => 'Crystal', 'value' => 'Hardened Mineral Glass'],
                    ['label' => 'Water Resistance', 'value' => '30M (3 ATM)'],
                    ['label' => 'Complication', 'value' => 'Framed Date Aperture'],
                    ['label' => 'Bracelet', 'value' => 'Multi-Link Stainless Steel'],
                ]),
                json_encode(['Deep burgundy-plum sunburst dial', 'Faceted silver-tone hour markers', 'Polished steel bezel & bracelet']),
                'Specifications are based on current catalog documentation.'
            ],
        ];
        $stmt = $pdo->prepare("INSERT IGNORE INTO products (id, slug, edition_index, name, subtitle, tagline, editorial_story, dial_color, bezel_finish, bracelet_finish, accent_hex, price_paise, discount_paise, is_demo_price, stock_qty, is_archived, primary_image, gallery_json, specs_json, macro_highlights_json, spec_disclaimer) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
        foreach ($seed as $row) {
            $stmt->execute($row);
        }
    }
}
