<?php
// get-website-images.php - Returns organized images for website display with ordering support
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Prevent any output before our JSON
ob_clean();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

function getImagesFromDirectory($dir, $webPath, $fallbackImages = [], $category = null) {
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
                'id' => 'uploaded_' . $file,
                'url' => $fullUrl,
                'name' => $file,
                'source' => 'uploaded'
            ];
        }
    }
    
    // Apply custom ordering if category is specified and has ordering
    if ($category && !empty($images)) {
        $orderFile = __DIR__ . "/{$category}-order.json";

        if (file_exists($orderFile)) {
            $orderData = json_decode(file_get_contents($orderFile), true);
            if ($orderData && isset($orderData['order']) && is_array($orderData['order'])) {
                $customOrder = $orderData['order'];
                $orderedImages = [];
                $imageById = [];

                // Create lookup array
                foreach ($images as $image) {
                    $imageById[$image['id']] = $image['url'];
                }

                // Add images in custom order
                foreach ($customOrder as $imageId) {
                    if (isset($imageById[$imageId])) {
                        $orderedImages[] = $imageById[$imageId];
                        unset($imageById[$imageId]);
                    }
                }

                // Add any remaining images that weren't in the custom order
                foreach ($imageById as $imageUrl) {
                    $orderedImages[] = $imageUrl;
                }

                // Convert back to URL array format
                $images = $orderedImages;
            } else {
                // Order file exists but is invalid - just convert to URLs without sorting
                $images = array_map(function($img) { return $img['url']; }, $images);
            }
        } else {
            // No order file - just return URLs in the order they were found (filesystem order)
            $images = array_map(function($img) { return $img['url']; }, $images);
        }
    } else {
        // No category specified - convert to URL array in filesystem order
        $images = array_map(function($img) { return $img['url']; }, $images);
    }
    
    // If no uploaded images, return fallback images
    return !empty($images) ? $images : $fallbackImages;
}

try {
    $baseDir = __DIR__ . '/assets/uploaded/';
    $baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://') 
              . $_SERVER['HTTP_HOST'];
    
    // Get images for all categories
    $websiteImages = [
        'gallery' => getImagesFromDirectory(
            $baseDir . 'gallery/', 
            '/assets/uploaded/gallery/',
            [], // No fallback - just show uploaded images
            'gallery' // Enable ordering for gallery
        ),
        
        'mobileWeldingSlideshow' => getImagesFromDirectory(
            $baseDir . 'mobile-welding-slideshow/', 
            '/assets/uploaded/mobile-welding-slideshow/',
            [], // Empty fallback - only show uploaded images
            'mobile-welding-slideshow' // Enable ordering for mobile welding
        ),
        
        'customFabrication' => getImagesFromDirectory(
            $baseDir . 'custom-fabrication/', 
            '/assets/uploaded/custom-fabrication/',
            [
                '/assets/CustomFabrication/customFab1.webp',
                '/assets/CustomFabrication/customFab2.webp',
                '/assets/CustomFabrication/customFab3.webp',
                '/assets/CustomFabrication/customFab4.webp',
                '/assets/CustomFabrication/customFab5.webp',
                '/assets/CustomFabrication/customFab6.webp',
                '/assets/CustomFabrication/customFab7.webp',
                '/assets/CustomFabrication/customFab8.webp'
            ],
            'custom-fabrication' // Enable ordering for custom fabrication
        ),
        
        'aboutProfile' => getImagesFromDirectory(
            $baseDir . 'about-page/', 
            '/assets/uploaded/about-page/',
            ['/assets/default-profile.jpg'] // Add a default profile image fallback
        )[0] ?? '/assets/default-profile.jpg', // First image only
        
        'services' => [
            'heavyEquipment' => getImagesFromDirectory(
                $baseDir . 'service-heavy-equipment/', 
                '/assets/uploaded/service-heavy-equipment/',
                ['/assets/equipmentRepair2.webp']
            )[0] ?? '/assets/equipmentRepair2.webp', // First image only
            
            'trailerMarine' => getImagesFromDirectory(
                $baseDir . 'service-trailer-marine/', 
                '/assets/uploaded/service-trailer-marine/',
                ['/assets/DT 2.jpg']
            )[0] ?? '/assets/DT 2.jpg',
            
            'structural' => getImagesFromDirectory(
                $baseDir . 'service-structural/', 
                '/assets/uploaded/service-structural/',
                ['/assets/Embed.webp']
            )[0] ?? '/assets/Embed.webp',
            
            'industrial' => getImagesFromDirectory(
                $baseDir . 'service-industrial/', 
                '/assets/uploaded/service-industrial/',
                ['/assets/industrial.webp']
            )[0] ?? '/assets/industrial.webp',
            
            'furniture' => getImagesFromDirectory(
                $baseDir . 'service-furniture/', 
                '/assets/uploaded/service-furniture/',
                ['/assets/MM Side Table.jpeg']
            )[0] ?? '/assets/MM Side Table.jpeg',
            
            'painting' => getImagesFromDirectory(
                $baseDir . 'service-painting/', 
                '/assets/uploaded/service-painting/',
                ['/assets/painting.JPG']
            )[0] ?? '/assets/painting.JPG'
        ]
    ];
    
    // Load projects
    $projects = [];
    $projectsFile = __DIR__ . '/projects.json';
    
    if (file_exists($projectsFile)) {
        $projectsData = json_decode(file_get_contents($projectsFile), true);
        if ($projectsData && is_array($projectsData)) {
            foreach ($projectsData as $projectData) {
                $projectId = $projectData['id'];
                $projectImages = getImagesFromDirectory(
                    $baseDir . "project-$projectId/", 
                    "/assets/uploaded/project-$projectId/",
                    []
                );
                
                $projects[] = [
                    'id' => $projectData['id'],
                    'title' => $projectData['title'],
                    'instagramLink' => $projectData['instagramLink'] ?? '',
                    'images' => $projectImages
                ];
            }
        }
    }
    
    $websiteImages['projects'] = $projects;
    
    // Debug information - add this to see what's happening with about-page directory
    $aboutPageDir = $baseDir . 'about-page/';
    $debugInfo = [
        'aboutPageDirExists' => is_dir($aboutPageDir),
        'aboutPageDirPath' => $aboutPageDir,
        'aboutPageFullPath' => realpath($aboutPageDir),
        'aboutPageFiles' => is_dir($aboutPageDir) ? array_values(array_diff(scandir($aboutPageDir), ['.', '..'])) : 'Directory does not exist',
        'baseDir' => $baseDir,
        'baseDirExists' => is_dir($baseDir)
    ];
    
    $response = [
        'success' => true,
        'images' => $websiteImages,
        'timestamp' => date('c'),
        'debug' => $debugInfo
    ];
    
    // Output JSON and exit immediately
    echo json_encode($response);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}

// Ensure we exit
exit;
?>