<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once __DIR__ . '/../config/database.php';

class Disciplinas {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
        // Configurar charset da conexão
        $this->conn->exec("SET NAMES utf8mb4");
        $this->conn->exec("SET CHARACTER SET utf8mb4");
        $this->conn->exec("SET character_set_connection=utf8mb4");
    }

    public function buscarTodas() {
        $query = "SELECT id, nome, descricao, categoria FROM disciplinas ORDER BY nome ASC";
        
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}

// Processar requisições
$database = new Database();
$db = $database->getConnection();
$disciplinas = new Disciplinas($db);

$action = $_GET['action'] ?? '';

switch($action) {
    case 'listar':
        $disciplinasList = $disciplinas->buscarTodas();
        echo json_encode(array(
            "success" => true,
            "disciplinas" => $disciplinasList
        ), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        break;
        
    default:
        echo json_encode(array("success" => false, "message" => "Ação não especificada"), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        break;
}
?>
