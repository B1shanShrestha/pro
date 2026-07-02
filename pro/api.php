<?php
require_once __DIR__ . '/db.php';

session_start();

header('Content-Type: application/json');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

$action = $_GET['action'] ?? '';
$request = json_decode(file_get_contents('php://input'), true) ?? [];

function jsonResponse($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function ensureColumnExists($table, $column, $definition) {
    global $pdo;
    if (!preg_match('/^[A-Za-z0-9_]+$/', $table)) {
        return;
    }
    $column = preg_replace('/[^A-Za-z0-9_]/', '', $column);
    $stmt = $pdo->query("SHOW COLUMNS FROM `$table` LIKE '$column'");
    if (!$stmt || !$stmt->fetch()) {
        $pdo->exec("ALTER TABLE `$table` ADD COLUMN `$column` $definition");
    }
}

function ensureSchema() {
    ensureColumnExists('users', 'adminId', 'VARCHAR(255) DEFAULT NULL');
    ensureColumnExists('shifts', 'adminId', 'VARCHAR(255) DEFAULT NULL');
    ensureColumnExists('swap_requests', 'adminId', 'VARCHAR(255) DEFAULT NULL');
}

function getCurrentUser() {
    global $pdo;
    if (empty($_SESSION['user_id'])) {
        return null;
    }
    $stmt = $pdo->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$_SESSION['user_id']]);
    return $stmt->fetch();
}

function getCurrentAdminId() {
    $user = getCurrentUser();
    return $user && $user['role'] === 'ADMIN' ? $user['id'] : null;
}

function requireAdmin() {
    $user = getCurrentUser();
    if (!$user || $user['role'] !== 'ADMIN') {
        jsonResponse(['error' => 'Admin access required.'], 403);
    }
}

function requireBrowserRequest() {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    $host = $_SERVER['HTTP_HOST'] ?? '';

    // If Origin header present, validate it.
    if ($origin) {
        $originHost = strtolower(parse_url($origin, PHP_URL_HOST) ?? '');
        $requestHost = strtolower($host);
        if ($originHost !== $requestHost) {
            jsonResponse(['error' => 'Only same-origin browser requests are allowed.'], 403);
        }
        return;
    }

    // Fall back to Referer header when Origin is not provided (some browsers/requests omit Origin).
    if ($referer) {
        $refHost = strtolower(parse_url($referer, PHP_URL_HOST) ?? '');
        $requestHost = strtolower($host);
        if ($refHost !== $requestHost) {
            jsonResponse(['error' => 'Only same-origin browser requests are allowed.'], 403);
        }
        return;
    }

    // If neither Origin nor Referer is available, allow the request (likely same-origin or local file).
}

function requireAuth() {
    if (empty($_SESSION['user_id'])) {
        jsonResponse(['error' => 'Authentication required.'], 401);
    }
}

ensureSchema();

if ($action !== 'login' && $action !== 'register' && $action !== 'logout') {
    requireBrowserRequest();
    requireAuth();
    requireAdmin();
} else {
    requireBrowserRequest();
}

switch ($action) {
    case 'login':
        $identifier = trim($request['identifier'] ?? '');
        $password = trim($request['password'] ?? '');
        $role = trim($request['role'] ?? '');

        if (!$identifier || !$password || !$role) {
            jsonResponse(['error' => 'Missing login fields.'], 400);
        }

        if ($role === 'ADMIN') {
            $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? AND role = ?');
            $stmt->execute([strtolower($identifier), 'ADMIN']);
        } else {
            if (strpos($identifier, '@') !== false) {
                $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? AND role = ?');
                $stmt->execute([strtolower($identifier), 'EMPLOYEE']);
            } else {
                $stmt = $pdo->prepare('SELECT * FROM users WHERE (employeeId = ? OR email = ?) AND role = ?');
                $stmt->execute([strtoupper($identifier), strtolower($identifier), 'EMPLOYEE']);
            }
        }

        $user = $stmt->fetch();
        if (!$user || $user['password'] !== $password) {
            jsonResponse(['error' => 'Invalid credentials.'], 401);
        }

        $_SESSION['user_id'] = $user['id'];
        session_regenerate_id(true);

        unset($user['password']);
        jsonResponse(['user' => $user]);
        break;

    case 'logout':
        session_unset();
        session_destroy();
        jsonResponse(['success' => true]);
        break;

    case 'register':
        $name = trim($request['name'] ?? '');
        $email = trim($request['email'] ?? '');
        $password = trim($request['password'] ?? '');

        if (!$name || !$email || !$password) {
            jsonResponse(['error' => 'Name, email and password are required.'], 400);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['error' => 'Invalid email address.'], 400);
        }

        $stmt = $pdo->prepare('SELECT COUNT(*) FROM users WHERE email = ?');
        $stmt->execute([strtolower($email)]);
        if ($stmt->fetchColumn() > 0) {
            jsonResponse(['error' => 'Email already exists.'], 409);
        }

        $employeeId = 'ADMIN-' . str_pad(rand(1, 9999), 3, '0', STR_PAD_LEFT);
        $id = uniqid('user-', true);
        $createdAt = date('c');

        $insert = $pdo->prepare('INSERT INTO users (id, name, email, password, role, employeeId, createdAt, adminId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        $insert->execute([$id, $name, strtolower($email), $password, 'ADMIN', $employeeId, $createdAt, $id]);

        jsonResponse(['success' => true]);
        break;

    case 'create_employee':
        $name = trim($request['name'] ?? '');
        $email = trim($request['email'] ?? '');
        $password = trim($request['password'] ?? '');

        if (!$name || !$email || !$password) {
            jsonResponse(['error' => 'Name, email and password are required.'], 400);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['error' => 'Invalid email address.'], 400);
        }

        $stmt = $pdo->prepare('SELECT COUNT(*) FROM users WHERE email = ?');
        $stmt->execute([strtolower($email)]);
        if ($stmt->fetchColumn() > 0) {
            jsonResponse(['error' => 'Email already exists.'], 409);
        }

        $employeeId = 'EMP-' . str_pad(rand(1, 999), 3, '0', STR_PAD_LEFT);
        $id = uniqid('user-', true);
        $createdAt = date('c');

        $adminId = $_SESSION['user_id'] ?? null;
        $insert = $pdo->prepare('INSERT INTO users (id, name, email, password, role, employeeId, createdAt, adminId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        $insert->execute([$id, $name, strtolower($email), $password, 'EMPLOYEE', $employeeId, $createdAt, $adminId]);

        jsonResponse(['success' => true]);
        break;

    case 'update_employee':
        $id = trim($request['id'] ?? '');
        $name = trim($request['name'] ?? '');
        $email = trim($request['email'] ?? '');
        $password = trim($request['password'] ?? '');

        if (!$id || !$name || !$email) {
            jsonResponse(['error' => 'Missing employee fields.'], 400);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['error' => 'Invalid email address.'], 400);
        }

        $check = $pdo->prepare('SELECT id FROM users WHERE id = ? AND role = "EMPLOYEE" AND adminId = ?');
        $check->execute([$id, $_SESSION['user_id']]);
        if (!$check->fetch()) {
            jsonResponse(['error' => 'Employee not found.'], 404);
        }

        if ($password) {
            $update = $pdo->prepare('UPDATE users SET name = ?, email = ?, password = ? WHERE id = ?');
            $update->execute([$name, strtolower($email), $password, $id]);
        } else {
            $update = $pdo->prepare('UPDATE users SET name = ?, email = ? WHERE id = ?');
            $update->execute([$name, strtolower($email), $id]);
        }

        jsonResponse(['success' => true]);
        break;

    case 'employees':
        // Include the `role` field so the frontend can filter users by role
        $stmt = $pdo->prepare('SELECT id, name, email, employeeId, role, createdAt FROM users WHERE role = "EMPLOYEE" AND adminId = ?');
        $stmt->execute([$_SESSION['user_id']]);
        jsonResponse($stmt->fetchAll());
        break;

    case 'shifts':
        $stmt = $pdo->prepare('SELECT * FROM shifts WHERE adminId = ?');
        $stmt->execute([$_SESSION['user_id']]);
        jsonResponse($stmt->fetchAll());
        break;

    case 'create_shift':
        $title = trim($request['title'] ?? '');
        $startTime = trim($request['startTime'] ?? '');
        $endTime = trim($request['endTime'] ?? '');
        $assignedTo = trim($request['assignedTo'] ?? '');

        if (!$title || !$startTime || !$endTime || !$assignedTo) {
            jsonResponse(['error' => 'All shift fields are required.'], 400);
        }

        $employeeCheck = $pdo->prepare('SELECT id FROM users WHERE id = ? AND role = "EMPLOYEE" AND adminId = ?');
        $employeeCheck->execute([$assignedTo, $_SESSION['user_id']]);
        if (!$employeeCheck->fetch()) {
            jsonResponse(['error' => 'Assigned employee not found.'], 404);
        }

        $insert = $pdo->prepare('INSERT INTO shifts (id, title, startTime, endTime, assignedTo, createdAt, adminId) VALUES (?, ?, ?, ?, ?, ?, ?)');
        $insert->execute([uniqid('shift-', true), $title, $startTime, $endTime, $assignedTo, date('c'), $_SESSION['user_id']]);
        jsonResponse(['success' => true]);
        break;

    case 'update_shift':
        $id = trim($request['id'] ?? '');
        if (!$id) {
            jsonResponse(['error' => 'Shift id is required.'], 400);
        }

        $title = trim($request['title'] ?? '');
        $startTime = trim($request['startTime'] ?? '');
        $endTime = trim($request['endTime'] ?? '');
        $assignedTo = trim($request['assignedTo'] ?? '');

        if (!$title && !$startTime && !$endTime && !$assignedTo) {
            jsonResponse(['error' => 'No update fields provided.'], 400);
        }

        $updates = [];
        $params = [];

        if ($title) {
            $updates[] = 'title = ?';
            $params[] = $title;
        }
        if ($startTime) {
            $updates[] = 'startTime = ?';
            $params[] = $startTime;
        }
        if ($endTime) {
            $updates[] = 'endTime = ?';
            $params[] = $endTime;
        }
        if ($assignedTo) {
            $userCheck = $pdo->prepare('SELECT id FROM users WHERE id = ? AND role = "EMPLOYEE" AND adminId = ?');
            $userCheck->execute([$assignedTo, $_SESSION['user_id']]);
            if (!$userCheck->fetch()) {
                jsonResponse(['error' => 'Assigned employee not found.'], 404);
            }
            $updates[] = 'assignedTo = ?';
            $params[] = $assignedTo;
        }

        $params[] = $id;
        $params[] = $_SESSION['user_id'];
        $update = $pdo->prepare('UPDATE shifts SET ' . implode(', ', $updates) . ' WHERE id = ? AND adminId = ?');
        $update->execute($params);
        if ($update->rowCount() === 0) {
            jsonResponse(['error' => 'Shift not found or access denied.'], 404);
        }
        jsonResponse(['success' => true]);
        break;

    case 'delete_shift':
        $id = trim($request['id'] ?? '');
        if (!$id) {
            jsonResponse(['error' => 'Shift id is required.'], 400);
        }

        $stmt = $pdo->prepare('SELECT id FROM shifts WHERE id = ? AND adminId = ?');
        $stmt->execute([$id, $_SESSION['user_id']]);
        if (!$stmt->fetch()) {
            jsonResponse(['error' => 'Shift not found.'], 404);
        }

        $pdo->prepare('DELETE FROM swap_requests WHERE shiftId = ?')->execute([$id]);
        $delete = $pdo->prepare('DELETE FROM shifts WHERE id = ? AND adminId = ?');
        $delete->execute([$id, $_SESSION['user_id']]);
        jsonResponse(['success' => true]);
        break;

    case 'swap_requests':
        if ($_SERVER['REQUEST_METHOD'] === 'GET') {
            $stmt = $pdo->prepare('SELECT sr.* FROM swap_requests sr JOIN shifts s ON sr.shiftId = s.id WHERE s.adminId = ?');
            $stmt->execute([$_SESSION['user_id']]);
            jsonResponse($stmt->fetchAll());
        }

        $shiftId = trim($request['shiftId'] ?? '');
        $requesterId = trim($request['requesterId'] ?? '');
        $targetUserId = trim($request['targetUserId'] ?? '');

        if (!$shiftId || !$requesterId || !$targetUserId) {
            jsonResponse(['error' => 'Missing swap request fields.'], 400);
        }

        $shiftCheck = $pdo->prepare('SELECT id FROM shifts WHERE id = ? AND adminId = ?');
        $shiftCheck->execute([$shiftId, $_SESSION['user_id']]);
        if (!$shiftCheck->fetch()) {
            jsonResponse(['error' => 'Shift not found.'], 404);
        }

        $employeeCheck = $pdo->prepare('SELECT id FROM users WHERE id = ? AND role = "EMPLOYEE" AND adminId = ?');
        $employeeCheck->execute([$requesterId, $_SESSION['user_id']]);
        if (!$employeeCheck->fetch()) {
            jsonResponse(['error' => 'Requester not found.'], 404);
        }
        $employeeCheck->execute([$targetUserId, $_SESSION['user_id']]);
        if (!$employeeCheck->fetch()) {
            jsonResponse(['error' => 'Target employee not found.'], 404);
        }

        $insert = $pdo->prepare('INSERT INTO swap_requests (id, shiftId, requesterId, targetUserId, status, createdAt, updatedAt, adminId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        $insert->execute([uniqid('swap-', true), $shiftId, $requesterId, $targetUserId, 'PENDING', date('c'), date('c'), $_SESSION['user_id']]);
        jsonResponse(['success' => true]);
        break;

    case 'update_swap_status':
        $id = trim($request['id'] ?? '');
        $status = trim($request['status'] ?? '');
        $allowed = ['PENDING', 'APPROVED', 'REJECTED'];

        if (!$id || !in_array($status, $allowed, true)) {
            jsonResponse(['error' => 'Invalid request data.'], 400);
        }

        $update = $pdo->prepare('UPDATE swap_requests SET status = ?, updatedAt = ? WHERE id = ?');
        $update->execute([$status, date('c'), $id]);

        if ($status === 'APPROVED') {
$swapStmt = $pdo->prepare('SELECT sr.shiftId, sr.requesterId, sr.targetUserId FROM swap_requests sr JOIN shifts s ON sr.shiftId = s.id WHERE sr.id = ? AND s.adminId = ?');
        $swapStmt->execute([$id, $_SESSION['user_id']]);
        $swap = $swapStmt->fetch();
        if ($swap) {
            $shiftInfoStmt = $pdo->prepare('SELECT startTime FROM shifts WHERE id = ? AND adminId = ?');
            $shiftInfoStmt->execute([$swap['shiftId'], $_SESSION['user_id']]);
            $shiftInfo = $shiftInfoStmt->fetch();

            if ($shiftInfo) {
                $targetShiftStmt = $pdo->prepare('SELECT id FROM shifts WHERE assignedTo = ? AND id != ? AND adminId = ? ORDER BY ABS(TIMESTAMPDIFF(SECOND, startTime, ?)) LIMIT 1');
                $targetShiftStmt->execute([$swap['targetUserId'], $swap['shiftId'], $_SESSION['user_id'], $shiftInfo['startTime']]);
                    $targetShift = $targetShiftStmt->fetch();

                    if ($targetShift) {
                        $shiftUpdate = $pdo->prepare('UPDATE shifts SET assignedTo = ? WHERE id = ?');
                        $shiftUpdate->execute([$swap['targetUserId'], $swap['shiftId']]);
                        $shiftUpdate->execute([$swap['requesterId'], $targetShift['id']]);
                    } else {
                        jsonResponse(['error' => 'Target employee has no shift to swap with.'], 409);
                    }
                }
            }
        }

        jsonResponse(['success' => true]);
        break;

    case 'delete_employee':
        $id = trim($request['id'] ?? '');
        if (!$id) {
            jsonResponse(['error' => 'Employee id is required.'], 400);
        }

        // Ensure the user exists and is an employee (don't allow deleting admins)
        $check = $pdo->prepare('SELECT id FROM users WHERE id = ? AND role = "EMPLOYEE" AND adminId = ?');
        $check->execute([$id, $_SESSION['user_id']]);
        if (!$check->fetch()) {
            jsonResponse(['error' => 'Employee not found or cannot delete this user.'], 404);
        }

        // Prevent deletion if employee has assigned shifts
        $shiftCheck = $pdo->prepare('SELECT COUNT(*) FROM shifts WHERE assignedTo = ? AND adminId = ?');
        $shiftCheck->execute([$id, $_SESSION['user_id']]);
        if ($shiftCheck->fetchColumn() > 0) {
            jsonResponse(['error' => 'Employee has assigned shifts. Reassign or remove shifts first.'], 409);
        }

        // Prevent deletion if employee is referenced in swap requests
        $swapCheck = $pdo->prepare('SELECT COUNT(*) FROM swap_requests WHERE requesterId = ? OR targetUserId = ?');
        $swapCheck->execute([$id, $id]);
        if ($swapCheck->fetchColumn() > 0) {
            jsonResponse(['error' => 'Employee is referenced in swap requests. Resolve them first.'], 409);
        }

        $del = $pdo->prepare('DELETE FROM users WHERE id = ?');
        $del->execute([$id]);
        jsonResponse(['success' => true]);
        break;

    default:
        jsonResponse(['error' => 'Unknown action.'], 400);
}
