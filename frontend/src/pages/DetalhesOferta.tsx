import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import MensagensModal from '../components/MensagensModal';
import './DetalhesOferta.css';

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
  horarios_preferenciais: string;
  requisitos_especiais: string;
  aluno_email?: string;
}

const DetalhesOferta: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [oferta, setOferta] = useState<Oferta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mensagensModalOpen, setMensagensModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      carregarOferta(parseInt(id));
    }
  }, [id]);

  const carregarOferta = async (ofertaId: number) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/backend/api/ofertas.php?action=get&id=${ofertaId}`);
      const data = await response.json();

      if (data.success) {
        setOferta(data.oferta);
      } else {
        setError(data.message || 'Erro ao carregar oferta');
      }
    } catch (error) {
      console.error('Erro ao carregar oferta:', error);
      setError('Erro ao carregar oferta');
    } finally {
      setLoading(false);
    }
  };

  const handleEnviarMensagem = () => {
    setMensagensModalOpen(true);
  };

  const handleCloseMensagens = () => {
    setMensagensModalOpen(false);
  };

  const handleVoltar = () => {
    navigate('/ofertas-disponiveis');
  };

  const getFotoUrl = (fotoPath?: string) => {
    if (!fotoPath) return '/logo.png';
    if (fotoPath.startsWith('http')) return fotoPath;
    
    const fileName = fotoPath.split('/').pop();
    if (fileName) {
      return `/backend/api/fotos.php/${fileName}`;
    }
    
    return '/logo.png';
  };

  if (loading) {
    return (
      <div className="detalhes-oferta-page">
        <div className="container">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Carregando detalhes da oferta...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !oferta) {
    return (
      <div className="detalhes-oferta-page">
        <div className="container">
          <div className="error-message">
            <h2>Erro</h2>
            <p>{error || 'Oferta não encontrada'}</p>
            <button onClick={handleVoltar} className="btn btn-primary">
              Voltar para Ofertas
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="detalhes-oferta-page">
      <div className="container">
        <div className="page-header">
          <button onClick={handleVoltar} className="btn btn-secondary back-button">
            ← Voltar para Ofertas
          </button>
          <h1>Detalhes da Oferta</h1>
        </div>

        <div className="oferta-detalhes-container">
          <div className="oferta-card-detalhado">
            <div className="oferta-header">
              <div className="aluno-info">
                <img 
                  src={getFotoUrl(oferta.aluno_foto)} 
                  alt={oferta.aluno_nome}
                  className="aluno-foto"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/logo.png';
                  }}
                />
                <div className="aluno-detalhes">
                  <h3>{oferta.aluno_nome}</h3>
                  <p className="data-criacao">
                    Criada em {new Date(oferta.data_criacao).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
              <span className={`status ${oferta.status}`}>
                {oferta.status === 'ativa' ? 'Ativa' : 
                 oferta.status === 'fechada' ? 'Fechada' : 'Em Andamento'}
              </span>
            </div>

            <div className="oferta-content">
              <h2 className="oferta-titulo">{oferta.titulo}</h2>
              
              <div className="oferta-descricao">
                <h4>Descrição</h4>
                <p>{oferta.descricao}</p>
              </div>

              <div className="oferta-informacoes">
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Disciplina:</span>
                    <span className="value">{oferta.disciplina}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Nível de Ensino:</span>
                    <span className="value">{oferta.nivel_ensino}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Preço Máximo:</span>
                    <span className="value preco">R$ {oferta.preco_maximo}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Localização:</span>
                    <span className="value">{oferta.localizacao || 'Não especificada'}</span>
                  </div>
                  {oferta.data_limite && (
                    <div className="info-item">
                      <span className="label">Data Limite:</span>
                      <span className="value">{new Date(oferta.data_limite).toLocaleDateString('pt-BR')}</span>
                    </div>
                  )}
                </div>
              </div>

              {oferta.horarios_preferenciais && (
                <div className="oferta-secao">
                  <h4>Horários Preferenciais</h4>
                  <p>{oferta.horarios_preferenciais}</p>
                </div>
              )}

              {oferta.requisitos_especiais && (
                <div className="oferta-secao">
                  <h4>Requisitos Especiais</h4>
                  <p>{oferta.requisitos_especiais}</p>
                </div>
              )}
            </div>

            <div className="oferta-actions">
              <button 
                onClick={handleEnviarMensagem} 
                className="btn btn-primary"
              >
                Enviar Mensagem para {oferta.aluno_nome}
              </button>
            </div>
          </div>
        </div>

        {/* Modal de Mensagens */}
        {mensagensModalOpen && (
          <MensagensModal
            isOpen={mensagensModalOpen}
            onClose={handleCloseMensagens}
            destinatario={oferta.aluno_nome}
            assunto={`Oferta: ${oferta.titulo}`}
          />
        )}
      </div>
    </div>
  );
};

export default DetalhesOferta;
