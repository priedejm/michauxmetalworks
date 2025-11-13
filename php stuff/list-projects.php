<?php
// list-projects.php - List all projects with their images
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
    $projects = [];
    $projectsFile = __DIR__ . '/projects.json';
    
    // Load projects from JSON file
    if (file_exists($projectsFile)) {
        $projectsData = json_decode(file_get_contents($projectsFile), true);
        if ($projectsData && is_array($projectsData)) {
            foreach ($projectsData as $projectData) {
                $projectId = $projectData['id'];
                $images = [];
                
                // Load images for this project from /assets/uploaded/project-{id}/
                $projectDir = __DIR__ . "/assets/uploaded/project-$projectId/";
                
                if (is_dir($projectDir)) {
                    $files = scandir($projectDir);
                    
                    foreach ($files as $file) {
                        if ($file === '.' || $file === '..') continue;
                        
                        $filePath = $projectDir . $file;
                        if (!is_file($filePath)) continue;
                        
                        // Check if it's an image
                        $imageInfo = @getimagesize($filePath);
                        if ($imageInfo === false) continue;
                        
                        $webPath = "/assets/uploaded/project-$projectId/$file";
                        $fullUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://') 
                                 . $_SERVER['HTTP_HOST'] . $webPath;
                        
                        $images[] = [
                            'name' => $file,
                            'url' => $fullUrl,
                            'path' => $webPath,
                            'size' => filesize($filePath),
                            'type' => $imageInfo['mime'],
                            'width' => $imageInfo[0],
                            'height' => $imageInfo[1],
                            'lastModified' => date('c', filemtime($filePath))
                        ];
                    }
                    
                    // Sort images by modification time (newest first)
                    usort($images, function($a, $b) {
                        return strtotime($b['lastModified']) - strtotime($a['lastModified']);
                    });
                }
                
                $projects[] = [
                    'id' => $projectData['id'],
                    'title' => $projectData['title'],
                    'instagramLink' => $projectData['instagramLink'] ?? '',
                    'images' => $images,
                    'createdAt' => $projectData['createdAt'] ?? date('c'),
                    'updatedAt' => $projectData['updatedAt'] ?? date('c')
                ];
            }
        }
    }
    
    // Sort projects by creation date (newest first)
    usort($projects, function($a, $b) {
        return strtotime($b['createdAt']) - strtotime($a['createdAt']);
    });
    
    echo json_encode([
        'success' => true,
        'projects' => $projects,
        'count' => count($projects)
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