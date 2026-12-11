<?php
require_once __DIR__ . '/_db.php';

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

$pdo->exec("
    CREATE TABLE IF NOT EXISTS blogs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(160) UNIQUE NOT NULL,
        title VARCHAR(255) NOT NULL,
        excerpt TEXT NOT NULL,
        content LONGTEXT NOT NULL,
        cover_image VARCHAR(512) NOT NULL DEFAULT '',
        seo_title VARCHAR(255) NOT NULL DEFAULT '',
        seo_description TEXT NOT NULL DEFAULT '',
        seo_keywords VARCHAR(512) NOT NULL DEFAULT '',
        is_published TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

if ($method === 'GET') {
    $includeAll = ($_GET['all'] ?? '') === '1' && is_admin_authenticated();
    $sql = $includeAll
        ? "SELECT * FROM blogs ORDER BY id DESC"
        : "SELECT * FROM blogs WHERE is_published = 1 ORDER BY id DESC";
    $rows = $pdo->query($sql)->fetchAll();
    send_json(200, [
        'blogs' => array_map(fn($r) => [
            'id' => (int)$r['id'],
            'slug' => $r['slug'],
            'title' => $r['title'],
            'excerpt' => $r['excerpt'],
            'content' => $r['content'],
            'coverImage' => $r['cover_image'],
            'seoTitle' => $r['seo_title'],
            'seoDescription' => $r['seo_description'],
            'seoKeywords' => $r['seo_keywords'],
            'isPublished' => (bool)$r['is_published'],
            'createdAt' => $r['created_at'],
        ], $rows),
    ]);
}

if (!is_admin_authenticated()) {
    send_json(401, ['error' => 'Unauthorized']);
}

if ($method === 'POST') {
    $b = read_json();
    $title = trim((string)($b['title'] ?? ''));
    if (!$title) send_json(400, ['error' => 'Blog title is required.']);
    $slug = trim((string)($b['slug'] ?? ''));
    if (!$slug) {
        $slug = strtolower(trim(preg_replace('/[^a-z0-9]+/i', '-', $title), '-')) . '-' . substr(bin2hex(random_bytes(2)), 0, 4);
    }
    $stmt = $pdo->prepare("INSERT INTO blogs (slug, title, excerpt, content, cover_image, seo_title, seo_description, seo_keywords, is_published) VALUES (?,?,?,?,?,?,?,?,?)");
    $stmt->execute([
        $slug,
        $title,
        trim((string)($b['excerpt'] ?? '')),
        trim((string)($b['content'] ?? '')),
        trim((string)($b['coverImage'] ?? '')),
        trim((string)($b['seoTitle'] ?? $title)),
        trim((string)($b['seoDescription'] ?? '')),
        trim((string)($b['seoKeywords'] ?? '')),
        isset($b['isPublished']) ? ($b['isPublished'] ? 1 : 0) : 1,
    ]);
    send_json(201, ['ok' => true, 'id' => (int)$pdo->lastInsertId(), 'slug' => $slug]);
}

if ($method === 'PATCH') {
    $b = read_json();
    $id = (int)($b['id'] ?? 0);
    if ($id <= 0) send_json(400, ['error' => 'Blog id is required.']);
    $stmt = $pdo->prepare("
        UPDATE blogs SET
            title = COALESCE(?, title),
            excerpt = COALESCE(?, excerpt),
            content = COALESCE(?, content),
            cover_image = COALESCE(?, cover_image),
            seo_title = COALESCE(?, seo_title),
            seo_description = COALESCE(?, seo_description),
            seo_keywords = COALESCE(?, seo_keywords),
            is_published = COALESCE(?, is_published)
        WHERE id = ?
    ");
    $stmt->execute([
        $b['title'] ?? null,
        $b['excerpt'] ?? null,
        $b['content'] ?? null,
        $b['coverImage'] ?? null,
        $b['seoTitle'] ?? null,
        $b['seoDescription'] ?? null,
        $b['seoKeywords'] ?? null,
        isset($b['isPublished']) ? ($b['isPublished'] ? 1 : 0) : null,
        $id,
    ]);
    send_json(200, ['ok' => true]);
}

if ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    if ($id <= 0) send_json(400, ['error' => 'Blog id is required.']);
    $stmt = $pdo->prepare("DELETE FROM blogs WHERE id = ?");
    $stmt->execute([$id]);
    send_json(200, ['deleted' => true]);
}

send_json(405, ['error' => 'Method Not Allowed']);
