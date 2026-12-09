<?php
declare(strict_types=1);

require_once __DIR__ . '/auth_helper.php';

send_security_headers();

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function fetch_collection_items(PDO $pdo, string $table, bool $includeHidden): array {
    $allowedTables = [
        'cms_slides',
        'cms_products',
        'cms_hubs',
        'cms_leadership',
        'cms_certifications',
        'cms_videos',
    ];
    if (!in_array($table, $allowedTables, true)) {
        return [];
    }
    $sql = $includeHidden
        ? "SELECT id, payload, sort_order, published FROM `{$table}` ORDER BY sort_order ASC, id ASC"
        : "SELECT id, payload, sort_order, published FROM `{$table}` WHERE published = 1 ORDER BY sort_order ASC, id ASC";
    $rows = $pdo->query($sql)->fetchAll();
    $items = [];
    foreach ($rows as $row) {
        $decoded = json_decode((string)$row['payload'], true);
        if (is_array($decoded)) {
            $decoded['id'] = (string)$row['id'];
            $decoded['sortOrder'] = (int)$row['sort_order'];
            $decoded['published'] = ((int)$row['published']) === 1;
            $items[] = $decoded;
        }
    }
    return $items;
}

function sanitize_settings_payload(array $raw): array {
    $kpis = [];
    if (isset($raw['kpis']) && is_array($raw['kpis'])) {
        foreach (array_slice($raw['kpis'], 0, 4) as $k) {
            if (!is_array($k)) continue;
            $kpis[] = [
                'value' => clamp_str((string)($k['value'] ?? '0'), 60, '0'),
                'labelEn' => clamp_str((string)($k['labelEn'] ?? 'Metric'), 120, 'Metric'),
                'labelBn' => clamp_str((string)($k['labelBn'] ?? 'তথ্য'), 160, 'তথ্য'),
            ];
        }
    }

    return [
        'id' => 'main',
        'brandFull' => clamp_str((string)($raw['brandFull'] ?? ''), 140),
        'brandShort' => clamp_str((string)($raw['brandShort'] ?? ''), 24),
        'logoUrl' => sanitize_url((string)($raw['logoUrl'] ?? ''), ''),
        'faviconUrl' => sanitize_url((string)($raw['faviconUrl'] ?? ''), ''),
        'motto' => clamp_str((string)($raw['motto'] ?? ''), 160),
        'website' => clamp_str((string)($raw['website'] ?? ''), 120),
        'email' => clamp_str((string)($raw['email'] ?? ''), 120),
        'phone' => clamp_str((string)($raw['phone'] ?? ''), 40),
        'address' => clamp_str((string)($raw['address'] ?? ''), 240),
        'profilePdfUrl' => sanitize_url((string)($raw['profilePdfUrl'] ?? ''), ''),
        'headlineEn' => clamp_str((string)($raw['headlineEn'] ?? ''), 180),
        'headlineBn' => clamp_str((string)($raw['headlineBn'] ?? ''), 240),
        'subheadlineEn' => clamp_str((string)($raw['subheadlineEn'] ?? ''), 500),
        'subheadlineBn' => clamp_str((string)($raw['subheadlineBn'] ?? ''), 600),
        'kpis' => $kpis,
        'isPublic' => true,
    ];
}

function extract_youtube_id(string $raw): string {
    $input = trim($raw);
    if ($input === '') {
        return '';
    }
    if (preg_match('/^[A-Za-z0-9_-]{11}$/', $input)) {
        return $input;
    }
    $parts = parse_url($input);
    if (!is_array($parts) || empty($parts['host'])) {
        return '';
    }
    $host = strtolower((string)$parts['host']);
    $path = isset($parts['path']) ? trim((string)$parts['path'], '/') : '';
    $candidate = '';
    if ($host === 'youtu.be' || $host === 'www.youtu.be') {
        $segs = explode('/', $path);
        $candidate = $segs[0] ?? '';
    } elseif (in_array($host, [
        'youtube.com',
        'www.youtube.com',
        'm.youtube.com',
        'youtube-nocookie.com',
        'www.youtube-nocookie.com',
    ], true)) {
        if ($path === 'watch' && !empty($parts['query'])) {
            parse_str((string)$parts['query'], $query);
            $candidate = isset($query['v']) ? (string)$query['v'] : '';
        } else {
            $segs = explode('/', $path);
            if (count($segs) >= 2 && in_array($segs[0], ['embed', 'shorts', 'live', 'v'], true)) {
                $candidate = $segs[1];
            }
        }
    }
    return preg_match('/^[A-Za-z0-9_-]{11}$/', $candidate) ? $candidate : '';
}

function upsert_cms_item(PDO $pdo, string $collection, array $item): array {
    $id = sanitize_id((string)($item['id'] ?? ''), $collection);
    $sortOrder = max(0, min(1000, (int)($item['sortOrder'] ?? 1)));
    $published = array_key_exists('published', $item) ? ((bool)$item['published'] ? 1 : 0) : 1;

    if (isset($item['image'])) {
        $fallbackImg = ($collection === 'leadership')
            ? ''
            : '/src/assets/images/hero_solar_grid_1795359858233.jpg';
        $item['image'] = sanitize_url((string)$item['image'], $fallbackImg);
    }
    if ($collection === 'videos') {
        $sourceType = (($item['sourceType'] ?? '') === 'upload') ? 'upload' : 'youtube';
        $item['sourceType'] = $sourceType;
        if ($sourceType === 'youtube') {
            $ytId = extract_youtube_id((string)($item['youtubeId'] ?? $item['url'] ?? ''));
            if ($ytId === '') {
                json_response(['ok' => false, 'error' => 'Valid YouTube video URL or 11-character video ID is required.'], 400);
            }
            $item['youtubeId'] = $ytId;
            $item['url'] = 'https://www.youtube.com/watch?v=' . $ytId;
            $customThumb = sanitize_url((string)($item['thumbnailUrl'] ?? ''), '');
            $item['thumbnailUrl'] = $customThumb !== '' ? $customThumb : ('https://i.ytimg.com/vi/' . $ytId . '/hqdefault.jpg');
        } else {
            $videoUrl = sanitize_url((string)($item['url'] ?? ''), '');
            if ($videoUrl === '') {
                json_response(['ok' => false, 'error' => 'Uploaded video URL is required.'], 400);
            }
            $item['youtubeId'] = '';
            $item['url'] = $videoUrl;
            $item['thumbnailUrl'] = sanitize_url((string)($item['thumbnailUrl'] ?? ''), '');
        }
        $item['division'] = clamp_str((string)($item['division'] ?? 'corporate'), 64, 'corporate');
        $item['duration'] = clamp_str((string)($item['duration'] ?? ''), 24, '');
    }
    $item['id'] = $id;
    $item['sortOrder'] = $sortOrder;
    $item['published'] = $published === 1;

    $json = json_encode($item, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    switch ($collection) {
        case 'slides':
            $division = clamp_str((string)($item['division'] ?? 'solar-epc'), 64, 'solar-epc');
            $stmt = $pdo->prepare(
                'INSERT INTO cms_slides (id, division, sort_order, published, payload)
                 VALUES (?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE division = VALUES(division), sort_order = VALUES(sort_order), published = VALUES(published), payload = VALUES(payload)'
            );
            $stmt->execute([$id, $division, $sortOrder, $published, $json]);
            break;

        case 'products':
            $sku = sanitize_id((string)($item['sku'] ?? $id), 'SKU');
            $division = clamp_str((string)($item['division'] ?? 'solar-epc'), 64, 'solar-epc');
            $category = clamp_str((string)($item['category'] ?? 'solar'), 64, 'solar');
            $stmt = $pdo->prepare(
                'INSERT INTO cms_products (id, sku, division, category, sort_order, published, payload)
                 VALUES (?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE sku = VALUES(sku), division = VALUES(division), category = VALUES(category), sort_order = VALUES(sort_order), published = VALUES(published), payload = VALUES(payload)'
            );
            $stmt->execute([$id, $sku, $division, $category, $sortOrder, $published, $json]);
            break;

        case 'hubs':
            $region = clamp_str((string)($item['region'] ?? 'south-asia'), 64, 'south-asia');
            $stmt = $pdo->prepare(
                'INSERT INTO cms_hubs (id, region, sort_order, published, payload)
                 VALUES (?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE region = VALUES(region), sort_order = VALUES(sort_order), published = VALUES(published), payload = VALUES(payload)'
            );
            $stmt->execute([$id, $region, $sortOrder, $published, $json]);
            break;

        case 'leadership':
            $stmt = $pdo->prepare(
                'INSERT INTO cms_leadership (id, sort_order, published, payload)
                 VALUES (?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order), published = VALUES(published), payload = VALUES(payload)'
            );
            $stmt->execute([$id, $sortOrder, $published, $json]);
            break;

        case 'certifications':
            $stmt = $pdo->prepare(
                'INSERT INTO cms_certifications (id, sort_order, published, payload)
                 VALUES (?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order), published = VALUES(published), payload = VALUES(payload)'
            );
            $stmt->execute([$id, $sortOrder, $published, $json]);
            break;

        case 'videos':
            $sourceType = clamp_str((string)($item['sourceType'] ?? 'youtube'), 24, 'youtube');
            $stmt = $pdo->prepare(
                'INSERT INTO cms_videos (id, source_type, sort_order, published, payload)
                 VALUES (?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE source_type = VALUES(source_type), sort_order = VALUES(sort_order), published = VALUES(published), payload = VALUES(payload)'
            );
            $stmt->execute([$id, $sourceType, $sortOrder, $published, $json]);
            break;

        default:
            json_response(['ok' => false, 'error' => 'Invalid collection name.'], 400);
    }

    return $item;
}

if ($method === 'GET') {
    $admin = get_authenticated_admin($pdo);
    $includeHidden = $admin !== null;

    $settingsRow = $pdo->query("SELECT payload FROM cms_settings WHERE id = 'main' LIMIT 1")->fetch();
    $settings = $settingsRow ? json_decode((string)$settingsRow['payload'], true) : null;

    $slides = fetch_collection_items($pdo, 'cms_slides', $includeHidden);
    $products = fetch_collection_items($pdo, 'cms_products', $includeHidden);
    $hubs = fetch_collection_items($pdo, 'cms_hubs', $includeHidden);
    $leadership = fetch_collection_items($pdo, 'cms_leadership', $includeHidden);
    $certifications = fetch_collection_items($pdo, 'cms_certifications', $includeHidden);
    $videos = fetch_collection_items($pdo, 'cms_videos', $includeHidden);

    $seeded = is_array($settings) || count($products) > 0 || count($slides) > 0;

    json_response([
        'ok' => true,
        'seeded' => $seeded,
        'settings' => is_array($settings) ? $settings : null,
        'slides' => $slides,
        'products' => $products,
        'hubs' => $hubs,
        'leadership' => $leadership,
        'certifications' => $certifications,
        'videos' => $videos,
    ]);
}

if ($method !== 'POST') {
    json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
}

$admin = require_admin($pdo);
$body = read_json_body();
$action = (string)($body['action'] ?? '');

if ($action === 'save_settings') {
    if ($admin['role'] !== 'super_admin') {
        json_response(['ok' => false, 'error' => 'Super Admin privileges required.'], 403);
    }
    $rawSettings = is_array($body['settings'] ?? null) ? $body['settings'] : [];
    $clean = sanitize_settings_payload($rawSettings);
    $json = json_encode($clean, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    $stmt = $pdo->prepare(
        "INSERT INTO cms_settings (id, payload) VALUES ('main', ?)
         ON DUPLICATE KEY UPDATE payload = VALUES(payload)"
    );
    $stmt->execute([$json]);

    json_response(['ok' => true, 'settings' => $clean]);
}

if ($action === 'save_item') {
    $collection = (string)($body['collection'] ?? '');
    $item = is_array($body['item'] ?? null) ? $body['item'] : [];
    $isSuper = $admin['role'] === 'super_admin';

    if (!$isSuper) {
        if ($collection === 'products') {
            $itemDiv = (string)($item['division'] ?? '');
            if ($admin['assignedDivision'] !== 'all' && $itemDiv !== $admin['assignedDivision']) {
                json_response(['ok' => false, 'error' => 'You can only edit products in your assigned vertical.'], 403);
            }
        } elseif ($collection !== 'slides') {
            json_response(['ok' => false, 'error' => 'Super Admin privileges required for this collection.'], 403);
        }
    }

    $saved = upsert_cms_item($pdo, $collection, $item);
    json_response(['ok' => true, 'item' => $saved]);
}

if ($action === 'delete_item') {
    $collection = (string)($body['collection'] ?? '');
    $id = sanitize_id((string)($body['id'] ?? ''), '');
    $isSuper = $admin['role'] === 'super_admin';

    $tableMap = [
        'slides' => 'cms_slides',
        'products' => 'cms_products',
        'hubs' => 'cms_hubs',
        'leadership' => 'cms_leadership',
        'certifications' => 'cms_certifications',
        'videos' => 'cms_videos',
    ];
    if (!isset($tableMap[$collection])) {
        json_response(['ok' => false, 'error' => 'Invalid collection name.'], 400);
    }

    if (!$isSuper) {
        if ($collection !== 'products') {
            json_response(['ok' => false, 'error' => 'Super Admin privileges required to delete items here.'], 403);
        }
        $checkStmt = $pdo->prepare('SELECT division FROM cms_products WHERE id = ? LIMIT 1');
        $checkStmt->execute([$id]);
        $row = $checkStmt->fetch();
        if ($row && $admin['assignedDivision'] !== 'all' && $row['division'] !== $admin['assignedDivision']) {
            json_response(['ok' => false, 'error' => 'Cannot delete product outside your assigned vertical.'], 403);
        }
    }

    $table = $tableMap[$collection];
    $del = $pdo->prepare("DELETE FROM `{$table}` WHERE id = ?");
    $del->execute([$id]);

    json_response(['ok' => true]);
}

if ($action === 'seed' || $action === 'import_backup') {
    if ($admin['role'] !== 'super_admin') {
        json_response(['ok' => false, 'error' => 'Super Admin privileges required.'], 403);
    }

    $cms = is_array($body['cms'] ?? null) ? $body['cms'] : [];
    $replace = (bool)($body['replace'] ?? false);

    try {
        $pdo->beginTransaction();

        if ($replace) {
            $pdo->exec('DELETE FROM cms_slides');
            $pdo->exec('DELETE FROM cms_products');
            $pdo->exec('DELETE FROM cms_hubs');
            $pdo->exec('DELETE FROM cms_leadership');
            $pdo->exec('DELETE FROM cms_certifications');
            $pdo->exec('DELETE FROM cms_videos');
        }

        if (isset($cms['settings']) && is_array($cms['settings'])) {
            $cleanSettings = sanitize_settings_payload($cms['settings']);
            $stmt = $pdo->prepare(
                "INSERT INTO cms_settings (id, payload) VALUES ('main', ?)
                 ON DUPLICATE KEY UPDATE payload = VALUES(payload)"
            );
            $stmt->execute([json_encode($cleanSettings, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
        }

        foreach (['slides', 'products', 'hubs', 'leadership', 'certifications', 'videos'] as $col) {
            if (isset($cms[$col]) && is_array($cms[$col])) {
                foreach ($cms[$col] as $entry) {
                    if (is_array($entry)) {
                        upsert_cms_item($pdo, $col, $entry);
                    }
                }
            }
        }

        if ($action === 'import_backup' && isset($body['inquiries']) && is_array($body['inquiries'])) {
            foreach ($body['inquiries'] as $inq) {
                if (!is_array($inq)) continue;
                $inqId = sanitize_id((string)($inq['id'] ?? $inq['ticketId'] ?? ''), 'ebbti-rfq');
                $ticketId = clamp_str((string)($inq['ticketId'] ?? $inqId), 80, $inqId);
                $source = clamp_str((string)($inq['source'] ?? 'contact-rfq'), 40, 'contact-rfq');
                $division = clamp_str((string)($inq['division'] ?? 'solar-epc'), 64, 'solar-epc');
                $status = in_array((string)($inq['status'] ?? 'new'), ['new', 'reviewing', 'quoted', 'closed'], true)
                    ? (string)$inq['status']
                    : 'new';
                $assignedEmail = clamp_str((string)($inq['assignedEmail'] ?? 'info@ebbti.com'), 160);
                $assignedOfficer = clamp_str((string)($inq['assignedOfficer'] ?? ''), 160);
                $inq['id'] = $inqId;
                $payloadJson = json_encode($inq, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

                $insStmt = $pdo->prepare(
                    'INSERT INTO inquiries (id, ticket_id, source, division, status, assigned_email, assigned_officer, payload)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                     ON DUPLICATE KEY UPDATE status = VALUES(status), assigned_email = VALUES(assigned_email), assigned_officer = VALUES(assigned_officer), payload = VALUES(payload)'
                );
                $insStmt->execute([$inqId, $ticketId, $source, $division, $status, $assignedEmail, $assignedOfficer, $payloadJson]);
            }
        }

        $pdo->commit();
        json_response(['ok' => true]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('EBBTI CMS batch error: ' . $e->getMessage());
        json_response(['ok' => false, 'error' => 'Failed to update CMS database.'], 500);
    }
}

json_response(['ok' => false, 'error' => 'Unsupported CMS action.'], 400);
