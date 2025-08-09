import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import './ProfessorProfile.css';

interface Professor {
  id: number;
  nome: string;
  email: string;
  foto_perfil: string;
  biografia: string;
  formacao: string;
  experiencia_anos: number;
  preco_hora: number;
  qualificacoes: string;
  disciplinas: Array<{disciplina: string, nivel: string}>;
  avaliacao_media: {media: number, total: number};
  disponibilidade: string;
}

const ProfessorProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { openChatWithProfessor } = useChat();
  const [professor, setProfessor] = useState<Professor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const buscarProfessor = async () => {
    try {
      console.log('Buscando professor com ID:', id);
      const response = await fetch(`/backend/api/professores.php?action=get&id=${id}&_t=${Date.now()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      
      console.log('Resposta da API:', data);
      
      if (data.success) {
        console.log('Professor encontrado:', data.professor);
        setProfessor(data.professor);
      } else {
        console.log('Erro da API:', data.message);
        setError('Professor não encontrado');
      }
    } catch (error) {
      console.log('Erro na requisição:', error);
      setError('Erro ao carregar dados do professor');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      buscarProfessor();
    }
  }, [id]);

  const handleChat = () => {
    if (professor) {
      openChatWithProfessor(professor.id, professor.nome);
    }
  };



  const getFotoUrl = (fotoPath: string) => {
    if (!fotoPath) return '/logo.png';
    if (fotoPath.startsWith('http')) return fotoPath;
    
    // Extrair apenas o nome do arquivo do caminho
    const fileName = fotoPath.split('/').pop();
    return `/backend/api/fotos.php/${fileName}`;
  };

  if (loading) {
    return (
      <div className="professor-profile-container">
        <div className="loading">Carregando...</div>
      </div>
    );
  }

  if (error || !professor) {
    return (
      <div className="professor-profile-container">
        <div className="error">
          <h2>Erro</h2>
          <p>{error || 'Professor não encontrado'}</p>
          <Link to="/professores" className="btn btn-primary">
            Voltar para Professores
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="professor-profile-container">
      <div className="profile-content">
        <div className="profile-header">
          <div className="profile-photo">
            <img
              src={getFotoUrl(professor.foto_perfil)}
              alt={professor.nome}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = '/logo.png';
              }}
            />
          </div>

          <div className="profile-info">
            <h1 className="profile-name">{professor.nome}</h1>
            <p className="profile-formation">{professor.formacao}</p>
            
                         <div className="profile-stats">
               <div className="stat-item">
                 <span className="stat-label">Anos de experiência:</span>
                 <span className="stat-value">{typeof professor.experiencia_anos === 'number' ? professor.experiencia_anos : (parseInt(professor.experiencia_anos) || 0)} anos</span>
               </div>
              <div className="stat-item">
                <span className="stat-label">Preço por hora:</span>
                <span className="stat-value">R$ {typeof professor.preco_hora === 'number' ? professor.preco_hora.toFixed(2) : (parseFloat(professor.preco_hora) || 0).toFixed(2)}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Avaliação:</span>
                <span className="stat-value">
                  <span className="stars">
                    {'★'.repeat(Math.round(professor.avaliacao_media?.media || 0))}
                    {'☆'.repeat(5 - Math.round(professor.avaliacao_media?.media || 0))}
                  </span>
                  <span className="rating-text">
                    ({professor.avaliacao_media?.total || 0} avaliações)
                  </span>
                </span>
              </div>
            </div>

            <div className="profile-actions">
              {isAuthenticated && (
                <button onClick={handleChat} className="btn btn-primary">
                  Enviar Mensagem
                </button>
              )}
              {!isAuthenticated && (
                <Link to="/login" className="btn btn-primary">
                  Faça Login para Contatar
                </Link>
              )}
            </div>
          </div>
        </div>

                 <div className="profile-details">
           <div className="detail-section">
             <h2>Biografia</h2>
             <p className="profile-bio">{professor.biografia || 'Biografia não disponível'}</p>
           </div>

          <div className="detail-section">
            <h2>Disciplinas</h2>
            <div className="disciplines-grid">
              {professor.disciplinas?.map((disc, index) => (
                <div key={index} className="discipline-item">
                  <span className="discipline-name">{disc.disciplina}</span>
                  <span className="discipline-level">{disc.nivel}</span>
                </div>
              ))}
            </div>
          </div>

          {professor.disponibilidade && (
            <div className="detail-section">
              <h2>Disponibilidade</h2>
              <p className="availability-text">{professor.disponibilidade}</p>
            </div>
          )}

                     <div className="detail-section">
             <h2>Qualificações</h2>
             <p className="qualifications-text">{professor.qualificacoes || 'Qualificações não disponíveis'}</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessorProfile; 