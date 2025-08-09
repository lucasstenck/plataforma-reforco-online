<?php
// Forçar configurações de upload
ini_set('upload_max_filesize', '1G');
ini_set('post_max_size', '1G');
ini_set('max_execution_time', 300);
ini_set('memory_limit', '1G');
ini_set('max_file_uploads', 20);
ini_set('file_uploads', 'On');

// Log das configurações aplicadas
error_log("=== CONFIGURAÇÕES APLICADAS ===");
error_log("upload_max_filesize: " . ini_get('upload_max_filesize'));
error_log("post_max_size: " . ini_get('post_max_size'));
error_log("max_execution_time: " . ini_get('max_execution_time'));
error_log("memory_limit: " . ini_get('memory_limit'));
error_log("max_file_uploads: " . ini_get('max_file_uploads'));
error_log("file_uploads: " . ini_get('file_uploads'));
error_log("=== FIM DAS CONFIGURAÇÕES ===");

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Permitir requisições OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once __DIR__ . '/../config/database.php';

class UploadFoto {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function uploadFotoPerfil($user_id, $foto) {
        try {
            error_log("=== INÍCIO DO UPLOAD DE FOTO ===");
            error_log("User ID: $user_id");
            error_log("FILES data: " . print_r($_FILES, true));
            error_log("POST data: " . print_r($_POST, true));
            error_log("REQUEST_METHOD: " . ($_SERVER['REQUEST_METHOD'] ?? 'N/A'));
            
            // Verificar se o usuário existe
            $query = "SELECT id FROM usuarios_unificada WHERE id = ?";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $user_id);
            $stmt->execute();
            
            if($stmt->rowCount() == 0) {
                error_log("❌ Usuário não encontrado: $user_id");
                return array('success' => false, 'message' => 'Usuário não encontrado');
            }
            
            // Verificar se foi enviado um arquivo
            if(!isset($_FILES['foto']) || $_FILES['foto']['error'] !== 0) {
                error_log("❌ Nenhum arquivo enviado ou erro no upload");
                return array('success' => false, 'message' => 'Nenhum arquivo enviado');
            }
            
            $foto = $_FILES['foto'];
            
            // Validar tipo de arquivo
            $allowed_types = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/jfif', 'image/avif'];
            if(!in_array($foto['type'], $allowed_types)) {
                error_log("❌ Tipo de arquivo não permitido: " . $foto['type']);
                return array('success' => false, 'message' => 'Tipo de arquivo não permitido');
            }
            
            // Validar tamanho (máximo 10MB)
            if($foto['size'] > 10 * 1024 * 1024) {
                error_log("❌ Arquivo muito grande: " . $foto['size'] . " bytes");
                return array('success' => false, 'message' => 'Arquivo muito grande (máximo 10MB)');
            }
            
            // Criar diretório se não existir
            $upload_dir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . 'fotos' . DIRECTORY_SEPARATOR;
            error_log("📁 Caminho do diretório: $upload_dir");
            if(!file_exists($upload_dir)) {
                mkdir($upload_dir, 0777, true);
                error_log("📁 Diretório criado: $upload_dir");
            }
            
            // Verificar se o diretório é gravável
            if(!is_writable($upload_dir)) {
                error_log("❌ Diretório não é gravável: $upload_dir");
                return array('success' => false, 'message' => 'Diretório não é gravável');
            }
            
            // Gerar nome único para o arquivo
            $extension = pathinfo($foto['name'], PATHINFO_EXTENSION);
            $file_name = uniqid() . '_' . time() . '.' . $extension;
            $file_path = $upload_dir . $file_name;
            
            error_log("📁 Caminho do arquivo: $file_path");
            
            // Mover arquivo
            error_log("📁 Tentando mover arquivo de: " . $foto['tmp_name'] . " para: " . $file_path);
            error_log("📁 Arquivo temporário existe: " . (file_exists($foto['tmp_name']) ? 'Sim' : 'Não'));
            error_log("📁 Arquivo temporário é legível: " . (is_readable($foto['tmp_name']) ? 'Sim' : 'Não'));
            error_log("📁 Diretório de destino existe: " . (file_exists($upload_dir) ? 'Sim' : 'Não'));
            error_log("📁 Diretório de destino é gravável: " . (is_writable($upload_dir) ? 'Sim' : 'Não'));
            
            // Tentar mover arquivo (funciona apenas com uploads HTTP reais)
            $file_moved = false;
            if(move_uploaded_file($foto['tmp_name'], $file_path)) {
                error_log("✅ Arquivo movido com sucesso via move_uploaded_file");
                $file_moved = true;
            } else {
                // Fallback: usar copy() se move_uploaded_file falhar
                error_log("⚠️ move_uploaded_file falhou, tentando copy()");
                if(copy($foto['tmp_name'], $file_path)) {
                    error_log("✅ Arquivo copiado com sucesso via copy()");
                    $file_moved = true;
                } else {
                    error_log("❌ Falha ao copiar arquivo");
                    error_log("❌ Último erro do PHP: " . (error_get_last()['message'] ?? 'N/A'));
                    error_log("=== FIM DO UPLOAD DE FOTO (ERRO) ===");
                    return array('success' => false, 'message' => 'Erro ao salvar arquivo');
                }
            }
            
            if($file_moved) {
                
                // Atualizar banco de dados
                $foto_url = 'uploads/fotos/' . $file_name;
                $query = "UPDATE usuarios_unificada SET foto_perfil = ? WHERE id = ?";
                $stmt = $this->conn->prepare($query);
                $stmt->bindParam(1, $foto_url);
                $stmt->bindParam(2, $user_id);
                $stmt->execute();
                
                error_log("✅ Banco de dados atualizado");
                error_log("=== FIM DO UPLOAD DE FOTO (SUCESSO) ===");
                
                return array(
                    'success' => true, 
                    'message' => 'Foto atualizada com sucesso',
                    'foto_url' => $foto_url
                );
            } else {
                error_log("❌ Erro ao mover arquivo");
                error_log("❌ Último erro do PHP: " . error_get_last()['message'] ?? 'N/A');
                error_log("=== FIM DO UPLOAD DE FOTO (ERRO) ===");
                return array('success' => false, 'message' => 'Erro ao salvar arquivo');
            }
            
        } catch(Exception $e) {
            error_log("❌ Exceção: " . $e->getMessage());
            error_log("❌ Stack trace: " . $e->getTraceAsString());
            return array('success' => false, 'message' => 'Erro interno do servidor');
        }
    }
}

// Processar requisições
error_log("=== INÍCIO DO PROCESSAMENTO UPLOAD_FOTO.PHP ===");
error_log("REQUEST_METHOD: " . ($_SERVER['REQUEST_METHOD'] ?? 'N/A'));
error_log("POST data: " . print_r($_POST, true));
error_log("FILES data: " . print_r($_FILES, true));

$database = new Database();
$db = $database->getConnection();
$upload = new UploadFoto($db);

if($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_id = $_POST['user_id'] ?? null;
    
    if(!$user_id) {
        echo json_encode(array('success' => false, 'message' => 'ID do usuário não fornecido'));
        exit;
    }
    
    error_log("Chamando uploadFotoPerfil com user_id: $user_id");
    $result = $upload->uploadFotoPerfil($user_id, $_FILES);
    error_log("Resultado do upload: " . print_r($result, true));
    echo json_encode($result, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} else {
    error_log("Método não permitido: " . ($_SERVER['REQUEST_METHOD'] ?? 'N/A'));
    echo json_encode(array('success' => false, 'message' => 'Método não permitido'));
}
?>
