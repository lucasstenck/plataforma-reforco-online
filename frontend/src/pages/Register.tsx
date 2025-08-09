import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Register.css';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    telefone: '',
    tipo: 'aluno',
    // Campos específicos para professores
    formacao: '',
    experiencia_anos: '',
    preco_hora: '',
    qualificacoes: '',
    biografia: ''
  });
  
  // Estados para disciplinas e níveis de ensino
  const [disciplinas, setDisciplinas] = useState<Array<{id: number, nome: string, descricao: string}>>([]);
  const [niveisEnsino, setNiveisEnsino] = useState<Array<{id: number, nome: string, descricao: string}>>([]);
  const [disciplinasSelecionadas, setDisciplinasSelecionadas] = useState<Array<{disciplina_id: number, nivel_ensino_id: number}>>([]);
  const [fotoPerfil, setFotoPerfil] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  // Carregar disciplinas e níveis de ensino
  React.useEffect(() => {
    const carregarDados = async () => {
      try {
        // Carregar disciplinas
        const responseDisciplinas = await fetch('/backend/api/disciplinas.php?action=listar');
        const dataDisciplinas = await responseDisciplinas.json();
        if (dataDisciplinas.success) {
          setDisciplinas(dataDisciplinas.disciplinas);
        }

        // Carregar níveis de ensino
        const responseNiveis = await fetch('/backend/api/niveis_ensino.php?action=listar');
        const dataNiveis = await responseNiveis.json();
        if (dataNiveis.success) {
          setNiveisEnsino(dataNiveis.niveis);
        }
      } catch (err) {
        console.error('Erro ao carregar dados:', err);
      }
    };

    carregarDados();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Se está mudando o tipo para professor, adicionar "Prof. " ao nome se não tiver
    if (name === 'tipo' && value === 'professor') {
      setFormData(prev => {
        const nomeAtual = prev.nome;
        const nomeComProf = nomeAtual.startsWith('Prof. ') ? nomeAtual : `Prof. ${nomeAtual}`;
        
        return {
          ...prev,
          [name]: value,
          nome: nomeComProf
        };
      });
      
      // Se não há disciplinas selecionadas, adicionar uma
      if (disciplinasSelecionadas.length === 0) {
        adicionarDisciplinaNivel();
      }
    } else if (name === 'tipo' && value === 'aluno') {
      // Se está mudando para aluno, remover "Prof. " do nome
      setFormData(prev => {
        const nomeAtual = prev.nome;
        const nomeSemProf = nomeAtual.replace(/^Prof\.\s*/, '');
        
        return {
          ...prev,
          [name]: value,
          nome: nomeSemProf
        };
      });
    } else if (name === 'nome') {
      // Se está editando o nome, manter o prefixo "Prof. " se for professor
      setFormData(prev => {
        const nomeSemProf = value.replace(/^Prof\.\s*/, '');
        const nomeFinal = prev.tipo === 'professor' ? `Prof. ${nomeSemProf}` : nomeSemProf;
        
        return {
          ...prev,
          [name]: nomeFinal
        };
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFotoPerfil(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setFotoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Funções para gerenciar disciplinas e níveis de ensino
  const adicionarDisciplinaNivel = () => {
    if (disciplinasSelecionadas.length >= 3) {
      alert('Você pode selecionar no máximo 3 disciplinas/níveis');
      return;
    }
    
    const novaSelecao = {
      disciplina_id: 0,
      nivel_ensino_id: 0
    };
    setDisciplinasSelecionadas([...disciplinasSelecionadas, novaSelecao]);
  };

  const removerDisciplinaNivel = (index: number) => {
    const novasSelecoes = disciplinasSelecionadas.filter((_, i) => i !== index);
    setDisciplinasSelecionadas(novasSelecoes);
  };

  const atualizarDisciplinaNivel = (index: number, campo: 'disciplina_id' | 'nivel_ensino_id', valor: number) => {
    const novasSelecoes = [...disciplinasSelecionadas];
    novasSelecoes[index] = {
      ...novasSelecoes[index],
      [campo]: valor
    };
    setDisciplinasSelecionadas(novasSelecoes);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (formData.senha !== formData.confirmarSenha) {
      setError('As senhas não coincidem');
      setLoading(false);
      return;
    }

    if (formData.senha.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres');
      setLoading(false);
      return;
    }

    // Validação específica para professores
    if (formData.tipo === 'professor') {
      if (disciplinasSelecionadas.length === 0) {
        setError('Selecione pelo menos uma disciplina e nível de ensino');
        setLoading(false);
        return;
      }
      
      // Verificar se todas as seleções estão completas
      const selecoesIncompletas = disciplinasSelecionadas.some(
        selecao => selecao.disciplina_id === 0 || selecao.nivel_ensino_id === 0
      );
      
      if (selecoesIncompletas) {
        setError('Complete todas as seleções de disciplinas e níveis de ensino');
        setLoading(false);
        return;
      }
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('action', 'register');
      formDataToSend.append('nome', formData.nome);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('senha', formData.senha);
      formDataToSend.append('tipo', formData.tipo);
      formDataToSend.append('telefone', formData.telefone);
      
      // Dados específicos para professores
      if (formData.tipo === 'professor') {
        formDataToSend.append('formacao', formData.formacao);
        formDataToSend.append('experiencia_anos', formData.experiencia_anos);
        formDataToSend.append('preco_hora', formData.preco_hora);
        formDataToSend.append('qualificacoes', formData.qualificacoes);
        formDataToSend.append('biografia', formData.biografia);
        
        // Adicionar disciplinas e níveis selecionados
        formDataToSend.append('disciplinas_niveis', JSON.stringify(disciplinasSelecionadas));
      }
      
      if (fotoPerfil) {
        formDataToSend.append('foto_perfil', fotoPerfil);
      }



      const response = await fetch('/backend/api/auth.php', {
        method: 'POST',
        body: formDataToSend
      });

      console.log('Status da resposta:', response.status);
      console.log('Headers da resposta:', response.headers);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Resposta do servidor:', data);

      if (data.success) {
        // Fazer login automático após cadastro
        const loginResponse = await fetch('/backend/api/auth.php', {
          method: 'POST',
          body: formDataToSend // Reutilizar os dados do cadastro
        });

        if (loginResponse.ok) {
          const loginData = await loginResponse.json();
          if (loginData.success) {
            // Usar o contexto de autenticação
            login(loginData.user);
            setSuccess('Conta criada com sucesso! Redirecionando...');
            setTimeout(() => {
              navigate('/dashboard');
            }, 1500);
          } else {
            setSuccess('Conta criada com sucesso! Faça login para continuar.');
            setTimeout(() => {
              navigate('/login');
            }, 2000);
          }
        } else {
          setSuccess('Conta criada com sucesso! Faça login para continuar.');
          setTimeout(() => {
            navigate('/login');
          }, 2000);
        }
      } else {
        setError(data.message || 'Erro ao criar conta');
      }
    } catch (err) {
      console.error('Erro na requisição:', err);
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="container">
        <div className="register-card">
          <h2>Criar Conta</h2>
          <p className="register-subtitle">Junte-se à nossa plataforma de reforço escolar</p>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <form onSubmit={handleSubmit} className="register-form">
            <div className="form-group">
              <label htmlFor="nome">Nome Completo</label>
              <input
                type="text"
                id="nome"
                name="nome"
                value={formData.nome}
                onChange={handleInputChange}
                required
                placeholder={formData.tipo === 'professor' ? "Digite seu nome completo (Prof. será adicionado automaticamente)" : "Digite seu nome completo"}
                style={{
                  backgroundColor: formData.tipo === 'professor' && formData.nome.startsWith('Prof. ') ? '#f0f8ff' : 'white'
                }}
              />
              {formData.tipo === 'professor' && (
                <small style={{ color: '#666', fontSize: '12px' }}>
                  O prefixo "Prof. " será adicionado automaticamente ao seu nome
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="email">E-mail</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="Digite seu e-mail"
              />
            </div>

            <div className="form-group">
              <label htmlFor="telefone">Telefone</label>
              <input
                type="tel"
                id="telefone"
                name="telefone"
                value={formData.telefone}
                onChange={handleInputChange}
                placeholder="(11) 99999-9999"
              />
            </div>

            <div className="form-group">
              <label htmlFor="tipo">Tipo de Conta</label>
              <select
                id="tipo"
                name="tipo"
                value={formData.tipo}
                onChange={handleInputChange}
                required
              >
                <option value="aluno">Aluno</option>
                <option value="professor">Professor</option>
              </select>
            </div>

            {/* Campos específicos para professores */}
            {formData.tipo === 'professor' && (
              <>
                <div className="form-group">
                  <label htmlFor="formacao">Formação</label>
                  <input
                    type="text"
                    id="formacao"
                    name="formacao"
                    value={formData.formacao}
                    onChange={handleInputChange}
                    required
                    placeholder="Ex: Licenciatura em Matemática - USP"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="experiencia_anos">Anos de Experiência</label>
                  <input
                    type="number"
                    id="experiencia_anos"
                    name="experiencia_anos"
                    value={formData.experiencia_anos}
                    onChange={handleInputChange}
                    required
                    min="0"
                    placeholder="Ex: 5"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="preco_hora">Preço por Hora (R$)</label>
                  <input
                    type="number"
                    id="preco_hora"
                    name="preco_hora"
                    value={formData.preco_hora}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="Ex: 50.00"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="qualificacoes">Qualificações</label>
                  <textarea
                    id="qualificacoes"
                    name="qualificacoes"
                    value={formData.qualificacoes}
                    onChange={handleInputChange}
                    required
                    placeholder="Ex: Especialista em Matemática, Mestre em Educação"
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="biografia">Biografia</label>
                  <textarea
                    id="biografia"
                    name="biografia"
                    value={formData.biografia}
                    onChange={handleInputChange}
                    placeholder="Conte um pouco sobre sua experiência e metodologia de ensino"
                    rows={4}
                  />
                </div>

                {/* Seção de Disciplinas e Níveis de Ensino */}
                <div className="form-group">
                  <label>Disciplinas e Níveis de Ensino (Máximo 3)</label>
                  <div className="disciplinas-niveis">
                    {disciplinasSelecionadas.map((selecao, index) => (
                      <div key={index} className="disciplina-nivel-item">
                        <select
                          value={selecao.disciplina_id}
                          onChange={(e) => atualizarDisciplinaNivel(index, 'disciplina_id', parseInt(e.target.value))}
                          required
                        >
                          <option value="0">Selecione uma disciplina</option>
                          {disciplinas.map((disciplina) => (
                            <option key={disciplina.id} value={disciplina.id}>
                              {disciplina.nome}
                            </option>
                          ))}
                        </select>
                        
                        <select
                          value={selecao.nivel_ensino_id}
                          onChange={(e) => atualizarDisciplinaNivel(index, 'nivel_ensino_id', parseInt(e.target.value))}
                          required
                        >
                          <option value="0">Selecione um nível</option>
                          {niveisEnsino.map((nivel) => (
                            <option key={nivel.id} value={nivel.id}>
                              {nivel.nome} - {nivel.descricao}
                            </option>
                          ))}
                        </select>
                        
                        <button
                          type="button"
                          onClick={() => removerDisciplinaNivel(index)}
                          className="btn-remover"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    
                    {disciplinasSelecionadas.length < 3 && (
                      <button
                        type="button"
                        onClick={adicionarDisciplinaNivel}
                        className="btn-adicionar"
                      >
                        + Adicionar Disciplina/Nível
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="foto_perfil">Foto de Perfil (Opcional)</label>
              <input
                type="file"
                id="foto_perfil"
                name="foto_perfil"
                accept="image/*"
                onChange={handleFotoChange}
                className="file-input"
              />
              {fotoPreview && (
                <div className="foto-preview">
                  <img src={fotoPreview} alt="Preview" />
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="senha">Senha</label>
              <input
                type="password"
                id="senha"
                name="senha"
                value={formData.senha}
                onChange={handleInputChange}
                required
                placeholder="Digite sua senha"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmarSenha">Confirmar Senha</label>
              <input
                type="password"
                id="confirmarSenha"
                name="confirmarSenha"
                value={formData.confirmarSenha}
                onChange={handleInputChange}
                required
                placeholder="Confirme sua senha"
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Criando conta...' : 'Criar Conta'}
            </button>
          </form>

          <div className="register-footer">
            <p>Já tem uma conta? <Link to="/login">Faça login</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register; 