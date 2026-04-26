<?php
// Set headers for CORS and JSON response
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

// Include the database connection
require_once '../config/database.php';

// Prepare the SQL SELECT statement to fetch all items, newest first
$query = "SELECT id, item_status, title, description, contact_info, created_at FROM items ORDER BY created_at DESC";
$stmt = $pdo->prepare($query);

// Execute the query
$stmt->execute();
$num = $stmt->rowCount();

if ($num > 0) {
    $items_arr = array();
    $items_arr["records"] = array();

    // Fetch the rows
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        extract($row);

        $item_record = array(
            "id" => $id,
            "item_status" => $item_status,
            "title" => $title,
            "description" => html_entity_decode($description),
            "contact_info" => html_entity_decode($contact_info),
            "created_at" => $created_at
        );

        array_push($items_arr["records"], $item_record);
    }

    http_response_code(200); // OK
    echo json_encode($items_arr);
} else {
    // No items found in the database
    http_response_code(404); // Not Found
    echo json_encode(array("message" => "No lost or found items reported yet."));
}
?>