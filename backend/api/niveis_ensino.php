<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once __DIR__ . '/../config/database.php';

class NiveisEnsino {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
        // Configurar charset da conexão
        $this->conn->exec("SET NAMES utf8mb4");
        $this->conn->exec("SET CHARACTER SET utf8mb4");
        $this->conn->exec("SET character_set_connection=utf8mb4");
    }

    public function buscarTodos() {
        $query = "SELECT id, nome, descricao FROM niveis_ensino ORDER BY id ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}

// Processar requisições
$database = new Database();
$db = $database->getConnection();
$niveisEnsino = new NiveisEnsino($db);

$action = $_GET['action'] ?? '';

switch($action) {
    case 'listar':
        $niveis = $niveisEnsino->buscarTodos();
        echo json_encode(array(
            "success" => true,
            "niveis" => $niveis
        ), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        break;
        
    default:
        echo json_encode(array("success" => false, "message" => "Ação não especificada"), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        break;
}
?>
