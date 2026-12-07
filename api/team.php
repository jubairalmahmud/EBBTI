<?php
declare(strict_types=1);

require_once __DIR__ . '/auth_helper.php';

send_security_headers();

$pdo = get_pdo();
$admin = require_super_admin($pdo);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stmt = $pdo->query(
        'SELECT uid, email, display_name, role, assigned_division, active, created_at, updated_at
         FROM admin_accounts
         ORDER BY created_at ASC'
    );
    $rows = $stmt->fetchAll();
    $accounts = array_map('format_admin_user', $rows);
    json_response(['ok' => true, 'admins' => $accounts]);
}

if ($method === 'POST') {
    $body = read_json_body();
    $email = strtolower(clamp_str((string)($body['email'] ?? ''), 160));
    $displayName = clamp_str((string)($body['displayName'] ?? ''), 120, 'Division Manager');
    $password = (string)($body['password'] ?? '');
    $role = ($body['role'] ?? '') === 'super_admin' ? 'super_admin' : 'division_manager';
    $assignedDivision = $role === 'super_admin'
        ? 'all'
        : clamp_str((string)($body['assignedDivision'] ?? 'solar-epc'), 64, 'solar-epc');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['ok' => false, 'error' => 'Valid email address is required.'], 400);
    }
    if (strlen($password) < 6) {
        json_response(['ok' => false, 'error' => 'Password must be at least 6 characters.'], 400);
    }

    $dup = $pdo->prepare('SELECT uid FROM admin_accounts WHERE email = ? LIMIT 1');
    $dup->execute([$email]);
    if ($dup->fetch()) {
        json_response(['ok' => false, 'error' => 'An account with this email already exists.'], 409);
    }

    $uid = 'admin-' . bin2hex(random_bytes(8));
    $hash = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare(
        'INSERT INTO admin_accounts (uid, email, display_name, role, assigned_division, active, password_hash)
         VALUES (?, ?, ?, ?, ?, 1, ?)'
    );
    $stmt->execute([$uid, $email, $displayName, $role, $assignedDivision, $hash]);

    $accStmt = $pdo->prepare(
        'SELECT uid, email, display_name, role, assigned_division, active, created_at, updated_at
         FROM admin_accounts WHERE uid = ? LIMIT 1'
    );
    $accStmt->execute([$uid]);
    $created = $accStmt->fetch();

    json_response([
        'ok' => true,
        'account' => $created ? format_admin_user($created) : null,
    ], 201);
}

if ($method === 'PATCH') {
    $body = read_json_body();
    $uid = clamp_str((string)($body['uid'] ?? ''), 80);
    if ($uid === '' || $uid === $admin['uid']) {
        json_response(['ok' => false, 'error' => 'Cannot modify current admin session status.'], 400);
    }

    $stmt = $pdo->prepare('SELECT active FROM admin_accounts WHERE uid = ? LIMIT 1');
    $stmt->execute([$uid]);
    $row = $stmt->fetch();
    if (!$row) {
        json_response(['ok' => false, 'error' => 'Account not found.'], 404);
    }

    $nextActive = ((int)$row['active']) === 1 ? 0 : 1;
    $upd = $pdo->prepare('UPDATE admin_accounts SET active = ? WHERE uid = ?');
    $upd->execute([$nextActive, $uid]);

    if ($nextActive === 0) {
        $delSess = $pdo->prepare('DELETE FROM admin_sessions WHERE uid = ?');
        $delSess->execute([$uid]);
    }

    json_response(['ok' => true, 'active' => $nextActive === 1]);
}

if ($method === 'DELETE') {
    $body = read_json_body();
    $uid = clamp_str((string)($_GET['uid'] ?? $body['uid'] ?? ''), 80);
    if ($uid === '' || $uid === $admin['uid']) {
        json_response(['ok' => false, 'error' => 'Cannot delete current admin account.'], 400);
    }

    $pdo->prepare('DELETE FROM admin_sessions WHERE uid = ?')->execute([$uid]);
    $pdo->prepare('DELETE FROM admin_accounts WHERE uid = ?')->execute([$uid]);

    json_response(['ok' => true]);
}

json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
