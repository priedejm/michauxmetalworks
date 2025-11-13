<?php
// delete-project.php - Delete a project and all its images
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

// Function to recursively delete a directory and all its contents
function deleteDirectory($dir) {
    if (!file_exists($dir)) {
        return true;
    }
    
    if (!is_dir($dir)) {
        return unlink($dir);
    }
    
    foreach (scandir($dir) as $item) {
        if ($item == '.' || $item == '..') {
            continue;
        }
        
        if (!deleteDirectory($dir . DIRECTORY_SEPARATOR . $item)) {
            return false;
        }
    }
    
    return rmdir($dir);
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['id']) || empty(trim($input['id']))) {
        throw new Exception('Project ID is required');
    }
    
    $projectId = trim($input['id']);
    $projectsFile = __DIR__ . '/projects.json';
    
    if (!file_exists($projectsFile)) {
        throw new Exception('No projects found');
    }
    
    $projects = json_decode(file_get_contents($projectsFile), true);
    if (!$projects || !is_array($projects)) {
        throw new Exception('Invalid projects data');
    }
    
    // Find and remove the project
    $projectFound = false;
    $updatedProjects = [];
    
    foreach ($projects as $project) {
        if ($project['id'] === $projectId) {
            $projectFound = true;
            // Don't add this project to the updated array (effectively deleting it)
        } else {
            $updatedProjects[] = $project;
        }
    }
    
    if (!$projectFound) {
        throw new Exception('Project not found');
    }
    
    // Save updated projects list
    if (!file_put_contents($projectsFile, json_encode($updatedProjects, JSON_PRETTY_PRINT))) {
        throw new Exception('Failed to save project data');
    }
    
    // Delete project directory and all images
    $projectDir = __DIR__ . "/assets/uploaded/project-$projectId/";
    if (is_dir($projectDir)) {
        if (!deleteDirectory($projectDir)) {
            // Log the error but don't fail the entire operation
            error_log("Warning: Failed to delete project directory: $projectDir");
        }
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Project and all associated images deleted successfully'
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>