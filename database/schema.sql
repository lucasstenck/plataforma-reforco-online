-- Criar banco de dados
CREATE DATABASE IF NOT EXISTS plataforma_reforco;
USE plataforma_reforco;

-- Tabela de usuários
CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    tipo ENUM('aluno', 'professor', 'admin') NOT NULL,
    telefone VARCHAR(20),
    data_nascimento DATE,
    foto_perfil VARCHAR(255),
    biografia TEXT,
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ativo BOOLEAN DEFAULT TRUE
);

-- Tabela de disciplinas
CREATE TABLE disciplinas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(50) NOT NULL,
    descricao TEXT,
    categoria VARCHAR(50)
);

-- Tabela de níveis de ensino
CREATE TABLE niveis_ensino (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(50) NOT NULL,
    descricao TEXT
);

-- Tabela de professores
CREATE TABLE professores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT,
    formacao VARCHAR(100),
    experiencia_anos INT,
    preco_hora DECIMAL(10,2),
    disponibilidade TEXT,
    qualificacoes TEXT,
    video_apresentacao VARCHAR(255),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabela de alunos
CREATE TABLE alunos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT,
    nivel_atual VARCHAR(50),
    objetivos_aprendizado TEXT,
    interesses TEXT,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabela de relação professor-disciplinas
CREATE TABLE professor_disciplinas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    professor_id INT,
    disciplina_id INT,
    nivel_ensino_id INT,
    FOREIGN KEY (professor_id) REFERENCES professores(id) ON DELETE CASCADE,
    FOREIGN KEY (disciplina_id) REFERENCES disciplinas(id) ON DELETE CASCADE,
    FOREIGN KEY (nivel_ensino_id) REFERENCES niveis_ensino(id) ON DELETE CASCADE
);

-- Tabela de ofertas de aulas
CREATE TABLE ofertas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    aluno_id INT,
    titulo VARCHAR(200) NOT NULL,
    disciplina VARCHAR(100) NOT NULL,
    nivel_ensino VARCHAR(100) NOT NULL,
    descricao TEXT NOT NULL,
    preco_maximo DECIMAL(10,2) NOT NULL,
    localizacao VARCHAR(200),
    data_limite DATE,
    horarios_preferenciais TEXT,
    requisitos_especiais TEXT,
    status ENUM('ativa', 'fechada', 'em_andamento') DEFAULT 'ativa',
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (aluno_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabela de aulas
CREATE TABLE aulas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    professor_id INT,
    aluno_id INT,
    disciplina_id INT,
    data_hora DATETIME,
    duracao_minutos INT,
    status ENUM('agendada', 'em_andamento', 'concluida', 'cancelada') DEFAULT 'agendada',
    observacoes TEXT,
    link_sala VARCHAR(255),
    FOREIGN KEY (professor_id) REFERENCES professores(id) ON DELETE CASCADE,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE,
    FOREIGN KEY (disciplina_id) REFERENCES disciplinas(id) ON DELETE CASCADE
);

-- Tabela de avaliações
CREATE TABLE avaliacoes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    professor_id INT,
    aluno_id INT,
    aula_id INT,
    nota INT CHECK (nota >= 1 AND nota <= 5),
    comentario TEXT,
    data_avaliacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (professor_id) REFERENCES professores(id) ON DELETE CASCADE,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE,
    FOREIGN KEY (aula_id) REFERENCES aulas(id) ON DELETE CASCADE
);

-- Tabela de materiais
CREATE TABLE materiais (
    id INT PRIMARY KEY AUTO_INCREMENT,
    professor_id INT,
    disciplina_id INT,
    titulo VARCHAR(100),
    descricao TEXT,
    tipo_arquivo VARCHAR(20),
    url_arquivo VARCHAR(255),
    data_upload TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (professor_id) REFERENCES professores(id) ON DELETE CASCADE,
    FOREIGN KEY (disciplina_id) REFERENCES disciplinas(id) ON DELETE CASCADE
);

-- Tabela de progresso do aluno
CREATE TABLE progresso_aluno (
    id INT PRIMARY KEY AUTO_INCREMENT,
    aluno_id INT,
    disciplina_id INT,
    professor_id INT,
    topico VARCHAR(100),
    notas TEXT,
    melhorias TEXT,
    data_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE,
    FOREIGN KEY (disciplina_id) REFERENCES disciplinas(id) ON DELETE CASCADE,
    FOREIGN KEY (professor_id) REFERENCES professores(id) ON DELETE CASCADE
);

-- Tabela de notificações
CREATE TABLE notificacoes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT,
    titulo VARCHAR(100),
    mensagem TEXT,
    tipo ENUM('email', 'sms', 'sistema'),
    lida BOOLEAN DEFAULT FALSE,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Inserir dados iniciais
INSERT INTO disciplinas (nome, descricao, categoria) VALUES
('Matemática', 'Matemática do ensino fundamental ao superior', 'Exatas'),
('Física', 'Física clássica e moderna', 'Exatas'),
('Química', 'Química geral e específica', 'Exatas'),
('Biologia', 'Biologia celular e molecular', 'Ciências'),
('História', 'História geral e do Brasil', 'Humanas'),
('Geografia', 'Geografia física e humana', 'Humanas'),
('Português', 'Gramática e literatura', 'Linguagens'),
('Inglês', 'Inglês instrumental e conversação', 'Linguagens'),
('Filosofia', 'Filosofia clássica e contemporânea', 'Humanas'),
('Sociologia', 'Sociologia geral e específica', 'Humanas');

INSERT INTO niveis_ensino (nome, descricao) VALUES
('Ensino Fundamental I', '1º ao 5º ano'),
('Ensino Fundamental II', '6º ao 9º ano'),
('Ensino Médio', '1º ao 3º ano'),
('Pré-Vestibular', 'Preparação para vestibular'),
('Nível Superior', 'Graduação e pós-graduação');

-- Inserir usuário admin
INSERT INTO usuarios (nome, email, senha, tipo) VALUES
('Administrador', 'admin@plataforma.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Inserir 16 professores genéricos
INSERT INTO usuarios (nome, email, senha, tipo, telefone, foto_perfil, biografia) VALUES
('Prof. Dr. Carlos Silva', 'carlos.silva@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0001', 'foto-perfil-professor/1.png', 'Doutor em Matemática pela USP com 15 anos de experiência. Especialista em álgebra linear e cálculo diferencial. Já formou mais de 500 alunos para vestibulares de medicina e engenharia.'),
('Profa. Dra. Ana Santos', 'ana.santos@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0002', 'foto-perfil-professor/2.jpg', 'Mestre em Física pela UNICAMP. Especialista em mecânica quântica e física moderna. Experiência de 12 anos lecionando para alunos do ensino médio e pré-vestibular.'),
('Prof. Marcos Oliveira', 'marcos.oliveira@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0003', 'foto-perfil-professor/3.jfif', 'Licenciado em Química pela UFMG. Especialista em química orgânica e inorgânica. Metodologia prática e interativa para facilitar o aprendizado.'),
('Profa. Juliana Costa', 'juliana.costa@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0004', 'foto-perfil-professor/4.jfif', 'Bióloga com mestrado em Genética. Especialista em biologia celular e molecular. Experiência de 8 anos em preparação para vestibulares.'),
('Prof. Roberto Lima', 'roberto.lima@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0005', 'foto-perfil-professor/5.jpg', 'Historiador com doutorado pela UFRJ. Especialista em história do Brasil e história contemporânea. Metodologia baseada em análise crítica e contextualização.'),
('Profa. Fernanda Alves', 'fernanda.alves@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0006', 'foto-perfil-professor/6.jfif', 'Geógrafa com especialização em geografia humana. Experiência de 10 anos lecionando geografia para ensino médio e pré-vestibular.'),
('Prof. Thiago Martins', 'thiago.martins@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0007', 'foto-perfil-professor/7.jfif', 'Letras pela USP com especialização em gramática e literatura. Especialista em redação e interpretação de textos.'),
('Profa. Camila Rodrigues', 'camila.rodrigues@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0008', 'foto-perfil-professor/8.jpg', 'Professora de inglês com certificação CELTA. Especialista em inglês instrumental e conversação. Experiência de 6 anos em escolas de idiomas.'),
('Prof. Diego Pereira', 'diego.pereira@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0009', 'foto-perfil-professor/9.webp', 'Filósofo com mestrado pela UFMG. Especialista em filosofia clássica e contemporânea. Metodologia baseada em diálogo socrático.'),
('Profa. Larissa Souza', 'larissa.souza@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0010', 'foto-perfil-professor/10.jpg', 'Socióloga com doutorado pela USP. Especialista em sociologia contemporânea e análise social. Experiência de 9 anos em ensino superior.'),
('Prof. Rafael Mendes', 'rafael.mendes@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0011', 'foto-perfil-professor/11.jfif', 'Matemático com especialização em geometria analítica. Experiência de 7 anos em escolas técnicas e pré-vestibular.'),
('Profa. Beatriz Ferreira', 'beatriz.ferreira@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0012', 'foto-perfil-professor/12.jfif', 'Física com mestrado em astrofísica. Especialista em física moderna e astronomia. Metodologia experimental e interativa.'),
('Prof. Lucas Cardoso', 'lucas.cardoso@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0013', 'foto-perfil-professor/13.avif', 'Químico industrial com especialização em química analítica. Experiência de 11 anos em laboratórios e ensino.'),
('Profa. Gabriela Santos', 'gabriela.santos@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0014', 'foto-perfil-professor/14.jfif', 'Bióloga com especialização em ecologia. Especialista em biologia ambiental e sustentabilidade.'),
('Prof. André Silva', 'andre.silva@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0015', 'foto-perfil-professor/15.avif', 'Historiador com especialização em história medieval. Experiência de 8 anos em museus e ensino.'),
('Profa. Mariana Costa', 'mariana.costa@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'professor', '(11) 99999-0016', 'foto-perfil-professor/16.jfif', 'Geógrafa com mestrado em geografia física. Especialista em climatologia e geomorfologia.');

-- Inserir 10 alunos genéricos
INSERT INTO usuarios (nome, email, senha, tipo, telefone, foto_perfil, biografia) VALUES
('João Pedro Silva', 'joao.silva@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'aluno', '(11) 98888-0001', 'foto-perfil-aluno/1.jpg', 'Aluno do 3º ano do ensino médio. Interessado em medicina e precisa de reforço em biologia e química.'),
('Maria Clara Santos', 'maria.santos@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'aluno', '(11) 98888-0002', 'foto-perfil-aluno/2.jpg', 'Aluna do 2º ano do ensino médio. Sonha em cursar engenharia e precisa de ajuda em matemática e física.'),
('Pedro Oliveira', 'pedro.oliveira@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'aluno', '(11) 98888-0003', 'foto-perfil-aluno/3.jpg', 'Aluno do 9º ano do ensino fundamental. Tem dificuldades em português e história.'),
('Ana Beatriz Costa', 'ana.costa@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'aluno', '(11) 98888-0004', 'foto-perfil-aluno/4.jpeg', 'Aluna do 1º ano do ensino médio. Interessada em direito e precisa de reforço em história e geografia.'),
('Lucas Mendes', 'lucas.mendes@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'aluno', '(11) 98888-0005', 'foto-perfil-aluno/5.jpg', 'Aluno do 3º ano do ensino médio. Pretende cursar administração e precisa de ajuda em matemática.'),
('Isabella Ferreira', 'isabella.ferreira@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'aluno', '(11) 98888-0006', 'foto-perfil-aluno/6.jpg', 'Aluna do 2º ano do ensino médio. Interessada em psicologia e precisa de reforço em biologia.'),
('Matheus Cardoso', 'matheus.cardoso@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'aluno', '(11) 98888-0007', 'foto-perfil-aluno/7.webp', 'Aluno do 8º ano do ensino fundamental. Tem dificuldades em matemática e ciências.'),
('Sofia Rodrigues', 'sofia.rodrigues@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'aluno', '(11) 98888-0008', 'foto-perfil-aluno/8.jpeg', 'Aluna do 1º ano do ensino médio. Interessada em arquitetura e precisa de ajuda em física e matemática.'),
('Gabriel Alves', 'gabriel.alves@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'aluno', '(11) 98888-0009', 'foto-perfil-aluno/9.jpeg', 'Aluno do 3º ano do ensino médio. Pretende cursar engenharia civil e precisa de reforço em física.'),
('Laura Martins', 'laura.martins@email.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'aluno', '(11) 98888-0010', 'foto-perfil-aluno/10.jpg', 'Aluna do 2º ano do ensino médio. Interessada em medicina veterinária e precisa de ajuda em biologia.');

-- Inserir perfis de professores
INSERT INTO professores (usuario_id, formacao, experiencia_anos, preco_hora, disponibilidade, qualificacoes) VALUES
(2, 'Doutorado em Matemática - USP', 15, 80.00, 'Segunda a Sexta: 14h-22h, Sábado: 9h-17h', 'Doutor em Matemática, Especialista em Álgebra Linear, Mestre em Educação Matemática'),
(3, 'Mestrado em Física - UNICAMP', 12, 75.00, 'Terça a Sábado: 15h-21h', 'Mestre em Física, Especialista em Mecânica Quântica, Licenciado em Física'),
(4, 'Licenciatura em Química - UFMG', 8, 65.00, 'Segunda a Sexta: 16h-20h, Sábado: 9h-15h', 'Licenciado em Química, Especialista em Química Orgânica'),
(5, 'Mestrado em Genética - UFMG', 8, 70.00, 'Segunda a Quinta: 14h-20h', 'Mestre em Genética, Especialista em Biologia Celular'),
(6, 'Doutorado em História - UFRJ', 10, 60.00, 'Terça a Sexta: 15h-21h, Sábado: 10h-16h', 'Doutor em História, Especialista em História do Brasil'),
(7, 'Especialização em Geografia - USP', 10, 55.00, 'Segunda a Sexta: 16h-22h', 'Especialista em Geografia Humana, Licenciada em Geografia'),
(8, 'Licenciatura em Letras - USP', 6, 60.00, 'Segunda a Quinta: 14h-20h, Sábado: 9h-15h', 'Licenciado em Letras, Especialista em Gramática'),
(9, 'Certificação CELTA - Cambridge', 6, 70.00, 'Segunda a Sexta: 15h-21h', 'Certificação CELTA, Especialista em Inglês Instrumental'),
(10, 'Mestrado em Filosofia - UFMG', 7, 65.00, 'Terça a Sábado: 16h-22h', 'Mestre em Filosofia, Especialista em Filosofia Clássica'),
(11, 'Doutorado em Sociologia - USP', 9, 75.00, 'Segunda a Quinta: 14h-20h', 'Doutora em Sociologia, Especialista em Sociologia Contemporânea'),
(12, 'Especialização em Geometria - USP', 7, 70.00, 'Segunda a Sexta: 15h-21h', 'Especialista em Geometria Analítica, Licenciado em Matemática'),
(13, 'Mestrado em Astrofísica - USP', 5, 80.00, 'Terça a Sábado: 16h-22h', 'Mestre em Astrofísica, Especialista em Física Moderna'),
(14, 'Especialização em Química Analítica - UFMG', 11, 65.00, 'Segunda a Sexta: 14h-20h', 'Especialista em Química Analítica, Químico Industrial'),
(15, 'Especialização em Ecologia - USP', 6, 60.00, 'Segunda a Quinta: 15h-21h', 'Especialista em Ecologia, Bióloga'),
(16, 'Especialização em História Medieval - UFRJ', 8, 55.00, 'Terça a Sexta: 16h-22h', 'Especialista em História Medieval, Licenciado em História'),
(17, 'Mestrado em Geografia Física - USP', 7, 60.00, 'Segunda a Sexta: 14h-20h', 'Mestre em Geografia Física, Especialista em Climatologia');

-- Inserir perfis de alunos
INSERT INTO alunos (usuario_id, nivel_atual, objetivos_aprendizado, interesses) VALUES
(18, '3º ano do Ensino Médio', 'Preparação para vestibular de medicina', 'Biologia, Química, Matemática'),
(19, '2º ano do Ensino Médio', 'Preparação para vestibular de engenharia', 'Matemática, Física, Química'),
(20, '9º ano do Ensino Fundamental', 'Melhorar notas em português e história', 'Português, História, Geografia'),
(21, '1º ano do Ensino Médio', 'Preparação para vestibular de direito', 'História, Geografia, Português'),
(22, '3º ano do Ensino Médio', 'Preparação para vestibular de administração', 'Matemática, Português, História'),
(23, '2º ano do Ensino Médio', 'Preparação para vestibular de psicologia', 'Biologia, Português, História'),
(24, '8º ano do Ensino Fundamental', 'Melhorar notas em matemática e ciências', 'Matemática, Ciências, Português'),
(25, '1º ano do Ensino Médio', 'Preparação para vestibular de arquitetura', 'Física, Matemática, História'),
(26, '3º ano do Ensino Médio', 'Preparação para vestibular de engenharia civil', 'Física, Matemática, Química'),
(27, '2º ano do Ensino Médio', 'Preparação para vestibular de medicina veterinária', 'Biologia, Química, Matemática');

-- Inserir algumas ofertas de exemplo
INSERT INTO ofertas (aluno_id, titulo, disciplina, nivel_ensino, descricao, preco_maximo, localizacao, data_limite, horarios_preferenciais, requisitos_especiais) VALUES
(18, 'Aulas de Biologia para Vestibular de Medicina', 'Biologia', 'Pré-Vestibular', 'Preciso de aulas de biologia focadas em vestibular de medicina. Tenho dificuldades em genética e ecologia. Preciso de um professor experiente em vestibulares.', 80.00, 'São Paulo, SP - Zona Sul', '2024-12-31', 'Segundas e quartas das 19h às 21h', 'Professor com experiência em vestibular de medicina'),
(19, 'Reforço em Matemática para Engenharia', 'Matemática', 'Pré-Vestibular', 'Preciso de ajuda em matemática para vestibular de engenharia. Tenho dificuldades em cálculo e geometria analítica.', 70.00, 'São Paulo, SP - Zona Oeste', '2024-12-31', 'Terças e quintas das 18h às 20h', 'Professor com experiência em vestibulares de engenharia'),
(20, 'Aulas de Português e História', 'Português', 'Ensino Fundamental II', 'Preciso de ajuda em português e história. Tenho dificuldades em interpretação de texto e história do Brasil.', 60.00, 'São Paulo, SP - Zona Norte', '2024-12-31', 'Sábados das 9h às 11h', 'Professor paciente e didático'),
(21, 'Preparação para Direito', 'História', 'Ensino Médio', 'Preciso de aulas de história e geografia para vestibular de direito. Foco em história do Brasil e geografia política.', 65.00, 'São Paulo, SP - Centro', '2024-12-31', 'Segundas e quartas das 20h às 22h', 'Professor com experiência em vestibular de direito'),
(22, 'Matemática para Administração', 'Matemática', 'Pré-Vestibular', 'Preciso de aulas de matemática para vestibular de administração. Foco em matemática financeira e estatística.', 75.00, 'São Paulo, SP - Zona Leste', '2024-12-31', 'Terças e sextas das 19h às 21h', 'Professor com experiência em matemática financeira');

-- Inserir relações professor-disciplinas
INSERT INTO professor_disciplinas (professor_id, disciplina_id, nivel_ensino_id) VALUES
-- Prof. Carlos Silva - Matemática
(1, 1, 3), (1, 1, 4), (1, 1, 5),
-- Profa. Ana Santos - Física
(2, 2, 3), (2, 2, 4), (2, 2, 5),
-- Prof. Marcos Oliveira - Química
(3, 3, 3), (3, 3, 4), (3, 3, 5),
-- Profa. Juliana Costa - Biologia
(4, 4, 3), (4, 4, 4), (4, 4, 5),
-- Prof. Roberto Lima - História
(5, 5, 3), (5, 5, 4), (5, 5, 5),
-- Profa. Fernanda Alves - Geografia
(6, 6, 3), (6, 6, 4), (6, 6, 5),
-- Prof. Thiago Martins - Português
(7, 7, 3), (7, 7, 4), (7, 7, 5),
-- Profa. Camila Rodrigues - Inglês
(8, 8, 3), (8, 8, 4), (8, 8, 5),
-- Prof. Diego Pereira - Filosofia
(9, 9, 3), (9, 9, 4), (9, 9, 5),
-- Profa. Larissa Souza - Sociologia
(10, 10, 3), (10, 10, 4), (10, 10, 5),
-- Prof. Rafael Mendes - Matemática
(11, 1, 3), (11, 1, 4), (11, 1, 5),
-- Profa. Beatriz Ferreira - Física
(12, 2, 3), (12, 2, 4), (12, 2, 5),
-- Prof. Lucas Cardoso - Química
(13, 3, 3), (13, 3, 4), (13, 3, 5),
-- Profa. Gabriela Santos - Biologia
(14, 4, 3), (14, 4, 4), (14, 4, 5),
-- Prof. André Silva - História
(15, 5, 3), (15, 5, 4), (15, 5, 5),
-- Profa. Mariana Costa - Geografia
(16, 6, 3), (16, 6, 4), (16, 6, 5);

-- Inserir algumas avaliações de exemplo
INSERT INTO avaliacoes (professor_id, aluno_id, nota, comentario) VALUES
(1, 1, 5, 'Excelente professor! Conseguiu explicar conceitos complexos de forma clara.'),
(2, 2, 5, 'Profa. Ana é muito didática e paciente. Recomendo muito!'),
(3, 3, 4, 'Bom professor, explica bem mas poderia ser mais dinâmico.'),
(4, 4, 5, 'Profa. Juliana é incrível! Conseguiu me fazer gostar de biologia.'),
(5, 5, 4, 'Prof. Roberto tem muito conhecimento e consegue contextualizar bem a história.'),
(6, 6, 5, 'Profa. Fernanda é muito atenciosa e explica geografia de forma interessante.'),
(7, 7, 4, 'Prof. Thiago é muito bom em gramática, mas poderia ser mais interativo.'),
(8, 8, 5, 'Profa. Camila é excelente! Minha pronúncia melhorou muito.'),
(9, 9, 4, 'Prof. Diego é muito filosófico, mas às vezes fica muito abstrato.'),
(10, 10, 5, 'Profa. Larissa é incrível! Conseguiu me fazer entender sociologia.'),
(11, 1, 5, 'Prof. Rafael é muito bom em geometria!'),
(12, 2, 4, 'Profa. Beatriz é muito dedicada, mas às vezes fica muito técnica.'),
(13, 3, 5, 'Prof. Lucas é excelente em química orgânica!'),
(14, 4, 4, 'Profa. Gabriela é muito boa, mas poderia ter mais material prático.'),
(15, 5, 5, 'Prof. André é muito bom em história medieval!'),
(16, 6, 4, 'Profa. Mariana é muito atenciosa e explica bem climatologia.'); 

-- Inserir mais professores para testar paginação
INSERT INTO professores (id, nome, email, foto_perfil, biografia, formacao, experiencia_anos, preco_hora, qualificacoes, disponibilidade) VALUES
(7, 'Prof. Dr. Roberto Santos', 'roberto.santos@email.com', 'foto-perfil-professor/7.jpg', 'Professor doutor em Física com especialização em Mecânica Quântica. Mais de 20 anos de experiência em ensino superior e preparação para vestibulares.', 'Doutorado em Física - USP', 20, 90.00, 'Doutor em Física, Especialista em Mecânica Quântica', 'Segunda, Terça, Quarta, Quinta, Sexta, Sábado'),
(8, 'Profa. Dra. Fernanda Lima', 'fernanda.lima@email.com', 'foto-perfil-professor/8.jpg', 'Professora doutora em Química com vasta experiência em ensino médio e superior. Especialista em química orgânica e preparação para ENEM.', 'Doutorado em Química - UNICAMP', 18, 85.00, 'Doutora em Química, Especialista em Química Orgânica', 'Segunda, Terça, Quarta, Quinta, Sexta'),
(9, 'Prof. Dr. Marcelo Costa', 'marcelo.costa@email.com', 'foto-perfil-professor/9.jpg', 'Professor doutor em Biologia com especialização em Genética. Experiência em ensino médio e preparação para vestibulares de medicina.', 'Doutorado em Biologia - UFMG', 15, 80.00, 'Doutor em Biologia, Especialista em Genética', 'Segunda, Terça, Quarta, Quinta, Sexta'),
(10, 'Profa. Dra. Juliana Silva', 'juliana.silva@email.com', 'foto-perfil-professor/10.jpg', 'Professora doutora em História com especialização em História Medieval. Experiência em ensino fundamental, médio e superior.', 'Doutorado em História - UFRJ', 12, 75.00, 'Doutora em História, Especialista em História Medieval', 'Segunda, Terça, Quarta, Quinta, Sexta'),
(11, 'Prof. Dr. Ricardo Oliveira', 'ricardo.oliveira@email.com', 'foto-perfil-professor/11.jpg', 'Professor doutor em Geografia com especialização em Geografia Humana. Experiência em ensino médio e preparação para vestibulares.', 'Doutorado em Geografia - UNESP', 14, 70.00, 'Doutor em Geografia, Especialista em Geografia Humana', 'Segunda, Terça, Quarta, Quinta, Sexta'),
(12, 'Profa. Dra. Patricia Martins', 'patricia.martins@email.com', 'foto-perfil-professor/12.jpg', 'Professora doutora em Literatura com especialização em Literatura Brasileira. Experiência em ensino médio e preparação para vestibulares.', 'Doutorado em Literatura - UFSC', 16, 75.00, 'Doutora em Literatura, Especialista em Literatura Brasileira', 'Segunda, Terça, Quarta, Quinta, Sexta'),
(13, 'Prof. Dr. Carlos Eduardo', 'carlos.eduardo@email.com', 'foto-perfil-professor/13.jpg', 'Professor doutor em Filosofia com especialização em Ética. Experiência em ensino médio e preparação para vestibulares.', 'Doutorado em Filosofia - UFRGS', 13, 70.00, 'Doutor em Filosofia, Especialista em Ética', 'Segunda, Terça, Quarta, Quinta, Sexta'),
(14, 'Profa. Dra. Ana Paula', 'ana.paula@email.com', 'foto-perfil-professor/14.jpg', 'Professora doutora em Sociologia com especialização em Sociologia Urbana. Experiência em ensino médio e superior.', 'Doutorado em Sociologia - UFPR', 11, 65.00, 'Doutora em Sociologia, Especialista em Sociologia Urbana', 'Segunda, Terça, Quarta, Quinta, Sexta'),
(15, 'Prof. Dr. Luiz Fernando', 'luiz.fernando@email.com', 'foto-perfil-professor/15.jpg', 'Professor doutor em Educação Física com especialização em Fisiologia do Exercício. Experiência em ensino fundamental e médio.', 'Doutorado em Educação Física - UNICAMP', 10, 60.00, 'Doutor em Educação Física, Especialista em Fisiologia', 'Segunda, Terça, Quarta, Quinta, Sexta, Sábado'),
(16, 'Profa. Dra. Maria Clara', 'maria.clara@email.com', 'foto-perfil-professor/16.jpg', 'Professora doutora em Artes com especialização em História da Arte. Experiência em ensino fundamental, médio e superior.', 'Doutorado em Artes - UFRJ', 9, 65.00, 'Doutora em Artes, Especialista em História da Arte', 'Segunda, Terça, Quarta, Quinta, Sexta'),
(17, 'Prof. Dr. João Pedro', 'joao.pedro@email.com', 'foto-perfil-professor/17.jpg', 'Professor doutor em Psicologia com especialização em Psicologia Educacional. Experiência em ensino médio e preparação para vestibulares.', 'Doutorado em Psicologia - USP', 8, 70.00, 'Doutor em Psicologia, Especialista em Psicologia Educacional', 'Segunda, Terça, Quarta, Quinta, Sexta');

-- Inserir disciplinas para os novos professores
INSERT INTO disciplinas_professor (professor_id, disciplina, nivel) VALUES
(7, 'Física', 'Ensino Médio'),
(7, 'Física', 'Pré-Vestibular'),
(7, 'Matemática', 'Ensino Médio'),
(8, 'Química', 'Ensino Médio'),
(8, 'Química', 'Pré-Vestibular'),
(8, 'Biologia', 'Ensino Médio'),
(9, 'Biologia', 'Ensino Médio'),
(9, 'Biologia', 'Pré-Vestibular'),
(9, 'Química', 'Ensino Médio'),
(10, 'História', 'Ensino Médio'),
(10, 'História', 'Pré-Vestibular'),
(10, 'Geografia', 'Ensino Médio'),
(11, 'Geografia', 'Ensino Médio'),
(11, 'Geografia', 'Pré-Vestibular'),
(11, 'História', 'Ensino Médio'),
(12, 'Literatura', 'Ensino Médio'),
(12, 'Literatura', 'Pré-Vestibular'),
(12, 'Redação', 'Ensino Médio'),
(13, 'Filosofia', 'Ensino Médio'),
(13, 'Filosofia', 'Pré-Vestibular'),
(13, 'Sociologia', 'Ensino Médio'),
(14, 'Sociologia', 'Ensino Médio'),
(14, 'Sociologia', 'Pré-Vestibular'),
(14, 'Filosofia', 'Ensino Médio'),
(15, 'Educação Física', 'Ensino Médio'),
(15, 'Biologia', 'Ensino Médio'),
(16, 'Artes', 'Ensino Médio'),
(16, 'História', 'Ensino Médio'),
(17, 'Psicologia', 'Ensino Superior'),
(17, 'Filosofia', 'Ensino Médio');

-- Inserir algumas avaliações para os novos professores
INSERT INTO avaliacoes (id, professor_id, aluno_id, nota, comentario, data_avaliacao) VALUES
(17, 7, 1, 5, 'Excelente professor de física! Explica de forma muito clara.', '2024-01-15'),
(18, 8, 2, 4, 'Muito boa professora de química, explica bem os conceitos.', '2024-01-16'),
(19, 9, 3, 5, 'Professor muito dedicado e paciente com biologia.', '2024-01-17'),
(20, 10, 4, 4, 'Ótima professora de história, aulas muito interessantes.', '2024-01-18'),
(21, 11, 5, 5, 'Excelente professor de geografia, muito conhecimento.', '2024-01-19'),
(22, 12, 6, 4, 'Professora muito boa de literatura, explica bem os textos.', '2024-01-20'),
(23, 13, 1, 5, 'Professor excelente de filosofia, aulas muito profundas.', '2024-01-21'),
(24, 14, 2, 4, 'Ótima professora de sociologia, muito clara nas explicações.', '2024-01-22'),
(25, 15, 3, 5, 'Professor muito bom de educação física, aulas dinâmicas.', '2024-01-23'),
(26, 16, 4, 4, 'Excelente professora de artes, muito criativa.', '2024-01-24'),
(27, 17, 5, 5, 'Professor muito bom de psicologia, explica bem os conceitos.', '2024-01-25'); 