<?php
require_once __DIR__ . '/_db.php';

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$id = trim((string)($_GET['id'] ?? ''));

if ($method === 'GET') {
    if (!$id) send_json(400, ['error' => 'Image id is required.']);
    $stmt = $pdo->prepare("SELECT mime_type, data FROM product_images WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) send_json(404, ['error' => 'Image not found.']);
    header('Content-Type: ' . $row['mime_type']);
    header('Cache-Control: public, max-age=31536000, immutable');
    echo $row['data'];
    exit;
}

if ($method === 'POST') {
    if (!is_admin_authenticated()) send_json(401, ['error' => 'Unauthorized']);
    $b = read_json();
    $mime = strtolower(trim((string)($b['mimeType'] ?? '')));
    $b64 = trim((string)($b['dataBase64'] ?? ''));
    if (!in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
        send_json(400, ['error' => 'Unsupported image type. Allowed: JPEG, PNG, WebP.']);
    }
    $bin = base64_decode($b64, true);
    if ($bin === false || strlen($bin) === 0 || strlen($bin) > 2 * 1024 * 1024) {
        send_json(400, ['error' => 'Image size must be between 1 byte and 2 MB.']);
    }
    $newId = 'img_' . bin2hex(random_bytes(8));
    $stmt = $pdo->prepare("INSERT INTO product_images (id, mime_type, data) VALUES (?, ?, ?)");
    $stmt->execute([$newId, $mime, $bin]);
    send_json(201, ['id' => $newId, 'url' => '/api/images?id=' . $newId]);
}

if ($method === 'DELETE') {
    if (!is_admin_authenticated()) send_json(401, ['error' => 'Unauthorized']);
    if (!$id) send_json(400, ['error' => 'Image id is required.']);
    $stmt = $pdo->prepare("DELETE FROM product_images WHERE id = ?");
    $stmt->execute([$id]);
    send_json(200, ['deleted' => true, 'id' => $id]);
}

send_json(405, ['error' => 'Method Not Allowed']);
