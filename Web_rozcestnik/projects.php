<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$eventsRoot = __DIR__ . DIRECTORY_SEPARATOR . 'Akce';
$projects = [];

function song_detail(int $songCount): string
{
    $lastTwo = $songCount % 100;
    $last = $songCount % 10;
    if ($songCount === 1) {
        return '1 skladba';
    }
    if (($lastTwo < 12 || $lastTwo > 14) && $last >= 2 && $last <= 4) {
        return $songCount . ' skladby';
    }
    return $songCount . ' skladeb';
}

if (is_dir($eventsRoot)) {
    foreach (new DirectoryIterator($eventsRoot) as $entry) {
        if ($entry->isDot() || !$entry->isDir() || substr($entry->getFilename(), 0, 1) === '.') {
            continue;
        }

        $folder = $entry->getFilename();
        $folderPath = $entry->getPathname();
        $entryFile = is_file($folderPath . DIRECTORY_SEPARATOR . 'index.html')
            ? 'index.html'
            : (is_file($folderPath . DIRECTORY_SEPARATOR . 'index.php') ? 'index.php' : null);
        if ($entryFile === null) {
            continue;
        }

        $detail = 'Otevrit Band Review';
        $metadataPath = $folderPath . DIRECTORY_SEPARATOR . 'data.json';
        if (is_file($metadataPath)) {
            $metadata = json_decode((string) file_get_contents($metadataPath), true);
            if (is_array($metadata) && isset($metadata['songs']) && is_array($metadata['songs'])) {
                $detail = song_detail(count($metadata['songs']));
            }
        }

        $projects[] = [
            'name' => $folder,
            'detail' => $detail,
            'url' => './Akce/' . rawurlencode($folder) . '/' . $entryFile,
        ];
    }
}

usort($projects, static function (array $a, array $b): int {
    return strnatcasecmp($a['name'], $b['name']);
});
echo json_encode(['projects' => $projects], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
