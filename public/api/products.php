<?php
require_once __DIR__ . '/_db.php';

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function map_product(array $r): array {
    return [
        'id' => $r['id'],
        'slug' => $r['slug'],
        'index' => $r['edition_index'],
        'name' => $r['name'],
        'subtitle' => $r['subtitle'],
        'tagline' => $r['tagline'],
        'editorialStory' => $r['editorial_story'],
        'dialColor' => $r['dial_color'],
        'bezelFinish' => $r['bezel_finish'],
        'braceletFinish' => $r['bracelet_finish'],
        'accentHex' => $r['accent_hex'],
        'pricePaise' => (int)$r['price_paise'],
        'discountPaise' => (int)$r['discount_paise'],
        'isDemoPrice' => (bool)$r['is_demo_price'],
        'stockQty' => (int)$r['stock_qty'],
        'isArchived' => (bool)$r['is_archived'],
        'image' => $r['primary_image'],
        'gallery' => json_decode($r['gallery_json'], true) ?: [],
        'specs' => json_decode($r['specs_json'], true) ?: [],
        'macroHighlights' => json_decode($r['macro_highlights_json'], true) ?: [],
        'specDisclaimer' => $r['spec_disclaimer'],
        'seoTitle' => $r['seo_title'] ?? '',
        'seoDescription' => $r['seo_description'] ?? '',
        'seoKeywords' => $r['seo_keywords'] ?? '',
    ];
}

if ($method === 'GET') {
    $includeArchived = ($_GET['includeArchived'] ?? '') === '1';
    $sql = $includeArchived
        ? "SELECT * FROM products ORDER BY edition_index ASC"
        : "SELECT * FROM products WHERE is_archived = 0 ORDER BY edition_index ASC";
    $rows = $pdo->query($sql)->fetchAll();
    send_json(200, ['products' => array_map('map_product', $rows)]);
}

if ($method === 'POST' || $method === 'PATCH') {
    if (!is_admin_authenticated()) {
        send_json(401, ['error' => 'Unauthorized']);
    }
    try {
        $pdo->exec("ALTER TABLE products ADD COLUMN IF NOT EXISTS seo_title VARCHAR(255) NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS seo_description TEXT NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS seo_keywords VARCHAR(512) NOT NULL DEFAULT ''");
    } catch (Throwable $e) {}
    $b = read_json();
    $id = trim((string)($b['id'] ?? ''));
    if ($method === 'POST' && !$id) {
        $id = 'poedagar-' . bin2hex(random_bytes(4));
    }
    if (!$id) {
        send_json(400, ['error' => 'Product id is required.']);
    }

    $existing = $pdo->prepare("SELECT * FROM products WHERE id = ? LIMIT 1");
    $existing->execute([$id]);
    $cur = $existing->fetch();

    if ($method === 'PATCH' && !$cur) {
        send_json(404, ['error' => 'Product not found.']);
    }

    $name = (string)($b['name'] ?? ($cur['name'] ?? 'New Edition'));
    $slug = (string)($b['slug'] ?? ($cur['slug'] ?? strtolower(preg_replace('/[^a-z0-9]+/i', '-', $name)) . '-' . substr($id, -4)));
    $editionIndex = (string)($b['index'] ?? ($cur['edition_index'] ?? '04'));

    $stmt = $pdo->prepare("
        INSERT INTO products (
            id, slug, edition_index, name, subtitle, tagline, editorial_story,
            dial_color, bezel_finish, bracelet_finish, accent_hex,
            price_paise, discount_paise, is_demo_price, stock_qty, is_archived,
            primary_image, gallery_json, specs_json, macro_highlights_json, spec_disclaimer, seo_title, seo_description, seo_keywords
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ON DUPLICATE KEY UPDATE
            name=VALUES(name), subtitle=VALUES(subtitle), tagline=VALUES(tagline),
            editorial_story=VALUES(editorial_story), dial_color=VALUES(dial_color),
            bezel_finish=VALUES(bezel_finish), bracelet_finish=VALUES(bracelet_finish),
            accent_hex=VALUES(accent_hex), price_paise=VALUES(price_paise),
            discount_paise=VALUES(discount_paise), is_demo_price=VALUES(is_demo_price),
            stock_qty=VALUES(stock_qty), is_archived=VALUES(is_archived),
            primary_image=VALUES(primary_image), gallery_json=VALUES(gallery_json),
            specs_json=VALUES(specs_json),
            seo_title=VALUES(seo_title), seo_description=VALUES(seo_description), seo_keywords=VALUES(seo_keywords)
    ");

    $stmt->execute([
        $id,
        $slug,
        $editionIndex,
        $name,
        (string)($b['subtitle'] ?? ($cur['subtitle'] ?? '')),
        (string)($b['tagline'] ?? ($cur['tagline'] ?? '')),
        (string)($b['editorialStory'] ?? ($cur['editorial_story'] ?? '')),
        (string)($b['dialColor'] ?? ($cur['dial_color'] ?? '')),
        (string)($b['bezelFinish'] ?? ($cur['bezel_finish'] ?? '')),
        (string)($b['braceletFinish'] ?? ($cur['bracelet_finish'] ?? '')),
        (string)($b['accentHex'] ?? ($cur['accent_hex'] ?? '#B8924A')),
        isset($b['pricePaise']) ? max(0, (int)$b['pricePaise']) : (int)($cur['price_paise'] ?? 100000),
        isset($b['discountPaise']) ? max(0, (int)$b['discountPaise']) : (int)($cur['discount_paise'] ?? 0),
        0,
        isset($b['stockQty']) ? max(0, (int)$b['stockQty']) : (int)($cur['stock_qty'] ?? 10),
        isset($b['isArchived']) ? ($b['isArchived'] ? 1 : 0) : (int)($cur['is_archived'] ?? 0),
        (string)($b['image'] ?? ($cur['primary_image'] ?? '/assets/watch-gold-front.jpg')),
        isset($b['gallery']) ? json_encode($b['gallery']) : ($cur['gallery_json'] ?? '[]'),
        isset($b['specs']) ? json_encode($b['specs']) : ($cur['specs_json'] ?? '[]'),
        $cur['macro_highlights_json'] ?? '[]',
        $cur['spec_disclaimer'] ?? 'Specifications are based on current catalog documentation.',
        trim((string)($b['seoTitle'] ?? ($cur['seo_title'] ?? ''))),
        trim((string)($b['seoDescription'] ?? ($cur['seo_description'] ?? ''))),
        trim((string)($b['seoKeywords'] ?? ($cur['seo_keywords'] ?? ''))),
    ]);

    $saved = $pdo->prepare("SELECT * FROM products WHERE id = ? LIMIT 1");
    $saved->execute([$id]);
    send_json($method === 'POST' ? 201 : 200, ['product' => map_product($saved->fetch())]);
}

send_json(405, ['error' => 'Method Not Allowed']);
