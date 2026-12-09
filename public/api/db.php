<?php
declare(strict_types=1);

function send_security_headers(): void {
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store, no-cache, must-revalidate');

    $configPath = __DIR__ . '/config.php';
    if (is_file($configPath)) {
        $cfg = require $configPath;
        $allowedRaw = is_array($cfg) ? (string)($cfg['allowed_origins'] ?? '') : '';
        if ($allowedRaw !== '' && isset($_SERVER['HTTP_ORIGIN'])) {
            $origin = trim((string)$_SERVER['HTTP_ORIGIN']);
            $allowedList = array_filter(array_map('trim', explode(',', $allowedRaw)));
            if (in_array($origin, $allowedList, true)) {
                header('Access-Control-Allow-Origin: ' . $origin);
                header('Vary: Origin');
                header('Access-Control-Allow-Headers: Content-Type, Authorization');
                header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
            }
        }
    }

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function json_response(array $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json_body(): array {
    $raw = file_get_contents('php://input');
    if (!is_string($raw) || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        json_response(['ok' => false, 'error' => 'Invalid JSON request body.'], 400);
    }
    return $decoded;
}

function clamp_str(?string $value, int $maxLen, string $fallback = ''): string {
    $str = trim((string)($value ?? $fallback));
    if ($str === '') {
        return $fallback;
    }
    if (function_exists('mb_substr')) {
        return mb_substr($str, 0, $maxLen, 'UTF-8');
    }
    return substr($str, 0, $maxLen);
}

function sanitize_id(?string $raw, string $prefix = 'item'): string {
    $cleaned = strtolower(trim((string)$raw));
    $cleaned = preg_replace('/[^a-z0-9_-]+/', '-', $cleaned) ?? '';
    $cleaned = trim($cleaned, '-');
    if ($cleaned === '') {
        return $prefix . '-' . bin2hex(random_bytes(4));
    }
    return substr($cleaned, 0, 120);
}

function sanitize_url(?string $raw, string $fallback = ''): string {
    $url = trim((string)$raw);
    if ($url === '') {
        return $fallback;
    }
    if (substr($url, 0, 1) === '/') {
        return substr($url, 0, 400);
    }
    $parts = parse_url($url);
    $scheme = isset($parts['scheme']) ? strtolower($parts['scheme']) : '';
    if ($scheme === 'https' || $scheme === 'http') {
        return substr($url, 0, 400);
    }
    return $fallback;
}

function get_pdo(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $configPath = __DIR__ . '/config.php';
    if (!is_file($configPath)) {
        json_response([
            'ok' => false,
            'unconfigured' => true,
            'error' => 'Database configuration missing (api/config.php).',
        ], 503);
    }

    $cfg = require $configPath;
    if (
        !is_array($cfg) ||
        empty($cfg['db_name']) ||
        empty($cfg['db_user']) ||
        !isset($cfg['db_pass']) ||
        $cfg['db_pass'] === ''
    ) {
        json_response([
            'ok' => false,
            'unconfigured' => true,
            'error' => 'Database password not yet set in api/config.php.',
        ], 503);
    }

    $host = (string)($cfg['db_host'] ?? 'localhost');
    $port = (int)($cfg['db_port'] ?? 3306);
    $name = (string)$cfg['db_name'];
    $user = (string)$cfg['db_user'];
    $pass = (string)($cfg['db_pass'] ?? '');

    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $host, $port, $name);

    try {
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        error_log('EBBTI MySQL connection failed: ' . $e->getMessage());
        json_response([
            'ok' => false,
            'unconfigured' => true,
            'error' => 'Unable to connect to MySQL database. Verify api/config.php credentials.',
        ], 503);
    }

    ensure_schema_initialized($pdo);
    return $pdo;
}

function ensure_schema_initialized(PDO $pdo): void {
    static $checked = false;
    if ($checked) {
        return;
    }
    $checked = true;

    try {
        $stmt = $pdo->query("SHOW TABLES LIKE 'cms_settings'");
        if ($stmt && $stmt->fetchColumn() !== false) {
            $vidStmt = $pdo->query("SHOW TABLES LIKE 'cms_videos'");
            if (!$vidStmt || $vidStmt->fetchColumn() === false) {
                $pdo->exec(
                    "CREATE TABLE IF NOT EXISTS `cms_videos` (
                      `id` VARCHAR(120) NOT NULL PRIMARY KEY,
                      `source_type` VARCHAR(24) NOT NULL DEFAULT 'youtube',
                      `sort_order` INT NOT NULL DEFAULT 1,
                      `published` TINYINT(1) NOT NULL DEFAULT 1,
                      `payload` LONGTEXT NOT NULL,
                      `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                      INDEX `idx_videos_pub_order` (`published`, `sort_order`)
                    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
                );
            }
            return;
        }
    } catch (Throwable $e) {
        // Proceed to run schema DDL statements individually
    }

    $schemaFile = __DIR__ . '/schema.sql';
    if (!is_file($schemaFile)) {
        return;
    }
    $sql = file_get_contents($schemaFile);
    if (!is_string($sql)) {
        return;
    }
    $statements = array_filter(array_map('trim', explode(';', $sql)));
    foreach ($statements as $statement) {
        $clean = preg_replace('/^--.*$/m', '', $statement);
        if (trim((string)$clean) !== '') {
            $pdo->exec((string)$clean);
        }
    }
}
