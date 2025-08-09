-- Script para corrigir codificação UTF-8 no banco de dados
-- Execute este script no MySQL para corrigir os caracteres especiais

-- 1. Alterar a codificação do banco de dados
ALTER DATABASE plataforma_reforco CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2. Alterar a codificação de todas as tabelas
ALTER TABLE usuarios CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE disciplinas CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE niveis_ensino CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE professores CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE alunos CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE professor_disciplinas CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE ofertas CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE aulas CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE avaliacoes CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE materiais CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE progresso_aluno CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE notificacoes CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 3. Corrigir dados específicos com problemas de codificação
UPDATE usuarios SET nome = 'Prof. André Silva' WHERE id = 16;
UPDATE usuarios SET nome = 'Prof. Dr. Carlos Silva' WHERE id = 2;
UPDATE usuarios SET nome = 'Prof. Lucas Cardoso' WHERE id = 14;

-- 4. Corrigir formações com problemas de codificação
UPDATE professores SET formacao = 'Doutorado em Matemática - USP' WHERE usuario_id = 2;
UPDATE professores SET formacao = 'Especialização em História Medieval - UFRJ' WHERE usuario_id = 16;
UPDATE professores SET formacao = 'Especialização em Química Analítica - UFMG' WHERE usuario_id = 14;

-- 5. Corrigir qualificações com problemas de codificação
UPDATE professores SET qualificacoes = 'Especialista em História Medieval, Licenciado em História' WHERE usuario_id = 16;
UPDATE professores SET qualificacoes = 'Especialista em Química Analítica, Químico Industrial' WHERE usuario_id = 14;

-- 6. Verificar se as correções foram aplicadas
SELECT id, nome FROM usuarios WHERE tipo = 'professor' ORDER BY id;
SELECT usuario_id, formacao FROM professores ORDER BY usuario_id;
