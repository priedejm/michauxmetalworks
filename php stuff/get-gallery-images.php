<?php
// get-gallery-images.php - Get gallery images with proper ordering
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

function getImagesFromDirectory($dir, $webPath, $source = 'uploaded', $canDelete = true) {
    $images = [];
    
    if (is_dir($dir)) {
        $files = scandir($dir);
        
        foreach ($files as $file) {
            if ($file === '.' || $file === '..') continue;
            
            $filePath = $dir . $file;
            if (!is_file($filePath)) continue;
            
            // Check if it's an image
            $imageInfo = @getimagesize($filePath);
            if ($imageInfo === false) continue;
            
            $fullUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://') 
                     . $_SERVER['HTTP_HOST'] . $webPath . $file;
            
            $images[] = [
                'id' => $source . '_' . $file,
                'name' => $file,
                'originalName' => $file,
                'url' => $fullUrl,
                'path' => $webPath . $file,
                'size' => filesize($filePath),
                'type' => $imageInfo['mime'],
                'width' => $imageInfo[0],
                'height' => $imageInfo[1],
                'source' => $source,
                'canDelete' => $canDelete,
                'lastModified' => date('c', filemtime($filePath))
            ];
        }
        
        // Sort by modification time (NEWEST FIRST for uploaded images)
        if ($source === 'uploaded') {
            usort($images, function($a, $b) {
                return strtotime($b['lastModified']) - strtotime($a['lastModified']);
            });
        } else {
            // Sort by filename for static images
            usort($images, function($a, $b) {
                return strcmp($a['name'], $b['name']);
            });
        }
    }
    
    return $images;
}

try {
    // Get uploaded gallery images
    $uploadedImages = getImagesFromDirectory(
        __DIR__ . '/assets/uploaded/gallery/', 
        '/assets/uploaded/gallery/',
        'uploaded',
        true
    );
    
    // Get static gallery images from various folders
    $staticImages = [];
    
    // From CustomFabrication folder
    $customFabImages = getImagesFromDirectory(
        __DIR__ . '/assets/CustomFabrication/', 
        '/assets/CustomFabrication/',
        'static',
        false
    );
    $staticImages = array_merge($staticImages, $customFabImages);
    
    // From MobileWelding folder
    $mobileWeldingImages = getImagesFromDirectory(
        __DIR__ . '/assets/MobileWelding/', 
        '/assets/MobileWelding/',
        'static',
        false
    );
    $staticImages = array_merge($staticImages, $mobileWeldingImages);
    
    // From Project folders
    for ($i = 1; $i <= 5; $i++) {
        $projectImages = getImagesFromDirectory(
            __DIR__ . "/assets/Project$i/", 
            "/assets/Project$i/",
            'static',
            false
        );
        $staticImages = array_merge($staticImages, $projectImages);
    }
    
    // Add specific static images
    $specificImages = [
        '/assets/Embed.webp',
        '/assets/industrial.webp',
        '/assets/trailerRepair.webp',
        '/assets/furniture.webp',
        '/assets/painting.JPG',
        '/assets/equipmentRepair.webp',
        '/assets/equipmentRepair2.webp'
    ];
    
    foreach ($specificImages as $imagePath) {
        $filePath = __DIR__ . $imagePath;
        if (is_file($filePath)) {
            $imageInfo = @getimagesize($filePath);
            if ($imageInfo !== false) {
                $fullUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://') 
                         . $_SERVER['HTTP_HOST'] . $imagePath;
                
                $staticImages[] = [
                    'id' => 'static_' . basename($imagePath),
                    'name' => basename($imagePath),
                    'originalName' => basename($imagePath),
                    'url' => $fullUrl,
                    'path' => $imagePath,
                    'size' => filesize($filePath),
                    'type' => $imageInfo['mime'],
                    'width' => $imageInfo[0],
                    'height' => $imageInfo[1],
                    'source' => 'static',
                    'canDelete' => false,
                    'lastModified' => date('c', filemtime($filePath))
                ];
            }
        }
    }
    
    // Load custom order if it exists
    $orderFile = __DIR__ . '/gallery-order.json';
    $customOrder = [];
    
    if (file_exists($orderFile)) {
        $orderData = json_decode(file_get_contents($orderFile), true);
        if ($orderData && isset($orderData['order']) && is_array($orderData['order'])) {
            $customOrder = $orderData['order'];
        }
    }
    
    // Apply custom ordering to uploaded images
    if (!empty($customOrder)) {
        $orderedUploaded = [];
        $uploadedById = [];
        
        // Create lookup array
        foreach ($uploadedImages as $image) {
            $uploadedById[$image['id']] = $image;
        }
        
        // Add images in custom order
        foreach ($customOrder as $imageId) {
            if (isset($uploadedById[$imageId])) {
                $orderedUploaded[] = $uploadedById[$imageId];
                unset($uploadedById[$imageId]);
            }
        }
        
        // Add any remaining images that weren't in the custom order (newest first)
        $remainingImages = array_values($uploadedById);
        usort($remainingImages, function($a, $b) {
            return strtotime($b['lastModified']) - strtotime($a['lastModified']);
        });
        
        $orderedUploaded = array_merge($orderedUploaded, $remainingImages);
        $uploadedImages = $orderedUploaded;
    }
    // If no custom order, uploaded images are already sorted newest first from getImagesFromDirectory
    
    // Combine all images: uploaded first, then static
    $allImages = array_merge($uploadedImages, $staticImages);
    
    echo json_encode([
        'success' => true,
        'images' => $allImages,
        'uploadedCount' => count($uploadedImages),
        'staticCount' => count($staticImages),
        'totalCount' => count($allImages),
        'hasCustomOrder' => !empty($customOrder)
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'debug' => [
            'errorLine' => $e->getLine(),
            'errorFile' => $e->getFile()
        ]
    ]);
}
?>