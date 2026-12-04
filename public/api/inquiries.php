<?php
declare(strict_types=1);

require_once __DIR__ . '/auth_helper.php';

send_security_headers();

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

const VALID_DIVISIONS = [
    'solar-epc',
    'ceylon-tea',
    'port-logistics',
    'garments-qc',
    'investment-advisory',
    'australian-visa',
];

const VALID_STATUSES = ['new', 'reviewing', 'quoted', 'closed'];

if ($method === 'POST') {
    $body = read_json_body();
    $division = (string)($body['division'] ?? '');
    if (!in_array($division, VALID_DIVISIONS, true)) {
        json_response(['ok' => false, 'error' => 'Invalid business division.'], 400);
    }

    $ticketId = sanitize_id((string)($body['ticketId'] ?? ''), 'ebbti-rfq');
    $ticketId = substr(strtoupper($ticketId), 0, 40);
    $source = in_array((string)($body['source'] ?? ''), ['contact-rfq', 'contact-meeting', 'vertical-hub'], true)
        ? (string)$body['source']
        : 'contact-rfq';

    $company = clamp_str((string)($body['company'] ?? ''), 160, 'Direct Client');
    $contactName = clamp_str((string)($body['contactName'] ?? ''), 120, 'Client');
    $email = clamp_str((string)($body['email'] ?? ''), 140);
    $phone = clamp_str((string)($body['phone'] ?? ''), 40);

    if ($contactName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['ok' => false, 'error' => 'Valid contact name and email are required.'], 400);
    }

    $assignedEmail = clamp_str((string)($body['assignedEmail'] ?? 'info@ebbti.com'), 140, 'info@ebbti.com');
    $assignedOfficer = clamp_str((string)($body['assignedOfficer'] ?? 'EBBTI Trade Desk'), 120);
    $now = gmdate('c');

    $item = [
        'id' => $ticketId,
        'ticketId' => $ticketId,
        'source' => $source,
        'division' => $division,
        'company' => $company,
        'contactName' => $contactName,
        'email' => $email,
        'phone' => $phone,
        'status' => 'new',
        'assignedEmail' => $assignedEmail,
        'assignedOfficer' => $assignedOfficer,
        'adminNotes' => '',
        'createdAt' => $now,
        'updatedAt' => $now,
    ];

    foreach (
        [
            'productId' => 128,
            'productName' => 200,
            'quantity' => 100,
            'incoterm' => 24,
            'destination' => 140,
            'meetingDate' => 40,
            'meetingFormat' => 80,
            'verticalDetails' => 600,
            'cvFileName' => 180,
            'notes' => 2000,
        ] as $field => $maxLen
    ) {
        if (!empty($body[$field])) {
            $item[$field] = clamp_str((string)$body[$field], $maxLen);
        }
    }
    if (isset($body['cvFileSizeKb']) && is_numeric($body['cvFileSizeKb'])) {
        $item['cvFileSizeKb'] = min(20480, max(0, (int)$body['cvFileSizeKb']));
    }

    $payloadJson = json_encode($item, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    $stmt = $pdo->prepare(
        'INSERT INTO inquiries (id, ticket_id, source, division, status, assigned_email, assigned_officer, payload)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE payload = VALUES(payload)'
    );
    $stmt->execute([
        $ticketId,
        $ticketId,
        $source,
        $division,
        'new',
        $assignedEmail,
        $assignedOfficer,
        $payloadJson,
    ]);

    json_response(['ok' => true, 'inquiry' => $item], 201);
}

if ($method === 'GET') {
    $admin = require_admin($pdo);
    $isSuper = $admin['role'] === 'super_admin' || $admin['assignedDivision'] === 'all';

    if ($isSuper) {
        $stmt = $pdo->query('SELECT payload FROM inquiries ORDER BY created_at DESC');
    } else {
        $stmt = $pdo->prepare(
            'SELECT payload FROM inquiries WHERE division = ? OR LOWER(assigned_email) = ? ORDER BY created_at DESC'
        );
        $stmt->execute([$admin['assignedDivision'], strtolower($admin['email'])]);
    }

    $list = [];
    foreach ($stmt->fetchAll() as $row) {
        $decoded = json_decode((string)$row['payload'], true);
        if (is_array($decoded)) {
            $list[] = $decoded;
        }
    }

    json_response(['ok' => true, 'inquiries' => $list]);
}

if ($method === 'PATCH') {
    $admin = require_admin($pdo);
    $body = read_json_body();
    $id = clamp_str((string)($_GET['id'] ?? $body['id'] ?? ''), 80);

    if ($id === '') {
        json_response(['ok' => false, 'error' => 'Inquiry ID is required.'], 400);
    }

    $stmt = $pdo->prepare('SELECT * FROM inquiries WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        json_response(['ok' => false, 'error' => 'Inquiry not found.'], 404);
    }

    $isSuper = $admin['role'] === 'super_admin' || $admin['assignedDivision'] === 'all';
    if (
        !$isSuper &&
        $row['division'] !== $admin['assignedDivision'] &&
        strtolower((string)$row['assigned_email']) !== strtolower($admin['email'])
    ) {
        json_response(['ok' => false, 'error' => 'Access denied for this vertical inquiry.'], 403);
    }

    $payload = json_decode((string)$row['payload'], true);
    if (!is_array($payload)) {
        $payload = ['id' => $id];
    }

    if (isset($body['status'])) {
        $status = (string)$body['status'];
        if (!in_array($status, VALID_STATUSES, true)) {
            json_response(['ok' => false, 'error' => 'Invalid inquiry status.'], 400);
        }
        $payload['status'] = $status;
    }
    if (array_key_exists('assignedOfficer', $body)) {
        $payload['assignedOfficer'] = clamp_str((string)$body['assignedOfficer'], 120);
    }
    if (array_key_exists('adminNotes', $body)) {
        $payload['adminNotes'] = clamp_str((string)$body['adminNotes'], 2000);
    }
    if ($admin['role'] === 'super_admin' && !empty($body['assignedEmail'])) {
        $payload['assignedEmail'] = strtolower(clamp_str((string)$body['assignedEmail'], 140));
    }

    $payload['updatedAt'] = gmdate('c');
    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    $upd = $pdo->prepare(
        'UPDATE inquiries SET status = ?, assigned_email = ?, assigned_officer = ?, payload = ? WHERE id = ?'
    );
    $upd->execute([
        (string)($payload['status'] ?? $row['status']),
        (string)($payload['assignedEmail'] ?? $row['assigned_email']),
        (string)($payload['assignedOfficer'] ?? $row['assigned_officer']),
        $json,
        $id,
    ]);

    json_response(['ok' => true, 'inquiry' => $payload]);
}

if ($method === 'DELETE') {
    require_super_admin($pdo);
    $body = read_json_body();
    $id = clamp_str((string)($_GET['id'] ?? $body['id'] ?? ''), 80);
    if ($id === '') {
        json_response(['ok' => false, 'error' => 'Inquiry ID is required.'], 400);
    }

    $del = $pdo->prepare('DELETE FROM inquiries WHERE id = ?');
    $del->execute([$id]);

    json_response(['ok' => true]);
}

json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
