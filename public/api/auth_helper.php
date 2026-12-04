<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

function extract_bearer_token(): ?string {
    $header = '';
    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $header = (string)$_SERVER['HTTP_AUTHORIZATION'];
    } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $header = (string)$_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        if (is_array($headers)) {
            foreach ($headers as $k => $v) {
                if (strtolower((string)$k) === 'authorization') {
                    $header = (string)$v;
                    break;
                }
            }
        }
    }

    if (preg_match('/^Bearer\s+([A-Za-z0-9._-]{32,128})$/i', trim($header), $m)) {
        return $m[1];
    }
    return null;
}

function format_admin_user(array $row): array {
    return [
        'uid' => (string)$row['uid'],
        'email' => (string)$row['email'],
        'displayName' => (string)$row['display_name'],
        'role' => (string)$row['role'],
        'assignedDivision' => (string)$row['assigned_division'],
        'active' => ((int)$row['active']) === 1,
        'createdAt' => (string)($row['created_at'] ?? ''),
        'updatedAt' => (string)($row['updated_at'] ?? ''),
    ];
}

function get_authenticated_admin(PDO $pdo): ?array {
    $token = extract_bearer_token();
    if ($token === null) {
        return null;
    }
    $tokenHash = hash('sha256', $token);

    $stmt = $pdo->prepare(
        'SELECT a.* FROM admin_sessions s
         INNER JOIN admin_accounts a ON a.uid = s.uid
         WHERE s.token_hash = ? AND s.expires_at > NOW() AND a.active = 1
         LIMIT 1'
    );
    $stmt->execute([$tokenHash]);
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }
    return format_admin_user($row);
}

function require_admin(PDO $pdo): array {
    $admin = get_authenticated_admin($pdo);
    if ($admin === null) {
        json_response(['ok' => false, 'error' => 'Authentication required.'], 401);
    }
    return $admin;
}

function require_super_admin(PDO $pdo): array {
    $admin = require_admin($pdo);
    if (($admin['role'] ?? '') !== 'super_admin') {
        json_response(['ok' => false, 'error' => 'Super Admin privileges required.'], 403);
    }
    return $admin;
}

function create_admin_session(PDO $pdo, string $uid): string {
    // Prune expired sessions opportunistically
    $pdo->exec('DELETE FROM admin_sessions WHERE expires_at <= NOW()');

    $rawToken = bin2hex(random_bytes(32));
    $tokenHash = hash('sha256', $rawToken);
    $expiresAt = gmdate('Y-m-d H:i:s', time() + 86400); // 24 hours

    $stmt = $pdo->prepare(
        'INSERT INTO admin_sessions (token_hash, uid, expires_at) VALUES (?, ?, ?)'
    );
    $stmt->execute([$tokenHash, $uid, $expiresAt]);

    return $rawToken;
}
