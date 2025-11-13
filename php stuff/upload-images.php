<?php
// upload-images.php - Place this in your website's root directory
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

try {
    $category = $_POST['category'] ?? 'general';
    $uploadDir = __DIR__ . "/assets/uploaded/$category/";
    
    // Create directory if it doesn't exist
    if (!is_dir($uploadDir)) {
        if (!mkdir($uploadDir, 0755, true)) {
            throw new Exception("Failed to create upload directory");
        }
    }
    
    $uploadedImages = [];
    $errors = [];
    
    // Process all uploaded files
    foreach ($_FILES as $key => $file) {
        if ($file['error'] !== UPLOAD_ERR_OK) {
            $errors[] = "Error uploading {$file['name']}: " . $file['error'];
            continue;
        }
        
        // Validate file type
        $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];
        $fileType = strtolower($file['type']);
        
        if (!in_array($fileType, $allowedTypes)) {
            $errors[] = "{$file['name']} is not a valid image type";
            continue;
        }
        
        // Validate file size (5MB limit)
        if ($file['size'] > 5 * 1024 * 1024) {
            $errors[] = "{$file['name']} is too large (max 5MB)";
            continue;
        }
        
        // Generate unique filename
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $filename = time() . '_' . uniqid() . '_' . preg_replace('/[^a-zA-Z0-9]/', '', pathinfo($file['name'], PATHINFO_FILENAME)) . '.' . $extension;
        $targetPath = $uploadDir . $filename;
        
        if (move_uploaded_file($file['tmp_name'], $targetPath)) {
            // Create web-accessible URL
            $webPath = "/assets/uploaded/$category/$filename";
            $fullUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://') 
                     . $_SERVER['HTTP_HOST'] . $webPath;
            
            $uploadedImages[] = [
                'name' => $filename,
                'originalName' => $file['name'],
                'url' => $fullUrl,
                'path' => $webPath,
                'size' => $file['size'],
                'type' => $fileType,
                'category' => $category,
                'uploadTime' => date('c')
            ];
        } else {
            $errors[] = "Failed to save {$file['name']}";
        }
    }
    
    $response = [
        'success' => true,
        'images' => $uploadedImages,
        'count' => count($uploadedImages),
        'category' => $category
    ];
    
    if (!empty($errors)) {
        $response['errors'] = $errors;
        $response['errorCount'] = count($errors);
    }
    
    echo json_encode($response);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>