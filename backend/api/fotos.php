<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Permitir requisições OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Pegar o nome do arquivo da URL
$request_uri = $_SERVER['REQUEST_URI'];
$path_parts = explode('/', $request_uri);
$filename = end($path_parts);

// Remover parâmetros de query se houver
$filename = explode('?', $filename)[0];

// Validar o nome do arquivo
if (empty($filename) || !preg_match('/^[a-zA-Z0-9._-]+$/', $filename)) {
    http_response_code(404);
    echo "Arquivo não encontrado";
    exit();
}

// Caminho para o arquivo
$file_path = __DIR__ . '/../uploads/fotos/' . $filename;

// Verificar se o arquivo existe
if (!file_exists($file_path)) {
    http_response_code(404);
    echo "Arquivo não encontrado: " . $filename;
    exit();
}

// Verificar se é uma imagem
$allowed_extensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'jfif', 'avif'];
$file_extension = strtolower(pathinfo($filename, PATHINFO_EXTENSION));

if (!in_array($file_extension, $allowed_extensions)) {
    http_response_code(403);
    echo "Tipo de arquivo não permitido";
    exit();
}

// Definir o tipo MIME correto
$mime_types = [
    'jpg' => 'image/jpeg',
    'jpeg' => 'image/jpeg',
    'png' => 'image/png',
    'gif' => 'image/gif',
    'webp' => 'image/webp',
    'jfif' => 'image/jpeg',
    'avif' => 'image/avif'
];

$mime_type = $mime_types[$file_extension] ?? 'application/octet-stream';

// Enviar headers
header("Content-Type: " . $mime_type);
header("Content-Length: " . filesize($file_path));
header("Cache-Control: public, max-age=31536000"); // Cache por 1 ano

// Enviar o arquivo
readfile($file_path);
?>
