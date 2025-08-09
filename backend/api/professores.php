<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once __DIR__ . '/../config/database.php';

class Professores {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
        // Configurar charset da conexão
        $this->conn->exec("SET NAMES utf8mb4");
        $this->conn->exec("SET CHARACTER SET utf8mb4");
        $this->conn->exec("SET character_set_connection=utf8mb4");
    }

    public function buscarProfessores($filtros = array(), $pagina = 1, $limit = 6) {
        $offset = ($pagina - 1) * $limit;
        
        // Construir condições WHERE baseadas nos filtros
        $whereConditions = array("u.tipo = 'professor' AND u.ativo = 1");
        $params = array();
        $paramIndex = 1;
        
        // Filtro por disciplina
        if (!empty($filtros['disciplina'])) {
            $whereConditions[] = "EXISTS (
                SELECT 1 FROM professor_disciplinas pd 
                INNER JOIN disciplinas d ON pd.disciplina_id = d.id 
                WHERE pd.professor_id = p.id 
                AND LOWER(d.nome) LIKE LOWER(?)
            )";
            $params[] = '%' . $filtros['disciplina'] . '%';
        }
        
        // Filtro por nível de ensino
        if (!empty($filtros['nivel_ensino'])) {
            $whereConditions[] = "EXISTS (
                SELECT 1 FROM professor_disciplinas pd 
                INNER JOIN niveis_ensino ne ON pd.nivel_ensino_id = ne.id 
                WHERE pd.professor_id = p.id 
                AND LOWER(ne.nome) LIKE LOWER(?)
            )";
            $params[] = '%' . $filtros['nivel_ensino'] . '%';
        }
        
        // Filtro por preço máximo
        if (!empty($filtros['preco_max']) && is_numeric($filtros['preco_max'])) {
            $whereConditions[] = "p.preco_hora <= ?";
            $params[] = $filtros['preco_max'];
        }
        
        // Filtro por preço mínimo
        if (!empty($filtros['preco_min']) && is_numeric($filtros['preco_min'])) {
            $whereConditions[] = "p.preco_hora >= ?";
            $params[] = $filtros['preco_min'];
        }
        
        // Filtro por nome do professor
        if (!empty($filtros['nome'])) {
            $whereConditions[] = "LOWER(u.nome) LIKE LOWER(?)";
            $params[] = '%' . $filtros['nome'] . '%';
        }
        
        $whereClause = implode(' AND ', $whereConditions);
        
        // Query para contar total de professores
        $countQuery = "SELECT COUNT(*) as total 
                       FROM usuarios_unificada u 
                       WHERE " . $whereClause;
        
        $countStmt = $this->conn->prepare($countQuery);
        foreach ($params as $index => $param) {
            $countStmt->bindValue($index + 1, $param);
        }
        $countStmt->execute();
        $totalResult = $countStmt->fetch(PDO::FETCH_ASSOC);
        $total = $totalResult['total'];

        // Query principal para buscar professores com LIMIT e OFFSET
                     $query = "SELECT 
                         u.id as usuario_id, u.nome, u.email, u.foto_perfil, 
                         u.biografia, u.formacao, u.experiencia_anos, 
                         u.preco_hora, u.qualificacoes
                        FROM usuarios_unificada u 
                           WHERE " . $whereClause . "
                           ORDER BY u.nome ASC 
                           LIMIT ? OFFSET ?";
        
        $stmt = $this->conn->prepare($query);
        
        // Bind dos parâmetros dos filtros
        foreach ($params as $index => $param) {
            $stmt->bindValue($index + 1, $param);
        }
        
        // Bind do LIMIT e OFFSET
        $stmt->bindValue(count($params) + 1, (int)$limit, PDO::PARAM_INT);
        $stmt->bindValue(count($params) + 2, (int)$offset, PDO::PARAM_INT);
        
        $stmt->execute();
        
        // Debug: verificar quantos registros foram retornados
        error_log("Registros retornados pela query: " . $stmt->rowCount());
        error_log("Limit: " . $limit . ", Offset: " . $offset);
        error_log("Filtros aplicados: " . json_encode($filtros));

        $professores = array();
        while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            // Buscar disciplinas do professor (usando usuario_id)
            $disciplinas = $this->getDisciplinasProfessor($row['usuario_id']);
            
            // Buscar avaliação média (usando usuario_id)
            $avaliacao = $this->getAvaliacaoMedia($row['usuario_id']);
            
                             $professores[] = array(
                     'id' => $row['usuario_id'],
                     'usuario_id' => $row['usuario_id'],
                     'nome' => $row['nome'],
                     'email' => $row['email'],
                     'foto_perfil' => $row['foto_perfil'],
                     'biografia' => $row['biografia'],
                     'formacao' => $row['formacao'],
                     'experiencia_anos' => $row['experiencia_anos'],
                     'preco_hora' => $row['preco_hora'],
                     'qualificacoes' => $row['qualificacoes'],
                     'disciplinas' => $disciplinas,
                     'avaliacao_media' => $avaliacao
                 );
        }

        return array(
            "success" => true,
            "professores" => $professores,
            "total" => $total,
            "pagina_atual" => $pagina,
            "total_paginas" => ceil($total / $limit),
            "professores_por_pagina" => $limit
        );
    }

    private function getDisciplinasProfessor($usuarioId) {
        try {
            $query = "SELECT 
                        d.nome as disciplina, ne.nome as nivel
                      FROM professor_disciplinas pd
                      INNER JOIN disciplinas d ON pd.disciplina_id = d.id
                      INNER JOIN niveis_ensino ne ON pd.nivel_ensino_id = ne.id
                      WHERE pd.professor_id = ?
                      ORDER BY d.nome ASC";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $usuarioId);
            $stmt->execute();
            
            $disciplinas = array();
            while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $disciplinas[] = array(
                    'disciplina' => $row['disciplina'],
                    'nivel' => $row['nivel']
                );
            }
            
            return $disciplinas;
        } catch(Exception $e) {
            error_log("Erro ao buscar disciplinas do professor: " . $e->getMessage());
            return array();
        }
    }

    private function getAvaliacaoMedia($usuarioId) {
        try {
            $query = "SELECT 
                        AVG(nota) as media, COUNT(*) as total
                      FROM avaliacoes 
                      WHERE professor_id = ?";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $usuarioId);
            $stmt->execute();
            
            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            
            return array(
                'media' => $result['media'] ? round($result['media'], 1) : 5.0,
                'total' => (int)$result['total']
            );
        } catch(Exception $e) {
            error_log("Erro ao buscar avaliação média do professor: " . $e->getMessage());
            return array('media' => 5.0, 'total' => 0);
        }
    }

    public function getProfessorById($id) {
        $query = "SELECT 
                    u.id, u.nome, u.email, u.foto_perfil, u.biografia,
                    u.formacao, 
                    u.experiencia_anos, 
                    u.preco_hora, 
                    u.qualificacoes
                   FROM usuarios_unificada u 
                   WHERE u.id = ? AND u.tipo = 'professor' AND u.ativo = 1";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $id);
        $stmt->execute();
        
        $professor = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if($professor) {
            $professor['disciplinas'] = $this->getDisciplinasProfessor($id);
            $professor['avaliacao_media'] = $this->getAvaliacaoMedia($id);
        }
        
        return $professor;
    }

    public function getProfileByUserId($user_id) {
        try {
            $query = "SELECT 
                        p.id, p.formacao, p.experiencia_anos, p.preco_hora, 
                        p.qualificacoes, p.biografia
                       FROM professores p 
                       WHERE p.usuario_id = ?";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $user_id);
            $stmt->execute();
            
            $profile = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if($profile) {
                // Buscar disciplinas e níveis de ensino
                $query = "SELECT 
                            d.nome as disciplina, ne.nome as nivel_ensino
                          FROM professor_disciplinas pd
                          INNER JOIN disciplinas d ON pd.disciplina_id = d.id
                          INNER JOIN niveis_ensino ne ON pd.nivel_ensino_id = ne.id
                          WHERE pd.professor_id = ?";
                
                $stmt = $this->conn->prepare($query);
                $stmt->bindParam(1, $profile['id']);
                $stmt->execute();
                
                $disciplinas = array();
                $niveis = array();
                
                while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    $disciplinas[] = $row['disciplina'];
                    $niveis[] = $row['nivel_ensino'];
                }
                
                $profile['disciplinas'] = implode(',', array_unique($disciplinas));
                $profile['niveis_ensino'] = implode(',', array_unique($niveis));
            }
            
            return $profile;
            
        } catch(Exception $e) {
            error_log("Erro ao buscar perfil: " . $e->getMessage());
            return null;
        }
    }

    public function updateProfile($user_id, $data) {
        try {
            error_log("=== INÍCIO DA ATUALIZAÇÃO DE PERFIL ===");
            error_log("User ID: $user_id");
            error_log("Dados recebidos: " . json_encode($data));
            
            // Atualizar dados básicos do usuário na tabela unificada
            if(isset($data['nome']) || isset($data['email']) || isset($data['telefone'])) {
                $update_fields = [];
                $params = [];
                $param_count = 1;
                
                if(isset($data['nome'])) {
                    $update_fields[] = "nome = ?";
                    $params[] = $data['nome'];
                    $param_count++;
                }
                if(isset($data['email'])) {
                    $update_fields[] = "email = ?";
                    $params[] = $data['email'];
                    $param_count++;
                }
                if(isset($data['telefone'])) {
                    $update_fields[] = "telefone = ?";
                    $params[] = $data['telefone'];
                    $param_count++;
                }
                
                if(!empty($update_fields)) {
                    $query = "UPDATE usuarios_unificada SET " . implode(', ', $update_fields) . " WHERE id = ?";
                    $stmt = $this->conn->prepare($query);
                    foreach($params as $i => $param) {
                        $stmt->bindParam($i + 1, $param);
                    }
                    $stmt->bindParam($param_count, $user_id);
                    $stmt->execute();
                    error_log("Dados básicos do usuário atualizados");
                }
            }
            
            // Atualizar dados específicos do professor
            $query = "UPDATE professores SET 
                        formacao = ?, 
                        experiencia_anos = ?, 
                        preco_hora = ?, 
                        qualificacoes = ?, 
                        biografia = ?
                      WHERE usuario_id = ?";
            
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $data['formacao']);
            $stmt->bindParam(2, $data['experiencia_anos']);
            $stmt->bindParam(3, $data['preco_hora']);
            $stmt->bindParam(4, $data['qualificacoes']);
            $stmt->bindParam(5, $data['biografia']);
            $stmt->bindParam(6, $user_id);
            
            $result = $stmt->execute();
            error_log("Resultado da atualização básica: " . ($result ? 'SUCESSO' : 'FALHA'));
            error_log("Linhas afetadas: " . $stmt->rowCount());
            
            // Buscar ID do professor
            $query = "SELECT id FROM professores WHERE usuario_id = ?";
            $stmt = $this->conn->prepare($query);
            $stmt->bindParam(1, $user_id);
            $stmt->execute();
            $professor = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if($professor) {
                $professor_id = $professor['id'];
                error_log("Professor encontrado com ID: $professor_id");
                
                // Remover disciplinas existentes
                $query = "DELETE FROM professor_disciplinas WHERE professor_id = ?";
                $stmt = $this->conn->prepare($query);
                $stmt->bindParam(1, $professor_id);
                $stmt->execute();
                error_log("Disciplinas antigas removidas");
                
                // Adicionar novas disciplinas se fornecidas
                if(isset($data['disciplinas']) && !empty($data['disciplinas'])) {
                    $disciplinas = explode(',', $data['disciplinas']);
                    $niveis = isset($data['niveis_ensino']) ? explode(',', $data['niveis_ensino']) : array();
                    
                    error_log("Disciplinas a adicionar: " . $data['disciplinas']);
                    error_log("Níveis a adicionar: " . (isset($data['niveis_ensino']) ? $data['niveis_ensino'] : 'nenhum'));
                    
                    foreach($disciplinas as $disciplina) {
                        $disciplina = trim($disciplina);
                        if(!empty($disciplina)) {
                            // Buscar ID da disciplina
                            $query = "SELECT id FROM disciplinas WHERE nome = ?";
                            $stmt = $this->conn->prepare($query);
                            $stmt->bindParam(1, $disciplina);
                            $stmt->execute();
                            $disc = $stmt->fetch(PDO::FETCH_ASSOC);
                            
                            if($disc) {
                                $disciplina_id = $disc['id'];
                                error_log("Disciplina '$disciplina' encontrada com ID: $disciplina_id");
                                
                                // Para cada nível de ensino
                                foreach($niveis as $nivel) {
                                    $nivel = trim($nivel);
                                    if(!empty($nivel)) {
                                        // Buscar ID do nível
                                        $query = "SELECT id FROM niveis_ensino WHERE nome = ?";
                                        $stmt = $this->conn->prepare($query);
                                        $stmt->bindParam(1, $nivel);
                                        $stmt->execute();
                                        $niv = $stmt->fetch(PDO::FETCH_ASSOC);
                                        
                                        if($niv) {
                                            // Inserir combinação disciplina-nível
                                            $query = "INSERT INTO professor_disciplinas (professor_id, disciplina_id, nivel_ensino_id) VALUES (?, ?, ?)";
                                            $stmt = $this->conn->prepare($query);
                                            $stmt->bindParam(1, $professor_id);
                                            $stmt->bindParam(2, $disciplina_id);
                                            $stmt->bindParam(3, $niv['id']);
                                            $stmt->execute();
                                            error_log("Adicionada disciplina '$disciplina' com nível '$nivel'");
                                        } else {
                                            error_log("Nível '$nivel' não encontrado");
                                        }
                                    }
                                }
                            } else {
                                error_log("Disciplina '$disciplina' não encontrada");
                            }
                        }
                    }
                }
            } else {
                error_log("❌ Professor não encontrado para o usuário ID: $user_id");
            }
            
            error_log("=== FIM DA ATUALIZAÇÃO DE PERFIL ===");
            return array('success' => true, 'message' => 'Perfil atualizado com sucesso');
            
        } catch(Exception $e) {
            error_log("❌ Erro ao atualizar perfil: " . $e->getMessage());
            return array('success' => false, 'message' => 'Erro ao atualizar perfil');
        }
    }
}

// Processar requisições
$database = new Database();
$db = $database->getConnection();
$professores = new Professores($db);

$method = $_SERVER['REQUEST_METHOD'];

if($method == 'POST') {
    error_log("=== REQUISIÇÃO POST PARA PROFESSORES.PHP ===");
    error_log("POST data: " . json_encode($_POST));
    
    if(isset($_POST['action']) && $_POST['action'] == 'update_profile') {
        error_log("Ação detectada: update_profile");
        
        $user_id = $_POST['user_id'] ?? null;
        $data = array(
            'formacao' => $_POST['formacao'] ?? '',
            'experiencia_anos' => $_POST['experiencia_anos'] ?? 0,
            'preco_hora' => $_POST['preco_hora'] ?? 50.00,
            'qualificacoes' => $_POST['qualificacoes'] ?? '',
            'biografia' => $_POST['biografia'] ?? '',
            'disciplinas' => $_POST['disciplinas'] ?? '',
            'niveis_ensino' => $_POST['niveis_ensino'] ?? ''
        );
        
        error_log("User ID: $user_id");
        error_log("Dados processados: " . json_encode($data));
        
        if(!$user_id) {
            error_log("❌ ID do usuário não fornecido");
            echo json_encode(array('success' => false, 'message' => 'ID do usuário não fornecido'));
            exit;
        }
        
        $result = $professores->updateProfile($user_id, $data);
        error_log("Resultado da atualização: " . json_encode($result));
        echo json_encode($result, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    } else {
        error_log("❌ Ação não reconhecida ou não fornecida");
    }
}

$action = $_GET['action'] ?? '';

switch($action) {
    case 'buscar':
        $filtros = array();
        if(isset($_GET['disciplina'])) $filtros['disciplina'] = $_GET['disciplina'];
        if(isset($_GET['nivel_ensino'])) $filtros['nivel_ensino'] = $_GET['nivel_ensino'];
        if(isset($_GET['preco_min'])) $filtros['preco_min'] = $_GET['preco_min'];
        if(isset($_GET['preco_max'])) $filtros['preco_max'] = $_GET['preco_max'];
        if(isset($_GET['nome'])) $filtros['nome'] = $_GET['nome'];
        if(isset($_GET['termo'])) $filtros['nome'] = $_GET['termo']; // Adicionar suporte para 'termo'
        
        $pagina = isset($_GET['pagina']) ? (int)$_GET['pagina'] : 1;
        $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 6;
        
        $resultado = $professores->buscarProfessores($filtros, $pagina, $limit);
        echo json_encode($resultado, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        break;
        
    case 'get':
        if(isset($_GET['id'])) {
            $professor = $professores->getProfessorById($_GET['id']);
            if($professor) {
                echo json_encode(array("success" => true, "professor" => $professor), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            } else {
                echo json_encode(array("success" => false, "message" => "Professor não encontrado"), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            }
        } else {
            echo json_encode(array("success" => false, "message" => "ID do professor não fornecido"), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
        break;
        
    case 'get_profile':
        if(isset($_GET['user_id'])) {
            $profile = $professores->getProfileByUserId($_GET['user_id']);
            if($profile) {
                echo json_encode(array("success" => true, "profile" => $profile), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            } else {
                echo json_encode(array("success" => false, "message" => "Perfil não encontrado"), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            }
        } else {
            echo json_encode(array("success" => false, "message" => "ID do usuário não fornecido"), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
        break;
        
    default:
        echo json_encode(array("success" => false, "message" => "Ação não especificada"), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        break;
}
?> 