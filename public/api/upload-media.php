<?php
/**
 * POST multipart: slot=<slot id>, file0..fileN.
 * Images: jpg/png/webp/gif, verified with getimagesize() AND finfo.
 * Videos: mp4/webm, verified with finfo.
 * The kind is detected from the content; a kind the slot type doesn't take is rejected
 * (single/list: images, video/video-list: videos, gallery/pool: both).
 * Never SVG, never anything executable.
 * The saved extension comes from the detected type, not from the uploaded name.
 */
require __DIR__ . '/_lib.php';
require __DIR__ . '/_auth.php';

require_method('POST');

// When a request exceeds post_max_size PHP silently drops the whole body.
if (empty($_POST) && empty($_FILES) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    $lim = cms_upload_limit();
    fail('That upload is too large for the server' . ($lim ? ' (limit ' . ($lim >> 20) . 'MB)' : '') . '.', 413);
}

require_admin();

[$slot, $type] = safe_slot($_POST['slot'] ?? '');
$single = $type === 'single' || $type === 'video';

const IMAGE_TYPES = [
    IMAGETYPE_JPEG => ['image/jpeg', 'jpg'],
    IMAGETYPE_PNG => ['image/png', 'png'],
    IMAGETYPE_WEBP => ['image/webp', 'webp'],
    IMAGETYPE_GIF => ['image/gif', 'gif'],
];
// The admin converts iPhone .mov clips to MP4 in the browser before uploading.
const VIDEO_TYPES = [
    'video/mp4' => 'mp4',
    'video/webm' => 'webm',
];

$files = [];
foreach ($_FILES as $field => $f) {
    if (!preg_match('/^file\d{1,2}$/', (string)$field) || is_array($f['name'] ?? null)) continue;
    $files[] = $f;
}
if (!$files) fail('No file received.');
if ($single) $files = array_slice($files, 0, 1);
if (count($files) > 20) fail('Please upload at most 20 files at a time.');

$finfo = new finfo(FILEINFO_MIME_TYPE);
$saved = [];
$errors = [];

$accepts = slot_accepts($type);
$kindWords = $accepts === ['image']
    ? 'a JPG, PNG, WebP or GIF photo'
    : ($accepts === ['video'] ? 'an MP4 or WebM video' : 'a JPG, PNG, WebP or GIF photo, or an MP4 or WebM video');

foreach ($files as $f) {
    $orig = (string)($f['name'] ?? 'file');
    $label = substr(preg_replace('/[^A-Za-z0-9 ._()-]+/', '', basename($orig)), 0, 80) ?: 'File';
    $err = (int)($f['error'] ?? UPLOAD_ERR_NO_FILE);
    if ($err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE) {
        $errors[] = "$label is too large for the server (limit " . (cms_upload_limit() >> 20) . 'MB).';
        continue;
    }
    if ($err !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) {
        $errors[] = "$label didn't upload completely. Please try again.";
        continue;
    }
    // Refuse anything named like a script or page outright, even if its content is a valid image
    // (e.g. "x.php", "photo.php.jpg", "a.svg"), rather than quietly renaming it.
    if (preg_match('/\.(php\d?|phtml|phar|pht|pl|py|cgi|sh|svgz?|html?|xhtml|js)(\.|$)/i', $orig)) {
        $errors[] = "$label isn't $kindWords.";
        continue;
    }
    $tmp = $f['tmp_name'];
    $size = filesize($tmp);
    $mime = (string)$finfo->file($tmp);
    // The kind comes from the content only - never from the name or the browser's MIME type.
    $info = @getimagesize($tmp);
    $imgType = is_array($info) ? ($info[2] ?? null) : null;
    if ($info && isset(IMAGE_TYPES[$imgType]) && IMAGE_TYPES[$imgType][0] === $mime) {
        $detected = 'image';
    } elseif (isset(VIDEO_TYPES[$mime])) {
        $detected = 'video';
    } else {
        $errors[] = "$label isn't $kindWords.";
        continue;
    }
    if (!in_array($detected, $accepts, true)) {
        $errors[] = "$label isn't $kindWords.";
        continue;
    }

    if ($detected === 'video') {
        if ($size > CMS_VIDEO_MAX_BYTES) {
            $errors[] = "$label is over " . (CMS_VIDEO_MAX_BYTES >> 20) . 'MB.';
            continue;
        }
        $finalExt = VIDEO_TYPES[$mime];
    } else {
        $kind = $imgType;
        if ($size > CMS_IMAGE_MAX_BYTES) {
            $errors[] = "$label is over " . (CMS_IMAGE_MAX_BYTES >> 20) . 'MB.';
            continue;
        }
        if ($info[0] < 1 || $info[1] < 1 || $info[0] * $info[1] > 80000000) {
            $errors[] = "$label has unusable dimensions.";
            continue;
        }
        $finalExt = IMAGE_TYPES[$kind][1];
    }

    $base = preg_replace('/[^A-Za-z0-9-]+/', '-', pathinfo($orig, PATHINFO_FILENAME));
    $base = trim(substr((string)$base, 0, 60), '-');
    if ($base === '') $base = 'file';
    $name = time() . '_' . uniqid() . '_' . $base . '.' . $finalExt;
    $dir = slot_dir($slot, true);
    $dest = $dir . DIRECTORY_SEPARATOR . $name;
    if (!move_uploaded_file($tmp, $dest)) {
        error_log("[cms] move_uploaded_file failed for slot $slot");
        $errors[] = "$label couldn't be saved. Please try again.";
        continue;
    }
    @chmod($dest, 0644);
    $saved[] = ['url' => '/uploads/' . $slot . '/' . $name, 'name' => display_name($name), 'file' => $name];
}

// Single image / video areas keep only the newest upload.
if ($single && $saved) {
    $keep = $saved[0]['file'];
    $dir = slot_dir($slot, false);
    foreach (list_uploads($slot) as $u) {
        $file = substr($u['id'], strlen('uploaded_'));
        if ($file !== $keep) @unlink($dir . DIRECTORY_SEPARATOR . $file);
    }
}

$out = array_map(function ($s) {
    return ['url' => $s['url'], 'name' => $s['name']];
}, $saved);

if (!$out) fail($errors ? implode(' ', $errors) : 'Upload failed.', 400);
ok(['files' => $out] + ($errors ? ['errors' => $errors] : []));
