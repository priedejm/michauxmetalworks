<?php
/**
 * Visitor numbers for the admin Overview, read from cPanel's AWStats data files:
 *   ~/tmp/awstats/awstatsMMYYYY.<domain>.txt       (http)
 *   ~/tmp/awstats/ssl/awstatsMMYYYY.<domain>.txt   (https)
 * Only the GENERAL section is read (TotalVisits, TotalUnique, LastUpdate).
 * AWStats already leaves out robots. It updates about once a day.
 *
 * The domain comes from disk, never from the request: the data file whose domain
 * equals this site's folder name (or starts with it followed by "."), "www." and
 * "-ssl" ignored. Set 'stats_domain' => 'example.com' in this site's cms-config
 * file to choose it by hand (e.g. when the site lives in public_html).
 *
 * Returns {available:false} when nothing can be read. Never returns a path.
 */
require __DIR__ . '/_lib.php';
require __DIR__ . '/_auth.php';

require_method('GET');
require_admin();

function stats_home(): ?string
{
    $candidates = [];
    if (function_exists('posix_getpwuid') && function_exists('posix_geteuid')) {
        $pw = @posix_getpwuid(posix_geteuid());
        if (is_array($pw) && !empty($pw['dir'])) $candidates[] = $pw['dir'];
    }
    $env = getenv('HOME');
    if (is_string($env) && $env !== '') $candidates[] = $env;
    $candidates[] = dirname(web_root());
    foreach ($candidates as $c) {
        if (@is_dir($c . '/tmp/awstats')) return $c;
    }
    return null;
}

function stats_norm_domain(string $d): string
{
    $d = strtolower($d);
    if (substr($d, 0, 4) === 'www.') $d = substr($d, 4);
    if (substr($d, -4) === '-ssl') $d = substr($d, 0, -4);
    return $d;
}

/** Data folders (http, https) that exist. */
function stats_dirs(string $home): array
{
    $out = [];
    foreach (['/tmp/awstats', '/tmp/awstats/ssl'] as $sub) {
        $d = @realpath($home . $sub);
        if ($d !== false && @is_dir($d)) $out[] = $d;
    }
    return $out;
}

/** Every [normalised domain => true] that has a data file in these folders. */
function stats_domains(array $dirs): array
{
    $found = [];
    foreach ($dirs as $dir) {
        foreach (@scandir($dir) ?: [] as $f) {
            if (preg_match('/^awstats\d{6}\.([A-Za-z0-9.-]{1,253})\.txt$/', $f, $m)) $found[stats_norm_domain($m[1])] = true;
        }
    }
    return $found;
}

function stats_pick_domain(array $found): ?string
{
    $override = cms_config()['stats_domain'] ?? '';
    if (is_string($override) && $override !== '') {
        $o = stats_norm_domain(trim($override));
        return preg_match('/^[a-z0-9.-]{1,253}$/', $o) ? $o : null;
    }
    $folder = stats_norm_domain(basename(web_root()));
    if (isset($found[$folder])) return $folder;
    $matches = array_values(array_filter(array_keys($found), function ($d) use ($folder) {
        return strpos($d, $folder . '.') === 0;
    }));
    sort($matches);
    return $matches[0] ?? null;
}

/** GENERAL section of one data file: [visits, visitors, lastUpdate] or null. */
function stats_read_file(string $path): ?array
{
    $fh = @fopen($path, 'rb');
    if ($fh === false) return null;
    $in = false;
    $vals = [];
    $lines = 0;
    while (($line = fgets($fh, 4096)) !== false && $lines++ < 5000) {
        $line = trim($line);
        if (!$in) {
            if (strpos($line, 'BEGIN_GENERAL') === 0) $in = true;
            continue;
        }
        if (strpos($line, 'END_GENERAL') === 0) break;
        $parts = preg_split('/\s+/', $line);
        if (count($parts) >= 2) $vals[$parts[0]] = $parts[1];
    }
    fclose($fh);
    if (!$in) return null;
    return [
        (int)($vals['TotalVisits'] ?? 0),
        (int)($vals['TotalUnique'] ?? 0),
        preg_match('/^\d{14}$/', $vals['LastUpdate'] ?? '') ? $vals['LastUpdate'] : '',
    ];
}

/** Totals for one month across http + https (and www./-ssl variants). */
function stats_month(array $dirs, string $domain, string $mmyyyy, string &$updated): ?array
{
    $visits = 0;
    $visitors = 0;
    $any = false;
    foreach ($dirs as $dir) {
        foreach (@scandir($dir) ?: [] as $f) {
            if (!preg_match('/^awstats' . $mmyyyy . '\.([A-Za-z0-9.-]{1,253})\.txt$/', $f, $m)) continue;
            if (stats_norm_domain($m[1]) !== $domain) continue;
            $path = $dir . DIRECTORY_SEPARATOR . $f;
            $real = @realpath($path);
            if ($real === false || dirname($real) !== $dir || !is_file($real)) continue;
            $r = stats_read_file($real);
            if ($r === null) continue;
            $any = true;
            $visits += $r[0];
            $visitors += $r[1];
            if ($r[2] > $updated) $updated = $r[2];
        }
    }
    return $any ? ['visits' => $visits, 'visitors' => $visitors] : null;
}

$home = stats_home();
$dirs = $home ? stats_dirs($home) : [];
$domain = $dirs ? stats_pick_domain(stats_domains($dirs)) : null;
if ($domain === null) ok(['available' => false]);

$now = new DateTime('first day of this month');
$last = (clone $now)->modify('-1 month');
$updated = '';
$thisMonth = stats_month($dirs, $domain, $now->format('mY'), $updated);
$lastMonth = stats_month($dirs, $domain, $last->format('mY'), $updated);
if ($thisMonth === null && $lastMonth === null) ok(['available' => false]);

$empty = ['visits' => 0, 'visitors' => 0];
$u = $updated !== ''
    ? sprintf('%s-%s-%sT%s:%s:%s', substr($updated, 0, 4), substr($updated, 4, 2), substr($updated, 6, 2), substr($updated, 8, 2), substr($updated, 10, 2), substr($updated, 12, 2))
    : null;
ok([
    'available' => true,
    'thisMonth' => $thisMonth ?? $empty,
    'lastMonth' => $lastMonth ?? $empty,
    'updated' => $u,
]);
