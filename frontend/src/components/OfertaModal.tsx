import React, { useState, useEffect } from 'react';
import './OfertaModal.css';
import { estadosBrasil, disciplinasDisponiveis } from '../data/estados_disciplinas';

interface OfertaModalProps {
  isOpen: boolean;
  onClose: () => void;
  destinatarioId: number;
  destinatarioNome: string;
  remetenteId: number;
  onOfertaCriada?: () => void;
}

interface Oferta {
  id: number;
  remetente_id: number;
  destinatario_id: number;
  valor_hora: number | string;
  mensagem: string;
  status: 'pendente' | 'aceita' | 'recusada';
  data_criacao: string;
  remetente_nome: string;
  destinatario_nome: string;
  lida?: boolean;
  // Novos campos detalhados
  disciplina?: string;
  nivel_ensino?: string;
  localizacao?: string;
  horarios_preferenciais?: string;
  duracao_aula?: number;
  quantidade_aulas?: number;
  tipo_aula?: 'presencial' | 'online' | 'hibrido';
  data_inicio?: string;
  data_fim?: string;
}

const OfertaModal: React.FC<OfertaModalProps> = ({
  isOpen,
  onClose,
  destinatarioId,
  destinatarioNome,
  remetenteId,
  onOfertaCriada
}) => {
  const [valorHora, setValorHora] = useState<number>(0);
  const [mensagem, setMensagem] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [loadingOfertas, setLoadingOfertas] = useState<boolean>(false);
  
  // Novos estados para campos detalhados
  const [disciplina, setDisciplina] = useState<string>('');
  const [nivelEnsino, setNivelEnsino] = useState<string>('');
  const [estadoSelecionado, setEstadoSelecionado] = useState<string>('');
  const [cidade, setCidade] = useState<string>('');
  const [localizacao, setLocalizacao] = useState<string>('');
  const [horariosPreferenciais, setHorariosPreferenciais] = useState<string>('');
  const [duracaoAula, setDuracaoAula] = useState<number>(60);
  const [quantidadeAulas, setQuantidadeAulas] = useState<number>(1);
  const [tipoAula, setTipoAula] = useState<'presencial' | 'online' | 'hibrido'>('presencial');
  const [dataInicio, setDataInicio] = useState<string>('');
  const [dataFim, setDataFim] = useState<string>('');

  // Estados para modais (removidos - agora usando select simples)

  // Estados para seletores de horários
  const [diasSelecionados, setDiasSelecionados] = useState<string[]>([]);
  const [horarioInicio, setHorarioInicio] = useState<string>('');
  const [horarioFim, setHorarioFim] = useState<string>('');
  
  // Estado para controlar visibilidade do histórico
  const [showHistorico, setShowHistorico] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      carregarOfertas();
    }
  }, [isOpen]);

  // Atualizar localização quando estado ou cidade mudar
  useEffect(() => {
    if (estadoSelecionado && cidade) {
      setLocalizacao(`${cidade}, ${estadoSelecionado}`);
    } else if (estadoSelecionado) {
      setLocalizacao(estadoSelecionado);
    } else {
      setLocalizacao('');
    }
  }, [estadoSelecionado, cidade]);

  // Atualizar horários preferenciais quando seletores mudarem
  useEffect(() => {
    if (diasSelecionados.length > 0 && horarioInicio && horarioFim) {
      const diasFormatados = diasSelecionados.join(', ');
      setHorariosPreferenciais(`${diasFormatados} das ${horarioInicio} às ${horarioFim}`);
    } else {
      setHorariosPreferenciais('');
    }
  }, [diasSelecionados, horarioInicio, horarioFim]);

  const carregarOfertas = async () => {
    setLoadingOfertas(true);
    try {
      const response = await fetch(`/backend/api/ofertas.php?action=listar_servico&usuario_id=${remetenteId}`);
      const data = await response.json();
      
      if (data.success) {
        // Filtrar ofertas entre os dois usuários
        const ofertasFiltradas = data.ofertas.filter((oferta: Oferta) => 
          (oferta.remetente_id === remetenteId && oferta.destinatario_id === destinatarioId) ||
          (oferta.remetente_id === destinatarioId && oferta.destinatario_id === remetenteId)
        );
        setOfertas(ofertasFiltradas);
        
        // Marcar ofertas não lidas como lidas para o usuário atual
        const ofertasNaoLidas = ofertasFiltradas.filter((oferta: Oferta) => 
          oferta.destinatario_id === remetenteId && !oferta.lida
        );
        
        for (const oferta of ofertasNaoLidas) {
          try {
            await fetch('/backend/api/ofertas.php?action=marcar_lida', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                oferta_id: oferta.id
              })
            });
          } catch (error) {
            console.error('Erro ao marcar oferta como lida:', error);
          }
        }
      }
    } catch (error) {
      console.error('Erro ao carregar ofertas:', error);
    } finally {
      setLoadingOfertas(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (valorHora < 0 || valorHora > 1000) {
      setError('O valor deve estar entre 0 e 1000 reais por hora');
      return;
    }

    setLoading(true);
    setError(null);

    console.log('🚀 Iniciando envio de oferta...');
    console.log('Dados da oferta:', {
      remetente_id: remetenteId,
      destinatario_id: destinatarioId,
      valor_hora: valorHora,
      mensagem: mensagem,
      disciplina: disciplina,
      nivel_ensino: nivelEnsino,
      localizacao: localizacao,
      horarios_preferenciais: horariosPreferenciais,
      duracao_aula: duracaoAula,
      quantidade_aulas: quantidadeAulas,
      tipo_aula: tipoAula,
      data_inicio: dataInicio,
      data_fim: dataFim
    });

    try {
      const url = '/backend/api/ofertas.php?action=criar_servico';
      console.log('📤 Enviando requisição para:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          remetente_id: remetenteId,
          destinatario_id: destinatarioId,
          valor_hora: valorHora,
          mensagem: mensagem,
          disciplina: disciplina,
          nivel_ensino: nivelEnsino,
          localizacao: localizacao,
          horarios_preferenciais: horariosPreferenciais,
          duracao_aula: duracaoAula,
          quantidade_aulas: quantidadeAulas,
          tipo_aula: tipoAula,
          data_inicio: dataInicio,
          data_fim: dataFim
        })
      });

      console.log('📥 Status da resposta:', response.status);
      console.log('📥 Headers da resposta:', response.headers);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('📥 Dados da resposta:', data);

      if (data.success) {
        console.log('✅ Oferta criada com sucesso!');
        // Limpar todos os campos
        setValorHora(0);
        setMensagem('');
        setDisciplina('');
        setNivelEnsino('');
        setEstadoSelecionado('');
        setCidade('');
        setHorariosPreferenciais('');
        setDiasSelecionados([]);
        setHorarioInicio('');
        setHorarioFim('');
        setDuracaoAula(60);
        setQuantidadeAulas(1);
        setTipoAula('presencial');
        setDataInicio('');
        setDataFim('');
        await carregarOfertas();
        onOfertaCriada?.();
      } else {
        console.error('❌ Erro na criação da oferta:', data.message);
        setError(data.message || 'Erro ao criar oferta');
      }
    } catch (error) {
      console.error('❌ Erro de conexão:', error);
      setError('Erro de conexão');
    } finally {
      setLoading(false);
    }
  };

  const handleResponderOferta = async (ofertaId: number, resposta: 'aceita' | 'recusada') => {
    try {
      const response = await fetch('/backend/api/ofertas.php?action=responder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          oferta_id: ofertaId,
          resposta: resposta
        })
      });

      const data = await response.json();

      if (data.success) {
        await carregarOfertas();
      } else {
        setError(data.message || 'Erro ao responder oferta');
      }
    } catch (error) {
      setError('Erro de conexão');
    }
  };

  const formatarData = (dataString: string) => {
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'Pendente';
      case 'aceita':
        return 'Aceita';
      case 'recusada':
        return 'Recusada';
      default:
        return status;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'status-pendente';
      case 'aceita':
        return 'status-aceita';
      case 'recusada':
        return 'status-recusada';
      default:
        return '';
    }
  };

  const handleSelectDisciplina = (disciplinaSelecionada: string) => {
    setDisciplina(disciplinaSelecionada);
  };

  const handleTipoAulaChange = (novoTipo: 'presencial' | 'online' | 'hibrido') => {
    setTipoAula(novoTipo);
    setDisciplina('');
  };

  // Funções para manipular seletores de horários
  const handleDiaChange = (dia: string) => {
    setDiasSelecionados(prev => {
      if (prev.includes(dia)) {
        return prev.filter(d => d !== dia);
      } else {
        return [...prev, dia];
      }
    });
  };

  const handleHorarioInicioChange = (horario: string) => {
    setHorarioInicio(horario);
  };

  const handleHorarioFimChange = (horario: string) => {
    setHorarioFim(horario);
  };

  const toggleHistorico = () => {
    setShowHistorico(!showHistorico);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="oferta-modal-overlay">
        <div className="oferta-modal">
          <div className="oferta-modal-header">
            <h2>Ofertas - {destinatarioNome}</h2>
            <button onClick={onClose} className="oferta-modal-close">
              ×
            </button>
          </div>

          <div className="oferta-modal-content">
            {/* Formulário para criar nova oferta */}
            <div className="oferta-form-section">
              <h3>Nova Oferta</h3>
              <form onSubmit={handleSubmit} className="oferta-form">
                <div className="oferta-form-group">
                  <label htmlFor="valorHora">Valor por hora (R$):</label>
                  <input
                    type="number"
                    id="valorHora"
                    min="0"
                    max="1000"
                    step="0.01"
                    value={valorHora}
                    onChange={(e) => setValorHora(parseFloat(e.target.value) || 0)}
                    className="oferta-input"
                    required
                  />
                </div>

                <div className="oferta-form-group">
                  <label htmlFor="tipoAula">Tipo de Aula:</label>
                  <select
                    id="tipoAula"
                    value={tipoAula}
                    onChange={(e) => handleTipoAulaChange(e.target.value as 'presencial' | 'online' | 'hibrido')}
                    className="oferta-input"
                  >
                    <option value="presencial">Presencial</option>
                    <option value="online">Online</option>
                    <option value="hibrido">Híbrido</option>
                  </select>
                </div>

                <div className="oferta-form-group">
                  <label htmlFor="disciplina">Disciplina:</label>
                  <select
                    id="disciplina"
                    value={disciplina}
                    onChange={(e) => setDisciplina(e.target.value)}
                    className="oferta-input"
                  >
                    <option value="">Selecione uma disciplina</option>
                    {disciplinasDisponiveis.map((disciplina) => (
                      <option key={disciplina.nome} value={disciplina.nome}>
                        {disciplina.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="oferta-form-group">
                  <label htmlFor="nivelEnsino">Nível de Ensino:</label>
                  <select
                    id="nivelEnsino"
                    value={nivelEnsino}
                    onChange={(e) => setNivelEnsino(e.target.value)}
                    className="oferta-input"
                  >
                    <option value="">Selecione o nível</option>
                    <option value="Fundamental I">Fundamental I</option>
                    <option value="Fundamental II">Fundamental II</option>
                    <option value="Ensino Médio">Ensino Médio</option>
                    <option value="Ensino Superior">Ensino Superior</option>
                    <option value="Pós-graduação">Pós-graduação</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>

                {tipoAula !== 'online' && (
                  <>
                    <div className="oferta-form-group">
                      <label htmlFor="estado">Estado:</label>
                      <select
                        id="estado"
                        value={estadoSelecionado}
                        onChange={(e) => setEstadoSelecionado(e.target.value)}
                        className="oferta-input"
                      >
                        <option value="">Selecione o estado</option>
                        {estadosBrasil.map((estado) => (
                          <option key={estado.sigla} value={estado.sigla}>
                            {estado.sigla} - {estado.nome}
                          </option>
                        ))}
                      </select>
                    </div>

                    {estadoSelecionado && (
                      <div className="oferta-form-group">
                        <label htmlFor="cidade">Cidade:</label>
                        <input
                          type="text"
                          id="cidade"
                          value={cidade}
                          onChange={(e) => setCidade(e.target.value)}
                          className="oferta-input"
                          placeholder="Digite a cidade..."
                        />
                      </div>
                    )}
                  </>
                )}

                <div className="oferta-form-row">
                  <div className="oferta-form-group">
                    <label htmlFor="duracaoAula">Duração da Aula (min):</label>
                    <input
                      type="number"
                      id="duracaoAula"
                      min="30"
                      max="240"
                      step="30"
                      value={duracaoAula}
                      onChange={(e) => setDuracaoAula(parseInt(e.target.value) || 60)}
                      className="oferta-input"
                    />
                  </div>

                  <div className="oferta-form-group">
                    <label htmlFor="quantidadeAulas">Quantidade de Aulas:</label>
                    <input
                      type="number"
                      id="quantidadeAulas"
                      min="1"
                      max="10"
                      value={quantidadeAulas}
                      onChange={(e) => setQuantidadeAulas(parseInt(e.target.value) || 1)}
                      className="oferta-input"
                    />
                  </div>
                </div>

                <div className="oferta-form-row">
                  <div className="oferta-form-group">
                    <label htmlFor="dataInicio">Data de Início:</label>
                    <input
                      type="date"
                      id="dataInicio"
                      value={dataInicio}
                      onChange={(e) => setDataInicio(e.target.value)}
                      className="oferta-input"
                    />
                  </div>

                  <div className="oferta-form-group">
                    <label htmlFor="dataFim">Data de Fim:</label>
                    <input
                      type="date"
                      id="dataFim"
                      value={dataFim}
                      onChange={(e) => setDataFim(e.target.value)}
                      className="oferta-input"
                    />
                  </div>
                </div>

                <div className="oferta-form-group">
                  <label>Horários Preferenciais:</label>
                  <div className="horarios-selector">
                    <div className="dias-selector">
                      <label className="sub-label">Dias da semana:</label>
                      <div className="dias-checkboxes">
                        {['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'].map((dia) => (
                          <label key={dia} className="dia-checkbox">
                            <input
                              type="checkbox"
                              checked={diasSelecionados.includes(dia)}
                              onChange={() => handleDiaChange(dia)}
                            />
                            <span>{dia}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div className="horarios-row">
                      <div className="horario-selector">
                        <label className="sub-label">Horário de início:</label>
                        <select
                          value={horarioInicio}
                          onChange={(e) => handleHorarioInicioChange(e.target.value)}
                          className="oferta-input"
                        >
                          <option value="">Selecione</option>
                          {Array.from({ length: 24 }, (_, i) => {
                            const hora = i.toString().padStart(2, '0');
                            return (
                              <option key={hora} value={`${hora}:00`}>
                                {hora}:00
                              </option>
                            );
                          })}
                        </select>
                      </div>
                      
                      <div className="horario-selector">
                        <label className="sub-label">Horário de fim:</label>
                        <select
                          value={horarioFim}
                          onChange={(e) => handleHorarioFimChange(e.target.value)}
                          className="oferta-input"
                        >
                          <option value="">Selecione</option>
                          {Array.from({ length: 24 }, (_, i) => {
                            const hora = i.toString().padStart(2, '0');
                            return (
                              <option key={hora} value={`${hora}:00`}>
                                {hora}:00
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>
                    
                    {horariosPreferenciais && (
                      <div className="horarios-preview">
                        <strong>Horários selecionados:</strong> {horariosPreferenciais}
                      </div>
                    )}
                  </div>
                </div>



                <div className="oferta-form-group">
                  <label htmlFor="mensagem">Mensagem (opcional):</label>
                  <textarea
                    id="mensagem"
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    className="oferta-textarea"
                    placeholder="Adicione uma mensagem para sua oferta..."
                    rows={3}
                  />
                </div>

                {error && <div className="oferta-error">{error}</div>}

                <button 
                  type="submit" 
                  className="oferta-submit-btn"
                  disabled={loading}
                >
                  {loading ? 'Enviando...' : 'Enviar Oferta'}
                </button>
              </form>
            </div>

                        {/* Botão para mostrar/ocultar histórico */}
            <div className="oferta-list-section">
              <div className="oferta-list-header">
                <h3>Histórico de Ofertas</h3>
                <button 
                  onClick={toggleHistorico}
                  className="oferta-toggle-btn"
                >
                  {showHistorico ? 'Ocultar Histórico' : 'Ver Histórico'}
                </button>
              </div>
              
              {showHistorico && (
                <>
                  {loadingOfertas ? (
                    <div className="oferta-loading">Carregando ofertas...</div>
                  ) : ofertas.length === 0 ? (
                    <div className="oferta-empty">Nenhuma oferta encontrada</div>
                  ) : (
                    <div className="oferta-list">
                      {ofertas.map((oferta) => (
                    <div key={oferta.id} className="oferta-item">
                      <div className="oferta-header">
                        <div className="oferta-info">
                          <span className="oferta-valor">R$ {parseFloat(String(oferta.valor_hora)).toFixed(2)}/hora</span>
                          <span className={`oferta-status ${getStatusClass(oferta.status)}`}>
                            {getStatusText(oferta.status)}
                          </span>
                        </div>
                        <span className="oferta-data">{formatarData(oferta.data_criacao)}</span>
                      </div>

                      {/* Informações detalhadas da oferta */}
                      <div className="oferta-details">
                        {oferta.disciplina && (
                          <div className="oferta-detail-item">
                            <strong>📚 Disciplina</strong>
                            <span>{oferta.disciplina}</span>
                          </div>
                        )}
                        {oferta.nivel_ensino && (
                          <div className="oferta-detail-item">
                            <strong>🎓 Nível</strong>
                            <span>{oferta.nivel_ensino}</span>
                          </div>
                        )}
                        {oferta.tipo_aula && (
                          <div className="oferta-detail-item">
                            <strong>💻 Tipo</strong>
                            <span>{oferta.tipo_aula === 'presencial' ? 'Presencial' : 
                                   oferta.tipo_aula === 'online' ? 'Online' : 'Híbrido'}</span>
                          </div>
                        )}
                        {oferta.localizacao && (
                          <div className="oferta-detail-item">
                            <strong>📍 Local</strong>
                            <span>{oferta.localizacao}</span>
                          </div>
                        )}
                        {oferta.duracao_aula && (
                          <div className="oferta-detail-item">
                            <strong>⏱️ Duração</strong>
                            <span>{oferta.duracao_aula} min</span>
                          </div>
                        )}
                        {oferta.quantidade_aulas && oferta.quantidade_aulas > 1 && (
                          <div className="oferta-detail-item">
                            <strong>📅 Quantidade</strong>
                            <span>{oferta.quantidade_aulas} aulas</span>
                          </div>
                        )}
                        {oferta.horarios_preferenciais && (
                          <div className="oferta-detail-item">
                            <strong>🕐 Horários</strong>
                            <span>{oferta.horarios_preferenciais}</span>
                          </div>
                        )}

                        {oferta.data_inicio && (
                          <div className="oferta-detail-item">
                            <strong>📆 Início</strong>
                            <span>{new Date(oferta.data_inicio).toLocaleDateString('pt-BR')}</span>
                          </div>
                        )}
                        {oferta.data_fim && (
                          <div className="oferta-detail-item">
                            <strong>🏁 Fim</strong>
                            <span>{new Date(oferta.data_fim).toLocaleDateString('pt-BR')}</span>
                          </div>
                        )}
                      </div>

                      {oferta.mensagem && (
                        <div className="oferta-mensagem">{oferta.mensagem}</div>
                      )}

                      <div className="oferta-users">
                        <span className="oferta-remetente">
                          De: {oferta.remetente_nome}
                        </span>
                        <span className="oferta-destinatario">
                          Para: {oferta.destinatario_nome}
                        </span>
                      </div>

                      {/* Botões de ação apenas para ofertas pendentes */}
                      {oferta.status === 'pendente' && oferta.destinatario_id === remetenteId && (
                        <div className="oferta-actions">
                          <button
                            onClick={() => handleResponderOferta(oferta.id, 'aceita')}
                            className="oferta-btn oferta-btn-aceitar"
                          >
                            Aceitar
                          </button>
                          <button
                            onClick={() => handleResponderOferta(oferta.id, 'recusada')}
                            className="oferta-btn oferta-btn-recusar"
                          >
                            Recusar
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

    </>
  );
};

export default OfertaModal;
