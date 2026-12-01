<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$data = getJsonInput();

if ($method === 'POST' && $action === 'register') {
    $name = trim($data['name'] ?? '');
    $email = trim(strtolower($data['email'] ?? ''));
    $password = $data['password'] ?? '';

    if (!$name || !$email || !$password) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Nama, email, dan password wajib diisi."]);
        exit();
    }

    $checkStmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $checkStmt->execute([$email]);
    if ($checkStmt->fetch()) {
        http_response_code(409);
        echo json_encode(["status" => "error", "message" => "Email sudah terdaftar. Silakan login."]);
        exit();
    }

    $hash = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'user')");
    $stmt->execute([$name, $email, $hash]);
    $newId = (int)$pdo->lastInsertId();

    echo json_encode([
        "status" => "success",
        "message" => "Registrasi berhasil.",
        "user" => [
            "id" => $newId,
            "name" => $name,
            "email" => $email,
            "role" => "user",
            "streak_count" => 0,
            "xp_points" => 0
        ]
    ]);

} elseif ($method === 'POST' && $action === 'login') {
    $email = trim(strtolower($data['email'] ?? ''));
    $password = $data['password'] ?? '';

    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Email atau password salah."]);
        exit();
    }

    echo json_encode([
        "status" => "success",
        "message" => "Login berhasil.",
        "user" => [
            "id" => (int)$user['id'],
            "name" => $user['name'],
            "email" => $user['email'],
            "role" => $user['role'],
            "streak_count" => (int)$user['streak_count'],
            "xp_points" => (int)$user['xp_points'],
            "last_log_date" => $user['last_log_date']
        ]
    ]);

} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Endpoint auth tidak valid."]);
}
?>