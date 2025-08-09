<?php
// Forçar configurações de upload
ini_set('upload_max_filesize', '1G');
ini_set('post_max_size', '1G');
ini_set('max_execution_time', 300);
ini_set('memory_limit', '1G');
ini_set('max_file_uploads', 20);
ini_set('file_uploads', 'On');

// Configurações aplicadas

// Incluir configurações forçadas
include_once __DIR__ . '/../config.php';

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once __DIR__ . '/../config/database.php';

class Auth {
    private $conn;
    private $table_name = "usuarios_unificada";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function login($email, $senha) {
        $query = "SELECT * FROM " . $this->table_name . " WHERE email = ? AND ativo = 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $email);
        $stmt->execute();

        if($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if(password_verify($senha, $row['senha'])) {
                return array(
                    "success" => true,
                    "message" => "Login realizado com sucesso",
                    "user" => $row
                );
            } else {
                return array(
                    "success" => false,
                    "message" => "Senha incorreta"
                );
            }
        } else {
            return array(
                "success" => false,
                "message" => "Usuário não encontrado"
            );
        }
    }

    public function register($nome, $email, $senha, $tipo, $telefone = null, $foto_perfil = null, $dados_professor = null) {
        // Adicionar "Prof. " automaticamente se for professor e não tiver
        if ($tipo === 'professor' && !str_starts_with(trim($nome), 'Prof.')) {
            $nome = 'Prof. ' . trim($nome);
        }
        
        // Verificar se email já existe
        $check_query = "SELECT id FROM " . $this->table_name . " WHERE email = ?";
        $check_stmt = $this->conn->prepare($check_query);
        $check_stmt->bindParam(1, $email);
        $check_stmt->execute();

        if($check_stmt->rowCount() > 0) {
            return array(
                "success" => false,
                "message" => "Email já cadastrado"
            );
        }

        // Processar upload de foto se fornecido
        $foto_path = null;
        
        if($foto_perfil && $foto_perfil['error'] == 0) {
            $foto_path = $this->uploadFoto($foto_perfil);
        }

        // Hash da senha
        $senha_hash = password_hash($senha, PASSWORD_DEFAULT);

        // Preparar dados específicos para professores
        $formacao = null;
        $experiencia_anos = null;
        $qualificacoes = null;
        $biografia = null;
        $preco_hora = null;
        
        if ($tipo === 'professor' && $dados_professor) {
            $formacao = $dados_professor['formacao'] ?? 'Formação em andamento';
            $experiencia_anos = (int)($dados_professor['experiencia_anos'] ?? 5);
            $qualificacoes = $dados_professor['qualificacoes'] ?? 'Qualificações em andamento';
            $biografia = $dados_professor['biografia'] ?? 'Professor dedicado com experiência em ensino.';
            $preco_hora = (float)($dados_professor['preco_hora'] ?? 60.00);
        }
        
        $query = "INSERT INTO " . $this->table_name . " 
                  (nome, email, senha, tipo, telefone, foto_perfil, nivel_atual, objetivos_aprendizado, interesses, 
                   formacao, experiencia_anos, qualificacoes, biografia, preco_hora) 
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        $stmt = $this->conn->prepare($query);
        // Preparar valores para evitar problemas com null
        $nivel_atual = $tipo == 'aluno' ? 'A definir' : null;
        $objetivos = $tipo == 'aluno' ? 'Objetivos em andamento' : null;
        $interesses = $tipo == 'aluno' ? 'Interesses em andamento' : null;
        
        $stmt->bindParam(1, $nome);
        $stmt->bindParam(2, $email);
        $stmt->bindParam(3, $senha_hash);
        $stmt->bindParam(4, $tipo);
        $stmt->bindParam(5, $telefone);
        $stmt->bindParam(6, $foto_path);
        $stmt->bindParam(7, $nivel_atual);
        $stmt->bindParam(8, $objetivos);
        $stmt->bindParam(9, $interesses);
        $stmt->bindParam(10, $formacao);
        $stmt->bindParam(11, $experiencia_anos);
        $stmt->bindParam(12, $qualificacoes);
        $stmt->bindParam(13, $biografia);
        $stmt->bindParam(14, $preco_hora);

        if($stmt->execute()) {
            $user_id = $this->conn->lastInsertId();
            
            // Salvar disciplinas do professor se for professor
            if ($tipo === 'professor' && $dados_professor && isset($dados_professor['disciplinas_niveis'])) {
                $this->insertProfessorDisciplinas($user_id, $dados_professor['disciplinas_niveis']);
            }

            return array(
                "success" => true,
                "message" => "Usuário registrado com sucesso"
            );
        } else {
            return array(
                "success" => false,
                "message" => "Erro ao registrar usuário"
            );
        }
    }

    private function uploadFoto($foto) {
        $upload_dir = __DIR__ . '/../uploads/fotos/';
        
        // Criar diretório se não existir
        if (!file_exists($upload_dir)) {
            mkdir($upload_dir, 0777, true);
        }

        $file_extension = strtolower(pathinfo($foto['name'], PATHINFO_EXTENSION));
        $allowed_extensions = array('jpg', 'jpeg', 'png', 'gif', 'webp', 'jfif', 'avif');
        
        if (!in_array($file_extension, $allowed_extensions)) {
            return null;
        }

        // Verificar se o arquivo é realmente uma imagem
        $image_info = getimagesize($foto['tmp_name']);
        if ($image_info === false) {
            return null;
        }

        $file_name = uniqid() . '.' . $file_extension;
        $file_path = $upload_dir . $file_name;

        if (move_uploaded_file($foto['tmp_name'], $file_path)) {
            return 'uploads/fotos/' . $file_name;
        }

        return null;
    }

    private function createProfessorProfile($user_id, $dados_professor = null) {
        try {
            // Dados padrão
            $formacao = 'Formação em andamento';
            $experiencia_anos = 0;
            $preco_hora = 50.00;
            $qualificacoes = 'Qualificações em andamento';
            $biografia = '';
            
            // Se dados específicos foram fornecidos, usar eles
            if ($dados_professor) {
                $formacao = $dados_professor['formacao'] ?? $formacao;
                $experiencia_anos = $dados_professor['experiencia_anos'] ?? $experiencia_anos;
                $preco_hora = $dados_professor['preco_hora'] ?? $preco_hora;
                $qualificacoes = $dados_professor['qualificacoes'] ?? $qualificacoes;
                $biografia = $dados_professor['biografia'] ?? $biografia;
            }
            
            // Verificar se a coluna biografia existe na tabela
            $check_query = "SHOW COLUMNS FROM professores LIKE 'biografia'";
            $check_stmt = $this->conn->prepare($check_query);
            $check_stmt->execute();
            $biografia_exists = $check_stmt->rowCount() > 0;
            
            if ($biografia_exists) {
                $query = "INSERT INTO professores (usuario_id, formacao, experiencia_anos, preco_hora, qualificacoes, biografia) 
                          VALUES (?, ?, ?, ?, ?, ?)";
                $stmt = $this->conn->prepare($query);
                $stmt->bindParam(1, $user_id);
                $stmt->bindParam(2, $formacao);
                $stmt->bindParam(3, $experiencia_anos);
                $stmt->bindParam(4, $preco_hora);
                $stmt->bindParam(5, $qualificacoes);
                $stmt->bindParam(6, $biografia);
            } else {
                $query = "INSERT INTO professores (usuario_id, formacao, experiencia_anos, preco_hora, qualificacoes) 
                          VALUES (?, ?, ?, ?, ?)";
                $stmt = $this->conn->prepare($query);
                $stmt->bindParam(1, $user_id);
                $stmt->bindParam(2, $formacao);
                $stmt->bindParam(3, $experiencia_anos);
                $stmt->bindParam(4, $preco_hora);
                $stmt->bindParam(5, $qualificacoes);
            }
            
            $stmt->execute();
            
            // Se há disciplinas e níveis selecionados, inserir na tabela professor_disciplinas
            if ($dados_professor && isset($dados_professor['disciplinas_niveis'])) {
                $professor_id = $this->conn->lastInsertId();
                $this->insertProfessorDisciplinas($professor_id, $dados_professor['disciplinas_niveis']);
            }
            
        } catch (Exception $e) {
            // Não re-throw a exceção para não interromper o registro do usuário
        }
    }

    private function createAlunoProfile($user_id) {
        $query = "INSERT INTO alunos (usuario_id, nivel_atual, objetivos_aprendizado, interesses) 
                  VALUES (?, 'A definir', 'Objetivos em andamento', 'Interesses em andamento')";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $user_id);
        $stmt->execute();
    }

    private function getProfessorData($user_id) {
        $query = "SELECT p.* FROM professores p WHERE p.usuario_id = ?";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $user_id);
        $stmt->execute();
        
        if($stmt->rowCount() > 0) {
            $professor_data = $stmt->fetch(PDO::FETCH_ASSOC);
            // Remover o ID da tabela professores para não sobrescrever o ID do usuário
            unset($professor_data['id']);
            return $professor_data;
        }
        return array();
    }

    private function getAlunoData($user_id) {
        $query = "SELECT a.* FROM alunos a WHERE a.usuario_id = ?";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $user_id);
        $stmt->execute();
        
        if($stmt->rowCount() > 0) {
            return $stmt->fetch(PDO::FETCH_ASSOC);
        }
        return array();
    }
    
    private function insertProfessorDisciplinas($professor_id, $disciplinas_niveis) {
        if (!is_array($disciplinas_niveis)) {
            return;
        }
        
        foreach ($disciplinas_niveis as $disciplina_nivel) {
            if (isset($disciplina_nivel['disciplina_id']) && isset($disciplina_nivel['nivel_ensino_id']) &&
                $disciplina_nivel['disciplina_id'] > 0 && $disciplina_nivel['nivel_ensino_id'] > 0) {
                
                $query = "INSERT INTO professor_disciplinas (professor_id, disciplina_id, nivel_ensino_id) 
                          VALUES (?, ?, ?)";
                $stmt = $this->conn->prepare($query);
                $stmt->bindParam(1, $professor_id);
                $stmt->bindParam(2, $disciplina_nivel['disciplina_id']);
                $stmt->bindParam(3, $disciplina_nivel['nivel_ensino_id']);
                $stmt->execute();
            }
        }
    }

    public function updatePassword($user_id, $current_password, $new_password) {
        try {
            // Verificar se o usuário existe e a senha atual está correta
            $query = "SELECT id, nome, email, senha FROM " . $this->table_name . " WHERE id = ?";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $user_id);
            $stmt->execute();
            
            if($stmt->rowCount() == 0) {
                return array('success' => false, 'message' => 'Usuário não encontrado.');
            }
            
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            // Verificar a senha atual
            if(!password_verify($current_password, $user['senha'])) {
                return array('success' => false, 'message' => 'Senha atual incorreta');
            }
            
            // Hash da nova senha
            $new_password_hash = password_hash($new_password, PASSWORD_DEFAULT);
            
            // Atualizar a senha no banco de dados
            $update_query = "UPDATE " . $this->table_name . " SET senha = ? WHERE id = ?";
            $update_stmt = $this->conn->prepare($update_query);
            $update_stmt->bindParam(1, $new_password_hash);
            $update_stmt->bindParam(2, $user_id);
            
            if($update_stmt->execute()) {
                return array('success' => true, 'message' => 'Senha alterada com sucesso!');
            } else {
                return array('success' => false, 'message' => 'Erro ao alterar a senha.');
            }
        } catch (PDOException $e) {
            return array('success' => false, 'message' => 'Erro interno do servidor.');
        } catch (Exception $e) {
            return array('success' => false, 'message' => 'Erro inesperado.');
        }
    }
}

// Processar requisições
$database = new Database();
$db = $database->getConnection();
$auth = new Auth($db);

$method = $_SERVER['REQUEST_METHOD'];

if($method == 'POST') {
    $data = $_POST;
    

    
    if(isset($data['action'])) {
        if($data['action'] == 'login') {
            $email = $data['email'] ?? '';
            $senha = $data['senha'] ?? '';
            
            $result = $auth->login($email, $senha);
            echo json_encode($result);
        }
        elseif($data['action'] == 'register') {
            $nome = $data['nome'] ?? '';
            $email = $data['email'] ?? '';
            $senha = $data['senha'] ?? '';
            $tipo = $data['tipo'] ?? 'aluno';
            $telefone = $data['telefone'] ?? null;
            $foto_perfil = isset($_FILES['foto_perfil']) ? $_FILES['foto_perfil'] : null;
            
            // Dados específicos para professores
            $dados_professor = null;
            if ($tipo === 'professor') {
                $dados_professor = array(
                    'formacao' => $data['formacao'] ?? '',
                    'experiencia_anos' => $data['experiencia_anos'] ?? 0,
                    'preco_hora' => $data['preco_hora'] ?? 50.00,
                    'qualificacoes' => $data['qualificacoes'] ?? '',
                    'biografia' => $data['biografia'] ?? '',
                    'disciplinas_niveis' => isset($data['disciplinas_niveis']) ? json_decode($data['disciplinas_niveis'], true) : array()
                );
            }
            

            
            $result = $auth->register($nome, $email, $senha, $tipo, $telefone, $foto_perfil, $dados_professor);
            echo json_encode($result);
        }
        elseif($data['action'] == 'update_password') {
            $user_id = $data['user_id'] ?? null;
            $current_password = $data['current_password'] ?? '';
            $new_password = $data['new_password'] ?? '';
            
            if(!$user_id) {
                echo json_encode(array('success' => false, 'message' => 'ID do usuário não fornecido'));
                exit;
            }
            
            $result = $auth->updatePassword($user_id, $current_password, $new_password);
            echo json_encode($result);
        }
    }
}
?> 