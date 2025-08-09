import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import ChatButton from '../components/ChatButton';
import './OfertasDisponiveis.css';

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
  aluno_id: number;
  aluno_nome: string;
  aluno_foto: string;
  data_criacao: string;
  horarios_preferenciais: string;
  requisitos_especiais: string;
}

const OfertasDisponiveis: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalDetalhesOpen, setModalDetalhesOpen] = useState(false);
  const [ofertaSelecionada, setOfertaSelecionada] = useState<Oferta | null>(null);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [paginacao, setPaginacao] = useState({
    pagina_atual: 1,
    total_paginas: 1,
    total_ofertas: 0,
    ofertas_por_pagina: 6
  });
  const [filtros, setFiltros] = useState({
    disciplina: '',
    nivel_ensino: '',
    preco_max: ''
  });

  useEffect(() => {
    console.log('🚀 === COMPONENTE OFERTAS DISPONÍVEIS MONTADO ===');
    console.log('👤 Usuário atual:', user);
    console.log('📊 Estado inicial de ofertas:', ofertas);
    console.log('⏳ Estado de loading:', loading);
    carregarOfertas();
  }, []);

  const carregarOfertas = async (filtrosAdicionais = {}, novaPagina = 1) => {
    console.log('🔍 === INÍCIO DO CARREGAMENTO DE OFERTAS ===');
    console.log('📋 Filtros atuais:', filtros);
    console.log('📋 Filtros adicionais:', filtrosAdicionais);
    console.log('📄 Página solicitada:', novaPagina);
    
    try {
      setLoading(true);
      const params = new URLSearchParams({
        action: 'buscar',
        pagina: novaPagina.toString(),
        por_pagina: '6',
        ...filtros,
        ...filtrosAdicionais
      });

      const url = `/backend/api/ofertas.php?${params}`;
      console.log('🌐 URL da requisição:', url);
      console.log('📤 Parâmetros da requisição:', params.toString());

      console.log('📡 Fazendo requisição para a API...');
      const response = await fetch(url);
      
      console.log('📥 Status da resposta:', response.status);
      console.log('📥 Status Text:', response.statusText);
      console.log('📥 Headers da resposta:', Object.fromEntries(response.headers.entries()));

      const data = await response.json();
      console.log('📥 Dados da resposta:', data);

      if (data.success) {
        console.log('✅ Sucesso na API!');
        console.log('📊 Total de ofertas recebidas:', data.ofertas?.length || 0);
        console.log('📊 Informações de paginação:', data.paginacao);
        
        if (data.ofertas && data.ofertas.length > 0) {
          console.log('📝 Primeira oferta:', data.ofertas[0]);
        }
        
        setOfertas(data.ofertas || []);
        setPaginacao(data.paginacao || {
          pagina_atual: novaPagina,
          total_paginas: 1,
          total_ofertas: 0,
          ofertas_por_pagina: 6
        });
        setPaginaAtual(novaPagina);
        console.log('💾 Ofertas e paginação salvas no estado');
      } else {
        console.error('❌ Erro na API:', data.message);
        console.error('❌ Dados completos da resposta:', data);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar ofertas:', error);
      console.error('❌ Tipo do erro:', typeof error);
      console.error('❌ Mensagem do erro:', error instanceof Error ? error.message : 'Erro desconhecido');
      console.error('❌ Stack trace:', error instanceof Error ? error.stack : 'Stack trace não disponível');
    } finally {
      setLoading(false);
      console.log('🏁 Carregamento finalizado');
      console.log('🔍 === FIM DO CARREGAMENTO DE OFERTAS ===');
    }
  };

  const handleFiltroChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFiltros(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAplicarFiltros = () => {
    carregarOfertas(filtros, 1);
  };

  const handleLimparFiltros = () => {
    setFiltros({
      disciplina: '',
      nivel_ensino: '',
      preco_max: ''
    });
    carregarOfertas({}, 1);
  };

  const handleMudarPagina = (novaPagina: number) => {
    if (novaPagina >= 1 && novaPagina <= paginacao.total_paginas) {
      carregarOfertas(filtros, novaPagina);
    }
  };

  const handleVerDetalhes = (oferta: Oferta) => {
    setOfertaSelecionada(oferta);
    setModalDetalhesOpen(true);
  };

  const handleFecharModal = () => {
    setModalDetalhesOpen(false);
    setOfertaSelecionada(null);
  };

  const getFotoUrl = (fotoPath?: string) => {
    if (!fotoPath) return '/logo.png';
    if (fotoPath.startsWith('http')) return fotoPath;
    
    // Extrair apenas o nome do arquivo do caminho
    const fileName = fotoPath.split('/').pop();
    if (fileName) {
      return `/backend/api/fotos.php/${fileName}`;
    }
    
    return '/logo.png';
  };

  console.log('🎨 === RENDERIZANDO COMPONENTE ===');
  console.log('⏳ Loading:', loading);
  console.log('📊 Ofertas no estado:', ofertas);
  console.log('📊 Quantidade de ofertas:', ofertas.length);

  if (loading) {
    console.log('⏳ Mostrando loading...');
    return (
      <div className="ofertas-disponiveis-page">
        <div className="container">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Carregando ofertas...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ofertas-disponiveis-page">
      <div className="container">
        <div className="page-header">
          <h1>Ofertas Disponíveis</h1>
          <p>Encontre alunos que precisam de aulas particulares</p>
        </div>

        <div className="filtros-section">
          <div className="filtros-grid">
            <div className="filtro-group">
              <label htmlFor="disciplina">Disciplina</label>
              <select
                id="disciplina"
                name="disciplina"
                value={filtros.disciplina}
                onChange={handleFiltroChange}
              >
                <option value="">Todas as disciplinas</option>
                <option value="Matemática">Matemática</option>
                <option value="Física">Física</option>
                <option value="Química">Química</option>
                <option value="Biologia">Biologia</option>
                <option value="História">História</option>
                <option value="Geografia">Geografia</option>
                <option value="Português">Português</option>
                <option value="Inglês">Inglês</option>
                <option value="Espanhol">Espanhol</option>
                <option value="Filosofia">Filosofia</option>
                <option value="Sociologia">Sociologia</option>
                <option value="Literatura">Literatura</option>
                <option value="Redação">Redação</option>
                <option value="Arte">Arte</option>
                <option value="Educação Física">Educação Física</option>
              </select>
            </div>

            <div className="filtro-group">
              <label htmlFor="nivel_ensino">Nível de Ensino</label>
              <select
                id="nivel_ensino"
                name="nivel_ensino"
                value={filtros.nivel_ensino}
                onChange={handleFiltroChange}
              >
                <option value="">Todos os níveis</option>
                <option value="Ensino Fundamental I">Ensino Fundamental I</option>
                <option value="Ensino Fundamental II">Ensino Fundamental II</option>
                <option value="Ensino Médio">Ensino Médio</option>
                <option value="Pré-Vestibular">Pré-Vestibular</option>
                <option value="Ensino Superior">Ensino Superior</option>
                <option value="Pós-Graduação">Pós-Graduação</option>
              </select>
            </div>

            <div className="filtro-group">
              <label htmlFor="preco_max">Preço Máximo (R$)</label>
              <input
                type="number"
                id="preco_max"
                name="preco_max"
                value={filtros.preco_max}
                onChange={handleFiltroChange}
                placeholder="Ex: 100"
              />
            </div>
          </div>

          <div className="filtros-actions">
            <button onClick={handleAplicarFiltros} className="btn btn-primary">
              Aplicar Filtros
            </button>
            <button onClick={handleLimparFiltros} className="btn btn-secondary">
              Limpar Filtros
            </button>
          </div>
        </div>

        <div className="ofertas-content">
          {ofertas.length === 0 ? (
            <div className="no-ofertas">
              <div className="no-ofertas-icon">📚</div>
              <h3>Nenhuma oferta encontrada</h3>
              <p>Não há ofertas disponíveis com os filtros aplicados.</p>
              <button onClick={handleLimparFiltros} className="btn btn-primary">
                Limpar Filtros
              </button>
            </div>
          ) : (
            <div className="ofertas-grid">
              {ofertas.map(oferta => (
                <div key={oferta.id} className="oferta-card">
                  <div className="oferta-header">
                    <div className="oferta-aluno">
                      <img 
                        src={getFotoUrl(oferta.aluno_foto)} 
                        alt={oferta.aluno_nome}
                        className="aluno-foto"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/logo.png';
                        }}
                      />
                      <div className="aluno-info">
                        <h4>{oferta.aluno_nome}</h4>
                      </div>
                    </div>
                    <span className={`status ${oferta.status}`}>
                      {oferta.status === 'ativa' ? 'Ativa' : 
                       oferta.status === 'fechada' ? 'Fechada' : 'Em Andamento'}
                    </span>
                  </div>

                  <div className="oferta-content">
                    <h3 className="oferta-titulo">{oferta.titulo}</h3>
                    
                    <div className="oferta-detalhes">
                      <div className="detalhe-item">
                        <span className="label">Disciplina:</span>
                        <span className="value">{oferta.disciplina}</span>
                      </div>
                      <div className="detalhe-item">
                        <span className="label">Nível:</span>
                        <span className="value">{oferta.nivel_ensino}</span>
                      </div>
                      <div className="detalhe-item">
                        <span className="label">Preço Máximo:</span>
                        <span className="value preco">R$ {oferta.preco_maximo}</span>
                      </div>
                      <div className="detalhe-item">
                        <span className="label">Localização:</span>
                        <span className="value">{oferta.localizacao || 'Não especificada'}</span>
                      </div>
                    </div>

                    <div className="oferta-descricao">
                      <p>{oferta.descricao}</p>
                    </div>

                    {oferta.horarios_preferenciais && (
                      <div className="oferta-horarios">
                        <strong>Horários Preferenciais:</strong>
                        <p>{oferta.horarios_preferenciais}</p>
                      </div>
                    )}

                    {oferta.requisitos_especiais && (
                      <div className="oferta-requisitos">
                        <strong>Requisitos Especiais:</strong>
                        <p>{oferta.requisitos_especiais}</p>
                      </div>
                    )}

                    {oferta.data_limite && (
                      <div className="oferta-data-limite">
                        <strong>Data Limite:</strong>
                        <span>{new Date(oferta.data_limite).toLocaleDateString('pt-BR')}</span>
                      </div>
                    )}
                  </div>

                  <div className="oferta-actions">
                    <button 
                      onClick={() => handleVerDetalhes(oferta)} 
                      className="btn btn-secondary"
                    >
                      Ver Detalhes
                    </button>
                    <ChatButton 
                      ofertaId={oferta.id}
                      alunoId={oferta.aluno_id}
                      alunoNome={oferta.aluno_nome}
                      tituloOferta={oferta.titulo}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Paginação */}
          {paginacao.total_paginas > 1 && (
            <div className="paginacao-container">
              <div className="paginacao-info">
                <span>
                  Mostrando {((paginacao.pagina_atual - 1) * paginacao.ofertas_por_pagina) + 1} a{' '}
                  {Math.min(paginacao.pagina_atual * paginacao.ofertas_por_pagina, paginacao.total_ofertas)} de{' '}
                  {paginacao.total_ofertas} ofertas
                </span>
              </div>
              
              <div className="paginacao-botoes">
                <button
                  onClick={() => handleMudarPagina(paginacao.pagina_atual - 1)}
                  disabled={paginacao.pagina_atual === 1}
                  className="paginacao-btn"
                >
                  Anterior
                </button>
                
                {/* Gerar números de página */}
                {Array.from({ length: paginacao.total_paginas }, (_, i) => i + 1)
                  .filter(pagina => {
                    // Mostrar primeira, última, atual e uma página antes e depois da atual
                    return pagina === 1 || 
                           pagina === paginacao.total_paginas || 
                           Math.abs(pagina - paginacao.pagina_atual) <= 1;
                  })
                  .map((pagina, index, array) => {
                    // Adicionar "..." se houver gap
                    const showEllipsis = index > 0 && array[index - 1] !== pagina - 1;
                    
                    return (
                      <React.Fragment key={pagina}>
                        {showEllipsis && <span className="paginacao-ellipsis">...</span>}
                        <button
                          onClick={() => handleMudarPagina(pagina)}
                          className={`paginacao-btn ${pagina === paginacao.pagina_atual ? 'ativo' : ''}`}
                        >
                          {pagina}
                        </button>
                      </React.Fragment>
                    );
                  })}
                
                <button
                  onClick={() => handleMudarPagina(paginacao.pagina_atual + 1)}
                  disabled={paginacao.pagina_atual === paginacao.total_paginas}
                  className="paginacao-btn"
                >
                  Próxima
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Detalhes da Oferta */}
      {modalDetalhesOpen && ofertaSelecionada && (
        <div className="modal-overlay" onClick={handleFecharModal}>
          <div className="modal-detalhes" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalhes da Oferta</h2>
              <button className="modal-close" onClick={handleFecharModal}>×</button>
            </div>
            
            <div className="modal-content">
              <div className="oferta-aluno-detalhes">
                <img 
                  src={getFotoUrl(ofertaSelecionada.aluno_foto)} 
                  alt={ofertaSelecionada.aluno_nome}
                  className="aluno-foto-modal"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/logo.png';
                  }}
                />
                <div className="aluno-info-modal">
                  <h3>{ofertaSelecionada.aluno_nome}</h3>
                  <span className="data-criacao-modal">
                    Criada em: {new Date(ofertaSelecionada.data_criacao).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <span className={`status-modal ${ofertaSelecionada.status}`}>
                  {ofertaSelecionada.status === 'ativa' ? 'Ativa' : 
                   ofertaSelecionada.status === 'fechada' ? 'Fechada' : 'Em Andamento'}
                </span>
              </div>

              <div className="oferta-info-detalhes">
                <h2 className="oferta-titulo-modal">{ofertaSelecionada.titulo}</h2>
                
                <div className="oferta-descricao-modal">
                  <h4>Descrição</h4>
                  <p>{ofertaSelecionada.descricao}</p>
                </div>

                <div className="oferta-detalhes-grid">
                  <div className="detalhe-item-modal">
                    <span className="label">Disciplina:</span>
                    <span className="value">{ofertaSelecionada.disciplina}</span>
                  </div>
                  <div className="detalhe-item-modal">
                    <span className="label">Nível de Ensino:</span>
                    <span className="value">{ofertaSelecionada.nivel_ensino}</span>
                  </div>
                  <div className="detalhe-item-modal">
                    <span className="label">Preço Máximo:</span>
                    <span className="value preco">R$ {ofertaSelecionada.preco_maximo}</span>
                  </div>
                  <div className="detalhe-item-modal">
                    <span className="label">Localização:</span>
                    <span className="value">{ofertaSelecionada.localizacao || 'Não especificada'}</span>
                  </div>
                  {ofertaSelecionada.data_limite && (
                    <div className="detalhe-item-modal">
                      <span className="label">Data Limite:</span>
                      <span className="value">{new Date(ofertaSelecionada.data_limite).toLocaleDateString('pt-BR')}</span>
                    </div>
                  )}
                </div>

                {ofertaSelecionada.horarios_preferenciais && (
                  <div className="oferta-horarios-modal">
                    <h4>Horários Preferenciais</h4>
                    <p>{ofertaSelecionada.horarios_preferenciais}</p>
                  </div>
                )}

                {ofertaSelecionada.requisitos_especiais && (
                  <div className="oferta-requisitos-modal">
                    <h4>Requisitos Especiais</h4>
                    <p>{ofertaSelecionada.requisitos_especiais}</p>
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button 
                  onClick={handleFecharModal} 
                  className="btn btn-secondary"
                >
                  Fechar
                </button>
                <ChatButton 
                  ofertaId={ofertaSelecionada.id}
                  alunoId={ofertaSelecionada.aluno_id}
                  alunoNome={ofertaSelecionada.aluno_nome}
                  tituloOferta={ofertaSelecionada.titulo}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfertasDisponiveis;
