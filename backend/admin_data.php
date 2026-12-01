<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$data = getJsonInput();
$currentWeek = date('o-\WW');

if ($method === 'GET' && $action === 'overview') {
    $sql = "
        SELECT 
            u.id, 
            u.name, 
            u.email, 
            u.streak_count, 
            u.xp_points, 
            u.last_log_date,
            u.created_at,
            (SELECT total_score FROM sas_assessments WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) AS sas_score,
            (SELECT category FROM sas_assessments WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) AS sas_category,
            (SELECT answers_json FROM sas_assessments WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) AS sas_answers,
            (SELECT created_at FROM sas_assessments WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) AS sas_date,
            (SELECT duration_hours FROM screen_logs WHERE user_id = u.id ORDER BY log_date DESC LIMIT 1) AS latest_screen_hours,
            (SELECT COALESCE(SUM(duration_hours), 0) FROM screen_logs WHERE user_id = u.id AND week_period = ?) AS total_weekly_hours,
            (SELECT ROUND(AVG(duration_hours), 1) FROM screen_logs WHERE user_id = u.id AND week_period = ?) AS avg_weekly_hours,
            (SELECT COUNT(*) FROM screen_logs WHERE user_id = u.id AND week_period = ?) AS total_logs_this_week
        FROM users u
        WHERE u.role = 'user'
        ORDER BY u.created_at DESC
    ";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$currentWeek, $currentWeek, $currentWeek]);
    $students = $stmt->fetchAll();

    $eduStmt = $pdo->query("SELECT * FROM educations ORDER BY created_at DESC");
    $educations = $eduStmt->fetchAll();

    $chalStmt = $pdo->query("SELECT * FROM challenges ORDER BY created_at DESC");
    $challenges = $chalStmt->fetchAll();

    echo json_encode([
        "status" => "success",
        "current_week" => $currentWeek,
        "students" => $students,
        "educations" => $educations,
        "challenges" => $challenges
    ]);

} elseif ($method === 'POST' && $action === 'delete_student') {
    $userId = (int)($data['user_id'] ?? ($data['id'] ?? 0));

    if ($userId <= 0) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "ID siswa tidak valid."]);
        exit();
    }

    $stmt = $pdo->prepare("DELETE FROM users WHERE id = ? AND role = 'user'");
    $stmt->execute([$userId]);

    echo json_encode([
        "status" => "success",
        "message" => "Data siswa berhasil dihapus.",
        "deleted_id" => $userId,
        "affected_rows" => $stmt->rowCount()
    ]);

} elseif ($method === 'POST' && $action === 'create_education') {
    $title = trim($data['title'] ?? '');
    $category = trim($data['category'] ?? 'Umum');
    $content = trim($data['content'] ?? '');
    $isWarning = !empty($data['is_addiction_warning']) ? 1 : 0;

    $stmt = $pdo->prepare("INSERT INTO educations (title, category, content, is_addiction_warning) VALUES (?, ?, ?, ?)");
    $stmt->execute([$title, $category, $content, $isWarning]);

    echo json_encode(["status" => "success", "id" => (int)$pdo->lastInsertId()]);

} elseif ($method === 'POST' && $action === 'delete_education') {
    $id = (int)($data['id'] ?? 0);
    $stmt = $pdo->prepare("DELETE FROM educations WHERE id = ?");
    $stmt->execute([$id]);

    echo json_encode(["status" => "success"]);

} elseif ($method === 'POST' && $action === 'create_challenge') {
    $title = trim($data['title'] ?? '');
    $description = trim($data['description'] ?? ($data['desc'] ?? ''));
    $xpReward = (int)($data['xp_reward'] ?? ($data['xp'] ?? 30));
    $targetDays = (int)($data['target_days'] ?? ($data['days'] ?? 1));

    $stmt = $pdo->prepare("INSERT INTO challenges (title, description, xp_reward, target_days) VALUES (?, ?, ?, ?)");
    $stmt->execute([$title, $description, $xpReward, $targetDays]);

    echo json_encode(["status" => "success", "id" => (int)$pdo->lastInsertId()]);

} elseif ($method === 'POST' && $action === 'delete_challenge') {
    $id = (int)($data['id'] ?? 0);
    $stmt = $pdo->prepare("DELETE FROM challenges WHERE id = ?");
    $stmt->execute([$id]);

    echo json_encode(["status" => "success"]);

} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Endpoint admin tidak ditemukan."]);
}
?>