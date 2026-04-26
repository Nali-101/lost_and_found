<?php
// Set headers for CORS and JSON response
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Include the database connection
require_once '../config/database.php';

// Get the raw POST data
$data = json_decode(file_get_contents("php://input"));

// Verify that all required fields are provided
if (!empty($data->item_status) && !empty($data->title) && !empty($data->description) && !empty($data->contact_info)) {
    
    // Ensure the status is strictly 'lost' or 'found'
    if ($data->item_status !== 'lost' && $data->item_status !== 'found') {
        http_response_code(400); 
        echo json_encode(["status" => "error", "message" => "Invalid item status. Must be 'lost' or 'found'."]);
        exit();
    }

    // Prepare the SQL INSERT statement
    $query = "INSERT INTO items (item_status, title, description, contact_info) VALUES (:item_status, :title, :description, :contact_info)";
    $stmt = $pdo->prepare($query);

    // Sanitize inputs to prevent malicious code
    $item_status = htmlspecialchars(strip_tags($data->item_status));
    $title = htmlspecialchars(strip_tags($data->title));
    $description = htmlspecialchars(strip_tags($data->description));
    $contact_info = htmlspecialchars(strip_tags($data->contact_info));

    // Bind parameters
    $stmt->bindParam(':item_status', $item_status);
    $stmt->bindParam(':title', $title);
    $stmt->bindParam(':description', $description);
    $stmt->bindParam(':contact_info', $contact_info);

    // Execute the query
    if ($stmt->execute()) {
        http_response_code(201); // Created
        echo json_encode(["status" => "success", "message" => "Item reported successfully."]);
    } else {
        http_response_code(503); // Service Unavailable
        echo json_encode(["status" => "error", "message" => "Unable to report the item at this time."]);
    }
} else {
    // Missing data
    http_response_code(400); // Bad Request
    echo json_encode(["status" => "error", "message" => "Incomplete data. Please fill out all fields."]);
}
?>