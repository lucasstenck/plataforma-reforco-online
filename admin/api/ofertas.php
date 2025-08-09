<?php
session_start();

// Verificar se está logado
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Não autorizado']);
    exit;
}

require_once '../../backend/config/database_config.php';

try {
    $pdo = new PDO(
        "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8",
        DB_USER,
        DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );

    $query = "SELECT o.*, 
                     u1.nome as remetente_nome, 
                     u2.nome as destinatario_nome
              FROM ofertas o
              INNER JOIN usuarios_unificada u1 ON o.remetente_id = u1.id
              INNER JOIN usuarios_unificada u2 ON o.destinatario_id = u2.id
              ORDER BY o.data_criacao DESC";
    $stmt = $pdo->query($query);
    $ofertas = $stmt->fetchAll();

    echo json_encode([
        'success' => true,
        'ofertas' => $ofertas
    ]);

} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao carregar ofertas: ' . $e->getMessage()
    ]);
}
?>
