<?php
// update-project.php - Update an existing project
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
    
    if (!isset($input['id']) || empty(trim($input['id']))) {
        throw new Exception('Project ID is required');
    }
    
    if (!isset($input['title']) || empty(trim($input['title']))) {
        throw new Exception('Project title is required');
    }
    
    $projectId = trim($input['id']);
    $title = trim($input['title']);
    $instagramLink = isset($input['instagramLink']) ? trim($input['instagramLink']) : '';
    
    // Validate Instagram link if provided
    if (!empty($instagramLink) && strpos($instagramLink, 'instagram.com/p/') === false) {
        throw new Exception('Invalid Instagram link format');
    }
    
    $projectsFile = __DIR__ . '/projects.json';
    
    if (!file_exists($projectsFile)) {
        throw new Exception('No projects found');
    }
    
    $projects = json_decode(file_get_contents($projectsFile), true);
    if (!$projects || !is_array($projects)) {
        throw new Exception('Invalid projects data');
    }
    
    // Find and update the project
    $projectFound = false;
    foreach ($projects as &$project) {
        if ($project['id'] === $projectId) {
            $project['title'] = $title;
            $project['instagramLink'] = $instagramLink;
            $project['updatedAt'] = date('c');
            $projectFound = true;
            break;
        }
    }
    
    if (!$projectFound) {
        throw new Exception('Project not found');
    }
    
    // Save updated projects
    if (!file_put_contents($projectsFile, json_encode($projects, JSON_PRETTY_PRINT))) {
        throw new Exception('Failed to save project data');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Project updated successfully'
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>