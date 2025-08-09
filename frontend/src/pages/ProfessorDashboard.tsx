import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import MensagensModal from '../components/MensagensModal';
import './ProfessorDashboard.css';

interface PerfilProfessor {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  foto_perfil: string;
  biografia: string;
  disciplinas: string[];
  preco_hora: number;
  disponibilidade: string[];
}

interface Oferta {
  id: number;
  titulo: string;
  disciplina: string;
  nivel_ensino: string;
  descricao: string;
  preco_maximo: number;
  localizacao: string;
  data_limite: string;
  status: string;
  aluno_nome: string;
  aluno_foto: string;
  data_criacao: string;
}

const ProfessorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [perfil, setPerfil] = useState<PerfilProfessor | null>(null);
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(false);
  const [mensagensModalOpen, setMensagensModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    biografia: '',
    disciplinas: '',
    preco_hora: 0,
    disponibilidade: ''
  });

  useEffect(() => {
    carregarDados();
  }, [user]);

  const carregarDados = async () => {
    try {
      // Carregar perfil do professor
      if (user?.tipo === 'professor') {
        const responsePerfil = await fetch(`/backend/api/professores.php?action=get&id=${user.id}`);
        const dataPerfil = await responsePerfil.json();
        
        if (dataPerfil.success) {
          setPerfil({
            id: user.id,
            nome: user.nome,
            email: user.email,
            telefone: user.telefone || '',
            foto_perfil: user.foto_perfil || '/logo.png',
            biografia: dataPerfil.professor.biografia || '',
            disciplinas: dataPerfil.professor.disciplinas?.map((d: any) => d.disciplina) || [],
            preco_hora: dataPerfil.professor.preco_hora || 0,
            disponibilidade: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'] // Simulado
          });

          setFormData({
            biografia: dataPerfil.professor.biografia || '',
            disciplinas: dataPerfil.professor.disciplinas?.map((d: any) => d.disciplina).join(', ') || '',
            preco_hora: dataPerfil.professor.preco_hora || 0,
            disponibilidade: 'Segunda, Terça, Quarta, Quinta, Sexta'
          });
        }
      }

      // Carregar ofertas disponíveis
      const responseOfertas = await fetch('/backend/api/ofertas.php?action=buscar');
      const dataOfertas = await responseOfertas.json();
      
      if (dataOfertas.success) {
        setOfertas(dataOfertas.ofertas || []);
      }

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSalvarPerfil = async () => {
    try {
      const response = await fetch('/backend/api/professores.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'update_profile',
          user_id: user?.id,
          biografia: formData.biografia,
          preco_hora: formData.preco_hora
        })
      });

      const data = await response.json();
      if (data.success) {
        alert('Perfil atualizado com sucesso!');
        setEditando(false);
        carregarDados(); // Recarregar dados
      } else {
        alert('Erro ao atualizar perfil: ' + data.message);
      }
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
      alert('Erro ao salvar perfil');
    }
  };

  const handleMensagens = () => {
    setMensagensModalOpen(true);
  };

  const handleCloseMensagens = () => {
    setMensagensModalOpen(false);
  };

  const handleVerOferta = (ofertaId: number) => {
    // Implementar visualização detalhada da oferta
    alert(`Ver detalhes da oferta ${ofertaId}`);
  };

  const handleContatarAluno = (oferta: Oferta) => {
    // Implementar sistema de mensagens
    alert(`Contatar aluno: ${oferta.aluno_nome} sobre oferta: ${oferta.titulo}`);
  };

  if (loading) {
    return (
      <div className="professor-dashboard-page">
        <div className="container">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Carregando dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="professor-dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <h1>Dashboard do Professor</h1>
          <p>Gerencie seu perfil e visualize ofertas</p>
        </div>

        <div className="dashboard-content">
          <div className="dashboard-stats">
            <div className="stat-card">
              <h3>Ofertas Ativas</h3>
              <span className="stat-number">{ofertas.filter(o => o.status === 'ativa').length}</span>
            </div>
            <div className="stat-card">
              <h3>Mensagens</h3>
              <span className="stat-number">5</span>
              <button onClick={handleMensagens} className="btn btn-primary btn-sm">
                Ver Mensagens
              </button>
            </div>
            <div className="stat-card">
              <h3>Avaliação Média</h3>
              <span className="stat-number">4.8</span>
            </div>
          </div>

          <div className="dashboard-sections">
            <div className="section">
              <div className="section-header">
                <h2>Meu Perfil</h2>
                <button 
                  onClick={() => setEditando(!editando)} 
                  className="btn btn-secondary"
                >
                  {editando ? 'Cancelar' : 'Editar Perfil'}
                </button>
              </div>

              {editando ? (
                <div className="edit-form">
                  <div className="form-group">
                    <label>Biografia</label>
                    <textarea
                      value={formData.biografia}
                      onChange={(e) => setFormData({...formData, biografia: e.target.value})}
                      rows={4}
                    />
                  </div>
                  <div className="form-group">
                    <label>Disciplinas (separadas por vírgula)</label>
                    <input
                      type="text"
                      value={formData.disciplinas}
                      onChange={(e) => setFormData({...formData, disciplinas: e.target.value})}
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Preço por Hora (R$)</label>
                      <input
                        type="number"
                        value={formData.preco_hora}
                        onChange={(e) => setFormData({...formData, preco_hora: Number(e.target.value)})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Disponibilidade</label>
                      <input
                        type="text"
                        value={formData.disponibilidade}
                        onChange={(e) => setFormData({...formData, disponibilidade: e.target.value})}
                        placeholder="Ex: Segunda, Terça, Quarta"
                      />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button onClick={handleSalvarPerfil} className="btn btn-primary">
                      Salvar Alterações
                    </button>
                  </div>
                </div>
              ) : (
                <div className="profile-info">
                  <div className="profile-photo">
                    <img src={perfil?.foto_perfil || '/logo.png'} alt={perfil?.nome} />
                  </div>
                  <div className="profile-details">
                    <h3>{perfil?.nome}</h3>
                    <p><strong>Email:</strong> {perfil?.email}</p>
                    <p><strong>Telefone:</strong> {perfil?.telefone}</p>
                    <p><strong>Biografia:</strong> {perfil?.biografia}</p>
                    <p><strong>Disciplinas:</strong> {perfil?.disciplinas.join(', ')}</p>
                    <p><strong>Preço por Hora:</strong> R$ {perfil?.preco_hora}</p>
                    <p><strong>Disponibilidade:</strong> {perfil?.disponibilidade.join(', ')}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="section">
              <div className="section-header">
                <h2>Ofertas Disponíveis</h2>
                <Link to="/ofertas-disponiveis" className="btn btn-primary">
                  Ver Todas as Ofertas
                </Link>
              </div>

              {ofertas.length === 0 ? (
                <div className="no-ofertas">
                  <p>Nenhuma oferta disponível no momento.</p>
                </div>
              ) : (
                <div className="ofertas-grid">
                  {ofertas.slice(0, 3).map(oferta => (
                    <div key={oferta.id} className="oferta-card">
                      <div className="oferta-header">
                        <h3>{oferta.titulo}</h3>
                        <span className={`status ${oferta.status}`}>{oferta.status}</span>
                      </div>
                      <div className="oferta-details">
                        <p><strong>Disciplina:</strong> {oferta.disciplina}</p>
                        <p><strong>Nível:</strong> {oferta.nivel_ensino}</p>
                        <p><strong>Preço Máximo:</strong> R$ {oferta.preco_maximo}</p>
                        <p><strong>Localização:</strong> {oferta.localizacao}</p>
                        <p><strong>Aluno:</strong> {oferta.aluno_nome}</p>
                        <p><strong>Criada em:</strong> {new Date(oferta.data_criacao).toLocaleDateString('pt-BR')}</p>
                      </div>
                      <div className="oferta-actions">
                        <button 
                          onClick={() => handleVerOferta(oferta.id)} 
                          className="btn btn-primary"
                        >
                          Ver Detalhes
                        </button>
                        <button 
                          onClick={() => handleContatarAluno(oferta)} 
                          className="btn btn-secondary"
                        >
                          Contatar Aluno
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Mensagens */}
      <MensagensModal
        isOpen={mensagensModalOpen}
        onClose={handleCloseMensagens}
      />
    </div>
  );
};

export default ProfessorDashboard; 