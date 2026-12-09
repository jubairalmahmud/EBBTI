<?php
declare(strict_types=1);

require_once __DIR__ . '/auth_helper.php';

send_security_headers();

$pdo = get_pdo();
require_super_admin($pdo);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
}

$category = isset($_POST['category']) ? strtolower(trim((string)$_POST['category'])) : 'leadership';
$categoryConfig = [
    'leadership' => [
        'subdir' => 'leadership',
        'prefix' => 'leader-',
        'allowIco' => false,
        'isVideo' => false,
        'maxBytes' => 2 * 1024 * 1024,
        'maxLabel' => '2 MB',
    ],
    'logo' => [
        'subdir' => 'branding',
        'prefix' => 'logo-',
        'allowIco' => false,
        'isVideo' => false,
        'maxBytes' => 2 * 1024 * 1024,
        'maxLabel' => '2 MB',
    ],
    'favicon' => [
        'subdir' => 'branding',
        'prefix' => 'favicon-',
        'allowIco' => true,
        'isVideo' => false,
        'maxBytes' => 2 * 1024 * 1024,
        'maxLabel' => '2 MB',
    ],
    'video' => [
        'subdir' => 'videos',
        'prefix' => 'video-',
        'allowIco' => false,
        'isVideo' => true,
        'maxBytes' => 50 * 1024 * 1024,
        'maxLabel' => '50 MB',
    ],
];
if (!isset($categoryConfig[$category])) {
    json_response(['ok' => false, 'error' => 'Invalid upload category.'], 400);
}
$cfg = $categoryConfig[$category];

$fileField = isset($_FILES['photo']) ? 'photo' : (isset($_FILES['file']) ? 'file' : '');
if ($fileField === '' || !is_array($_FILES[$fileField])) {
    json_response(['ok' => false, 'error' => 'No upload file received (check server post_max_size limit).'], 400);
}

$file = $_FILES[$fileField];
$errorCode = (int)($file['error'] ?? UPLOAD_ERR_NO_FILE);
if ($errorCode !== UPLOAD_ERR_OK) {
    if ($errorCode === UPLOAD_ERR_INI_SIZE || $errorCode === UPLOAD_ERR_FORM_SIZE) {
        $phpMax = ini_get('upload_max_filesize') ?: $cfg['maxLabel'];
        json_response(['ok' => false, 'error' => 'File exceeds upload limit (server PHP upload_max_filesize: ' . $phpMax . ').'], 400);
    }
    json_response(['ok' => false, 'error' => 'File upload failed on server.'], 400);
}

$tmpPath = (string)($file['tmp_name'] ?? '');
$sizeBytes = (int)($file['size'] ?? 0);
$maxBytes = (int)$cfg['maxBytes'];
if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
    json_response(['ok' => false, 'error' => 'Invalid upload source.'], 400);
}
if ($sizeBytes <= 0 || $sizeBytes > $maxBytes) {
    json_response(['ok' => false, 'error' => 'File size must be between 1 byte and ' . $cfg['maxLabel'] . '.'], 400);
}

$mime = '';
if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    if ($finfo !== false) {
        $detected = finfo_file($finfo, $tmpPath);
        finfo_close($finfo);
        if (is_string($detected)) {
            $mime = strtolower(trim($detected));
        }
    }
}

$ext = '';
if ($cfg['isVideo']) {
    $allowedVideoMimes = [
        'video/mp4' => 'mp4',
        'video/webm' => 'webm',
    ];
    if (!isset($allowedVideoMimes[$mime])) {
        json_response(['ok' => false, 'error' => 'Only MP4 and WebM video files are allowed.'], 400);
    }
    $ext = $allowedVideoMimes[$mime];
} else {
    $isValidIco = false;
    if ($cfg['allowIco'] && ($mime === 'image/x-icon' || $mime === 'image/vnd.microsoft.icon' || $mime === '')) {
        $fp = @fopen($tmpPath, 'rb');
        $header = $fp ? @fread($fp, 6) : false;
        if ($fp) {
            @fclose($fp);
        }
        if (is_string($header) && strlen($header) >= 6 && substr($header, 0, 4) === "\x00\x00\x01\x00" && $sizeBytes >= 22) {
            $isValidIco = true;
            $mime = 'image/x-icon';
        }
    }

    $allowedMimes = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];
    if ($cfg['allowIco']) {
        $allowedMimes['image/x-icon'] = 'ico';
        $allowedMimes['image/vnd.microsoft.icon'] = 'ico';
    }

    if (!$isValidIco) {
        $imgInfo = @getimagesize($tmpPath);
        if ($imgInfo === false || empty($imgInfo[0]) || empty($imgInfo[1])) {
            json_response(['ok' => false, 'error' => 'Uploaded file is not a valid image.'], 400);
        }
        if ($mime === '' && isset($imgInfo['mime'])) {
            $mime = strtolower(trim((string)$imgInfo['mime']));
        }
    }

    if (!isset($allowedMimes[$mime])) {
        $allowedLabel = $cfg['allowIco']
            ? 'Only PNG, ICO, JPG, and WebP files are allowed.'
            : 'Only JPG, PNG, and WebP images are allowed.';
        json_response(['ok' => false, 'error' => $allowedLabel], 400);
    }
    $ext = $allowedMimes[$mime];
}

$uploadsRoot = dirname(__DIR__) . '/uploads';
$targetDir = $uploadsRoot . '/' . $cfg['subdir'];

if (!is_dir($targetDir) && !@mkdir($targetDir, 0755, true) && !is_dir($targetDir)) {
    json_response(['ok' => false, 'error' => 'Could not initialize uploads directory on server.'], 500);
}

$htaccessPath = $uploadsRoot . '/.htaccess';
if (!is_file($htaccessPath)) {
    $htaccessBody = "Options -Indexes\n"
        . "<FilesMatch \"\\.(php|phtml|php[0-9]|phar|pl|py|jsp|asp|sh|cgi)$\">\n"
        . "  <IfModule mod_authz_core.c>\n"
        . "    Require all denied\n"
        . "  </IfModule>\n"
        . "  <IfModule !mod_authz_core.c>\n"
        . "    Order allow,deny\n"
        . "    Deny from all\n"
        . "  </IfModule>\n"
        . "</FilesMatch>\n";
    @file_put_contents($htaccessPath, $htaccessBody);
}

$filename = $cfg['prefix'] . bin2hex(random_bytes(8)) . '.' . $ext;
$destPath = $targetDir . '/' . $filename;

if (!@move_uploaded_file($tmpPath, $destPath)) {
    json_response(['ok' => false, 'error' => 'Failed to save uploaded file on server.'], 500);
}
@chmod($destPath, 0644);

json_response([
    'ok' => true,
    'url' => '/uploads/' . $cfg['subdir'] . '/' . $filename,
]);
