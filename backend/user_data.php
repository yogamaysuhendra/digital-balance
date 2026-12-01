<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$data = getJsonInput();

$currentWeek = date('o-\WW');
$today = date('Y-m-d');

if ($method === 'GET' && $action === 'dashboard') {
    $userId = (int)($_GET['user_id'] ?? 0);

    $userStmt = $pdo->prepare("SELECT id, name, email, role, streak_count, xp_points, last_log_date FROM users WHERE id = ?");
    $userStmt->execute([$userId]);
    $user = $userStmt->fetch();

    $sasStmt = $pdo->prepare("SELECT * FROM sas_assessments WHERE user_id = ? ORDER BY created_at DESC LIMIT 1");
    $sasStmt->execute([$userId]);
    $latestSas = $sasStmt->fetch();

    $logStmt = $pdo->prepare("SELECT * FROM screen_logs WHERE user_id = ? AND week_period = ? ORDER BY log_date ASC");
    $logStmt->execute([$userId, $currentWeek]);
    $weeklyLogs = $logStmt->fetchAll();

    $chalStmt = $pdo->prepare("SELECT challenge_id, xp_earned, completed_at FROM user_challenges WHERE user_id = ?");
    $chalStmt->execute([$userId]);
    $completedChallenges = $chalStmt->fetchAll();

    $eduStmt = $pdo->query("SELECT * FROM educations ORDER BY created_at DESC");
    $educations = $eduStmt->fetchAll();

    echo json_encode([
        "status" => "success",
        "current_week" => $currentWeek,
        "user" => $user,
        "latest_sas" => $latestSas ?: null,
        "weekly_logs" => $weeklyLogs,
        "completed_challenges" => $completedChallenges,
        "educations" => $educations
    ]);

} elseif ($method === 'GET' && $action === 'challenges') {
    $stmt = $pdo->query("SELECT * FROM challenges ORDER BY created_at DESC");
    $challenges = $stmt->fetchAll();

    echo json_encode([
        "status" => "success",
        "challenges" => $challenges
    ]);

} elseif ($method === 'POST' && $action === 'save_sas') {
    $userId = (int)($data['user_id'] ?? 0);
    $totalScore = (int)($data['total_score'] ?? 0);
    $category = $data['category'] ?? 'Normal';
    $answersJson = json_encode($data['answers'] ?? []);

    $stmt = $pdo->prepare("INSERT INTO sas_assessments (user_id, total_score, category, answers_json) VALUES (?, ?, ?, ?)");
    $stmt->execute([$userId, $totalScore, $category, $answersJson]);

    echo json_encode([
        "status" => "success",
        "message" => "Hasil skrining SAS-SV berhasil disimpan."
    ]);

} elseif ($method === 'POST' && $action === 'save_log') {
    $userId = (int)($data['user_id'] ?? 0);
    $logDate = $data['log_date'] ?? $today;
    $duration = (float)($data['duration_hours'] ?? 2);
    $isHealthy = $duration <= 2 ? 1 : 0;
    $weekPeriod = date('o-\WW', strtotime($logDate));

    $stmt = $pdo->prepare("
        INSERT INTO screen_logs (user_id, log_date, week_period, duration_hours, is_healthy)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
            duration_hours = VALUES(duration_hours), 
            is_healthy = VALUES(is_healthy), 
            week_period = VALUES(week_period)
    ");
    $stmt->execute([$userId, $logDate, $weekPeriod, $duration, $isHealthy]);

    if ($isHealthy) {
        $pdo->prepare("UPDATE users SET streak_count = streak_count + 1, xp_points = xp_points + 10, last_log_date = ? WHERE id = ? AND (last_log_date IS NULL OR last_log_date < ?)")
            ->execute([$logDate, $userId, $logDate]);
    } else {
        $pdo->prepare("UPDATE users SET streak_count = 0, last_log_date = ? WHERE id = ?")
            ->execute([$logDate, $userId]);
    }

    echo json_encode([
        "status" => "success",
        "message" => "Log harian tersimpan."
    ]);

} elseif ($method === 'POST' && $action === 'complete_challenge') {
    $userId = (int)($data['user_id'] ?? 0);
    $challengeId = trim($data['challenge_id'] ?? '');
    $xpReward = (int)($data['xp_reward'] ?? 30);

    if (!$userId || !$challengeId) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "user_id dan challenge_id wajib diisi."]);
        exit();
    }

    $stmt = $pdo->prepare("INSERT IGNORE INTO user_challenges (user_id, challenge_id, xp_earned) VALUES (?, ?, ?)");
    $stmt->execute([$userId, $challengeId, $xpReward]);

    if ($stmt->rowCount() > 0) {
        $pdo->prepare("UPDATE users SET xp_points = xp_points + ? WHERE id = ?")
            ->execute([$xpReward, $userId]);
    }

    $xpStmt = $pdo->prepare("SELECT xp_points FROM users WHERE id = ?");
    $xpStmt->execute([$userId]);
    $newXp = (int)$xpStmt->fetchColumn();

    echo json_encode([
        "status" => "success",
        "message" => "Tantangan selesai dan XP tersimpan.",
        "xp_points" => $newXp
    ]);

} else {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Endpoint user tidak ditemukan."]);
}
?>