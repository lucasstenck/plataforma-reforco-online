<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS, PUT");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Verificar se o arquivo de configuração existe
$config_file = __DIR__ . '/../config/database.php';
if (!file_exists($config_file)) {
    http_response_code(500);
    echo json_encode(array("success" => false, "message" => "Arquivo de configuração não encontrado"));
    exit;
}

require_once $config_file;

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    http_response_code(500);
    echo json_encode(array("success" => false, "message" => "Erro de conexão com o banco de dados"));
    exit;
}

$action = $_GET['action'] ?? '';

switch($action) {
    case 'criar':
        criarOferta($db);
        break;
    case 'criar_servico':
        criarOfertaServico($db);
        break;
    case 'listar':
        listarOfertas($db);
        break;
    case 'listar_servico':
        listarOfertasServico($db);
        break;
    case 'buscar':
        buscarOfertasDisponiveis($db);
        break;
    case 'responder':
        responderOferta($db);
        break;
    case 'get':
        getOferta($db);
        break;
    case 'contar_nao_lidas':
        contarOfertasNaoLidas($db);
        break;
    case 'marcar_lida':
        marcarOfertaComoLida($db);
        break;
    default:
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Ação não especificada"));
        break;
}

function criarOferta($db) {
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Verificar se é uma requisição POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(array("success" => false, "message" => "Método não permitido"));
        return;
    }
    
    // Validar dados obrigatórios do frontend
    if (!isset($data['titulo']) || !isset($data['disciplina']) || !isset($data['nivel_ensino']) || 
        !isset($data['descricao']) || !isset($data['preco_maximo']) || !isset($data['aluno_id'])) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Dados obrigatórios não fornecidos"));
        return;
    }

    $titulo = $data['titulo'];
    $disciplina = $data['disciplina'];
    $nivel_ensino = $data['nivel_ensino'];
    $descricao = $data['descricao'];
    $preco_maximo = $data['preco_maximo'];
    $aluno_id = $data['aluno_id'];
    $localizacao = $data['localizacao'] ?? '';
    $data_limite = $data['data_limite'] ?? null;
    $horario_inicio = $data['horario_inicio'] ?? '';
    $horario_fim = $data['horario_fim'] ?? '';
    $requisitos_especiais = $data['requisitos_especiais'] ?? '';
    
    // Combinar horários se ambos estiverem preenchidos
    $horarios_preferenciais = '';
    if ($horario_inicio && $horario_fim) {
        $horarios_preferenciais = $horario_inicio . ' às ' . $horario_fim;
    }

    if ($preco_maximo < 0 || $preco_maximo > 1000) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Preço deve estar entre 0 e 1000"));
        return;
    }

    try {
        $query = "INSERT INTO ofertas (
            titulo, disciplina, nivel_ensino, descricao, preco_maximo, 
            localizacao, data_limite, horarios_preferenciais, requisitos_especiais,
            aluno_id, status, data_criacao
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ativa', NOW())";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            $titulo, $disciplina, $nivel_ensino, $descricao, $preco_maximo,
            $localizacao, $data_limite, $horarios_preferenciais, $requisitos_especiais,
            $aluno_id
        ]);
        
        $oferta_id = $db->lastInsertId();
        
        echo json_encode(array(
            "success" => true,
            "message" => "Oferta criada com sucesso",
            "oferta_id" => $oferta_id
        ));
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(array("success" => false, "message" => "Erro ao criar oferta"));
    }
}

function listarOfertas($db) {
    $usuario_id = $_GET['usuario_id'] ?? '';
    
    if (!$usuario_id) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "ID do usuário não fornecido"));
        return;
    }

    try {
        $query = "SELECT o.*, 
                         u1.nome as remetente_nome, 
                         u2.nome as destinatario_nome
                  FROM ofertas o
                  INNER JOIN usuarios_unificada u1 ON o.remetente_id = u1.id
                  INNER JOIN usuarios_unificada u2 ON o.destinatario_id = u2.id
                  WHERE o.remetente_id = ? OR o.destinatario_id = ?
                  ORDER BY o.data_criacao DESC";
        
        $stmt = $db->prepare($query);
        $stmt->execute([$usuario_id, $usuario_id]);
        $ofertas = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode(array(
            "success" => true,
            "ofertas" => $ofertas
        ));
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(array("success" => false, "message" => "Erro ao listar ofertas"));
    }
}

function buscarOfertasDisponiveis($db) {
    // Parâmetros de filtro
    $disciplina = $_GET['disciplina'] ?? '';
    $nivel_ensino = $_GET['nivel_ensino'] ?? '';
    $preco_max = $_GET['preco_max'] ?? '';
    
    // Parâmetros de paginação
    $pagina = (int)($_GET['pagina'] ?? 1);
    $por_pagina = (int)($_GET['por_pagina'] ?? 6);
    $offset = ($pagina - 1) * $por_pagina;
    
    try {
        // Query para contar total de ofertas (sem LIMIT)
        $count_query = "SELECT COUNT(*) as total
                        FROM ofertas o
                        INNER JOIN usuarios_unificada u ON o.aluno_id = u.id
                        WHERE o.status = 'ativa'";
        
        $count_params = array();
        
        // Aplicar filtros na query de contagem
        if ($disciplina) {
            $count_query .= " AND o.disciplina = ?";
            $count_params[] = $disciplina;
        }
        
        if ($nivel_ensino) {
            $count_query .= " AND o.nivel_ensino = ?";
            $count_params[] = $nivel_ensino;
        }
        
        if ($preco_max) {
            $count_query .= " AND o.preco_maximo <= ?";
            $count_params[] = $preco_max;
        }
        
        $count_stmt = $db->prepare($count_query);
        $count_stmt->execute($count_params);
        $total_result = $count_stmt->fetch(PDO::FETCH_ASSOC);
        $total_ofertas = $total_result['total'];
        
        // Query principal com LIMIT e OFFSET
        $query = "SELECT o.*, 
                         u.nome as aluno_nome,
                         u.foto_perfil as aluno_foto
                  FROM ofertas o
                  INNER JOIN usuarios_unificada u ON o.aluno_id = u.id
                  WHERE o.status = 'ativa'";
        
        $params = array();
        
        // Aplicar filtros
        if ($disciplina) {
            $query .= " AND o.disciplina = ?";
            $params[] = $disciplina;
        }
        
        if ($nivel_ensino) {
            $query .= " AND o.nivel_ensino = ?";
            $params[] = $nivel_ensino;
        }
        
        if ($preco_max) {
            $query .= " AND o.preco_maximo <= ?";
            $params[] = $preco_max;
        }
        
        $query .= " ORDER BY o.data_criacao DESC LIMIT " . (int)$por_pagina . " OFFSET " . (int)$offset;
        
        $stmt = $db->prepare($query);
        $stmt->execute($params);
        $ofertas = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Calcular informações de paginação
        $total_paginas = ceil($total_ofertas / $por_pagina);
        
        echo json_encode(array(
            "success" => true,
            "ofertas" => $ofertas,
            "paginacao" => array(
                "pagina_atual" => $pagina,
                "total_paginas" => $total_paginas,
                "total_ofertas" => $total_ofertas,
                "ofertas_por_pagina" => $por_pagina
            )
        ));
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(array("success" => false, "message" => "Erro ao buscar ofertas disponíveis"));
    }
}

function responderOferta($db) {
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['oferta_id']) || !isset($data['resposta'])) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Dados obrigatórios não fornecidos"));
        return;
    }

    $oferta_id = $data['oferta_id'];
    $resposta = $data['resposta']; // 'aceita' ou 'recusada'

    if (!in_array($resposta, ['aceita', 'recusada'])) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Resposta inválida"));
        return;
    }

    try {
        $db->beginTransaction();
        
        // Primeiro tentar atualizar na tabela ofertas_servico
        $query = "UPDATE ofertas_servico SET status = ?, data_resposta = NOW() WHERE id = ?";
        $stmt = $db->prepare($query);
        $stmt->execute([$resposta, $oferta_id]);
        
        if ($stmt->rowCount() > 0) {
            // Oferta encontrada na tabela ofertas_servico
            $db->commit();
            echo json_encode(array(
                "success" => true,
                "message" => "Resposta da oferta de serviço registrada com sucesso"
            ));
            return;
        }
        
        // Se não encontrou na tabela ofertas_servico, tentar na tabela ofertas
        $query = "UPDATE ofertas SET status = ?, data_resposta = NOW() WHERE id = ?";
        $stmt = $db->prepare($query);
        $stmt->execute([$resposta, $oferta_id]);
        
        if ($stmt->rowCount() > 0) {
            // Se aceita, inserir na tabela de ofertas aceitas (se existir)
            if ($resposta === 'aceita') {
                // Verificar se a tabela existe
                $stmt = $db->query("SHOW TABLES LIKE 'ofertas_aceitas'");
                if ($stmt->rowCount() > 0) {
                    $query = "INSERT INTO ofertas_aceitas (oferta_id) VALUES (?)";
                    $stmt = $db->prepare($query);
                    $stmt->execute([$oferta_id]);
                }
            }
            
            $db->commit();
            echo json_encode(array(
                "success" => true,
                "message" => "Resposta registrada com sucesso"
            ));
        } else {
            $db->rollBack();
            http_response_code(404);
            echo json_encode(array("success" => false, "message" => "Oferta não encontrada"));
        }
    } catch(PDOException $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(array("success" => false, "message" => "Erro ao responder oferta"));
    }
}

function getOferta($db) {
    $oferta_id = $_GET['id'] ?? '';
    
    if (!$oferta_id) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "ID da oferta não fornecido"));
        return;
    }

    try {
        $query = "SELECT o.*, 
                         u1.nome as remetente_nome, 
                         u2.nome as destinatario_nome
                  FROM ofertas o
                  INNER JOIN usuarios_unificada u1 ON o.remetente_id = u1.id
                  INNER JOIN usuarios_unificada u2 ON o.destinatario_id = u2.id
                  WHERE o.id = ?";
        
        $stmt = $db->prepare($query);
        $stmt->execute([$oferta_id]);
        $oferta = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$oferta) {
            http_response_code(404);
            echo json_encode(array("success" => false, "message" => "Oferta não encontrada"));
            return;
        }
        
        echo json_encode(array(
            "success" => true,
            "oferta" => $oferta
        ));
    } catch(PDOException $e) {

        http_response_code(500);
        echo json_encode(array("success" => false, "message" => "Erro ao buscar oferta"));
    }
}

function contarOfertasNaoLidas($db) {
    $usuario_id = $_GET['usuario_id'] ?? '';
    $conversa_id = $_GET['conversa_id'] ?? '';
    
    if (!$usuario_id) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "ID do usuário não fornecido"));
        return;
    }

    try {
        // Contar apenas ofertas não lidas da tabela ofertas_servico
        // A tabela ofertas não tem as colunas destinatario_id, lida, etc.
        $query_servico = "SELECT COUNT(*) as total_nao_lidas
                          FROM ofertas_servico os
                          WHERE os.destinatario_id = ? 
                          AND os.lida = FALSE 
                          AND os.status = 'pendente'";
        
        $params = [$usuario_id];
        
        // Se conversa_id for fornecido, filtrar por conversa específica
        if ($conversa_id) {
            $query_servico .= " AND EXISTS (
                SELECT 1 FROM mensagens m 
                WHERE (m.remetente_id = os.remetente_id AND m.destinatario_id = os.destinatario_id)
                OR (m.remetente_id = os.destinatario_id AND m.destinatario_id = os.remetente_id)
                AND m.conversa_id = ?
            )";
            $params[] = $conversa_id;
        }
        
        $stmt = $db->prepare($query_servico);
        $stmt->execute($params);
        $resultado_servico = $stmt->fetch(PDO::FETCH_ASSOC);
        $total_servico = (int)$resultado_servico['total_nao_lidas'];
        
        echo json_encode(array(
            "success" => true,
            "total_nao_lidas" => $total_servico
        ));
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(array("success" => false, "message" => "Erro ao contar ofertas não lidas"));
    }
}

function marcarOfertaComoLida($db) {
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['oferta_id'])) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "ID da oferta não fornecido"));
        return;
    }

    $oferta_id = $data['oferta_id'];

    try {
        // Primeiro tentar atualizar na tabela ofertas_servico
        $query = "UPDATE ofertas_servico SET lida = TRUE, data_visualizacao = NOW() WHERE id = ?";
        $stmt = $db->prepare($query);
        $stmt->execute([$oferta_id]);
        
        if ($stmt->rowCount() > 0) {
            echo json_encode(array(
                "success" => true,
                "message" => "Oferta de serviço marcada como lida"
            ));
            return;
        }
        
        // Se não encontrou na tabela ofertas_servico, tentar na tabela ofertas
        $query = "UPDATE ofertas SET lida = TRUE, data_visualizacao = NOW() WHERE id = ?";
        $stmt = $db->prepare($query);
        $stmt->execute([$oferta_id]);
        
        if ($stmt->rowCount() > 0) {
            echo json_encode(array(
                "success" => true,
                "message" => "Oferta marcada como lida"
            ));
        } else {
            http_response_code(404);
            echo json_encode(array("success" => false, "message" => "Oferta não encontrada"));
        }
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(array("success" => false, "message" => "Erro ao marcar oferta como lida"));
    }
}

function criarOfertaServico($db) {
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Verificar se é uma requisição POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(array("success" => false, "message" => "Método não permitido"));
        return;
    }
    
    // Validar dados obrigatórios
    if (!isset($data['remetente_id']) || !isset($data['destinatario_id']) || !isset($data['valor_hora'])) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Dados obrigatórios não fornecidos"));
        return;
    }

    $remetente_id = $data['remetente_id'];
    $destinatario_id = $data['destinatario_id'];
    $valor_hora = $data['valor_hora'];
    $mensagem = $data['mensagem'] ?? '';
    $disciplina = $data['disciplina'] ?? '';
    $nivel_ensino = $data['nivel_ensino'] ?? '';
    $localizacao = $data['localizacao'] ?? '';
    $horarios_preferenciais = $data['horarios_preferenciais'] ?? '';
    $duracao_aula = $data['duracao_aula'] ?? 60;
    $quantidade_aulas = $data['quantidade_aulas'] ?? 1;
    $tipo_aula = $data['tipo_aula'] ?? 'presencial';
    $data_inicio = $data['data_inicio'] ?? null;
    $data_fim = $data['data_fim'] ?? null;

    if ($valor_hora < 0 || $valor_hora > 1000) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Valor deve estar entre 0 e 1000 reais por hora"));
        return;
    }

    try {
        // Primeiro, verificar se existe uma tabela de ofertas de serviço
        $checkTable = "SHOW TABLES LIKE 'ofertas_servico'";
        $stmt = $db->prepare($checkTable);
        $stmt->execute();
        
        if ($stmt->rowCount() == 0) {
            // Criar tabela se não existir
            $createTable = "CREATE TABLE IF NOT EXISTS ofertas_servico (
                id INT AUTO_INCREMENT PRIMARY KEY,
                remetente_id INT NOT NULL,
                destinatario_id INT NOT NULL,
                valor_hora DECIMAL(10,2) NOT NULL,
                mensagem TEXT,
                disciplina VARCHAR(100),
                nivel_ensino VARCHAR(100),
                localizacao VARCHAR(100),
                horarios_preferenciais VARCHAR(255),
                duracao_aula INT DEFAULT 60,
                quantidade_aulas INT DEFAULT 1,
                tipo_aula ENUM('presencial', 'online', 'hibrido') DEFAULT 'presencial',
                data_inicio DATE,
                data_fim DATE,
                status ENUM('pendente', 'aceita', 'recusada') DEFAULT 'pendente',
                lida BOOLEAN DEFAULT FALSE,
                data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                data_visualizacao TIMESTAMP NULL,
                FOREIGN KEY (remetente_id) REFERENCES usuarios_unificada(id) ON DELETE CASCADE,
                FOREIGN KEY (destinatario_id) REFERENCES usuarios_unificada(id) ON DELETE CASCADE,
                INDEX idx_remetente (remetente_id),
                INDEX idx_destinatario (destinatario_id),
                INDEX idx_status (status)
            )";
            $db->exec($createTable);
        }

        $query = "INSERT INTO ofertas_servico (
            remetente_id, destinatario_id, valor_hora, mensagem, disciplina,
            nivel_ensino, localizacao, horarios_preferenciais, duracao_aula,
            quantidade_aulas, tipo_aula, data_inicio, data_fim, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendente')";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            $remetente_id, $destinatario_id, $valor_hora, $mensagem, $disciplina,
            $nivel_ensino, $localizacao, $horarios_preferenciais, $duracao_aula,
            $quantidade_aulas, $tipo_aula, $data_inicio, $data_fim
        ]);
        
        $oferta_id = $db->lastInsertId();
        
        echo json_encode(array(
            "success" => true,
            "message" => "Oferta de serviço criada com sucesso",
            "oferta_id" => $oferta_id
        ));
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(array("success" => false, "message" => "Erro ao criar oferta de serviço"));
    }
}

function listarOfertasServico($db) {
    $usuario_id = $_GET['usuario_id'] ?? '';
    
    if (!$usuario_id) {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "ID do usuário não fornecido"));
        return;
    }

    try {
        // Verificar se a tabela existe
        $checkTable = "SHOW TABLES LIKE 'ofertas_servico'";
        $stmt = $db->prepare($checkTable);
        $stmt->execute();
        
        if ($stmt->rowCount() == 0) {
            // Tabela não existe, retornar array vazio
            echo json_encode(array(
                "success" => true,
                "ofertas" => []
            ));
            return;
        }

        $query = "SELECT os.*, 
                         u1.nome as remetente_nome, 
                         u2.nome as destinatario_nome
                  FROM ofertas_servico os
                  INNER JOIN usuarios_unificada u1 ON os.remetente_id = u1.id
                  INNER JOIN usuarios_unificada u2 ON os.destinatario_id = u2.id
                  WHERE os.remetente_id = ? OR os.destinatario_id = ?
                  ORDER BY os.data_criacao DESC";
        
        $stmt = $db->prepare($query);
        $stmt->execute([$usuario_id, $usuario_id]);
        $ofertas = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode(array(
            "success" => true,
            "ofertas" => $ofertas
        ));
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(array("success" => false, "message" => "Erro ao listar ofertas de serviço"));
    }
}
?> 