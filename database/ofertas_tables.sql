-- Tabela para armazenar ofertas de aulas criadas por alunos
CREATE TABLE IF NOT EXISTS ofertas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    disciplina VARCHAR(100) NOT NULL,
    nivel_ensino VARCHAR(100) NOT NULL,
    descricao TEXT NOT NULL,
    preco_maximo DECIMAL(10,2) NOT NULL,
    localizacao VARCHAR(100),
    data_limite DATE NULL,
    horarios_preferenciais VARCHAR(100),
    requisitos_especiais TEXT,
    aluno_id INT NOT NULL,
    status ENUM('ativa', 'fechada', 'em_andamento') DEFAULT 'ativa',
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (aluno_id) REFERENCES usuarios_unificada(id) ON DELETE CASCADE,
    INDEX idx_aluno (aluno_id),
    INDEX idx_status (status),
    INDEX idx_disciplina (disciplina),
    INDEX idx_localizacao (localizacao)
);

-- Tabela para armazenar respostas de professores às ofertas
CREATE TABLE IF NOT EXISTS respostas_ofertas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    oferta_id INT NOT NULL,
    professor_id INT NOT NULL,
    mensagem TEXT NOT NULL,
    preco_proposto DECIMAL(10,2) NOT NULL,
    status ENUM('pendente', 'aceita', 'recusada') DEFAULT 'pendente',
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_resposta TIMESTAMP NULL,
    FOREIGN KEY (oferta_id) REFERENCES ofertas(id) ON DELETE CASCADE,
    FOREIGN KEY (professor_id) REFERENCES usuarios_unificada(id) ON DELETE CASCADE,
    INDEX idx_oferta (oferta_id),
    INDEX idx_professor (professor_id),
    INDEX idx_status (status)
);
