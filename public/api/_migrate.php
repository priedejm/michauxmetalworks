<?php
/**
 * One-time, copy-only import of the OLD admin's data (before the Content Studio):
 *
 *   assets/uploaded/<category>/        uploaded photos
 *   <category>-order.json              their custom order (web root)
 *   projects.json + assets/uploaded/project-<id>/
 *
 * It reproduces what the old get-website-images.php / get-gallery-images.php
 * served, so the live site looks the same after the switch. Nothing old is
 * modified or deleted. Runs only when old data exists, once (marker file), and
 * every copy has a deterministic name, so an interrupted run simply resumes.
 *
 * Called from get-site-data.php. Never outputs anything.
 */
if (!defined('CMS_OK')) exit;

/** The old admin's service categories, in the order of the service cards (DEFAULTS.home.services.items). */
const LEGACY_SERVICE_DIRS = [
    'service-heavy-equipment',
    'service-trailer-marine',
    'service-structural',
    'service-industrial',
    'service-furniture',
];

/** Must match DEFAULTS.home.services.items in src/content/defaults.ts (arrays are saved whole). */
function legacy_default_services(): array
{
    return [
        ['title' => 'MOBILE WELDING', 'bullets' => ['Heavy Equipment Repair', 'Farm Equipment Repairs', 'Dump Truck Bed Repairs'], 'photo' => 'static:equipmentRepair2', 'photoAlt' => 'Heavy Equipment'],
        ['title' => 'TRAILER & MARINE REPAIRS', 'bullets' => ['Trailer Fabrication and Repair', 'Boat Trailer Repairs'], 'photo' => 'static:dt2', 'photoAlt' => 'Trailer'],
        ['title' => 'FABRICATION SERVICES', 'bullets' => ['Architectural Metalwork', 'Custom Gate and Handrail Fabrication', 'Custom Awnings and Brackets', 'Historical Wrought Iron Restoration'], 'photo' => 'static:embed', 'photoAlt' => 'Structural'],
        ['title' => 'INDUSTRIAL & SPECIALTY REPAIRS', 'bullets' => ['Dumpster / Roll-Off Repairs', 'Rust Repair / Replacement', 'Oxygen Acetylene Cutting'], 'photo' => 'static:industrial', 'photoAlt' => 'Industrial'],
        ['title' => 'CUSTOM FURNITURE', 'bullets' => ['Handcrafted Steel & Wood Furniture', 'Custom Tables & Benches', 'Built-to-Spec Tables'], 'photo' => 'static:sideTable', 'photoAlt' => 'Custom Furniture'],
    ];
}

const LEGACY_IMAGE_EXT = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp', IMAGETYPE_GIF => 'gif'];

function legacy_marker(): string
{
    return data_dir() . DIRECTORY_SEPARATOR . '.migrated-legacy';
}

function legacy_present(): bool
{
    $root = web_root();
    return is_dir($root . '/assets/uploaded') || is_file($root . '/projects.json');
}

function maybe_migrate_legacy()
{
    if (!legacy_present() || is_file(legacy_marker())) return;
    with_lock('migrate', function () {
        if (is_file(legacy_marker())) return;
        try {
            migrate_legacy();
            @file_put_contents(legacy_marker(), date('c') . "\n");
        } catch (Throwable $e) {
            // Leave the marker unwritten: the next visit retries (copies are idempotent).
            error_log('[cms] legacy migration failed: ' . $e->getMessage());
        }
    });
}

/** Image files in a folder, in scandir order (what the old endpoints iterated). Absolute paths. */
function legacy_images(string $dir): array
{
    if (!is_dir($dir)) return [];
    $out = [];
    foreach (scandir($dir) ?: [] as $f) {
        if ($f === '.' || $f === '..') continue;
        $p = $dir . DIRECTORY_SEPARATOR . $f;
        if (!is_file($p)) continue;
        $info = @getimagesize($p);
        if ($info === false || !isset(LEGACY_IMAGE_EXT[$info[2]])) continue;
        $out[] = $p;
    }
    return $out;
}

/** Old get-website-images.php ordering: the category's custom order first, then the rest in scandir order. */
function legacy_ordered(string $category): array
{
    $files = legacy_images(web_root() . '/assets/uploaded/' . $category);
    $orderData = read_json_file(web_root() . DIRECTORY_SEPARATOR . $category . '-order.json', []);
    $order = is_array($orderData['order'] ?? null) ? $orderData['order'] : [];
    $byId = [];
    foreach ($files as $p) $byId['uploaded_' . basename($p)] = $p;
    $out = [];
    foreach ($order as $id) {
        if (is_string($id) && isset($byId[$id])) {
            $out[] = $byId[$id];
            unset($byId[$id]);
        }
    }
    return array_merge($out, array_values($byId));
}

/** Old get-gallery-images.php: uploads (custom order, the rest newest first), then the bundled photos found on disk. */
function legacy_gallery(): array
{
    $root = web_root();
    $uploads = legacy_images($root . '/assets/uploaded/gallery');
    $byNewest = function ($a, $b) {
        return filemtime($b) - filemtime($a);
    };
    usort($uploads, $byNewest);
    $orderData = read_json_file($root . DIRECTORY_SEPARATOR . 'gallery-order.json', []);
    $order = is_array($orderData['order'] ?? null) ? $orderData['order'] : [];
    if ($order) {
        $byId = [];
        foreach ($uploads as $p) $byId['uploaded_' . basename($p)] = $p;
        $ordered = [];
        foreach ($order as $id) {
            if (is_string($id) && isset($byId[$id])) {
                $ordered[] = $byId[$id];
                unset($byId[$id]);
            }
        }
        $rest = array_values($byId);
        usort($rest, $byNewest);
        $uploads = array_merge($ordered, $rest);
    }

    $statics = [];
    $folders = ['assets/CustomFabrication', 'assets/MobileWelding'];
    for ($i = 1; $i <= 5; $i++) $folders[] = "assets/Project$i";
    foreach ($folders as $folder) {
        $imgs = legacy_images($root . '/' . $folder);
        usort($imgs, function ($a, $b) {
            return strcmp(basename($a), basename($b));
        });
        $statics = array_merge($statics, $imgs);
    }
    foreach (['Embed.webp', 'industrial.webp', 'trailerRepair.webp', 'furniture.webp', 'painting.JPG', 'equipmentRepair.webp', 'equipmentRepair2.webp'] as $f) {
        $p = $root . '/assets/' . $f;
        if (is_file($p) && @getimagesize($p) !== false) $statics[] = $p;
    }
    return array_merge($uploads, $statics);
}

/**
 * Copy one old image into uploads/<slot>/ under a deterministic name (so a
 * re-run finds it instead of copying twice). Returns the stored file name or null.
 */
function legacy_copy(string $src, string $slot, int $index): ?string
{
    $info = @getimagesize($src);
    if ($info === false || !isset(LEGACY_IMAGE_EXT[$info[2]])) return null;
    $ext = LEGACY_IMAGE_EXT[$info[2]];
    $base = strtolower(preg_replace('/[^A-Za-z0-9-]+/', '-', pathinfo($src, PATHINFO_FILENAME)));
    $base = trim(substr($base, 0, 60), '-') ?: 'photo';
    $rel = substr(realpath($src) ?: $src, strlen(web_root()));
    $name = sprintf('%d_%s_%s.%s', 1600000000 + $index, substr(sha1($slot . '|' . $rel), 0, 13), $base, $ext);
    $dest = slot_dir($slot, true) . DIRECTORY_SEPARATOR . $name;
    if (!is_file($dest)) {
        $tmp = $dest . '.tmp-' . bin2hex(random_bytes(4));
        if (!@copy($src, $tmp) || !@rename($tmp, $dest)) {
            @unlink($tmp);
            throw new RuntimeException("copy failed for $slot");
        }
        @chmod($dest, 0644);
    }
    return $name;
}

/** Copy a list into a slot and write its order file (unless the admin already saved one). */
function legacy_fill_slot(string $slot, array $files, array $hideStatics)
{
    $ids = [];
    foreach (array_values($files) as $i => $src) {
        $name = legacy_copy($src, $slot, $i);
        if ($name !== null) $ids[] = 'uploaded_' . $name;
    }
    $file = order_file($slot);
    if (is_file($file)) return;
    with_lock('order-' . $slot, function () use ($file, $ids, $hideStatics) {
        if (!is_file($file)) atomic_write_json($file, ['order' => $ids, 'hidden' => $hideStatics]);
    });
}

function migrate_legacy()
{
    $root = web_root();
    $up = $root . '/assets/uploaded/';

    // Mobile Welding slideshow: the old site showed ONLY uploads (no bundled fallback),
    // so the bundled photos are hidden even when there were no uploads.
    $mw = legacy_ordered('mobile-welding-slideshow');
    legacy_fill_slot('mobile-welding', $mw, array_map(function ($n) {
        return 'static_mobileWelding' . $n;
    }, range(1, 5)));

    // Custom Fabrication: uploads replaced the bundled photos; with none, the bundled ones showed.
    $cf = legacy_ordered('custom-fabrication');
    if ($cf) {
        legacy_fill_slot('custom-fabrication', $cf, array_map(function ($n) {
            return 'static_customFab' . $n;
        }, range(1, 8)));
    }

    // Gallery: everything the old gallery page listed, in its order.
    $gal = legacy_gallery();
    if ($gal) legacy_fill_slot('gallery', $gal, []);

    // About profile photo: first old upload, else the old default photo if it is on the server.
    $about = legacy_images($up . 'about-page');
    if (!$about && is_file($root . '/assets/default-profile.jpg')) $about = [$root . '/assets/default-profile.jpg'];
    if ($about && !list_uploads('about-profile')) legacy_copy($about[0], 'about-profile', 0);

    // Text records with photos: service cards and projects (stored in content.json).
    $patch = [];

    $services = legacy_default_services();
    $any = false;
    foreach (LEGACY_SERVICE_DIRS as $i => $dir) {
        $imgs = legacy_images($up . $dir);
        if (!$imgs) continue;
        $name = legacy_copy($imgs[0], 'content', 100 + $i);
        if ($name === null) continue;
        $services[$i]['photo'] = '/uploads/content/' . rawurlencode($name);
        $any = true;
    }
    if ($any) $patch['services'] = ['items' => $services];

    if (is_file($root . '/projects.json')) {
        $list = read_json_file($root . '/projects.json', []);
        $items = [];
        $n = 0;
        foreach ($list as $p) {
            if (!is_array($p)) continue;
            $id = (string)($p['id'] ?? '');
            $photos = [];
            if ($id !== '' && preg_match('/^[A-Za-z0-9._-]{1,100}$/', $id)) {
                foreach (legacy_images($up . 'project-' . $id) as $src) {
                    $name = legacy_copy($src, 'content', 1000 + $n++);
                    if ($name !== null) $photos[] = '/uploads/content/' . rawurlencode($name);
                }
            }
            $items[] = [
                'title' => (string)($p['title'] ?? ''),
                'link' => (string)($p['instagramLink'] ?? ''),
                'photos' => $photos,
            ];
        }
        $patch['projects'] = ['items' => $items];
    } else {
        // Old admin present but no projects file: the old site showed no projects.
        $patch['projects'] = ['items' => []];
    }

    with_lock('content', function () use ($patch) {
        $file = data_dir() . DIRECTORY_SEPARATOR . 'content.json';
        $content = read_json_file($file, []);
        $home = is_array($content['home'] ?? null) ? $content['home'] : [];
        $changed = false;
        foreach ($patch as $key => $value) {
            if (isset($home[$key]['items'])) continue; // the admin already saved this list
            $home[$key] = (is_array($home[$key] ?? null) ? $home[$key] : []) + $value;
            $changed = true;
        }
        if ($changed) {
            $content['home'] = $home;
            atomic_write_json($file, $content);
        }
    });
}
