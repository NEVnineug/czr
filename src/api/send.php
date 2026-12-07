<?php
/**
 * Form handler for czr.com.ua (booking / contact / review).
 * Sends the submission to the clinic mailbox. Responds with JSON.
 * Configure the recipient below; requires PHP mail() (or replace with SMTP).
 */
declare(strict_types=1);

const RECIPIENT = 'clinic@czr.com.ua';
const FROM = 'no-reply@czr.com.ua';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function out(int $code, array $data): void { http_response_code($code); echo json_encode($data, JSON_UNESCAPED_UNICODE); exit; }
function field(string $k, int $max = 500): string {
  $v = isset($_POST[$k]) ? (string)$_POST[$k] : '';
  $v = trim(preg_replace('/[\r\n]+/', "\n", strip_tags($v)));
  return mb_substr($v, 0, $max);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, ['ok' => false, 'error' => 'method']);
if (field('website') !== '') out(200, ['ok' => true]); // honeypot: silently accept bots

// basic same-origin check
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin && !preg_match('~^https?://(www\.)?czr\.com\.ua$~', $origin)) out(403, ['ok' => false, 'error' => 'origin']);

// naive rate limit: 1 submission / 20 s per IP
$ip = $_SERVER['REMOTE_ADDR'] ?? 'x';
$lock = sys_get_temp_dir() . '/czr_form_' . md5($ip);
if (is_file($lock) && time() - filemtime($lock) < 20) out(429, ['ok' => false, 'error' => 'rate']);
@touch($lock);

$type = in_array(field('type'), ['booking', 'contact', 'review'], true) ? field('type') : 'booking';
$name = field('name', 80);
$phone = field('phone', 40);
$email = field('email', 120);
$message = field('message', 3000);
$service = field('service', 120);
$doctor = field('doctor', 120);
$rating = (int)field('rating', 1);
$page = field('page', 300);

if ($name === '') out(422, ['ok' => false, 'error' => 'name']);
if ($type === 'booking' && !preg_match('/\d{9,}/', preg_replace('/\D/', '', $phone))) out(422, ['ok' => false, 'error' => 'phone']);
if ($type === 'contact' && !filter_var($email, FILTER_VALIDATE_EMAIL)) out(422, ['ok' => false, 'error' => 'email']);
if (in_array($type, ['contact', 'review'], true) && $message === '') out(422, ['ok' => false, 'error' => 'message']);
if (empty($_POST['consent'])) out(422, ['ok' => false, 'error' => 'consent']);

$titles = ['booking' => 'Запис на прийом', 'contact' => 'Повідомлення з сайту', 'review' => 'Новий відгук (на модерацію)'];
$lines = [
  'Тип: ' . $titles[$type],
  "Ім'я: $name",
  $phone !== '' ? "Телефон: $phone" : null,
  $email !== '' ? "E-mail: $email" : null,
  $service !== '' ? "Консультація: $service" : null,
  $doctor !== '' ? "Лікар: $doctor" : null,
  $type === 'review' ? "Оцінка: $rating/5" : null,
  $message !== '' ? "Повідомлення:\n$message" : null,
  $page !== '' ? "Сторінка: $page" : null,
  'Дата: ' . date('d.m.Y H:i'),
];
$body = implode("\n", array_filter($lines, fn($l) => $l !== null));
$subject = '=?UTF-8?B?' . base64_encode($titles[$type] . ' — czr.com.ua') . '?=';
$headers = [
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
  'From: =?UTF-8?B?' . base64_encode('Сайт ЦЗР') . '?= <' . FROM . '>',
];
if (filter_var($email, FILTER_VALIDATE_EMAIL)) $headers[] = 'Reply-To: ' . $email;

$sent = @mail(RECIPIENT, $subject, $body, implode("\r\n", $headers));
if (!$sent) out(500, ['ok' => false, 'error' => 'mail']);
out(200, ['ok' => true]);
