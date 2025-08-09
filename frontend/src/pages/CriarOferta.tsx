import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './CriarOferta.css';

interface Oferta {
  id: number;
  titulo: string;
  disciplina: string;
  nivel_ensino: string;
  descricao: string;
  preco_maximo: number;
  localizacao: string;
  data_limite: string;
  status: 'ativa' | 'fechada' | 'em_andamento';
}

const CriarOferta: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    titulo: '',
    disciplina: '',
    nivel_ensino: '',
    descricao: '',
    preco_maximo: '',
    localizacao: '',
    data_limite: '',
    horario_inicio: '',
    horario_fim: '',
    requisitos_especiais: ''
  });

  const disciplinas = [
    'Matemática', 'Física', 'Química', 'Biologia', 'História', 
    'Geografia', 'Português', 'Inglês', 'Espanhol', 'Filosofia',
    'Sociologia', 'Literatura', 'Redação', 'Arte', 'Educação Física'
  ];

  const niveisEnsino = [
    'Ensino Fundamental I', 'Ensino Fundamental II', 'Ensino Médio',
    'Pré-Vestibular', 'Ensino Superior', 'Pós-Graduação'
  ];

  const estados = [
    'Online',
    'Acre (AC)',
    'Alagoas (AL)',
    'Amapá (AP)',
    'Amazonas (AM)',
    'Bahia (BA)',
    'Ceará (CE)',
    'Distrito Federal (DF)',
    'Espírito Santo (ES)',
    'Goiás (GO)',
    'Maranhão (MA)',
    'Mato Grosso (MT)',
    'Mato Grosso do Sul (MS)',
    'Minas Gerais (MG)',
    'Pará (PA)',
    'Paraíba (PB)',
    'Paraná (PR)',
    'Pernambuco (PE)',
    'Piauí (PI)',
    'Rio de Janeiro (RJ)',
    'Rio Grande do Norte (RN)',
    'Rio Grande do Sul (RS)',
    'Rondônia (RO)',
    'Roraima (RR)',
    'Santa Catarina (SC)',
    'São Paulo (SP)',
    'Sergipe (SE)',
    'Tocantins (TO)'
  ];

  const horarios = [
    '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30',
    '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
    '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30',
    '22:00', '22:30', '23:00', '23:30'
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Validação de horários
    if (name === 'horario_inicio' || name === 'horario_fim') {
      const inicio = name === 'horario_inicio' ? value : formData.horario_inicio;
      const fim = name === 'horario_fim' ? value : formData.horario_fim;
      
      if (inicio && fim && inicio >= fim) {
        setError('O horário de fim deve ser posterior ao horário de início');
      } else {
        setError('');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      setError('Você precisa estar logado para criar uma oferta');
      return;
    }

    if (user?.tipo !== 'aluno') {
      setError('Apenas alunos podem criar ofertas');
      return;
    }

    // Validação de horários
    if (formData.horario_inicio && formData.horario_fim && formData.horario_inicio >= formData.horario_fim) {
      setError('O horário de fim deve ser posterior ao horário de início');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/backend/api/ofertas.php?action=criar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          aluno_id: user.id
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Oferta criada com sucesso!');
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        setError(data.message || 'Erro ao criar oferta');
      }
    } catch (err) {
      console.error('Erro ao criar oferta:', err);
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="criar-oferta-page">
        <div className="container">
          <div className="auth-required">
            <h2>Login Necessário</h2>
            <p>Você precisa estar logado para criar uma oferta.</p>
            <button onClick={() => navigate('/login')} className="btn btn-primary">
              Fazer Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (user?.tipo !== 'aluno') {
    return (
      <div className="criar-oferta-page">
        <div className="container">
          <div className="auth-required">
            <h2>Acesso Restrito</h2>
            <p>Apenas alunos podem criar ofertas de aulas.</p>
            <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
              Voltar ao Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="criar-oferta-page">
      <div className="container">
        <div className="page-header">
          <h1>Criar Nova Oferta</h1>
          <p>Descreva o que você precisa e encontre o professor ideal</p>
        </div>

        <div className="form-container">
          <form onSubmit={handleSubmit} className="oferta-form">
            <div className="form-section">
              <h3>Informações Básicas</h3>
              
              <div className="form-group">
                <label htmlFor="titulo">Título da Oferta *</label>
                <input
                  type="text"
                  id="titulo"
                  name="titulo"
                  value={formData.titulo}
                  onChange={handleChange}
                  placeholder="Ex: Aulas de Matemática para Ensino Médio"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="disciplina">Disciplina *</label>
                  <select
                    id="disciplina"
                    name="disciplina"
                    value={formData.disciplina}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecione uma disciplina</option>
                    {disciplinas.map(disciplina => (
                      <option key={disciplina} value={disciplina}>
                        {disciplina}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="nivel_ensino">Nível de Ensino *</label>
                  <select
                    id="nivel_ensino"
                    name="nivel_ensino"
                    value={formData.nivel_ensino}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecione o nível</option>
                    {niveisEnsino.map(nivel => (
                      <option key={nivel} value={nivel}>
                        {nivel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Detalhes da Oferta</h3>
              
              <div className="form-group">
                <label htmlFor="descricao">Descrição Detalhada *</label>
                <textarea
                  id="descricao"
                  name="descricao"
                  value={formData.descricao}
                  onChange={handleChange}
                  placeholder="Descreva o que você precisa, seus objetivos, dificuldades específicas..."
                  rows={5}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="preco_maximo">Preço Máximo por Hora (R$) *</label>
                  <input
                    type="number"
                    id="preco_maximo"
                    name="preco_maximo"
                    value={formData.preco_maximo}
                    onChange={handleChange}
                    placeholder="Ex: 80"
                    min="0"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="data_limite">Data Limite</label>
                  <input
                    type="date"
                    id="data_limite"
                    name="data_limite"
                    value={formData.data_limite}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Localização e Horários</h3>
              
              <div className="form-group">
                <label htmlFor="localizacao">Localização *</label>
                <select
                  id="localizacao"
                  name="localizacao"
                  value={formData.localizacao}
                  onChange={handleChange}
                  required
                >
                  <option value="">Selecione uma localização</option>
                  {estados.map(estado => (
                    <option key={estado} value={estado}>
                      {estado}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="horario_inicio">Horário de Início</label>
                  <select
                    id="horario_inicio"
                    name="horario_inicio"
                    value={formData.horario_inicio}
                    onChange={handleChange}
                  >
                    <option value="">Selecione o horário de início</option>
                    {horarios.map(horario => (
                      <option key={horario} value={horario}>
                        {horario}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="horario_fim">Horário de Fim</label>
                  <select
                    id="horario_fim"
                    name="horario_fim"
                    value={formData.horario_fim}
                    onChange={handleChange}
                  >
                    <option value="">Selecione o horário de fim</option>
                    {horarios.map(horario => (
                      <option key={horario} value={horario}>
                        {horario}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formData.horario_inicio && formData.horario_fim && (
                <div className="horario-info">
                  <p><strong>Horário selecionado:</strong> {formData.horario_inicio} às {formData.horario_fim}</p>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="requisitos_especiais">Requisitos Especiais</label>
                <textarea
                  id="requisitos_especiais"
                  name="requisitos_especiais"
                  value={formData.requisitos_especiais}
                  onChange={handleChange}
                  placeholder="Ex: Professor com experiência em vestibular, aulas online, etc."
                  rows={3}
                />
              </div>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {success && (
              <div className="success-message">
                {success}
              </div>
            )}

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Criando Oferta...' : 'Criar Oferta'}
              </button>
              <button 
                type="button" 
                onClick={() => navigate('/dashboard')}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CriarOferta; 