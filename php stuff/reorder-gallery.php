<?php
// reorder-gallery.php - Handle image reordering for gallery and mobile welding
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
    
    if (!isset($input['imageOrder']) || !is_array($input['imageOrder'])) {
        throw new Exception('Image order array is required');
    }
    
    // Get category (defaults to gallery for backward compatibility)
    $category = isset($input['category']) ? $input['category'] : 'gallery';
    
    $imageOrder = $input['imageOrder'];
    $orderFile = __DIR__ . "/{$category}-order.json";
    
    // Save the order configuration
    $orderData = [
        'order' => $imageOrder,
        'category' => $category,
        'lastUpdated' => date('c')
    ];
    
    if (!file_put_contents($orderFile, json_encode($orderData, JSON_PRETTY_PRINT))) {
        throw new Exception("Failed to save {$category} order");
    }
    
    echo json_encode([
        'success' => true,
        'message' => ucfirst($category) . ' order updated successfully',
        'count' => count($imageOrder),
        'category' => $category
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>