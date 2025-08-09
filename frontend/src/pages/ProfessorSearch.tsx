import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import './ProfessorSearch.css';

interface Professor {
  id: number;
  usuario_id: number;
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

interface PaginationInfo {
  total: number;
  pagina_atual: number;
  total_paginas: number;
  professores_por_pagina: number;
}

const ProfessorSearch: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { openChatWithProfessor } = useChat();
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  
  // Estados para paginação
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [paginationInfo, setPaginationInfo] = useState<PaginationInfo>({
    total: 0,
    pagina_atual: 1,
    total_paginas: 1,
    professores_por_pagina: 6
  });

  const buscarProfessores = useCallback(async (pagina: number = 1, termoBusca?: string, disciplina?: string, nivel?: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (termoBusca) params.append('termo', termoBusca);
      if (disciplina) params.append('disciplina', disciplina);
      if (nivel) params.append('nivel', nivel);
      params.append('pagina', pagina.toString());
      params.append('limit', '6');

      const response = await fetch(`/backend/api/professores.php?action=buscar&${params.toString()}&_t=${Date.now()}`);
      const data = await response.json();
      
      if (data.success) {
        console.log('Professores carregados:', data.professores);
        setProfessores(data.professores);
        setPaginationInfo({
          total: data.total,
          pagina_atual: data.pagina_atual,
          total_paginas: data.total_paginas,
          professores_por_pagina: data.professores_por_pagina
        });
      } else {
        setError('Erro ao buscar professores');
      }
    } catch (error) {
      setError('Erro de conexão');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    buscarProfessores(paginaAtual);
  }, [paginaAtual, buscarProfessores]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPaginaAtual(1); // Reset para primeira página ao buscar
    buscarProfessores(1, searchTerm, selectedDiscipline, selectedLevel);
  };

  const handlePageChange = (novaPagina: number) => {
    if (novaPagina >= 1 && novaPagina <= paginationInfo.total_paginas) {
      setPaginaAtual(novaPagina);
      buscarProfessores(novaPagina, searchTerm, selectedDiscipline, selectedLevel);
    }
  };

  const handleChat = (professorId: number, professorNome: string) => {
    console.log('handleChat chamado:', { professorId, professorNome });
    // Abrir o chat automaticamente com o professor selecionado
    openChatWithProfessor(professorId, professorNome);
  };



  const getFotoUrl = (fotoPath: string) => {
    if (!fotoPath) return '/logo.png';
    if (fotoPath.startsWith('http')) return fotoPath;
    
    // Extrair apenas o nome do arquivo do caminho
    const fileName = fotoPath.split('/').pop();
    return `/backend/api/fotos.php/${fileName}`;
  };

  const disciplinas = [
    'Matemática', 'Português', 'História', 'Geografia', 'Física', 
    'Química', 'Biologia', 'Inglês', 'Espanhol', 'Filosofia', 
    'Sociologia', 'Arte', 'Educação Física', 'Literatura'
  ];

  const niveis = [
    'Ensino Fundamental', 'Ensino Médio', 'Ensino Superior', 'Preparatório para Vestibular'
  ];

  // Gerar array de páginas para exibir
  const getPaginasParaExibir = () => {
    const paginas: number[] = [];
    const totalPaginas = paginationInfo.total_paginas;
    const paginaAtual = paginationInfo.pagina_atual;
    
    // Sempre mostrar primeira página
    paginas.push(1);
    
    // Adicionar páginas intermediárias
    for (let i = Math.max(2, paginaAtual - 1); i <= Math.min(totalPaginas - 1, paginaAtual + 1); i++) {
      if (i > 1 && i < totalPaginas) {
        paginas.push(i);
      }
    }
    
    // Sempre mostrar última página se houver mais de uma página
    if (totalPaginas > 1) {
      paginas.push(totalPaginas);
    }
    
    // Remover duplicatas e ordenar sem usar Set
    const paginasUnicas = paginas.filter((pagina, index) => paginas.indexOf(pagina) === index);
    return paginasUnicas.sort((a, b) => a - b);
  };

  if (loading) {
    return (
      <div className="professor-search-container">
        <div className="loading">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="professor-search-container">
      <div className="search-header">
        <h1>Encontre o Professor Ideal</h1>
        <p>Conecte-se com professores qualificados para suas necessidades educacionais</p>
      </div>

      <div className="search-filters">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-inputs">
                         <input
               type="text"
               placeholder="Buscar por nome"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               onKeyPress={(e) => {
                 if (e.key === 'Enter') {
                   e.preventDefault();
                   handleSearch(e);
                 }
               }}
               className="search-input"
             />
            
            <select
              value={selectedDiscipline}
              onChange={(e) => setSelectedDiscipline(e.target.value)}
              className="filter-select"
            >
              <option value="">Todas as disciplinas</option>
              {disciplinas.map((disciplina) => (
                <option key={disciplina} value={disciplina}>
                  {disciplina}
                </option>
              ))}
            </select>

            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="filter-select"
            >
              <option value="">Todos os níveis</option>
              {niveis.map((nivel) => (
                <option key={nivel} value={nivel}>
                  {nivel}
                </option>
              ))}
            </select>

            <button type="submit" className="btn btn-primary">
              Buscar
            </button>
          </div>
        </form>
      </div>

      {paginationInfo.total > 0 && (
        <div className="total-info">
          <p>Total de {paginationInfo.total} professores disponíveis</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="professores-grid">
        {professores.length === 0 ? (
          <div className="no-results">
            <p>Nenhum professor encontrado com os critérios selecionados.</p>
            <p>Tente ajustar os filtros de busca.</p>
          </div>
        ) : (
          professores.map((professor) => (
            <div key={professor.id} className="professor-card">
              <div className="professor-photo">
                <img
                  src={getFotoUrl(professor.foto_perfil)}
                  alt={professor.nome}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/logo.png';
                  }}
                />
              </div>

              <div className="professor-info">
                <h3 className="professor-name">{professor.nome}</h3>
                <p className="professor-formation">{professor.formacao}</p>
                
                <div className="professor-stats">
                  <div className="stat">
                    <span className="stat-label">Experiência:</span>
                    <span className="stat-value">{typeof professor.experiencia_anos === 'number' ? professor.experiencia_anos : (parseInt(professor.experiencia_anos) || 0)} anos</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Preço:</span>
                    <span className="stat-value">R$ {typeof professor.preco_hora === 'number' ? professor.preco_hora.toFixed(2) : (parseFloat(professor.preco_hora) || 0).toFixed(2)}/hora</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Avaliação:</span>
                    <span className="stat-value">
                      <span className="stars">
                        {'★'.repeat(Math.round(professor.avaliacao_media?.media || 0))}
                        {'☆'.repeat(5 - Math.round(professor.avaliacao_media?.media || 0))}
                      </span>
                      <span className="rating-count">
                        ({professor.avaliacao_media?.total || 0})
                      </span>
                    </span>
                  </div>
                </div>

                <div className="professor-disciplines">
                  <h4>Disciplinas:</h4>
                  <div className="disciplines-list">
                    {professor.disciplinas?.map((disc, index) => (
                      <span key={index} className="discipline-tag">
                        {disc.disciplina} ({disc.nivel})
                      </span>
                    ))}
                  </div>
                </div>

                <div className="professor-actions">
                  <Link 
                    to={`/professor/${professor.id}`} 
                    className="btn btn-outline"
                  >
                    Ver Perfil
                  </Link>
                  
                  {isAuthenticated ? (
                    <button 
                      onClick={() => handleChat(professor.usuario_id, professor.nome)}
                      className="btn btn-primary"
                    >
                      Enviar Mensagem
                    </button>
                  ) : (
                    <Link to="/login" className="btn btn-primary">
                      Faça Login para Contatar
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Paginação */}
      {paginationInfo.total_paginas > 1 && (
        <div className="pagination">
          <button 
            onClick={() => handlePageChange(paginaAtual - 1)}
            disabled={paginaAtual === 1}
            className="pagination-btn"
          >
            Anterior
          </button>
          
          {getPaginasParaExibir().map((pagina) => (
            <button
              key={pagina}
              onClick={() => handlePageChange(pagina)}
              className={`pagination-btn ${pagina === paginaAtual ? 'active' : ''}`}
            >
              {pagina}
            </button>
          ))}
          
          <button 
            onClick={() => handlePageChange(paginaAtual + 1)}
            disabled={paginaAtual === paginationInfo.total_paginas}
            className="pagination-btn"
          >
            Próxima
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfessorSearch; 