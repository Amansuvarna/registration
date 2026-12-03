<?php
// Server-side validation for the esports registration.
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

function clean($v) { return trim(strip_tags((string)$v)); }

$events = ['BGMI', 'Free Fire', 'Valorant', 'COD Mobile'];
$event       = clean($_POST['event'] ?? '');
$contactName = clean($_POST['contactName'] ?? '');
$email       = clean($_POST['email'] ?? '');
$phone       = clean($_POST['phone'] ?? '');
$discord     = clean($_POST['discord'] ?? '');
$city        = clean($_POST['city'] ?? '');
$teamName    = clean($_POST['teamName'] ?? '');
$rules       = ($_POST['rules'] ?? '') === 'yes';

$errors = [];
if (!in_array($event, $events, true))                                   $errors['event'] = 'Select a valid event.';
if (!preg_match("/^[A-Za-z][A-Za-z .'-]{1,59}$/", $contactName))        $errors['contactName'] = 'Enter a valid name.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL))                         $errors['email'] = 'Enter a valid email.';
if (!preg_match('/^[6-9][0-9]{9}$/', $phone))                           $errors['phone'] = 'Enter a valid 10-digit number.';
if (mb_strlen($city) < 2)                                               $errors['city'] = 'Enter your city.';
if (mb_strlen($teamName) > 30)                                          $errors['teamName'] = 'Max 30 characters.';
if (mb_strlen($discord) > 40)                                           $errors['discord'] = 'Too long.';
if (!$rules)                                                            $errors['rules'] = 'You must agree to the rules.';

$data = [
    'event' => $event, 'contactName' => $contactName, 'email' => $email, 'phone' => $phone,
    'discord' => $discord, 'city' => $city, 'teamName' => $teamName,
];

if ($event === 'BGMI') {
    if (mb_strlen($teamName) < 2) $errors['teamName'] = 'Team name is required for BGMI.';

    $roles = ['Captain / IGL', 'Player 2', 'Player 3', 'Player 4', 'Substitute'];
    $players = [];
    $seenIds = [];
    $in = isset($_POST['players']) && is_array($_POST['players']) ? $_POST['players'] : [];
    for ($i = 0; $i < 5; $i++) {
        $ign = clean($in[$i]['ign'] ?? '');
        $id  = clean($in[$i]['id'] ?? '');
        if ($i === 4 && $ign === '' && $id === '') continue; // optional substitute
        if (mb_strlen($ign) < 2 || mb_strlen($ign) > 30) $errors["players[$i][ign]"] = 'IGN required.';
        if (!preg_match('/^[0-9]{9,11}$/', $id))         $errors["players[$i][id]"]  = '9-11 digit ID.';
        elseif (isset($seenIds[$id]))                    $errors["players[$i][id]"]  = 'Duplicate ID.';
        $seenIds[$id] = true;
        $players[] = ['role' => $roles[$i], 'ign' => $ign, 'id' => $id];
    }
    $device = clean($_POST['device'] ?? '');
    $tier   = clean($_POST['tier'] ?? '');
    if (!in_array($device, ['Android', 'iOS', 'Tablet / iPad'], true)) $errors['device'] = 'Select a device.';
    if (!in_array($tier, ['Gold – Platinum', 'Diamond – Crown', 'Ace – Conqueror'], true)) $tier = 'Gold – Platinum';
    $data += ['players' => $players, 'device' => $device, 'tier' => $tier];
} else {
    $ign    = clean($_POST['ign'] ?? '');
    $gameId = clean($_POST['gameId'] ?? '');
    $mode   = clean($_POST['mode'] ?? '');
    if (mb_strlen($ign) < 2 || mb_strlen($ign) > 30)           $errors['ign'] = 'IGN required.';
    if (!preg_match('/^[A-Za-z0-9_#-]{4,20}$/', $gameId))      $errors['gameId'] = 'Enter a valid ID.';
    if (!in_array($mode, ['Team', 'Solo'], true))              $mode = 'Team';
    $data += ['ign' => $ign, 'gameId' => $gameId, 'mode' => $mode];
}

if ($errors) {
    http_response_code(422);
    echo json_encode(['success' => false, 'errors' => $errors, 'message' => 'Please correct the highlighted fields.']);
    exit;
}

date_default_timezone_set('Asia/Kolkata');
$prefix = ['BGMI' => 'BGMI', 'Free Fire' => 'FF', 'Valorant' => 'VAL', 'COD Mobile' => 'CODM'][$event];
$data['refNo'] = $prefix . '-' . date('ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6));
$data['submittedAt'] = date('d M Y, h:i A');

echo json_encode(['success' => true, 'data' => $data]);
