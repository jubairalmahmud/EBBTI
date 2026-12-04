<?php
declare(strict_types=1);

require_once __DIR__ . '/auth_helper.php';

send_security_headers();

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_GET['action'] ?? '');

if ($method === 'GET' && $action === 'status') {
    $count = (int)$pdo->query('SELECT COUNT(*) FROM admin_accounts')->fetchColumn();
    $current = get_authenticated_admin($pdo);
    json_response([
        'ok' => true,
        'hasAdmin' => $count > 0,
        'currentAdmin' => $current,
    ]);
}

if ($method !== 'POST') {
    json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
}

$body = read_json_body();
if ($action === '') {
    $action = (string)($body['action'] ?? '');
}

if ($action === 'setup') {
    $email = strtolower(clamp_str((string)($body['email'] ?? ''), 160));
    $password = (string)($body['password'] ?? '');
    $displayName = clamp_str((string)($body['displayName'] ?? 'EBBTI Super Admin'), 120, 'EBBTI Super Admin');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['ok' => false, 'error' => 'Valid email address is required.'], 400);
    }
    if (strlen($password) < 6) {
        json_response(['ok' => false, 'error' => 'Password must be at least 6 characters.'], 400);
    }

    try {
        $pdo->beginTransaction();
        $count = (int)$pdo->query('SELECT COUNT(*) FROM admin_accounts FOR UPDATE')->fetchColumn();
        if ($count > 0) {
            $pdo->rollBack();
            json_response(['ok' => false, 'error' => 'Initial admin account has already been claimed. Please sign in.'], 409);
        }

        $uid = 'admin-' . bin2hex(random_bytes(8));
        $hash = password_hash($password, PASSWORD_DEFAULT);

        $stmt = $pdo->prepare(
            'INSERT INTO admin_accounts (uid, email, display_name, role, assigned_division, active, password_hash)
             VALUES (?, ?, ?, ?, ?, 1, ?)'
        );
        $stmt->execute([$uid, $email, $displayName, 'super_admin', 'all', $hash]);

        $token = create_admin_session($pdo, $uid);
        $pdo->commit();

        $accStmt = $pdo->prepare('SELECT * FROM admin_accounts WHERE uid = ? LIMIT 1');
        $accStmt->execute([$uid]);
        $row = $accStmt->fetch();

        json_response([
            'ok' => true,
            'token' => $token,
            'admin' => $row ? format_admin_user($row) : null,
        ], 201);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('EBBTI setup error: ' . $e->getMessage());
        json_response(['ok' => false, 'error' => 'Failed to initialize admin account.'], 500);
    }
}

if ($action === 'login') {
    $email = strtolower(clamp_str((string)($body['email'] ?? ''), 160));
    $password = (string)($body['password'] ?? '');

    if ($email === '' || $password === '') {
        json_response(['ok' => false, 'error' => 'Email and password are required.'], 400);
    }

    $stmt = $pdo->prepare('SELECT * FROM admin_accounts WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $row = $stmt->fetch();

    if (!$row || !password_verify($password, (string)$row['password_hash'])) {
        json_response(['ok' => false, 'error' => 'Invalid email or password.'], 401);
    }
    if ((int)$row['active'] !== 1) {
        json_response(['ok' => false, 'error' => 'Your admin account is currently disabled.'], 403);
    }

    $token = create_admin_session($pdo, (string)$row['uid']);
    json_response([
        'ok' => true,
        'token' => $token,
        'admin' => format_admin_user($row),
    ]);
}

if ($action === 'logout') {
    $token = extract_bearer_token();
    if ($token !== null) {
        $stmt = $pdo->prepare('DELETE FROM admin_sessions WHERE token_hash = ?');
        $stmt->execute([hash('sha256', $token)]);
    }
    json_response(['ok' => true]);
}

if ($action === 'change_password') {
    $admin = require_admin($pdo);
    $currentPassword = (string)($body['currentPassword'] ?? '');
    $newPassword = (string)($body['newPassword'] ?? '');

    if (strlen($newPassword) < 6) {
        json_response(['ok' => false, 'error' => 'New password must be at least 6 characters.'], 400);
    }

    $stmt = $pdo->prepare('SELECT password_hash FROM admin_accounts WHERE uid = ? LIMIT 1');
    $stmt->execute([$admin['uid']]);
    $row = $stmt->fetch();

    if (!$row || !password_verify($currentPassword, (string)$row['password_hash'])) {
        json_response(['ok' => false, 'error' => 'Current password is incorrect.'], 403);
    }

    $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
    $upd = $pdo->prepare('UPDATE admin_accounts SET password_hash = ? WHERE uid = ?');
    $upd->execute([$newHash, $admin['uid']]);

    json_response(['ok' => true]);
}

json_response(['ok' => false, 'error' => 'Unsupported auth action.'], 400);
