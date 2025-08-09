<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Permitir requisições OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once __DIR__ . '/../config/database.php';

class ChatAPI {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Buscar ou criar conversa entre dois usuários
    public function getOrCreateConversa($usuario1_id, $usuario2_id) {
        try {
            // Verificar se já existe uma conversa
            $query = "SELECT * FROM conversas 
                      WHERE (usuario1_id = ? AND usuario2_id = ?) 
                      OR (usuario1_id = ? AND usuario2_id = ?)";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $usuario1_id);
            $stmt->bindParam(2, $usuario2_id);
            $stmt->bindParam(3, $usuario2_id);
            $stmt->bindParam(4, $usuario1_id);
            $stmt->execute();

            if ($stmt->rowCount() > 0) {
                return $stmt->fetch(PDO::FETCH_ASSOC);
            } else {
                // Criar nova conversa
                $query = "INSERT INTO conversas (usuario1_id, usuario2_id) VALUES (?, ?)";
                $stmt = $this->conn->prepare($query);
                $stmt->bindParam(1, $usuario1_id);
                $stmt->bindParam(2, $usuario2_id);
                $stmt->execute();

                $conversa_id = $this->conn->lastInsertId();
                return array('id' => $conversa_id, 'usuario1_id' => $usuario1_id, 'usuario2_id' => $usuario2_id);
            }
        } catch (Exception $e) {
            return false;
        }
    }

    // Enviar mensagem
    public function enviarMensagem($conversa_id, $remetente_id, $destinatario_id, $mensagem, $tipo = 'texto', $arquivo_url = null) {
        try {
            // Inserir mensagem
            $query = "INSERT INTO mensagens (conversa_id, remetente_id, destinatario_id, mensagem, tipo, arquivo_url) 
                      VALUES (?, ?, ?, ?, ?, ?)";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $conversa_id);
            $stmt->bindParam(2, $remetente_id);
            $stmt->bindParam(3, $destinatario_id);
            $stmt->bindParam(4, $mensagem);
            $stmt->bindParam(5, $tipo);
            $stmt->bindParam(6, $arquivo_url);
            $stmt->execute();

            $mensagem_id = $this->conn->lastInsertId();

            // Atualizar última mensagem da conversa
            $query = "UPDATE conversas SET ultima_mensagem = ?, ultima_mensagem_timestamp = NOW() WHERE id = ?";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $mensagem);
            $stmt->bindParam(2, $conversa_id);
            $stmt->execute();

            return array(
                'success' => true,
                'mensagem_id' => $mensagem_id,
                'message' => 'Mensagem enviada com sucesso'
            );
        } catch (Exception $e) {
            return array('success' => false, 'message' => 'Erro ao enviar mensagem');
        }
    }

    // Buscar mensagens de uma conversa
    public function getMensagens($conversa_id, $limit = 50, $offset = 0) {
        try {
            $query = "SELECT m.*, u.nome as remetente_nome, u.foto_perfil as remetente_foto
                      FROM mensagens m
                      INNER JOIN usuarios_unificada u ON m.remetente_id = u.id
                      WHERE m.conversa_id = ?
                      ORDER BY m.created_at DESC
                      LIMIT ? OFFSET ?";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $conversa_id);
            $stmt->bindParam(2, $limit, PDO::PARAM_INT);
            $stmt->bindParam(3, $offset, PDO::PARAM_INT);
            $stmt->execute();

            $mensagens = array();
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $mensagens[] = $row;
            }

            return array_reverse($mensagens); // Ordenar do mais antigo para o mais recente
        } catch (Exception $e) {
            return array();
        }
    }

    // Buscar conversas de um usuário
    public function getConversas($usuario_id) {
        try {
            $query = "SELECT c.*, 
                             u1.nome as usuario1_nome, u1.foto_perfil as usuario1_foto,
                             u2.nome as usuario2_nome, u2.foto_perfil as usuario2_foto,
                             (SELECT COUNT(*) FROM mensagens m WHERE m.conversa_id = c.id AND m.destinatario_id = ? AND m.lida = 0) as nao_lidas
                      FROM conversas c
                      INNER JOIN usuarios_unificada u1 ON c.usuario1_id = u1.id
                      INNER JOIN usuarios_unificada u2 ON c.usuario2_id = u2.id
                      WHERE (c.usuario1_id = ? OR c.usuario2_id = ?)
                      AND (c.deleted_by_user_id IS NULL OR c.deleted_by_user_id != ?)
                      ORDER BY c.ultima_mensagem_timestamp DESC";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $usuario_id);
            $stmt->bindParam(2, $usuario_id);
            $stmt->bindParam(3, $usuario_id);
            $stmt->bindParam(4, $usuario_id);
            $stmt->execute();

            $conversas = array();
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                // Determinar qual é o outro usuário da conversa
                if ($row['usuario1_id'] == $usuario_id) {
                    $row['outro_usuario_id'] = $row['usuario2_id'];
                    $row['outro_usuario_nome'] = $row['usuario2_nome'];
                    $row['outro_usuario_foto'] = $row['usuario2_foto'];
                } else {
                    $row['outro_usuario_id'] = $row['usuario1_id'];
                    $row['outro_usuario_nome'] = $row['usuario1_nome'];
                    $row['outro_usuario_foto'] = $row['usuario1_foto'];
                }
                $conversas[] = $row;
            }

            return $conversas;
        } catch (Exception $e) {
            return array();
        }
    }

    // Ocultar conversa para um usuário específico
    public function ocultarConversa($conversa_id, $usuario_id) {
        try {
            $query = "UPDATE conversas SET deleted_by_user_id = ? WHERE id = ?";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $usuario_id);
            $stmt->bindParam(2, $conversa_id);
            $stmt->execute();

            return array('success' => true, 'message' => 'Conversa ocultada com sucesso');
        } catch (Exception $e) {
            return array('success' => false, 'message' => 'Erro ao ocultar conversa');
        }
    }

    // Marcar mensagens como lidas
    public function marcarComoLida($conversa_id, $usuario_id) {
        try {
            $query = "UPDATE mensagens SET lida = 1 
                      WHERE conversa_id = ? AND destinatario_id = ? AND lida = 0";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $conversa_id);
            $stmt->bindParam(2, $usuario_id);
            $stmt->execute();

            return array('success' => true, 'message' => 'Mensagens marcadas como lidas');
        } catch (Exception $e) {
            return array('success' => false, 'message' => 'Erro ao marcar como lida');
        }
    }

    // Buscar usuários para iniciar conversa
    public function buscarUsuarios($usuario_atual_id, $termo_busca = '') {
        try {
            $query = "SELECT id, nome, email, foto_perfil, tipo 
                      FROM usuarios_unificada 
                      WHERE id != ? AND ativo = 1";
            
            if (!empty($termo_busca)) {
                $query .= " AND (nome LIKE ? OR email LIKE ?)";
            }
            
            $query .= " ORDER BY nome LIMIT 20";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $usuario_atual_id);
            
            if (!empty($termo_busca)) {
                $termo = "%$termo_busca%";
                $stmt->bindParam(2, $termo);
                $stmt->bindParam(3, $termo);
            }
            
            $stmt->execute();

            $usuarios = array();
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $usuarios[] = $row;
            }

            return $usuarios;
        } catch (Exception $e) {
            return array();
        }
    }
}

// Processar requisições
$database = new Database();
$db = $database->getConnection();
$chat = new ChatAPI($db);

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    case 'enviar_mensagem':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $conversa_id = $_POST['conversa_id'] ?? null;
            $remetente_id = $_POST['remetente_id'] ?? null;
            $destinatario_id = $_POST['destinatario_id'] ?? null;
            $mensagem = $_POST['mensagem'] ?? '';
            $tipo = $_POST['tipo'] ?? 'texto';
            $arquivo_url = $_POST['arquivo_url'] ?? null;

            if (!$conversa_id || !$remetente_id || !$destinatario_id || empty($mensagem)) {
                echo json_encode(array('success' => false, 'message' => 'Dados incompletos'));
                exit;
            }

            $result = $chat->enviarMensagem($conversa_id, $remetente_id, $destinatario_id, $mensagem, $tipo, $arquivo_url);
            echo json_encode($result, JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'get_conversa':
        if ($_SERVER['REQUEST_METHOD'] === 'GET') {
            $usuario1_id = $_GET['usuario1_id'] ?? null;
            $usuario2_id = $_GET['usuario2_id'] ?? null;

            if (!$usuario1_id || !$usuario2_id) {
                echo json_encode(array('success' => false, 'message' => 'IDs de usuário necessários'));
                exit;
            }

            $conversa = $chat->getOrCreateConversa($usuario1_id, $usuario2_id);
            if ($conversa) {
                echo json_encode(array('success' => true, 'conversa' => $conversa), JSON_UNESCAPED_UNICODE);
            } else {
                echo json_encode(array('success' => false, 'message' => 'Erro ao buscar conversa'));
            }
        }
        break;

    case 'get_mensagens':
        if ($_SERVER['REQUEST_METHOD'] === 'GET') {
            $conversa_id = $_GET['conversa_id'] ?? null;
            $limit = $_GET['limit'] ?? 50;
            $offset = $_GET['offset'] ?? 0;

            if (!$conversa_id) {
                echo json_encode(array('success' => false, 'message' => 'ID da conversa necessário'));
                exit;
            }

            $mensagens = $chat->getMensagens($conversa_id, $limit, $offset);
            echo json_encode(array('success' => true, 'mensagens' => $mensagens), JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'get_conversas':
        if ($_SERVER['REQUEST_METHOD'] === 'GET') {
            $usuario_id = $_GET['usuario_id'] ?? null;

            if (!$usuario_id) {
                echo json_encode(array('success' => false, 'message' => 'ID do usuário necessário'));
                exit;
            }

            $conversas = $chat->getConversas($usuario_id);
            echo json_encode(array('success' => true, 'conversas' => $conversas), JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'marcar_lida':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $conversa_id = $_POST['conversa_id'] ?? null;
            $usuario_id = $_POST['usuario_id'] ?? null;

            if (!$conversa_id || !$usuario_id) {
                echo json_encode(array('success' => false, 'message' => 'Dados incompletos'));
                exit;
            }

            $result = $chat->marcarComoLida($conversa_id, $usuario_id);
            echo json_encode($result, JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'buscar_usuarios':
        if ($_SERVER['REQUEST_METHOD'] === 'GET') {
            $usuario_atual_id = $_GET['usuario_atual_id'] ?? null;
            $termo_busca = $_GET['termo'] ?? '';

            if (!$usuario_atual_id) {
                echo json_encode(array('success' => false, 'message' => 'ID do usuário atual necessário'));
                exit;
            }

            $usuarios = $chat->buscarUsuarios($usuario_atual_id, $termo_busca);
            echo json_encode(array('success' => true, 'usuarios' => $usuarios), JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'ocultar_conversa':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $conversa_id = $_POST['conversa_id'] ?? null;
            $usuario_id = $_POST['usuario_id'] ?? null;

            if (!$conversa_id || !$usuario_id) {
                echo json_encode(array('success' => false, 'message' => 'Dados incompletos'));
                exit;
            }

            $result = $chat->ocultarConversa($conversa_id, $usuario_id);
            echo json_encode($result, JSON_UNESCAPED_UNICODE);
        }
        break;

    default:
        echo json_encode(array('success' => false, 'message' => 'Ação não reconhecida'));
        break;
}
?>
