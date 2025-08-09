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

    $stats = [];

    // Usuários ativos
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM usuarios_unificada WHERE ativo = 1");
    $stats['usuarios_ativos'] = $stmt->fetch()['total'];

    // Conversas ativas (com mensagens recentes)
    $stmt = $pdo->query("SELECT COUNT(DISTINCT c.id) as total FROM conversas c 
                         INNER JOIN mensagens m ON c.id = m.conversa_id 
                         WHERE m.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)");
    $stats['conversas_ativas'] = $stmt->fetch()['total'];

    // Ofertas pendentes
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM ofertas WHERE status = 'pendente'");
    $stats['ofertas_pendentes'] = $stmt->fetch()['total'];



    echo json_encode([
        'success' => true,
        'stats' => $stats
    ]);

} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao carregar relatórios: ' . $e->getMessage()
    ]);
}
?>
