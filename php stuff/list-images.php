<?php
// list-images.php - List uploaded images only with custom ordering support
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

try {
    $category = $_GET['category'] ?? 'gallery';
    $images = [];
    
    // Load newly uploaded images from /assets/uploaded/{category}/
    $uploadDir = __DIR__ . "/assets/uploaded/$category/";
    
    if (is_dir($uploadDir)) {
        $files = scandir($uploadDir);
        
        foreach ($files as $file) {
            if ($file === '.' || $file === '..') continue;
            
            $filePath = $uploadDir . $file;
            if (!is_file($filePath)) continue;
            
            // Check if it's an image
            $imageInfo = @getimagesize($filePath);
            if ($imageInfo === false) continue;
            
            $webPath = "/assets/uploaded/$category/$file";
            $fullUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://') 
                     . $_SERVER['HTTP_HOST'] . $webPath;
            
            $images[] = [
                'id' => 'uploaded_' . $file,
                'name' => $file,
                'originalName' => $file,
                'url' => $fullUrl,
                'path' => $webPath,
                'size' => filesize($filePath),
                'type' => $imageInfo['mime'],
                'width' => $imageInfo[0],
                'height' => $imageInfo[1],
                'category' => $category,
                'source' => 'uploaded',
                'lastModified' => date('c', filemtime($filePath)),
                'canDelete' => true
            ];
        }
    }
    
    // Load custom order if it exists
    $orderFile = __DIR__ . "/{$category}-order.json";
    $customOrder = [];
    
    if (file_exists($orderFile)) {
        $orderData = json_decode(file_get_contents($orderFile), true);
        if ($orderData && isset($orderData['order']) && is_array($orderData['order'])) {
            $customOrder = $orderData['order'];
        }
    }
    
    // Apply custom ordering if it exists
    if (!empty($customOrder)) {
        $orderedImages = [];
        $imageById = [];
        
        // Create lookup array
        foreach ($images as $image) {
            $imageById[$image['id']] = $image;
        }
        
        // Add images in custom order
        foreach ($customOrder as $imageId) {
            if (isset($imageById[$imageId])) {
                $orderedImages[] = $imageById[$imageId];
                unset($imageById[$imageId]);
            }
        }
        
        // Add any remaining images that weren't in the custom order
        foreach ($imageById as $image) {
            $orderedImages[] = $image;
        }
        
        $images = $orderedImages;
    } else {
        // Default ordering: newest first
        usort($images, function($a, $b) {
            return strtotime($b['lastModified']) - strtotime($a['lastModified']);
        });
    }
    
    echo json_encode([
        'success' => true,
        'images' => $images,
        'count' => count($images),
        'category' => $category,
        'hasCustomOrder' => !empty($customOrder),
        'debug' => [
            'uploadDir' => $uploadDir,
            'uploadDirExists' => is_dir($uploadDir),
            'filesFound' => count($files ?? [])
        ]
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'debug' => [
            'errorLine' => $e->getLine(),
            'errorFile' => $e->getFile(),
            'category' => $category ?? 'unknown'
        ]
    ]);
}
?>