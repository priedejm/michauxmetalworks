<?php
// create-project.php - Create a new project
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['title']) || empty(trim($input['title']))) {
        throw new Exception('Project title is required');
    }
    
    $title = trim($input['title']);
    $instagramLink = isset($input['instagramLink']) ? trim($input['instagramLink']) : '';
    
    // Validate Instagram link if provided
    if (!empty($instagramLink) && strpos($instagramLink, 'instagram.com/p/') === false) {
        throw new Exception('Invalid Instagram link format');
    }
    
    $projectsFile = __DIR__ . '/projects.json';
    $projects = [];
    
    // Load existing projects
    if (file_exists($projectsFile)) {
        $existingData = json_decode(file_get_contents($projectsFile), true);
        if ($existingData && is_array($existingData)) {
            $projects = $existingData;
        }
    }
    
    // Generate unique project ID
    $projectId = uniqid('project_', true);
    
    // Create new project
    $newProject = [
        'id' => $projectId,
        'title' => $title,
        'instagramLink' => $instagramLink,
        'createdAt' => date('c'),
        'updatedAt' => date('c')
    ];
    
    // Add to projects array
    array_unshift($projects, $newProject); // Add to beginning (newest first)
    
    // Save to file
    if (!file_put_contents($projectsFile, json_encode($projects, JSON_PRETTY_PRINT))) {
        throw new Exception('Failed to save project data');
    }
    
    // Create project directory for images
    $projectDir = __DIR__ . "/assets/uploaded/project-$projectId/";
    if (!is_dir($projectDir)) {
        if (!mkdir($projectDir, 0755, true)) {
            throw new Exception('Failed to create project directory');
        }
    }
    
    echo json_encode([
        'success' => true,
        'project' => $newProject,
        'message' => 'Project created successfully'
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>