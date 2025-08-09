import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import OfertaModal from './OfertaModal';
import './ChatSystem.css';

interface Mensagem {
  id: number;
  conversa_id: number;
  remetente_id: number;
  destinatario_id: number;
  mensagem: string;
  tipo: 'texto' | 'imagem' | 'arquivo';
  arquivo_url?: string;
  lida: boolean;
  created_at: string;
  remetente_nome: string;
  remetente_foto?: string;
}

interface Conversa {
  id: number;
  usuario1_id: number;
  usuario2_id: number;
  ultima_mensagem?: string;
  ultima_mensagem_timestamp?: string;
  outro_usuario_id: number;
  outro_usuario_nome: string;
  outro_usuario_foto?: string;
  nao_lidas: number;
}

interface Usuario {
  id: number;
  nome: string;
  email: string;
  foto_perfil?: string;
  tipo: string;
}

const ChatSystem: React.FC = () => {
  const { user } = useAuth();
  const { isOpen, setIsOpen, selectedProfessorId, selectedProfessorName, setSelectedProfessorId, setSelectedProfessorName } = useChat();
  const [conversas, setConversas] = useState<Conversa[]>([]);
  const [conversaAtual, setConversaAtual] = useState<Conversa | null>(null);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [novaMensagem, setNovaMensagem] = useState('');
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [mostrarBuscaUsuarios, setMostrarBuscaUsuarios] = useState(false);
  const [termoBusca, setTermoBusca] = useState('');
  const mensagensRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState<number>(Date.now());
  const [ofertaModalOpen, setOfertaModalOpen] = useState(false);
  const [selectedOfertaUser, setSelectedOfertaUser] = useState<{id: number, nome: string} | null>(null);
  const [unreadOffersCount, setUnreadOffersCount] = useState<number>(0);

  // Função para processar URLs de fotos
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

  // Carregar conversas do usuário
  const carregarConversas = async () => {
    if (!user) return;
    
    try {
      console.log('Carregando conversas para usuário:', user.id);
      const response = await fetch(`/backend/api/chat.php?action=get_conversas&usuario_id=${user.id}`);
      const data = await response.json();
      
      console.log('Resposta da API:', data);
      
      if (data.success) {
        setConversas(data.conversas);
        console.log('Conversas carregadas:', data.conversas);
      } else {
        console.error('Erro na API:', data.message);
      }
    } catch (error) {
      console.error('Erro ao carregar conversas:', error);
    }
  };

  // Carregar mensagens de uma conversa
  const carregarMensagens = async (conversaId: number) => {
    try {
      const response = await fetch(`/backend/api/chat.php?action=get_mensagens&conversa_id=${conversaId}`);
      const data = await response.json();
      
      if (data.success) {
        setMensagens(data.mensagens);
        // Marcar como lidas
        await fetch('/backend/api/chat.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `action=marcar_lida&conversa_id=${conversaId}&usuario_id=${user?.id}`
        });
      }
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
    }
  };

  // Buscar usuários
  const buscarUsuarios = async (termo: string) => {
    if (!user) return;
    
    try {
      const response = await fetch(`/backend/api/chat.php?action=buscar_usuarios&usuario_atual_id=${user.id}&termo=${encodeURIComponent(termo)}`);
      const data = await response.json();
      
      if (data.success) {
        setUsuarios(data.usuarios);
      }
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
    }
  };

  // Iniciar conversa com usuário
  const iniciarConversa = async (usuarioId: number) => {
    if (!user) return;
    
    try {
      const response = await fetch(`/backend/api/chat.php?action=get_conversa&usuario1_id=${user.id}&usuario2_id=${usuarioId}`);
      const data = await response.json();
      
      if (data.success) {
        // Buscar conversa nas conversas existentes ou criar nova
        let conversa = conversas.find(c => 
          (c.usuario1_id === user.id && c.usuario2_id === usuarioId) ||
          (c.usuario1_id === usuarioId && c.usuario2_id === user.id)
        );
        
        if (!conversa) {
          // Criar nova conversa
          conversa = {
            id: data.conversa.id,
            usuario1_id: user.id,
            usuario2_id: usuarioId,
            outro_usuario_id: usuarioId,
            outro_usuario_nome: usuarios.find(u => u.id === usuarioId)?.nome || 'Usuário',
            outro_usuario_foto: usuarios.find(u => u.id === usuarioId)?.foto_perfil,
            nao_lidas: 0
          };
          setConversas(prev => [conversa!, ...prev]);
        }
        
        setConversaAtual(conversa);
        await carregarMensagens(conversa.id);
        setMostrarBuscaUsuarios(false);
        setTermoBusca('');
      }
    } catch (error) {
      console.error('Erro ao iniciar conversa:', error);
    }
  };

  // Iniciar conversa com professor (versão específica para abertura automática)
  const iniciarConversaComProfessor = async (usuarioId: number, nomeProfessor: string, fotoProfessor?: string) => {
    if (!user) return;
    
    console.log('Iniciando conversa com professor:', { usuarioId, nomeProfessor, fotoProfessor });
    
    try {
      const response = await fetch(`/backend/api/chat.php?action=get_conversa&usuario1_id=${user.id}&usuario2_id=${usuarioId}`);
      const data = await response.json();
      
      console.log('Resposta da API get_conversa:', data);
      
      if (data.success) {
        // Buscar conversa nas conversas existentes ou criar nova
        let conversa = conversas.find(c => 
          (c.usuario1_id === user.id && c.usuario2_id === usuarioId) ||
          (c.usuario1_id === usuarioId && c.usuario2_id === user.id)
        );
        
        if (!conversa) {
          // Criar nova conversa com dados do professor
          conversa = {
            id: data.conversa.id,
            usuario1_id: user.id,
            usuario2_id: usuarioId,
            outro_usuario_id: usuarioId,
            outro_usuario_nome: nomeProfessor,
            outro_usuario_foto: fotoProfessor,
            nao_lidas: 0
          };
          console.log('Nova conversa criada:', conversa);
          setConversas(prev => [conversa!, ...prev]);
        } else {
          console.log('Conversa existente encontrada:', conversa);
        }
        
        setConversaAtual(conversa);
        await carregarMensagens(conversa.id);
        setMostrarBuscaUsuarios(false);
        setTermoBusca('');
        
        // Limpar o contexto após abrir a conversa
        setSelectedProfessorId(null);
        setSelectedProfessorName(null);
      }
    } catch (error) {
      console.error('Erro ao iniciar conversa com professor:', error);
    }
  };

  // Enviar mensagem
  const enviarMensagem = async () => {
    if (!user || !conversaAtual || !novaMensagem.trim()) {
      console.log('Não pode enviar mensagem:', { user: !!user, conversaAtual: !!conversaAtual, mensagem: novaMensagem.trim() });
      return;
    }
    
    console.log('Enviando mensagem:', {
      conversa_id: conversaAtual.id,
      remetente_id: user.id,
      destinatario_id: conversaAtual.outro_usuario_id,
      mensagem: novaMensagem.trim()
    });
    
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('action', 'enviar_mensagem');
      formData.append('conversa_id', conversaAtual.id.toString());
      formData.append('remetente_id', user.id.toString());
      formData.append('destinatario_id', conversaAtual.outro_usuario_id.toString());
      formData.append('mensagem', novaMensagem.trim());
      formData.append('tipo', 'texto');

      const response = await fetch('/backend/api/chat.php', {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      console.log('Resposta do envio:', data);
      
      if (data.success) {
        setNovaMensagem('');
        // Recarregar mensagens
        await carregarMensagens(conversaAtual.id);
        // Recarregar conversas para atualizar última mensagem
        await carregarConversas();
        setUltimaAtualizacao(Date.now());
      } else {
        console.error('Erro ao enviar mensagem:', data.message);
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    } finally {
      setLoading(false);
    }
  };

  // Selecionar conversa
  const selecionarConversa = async (conversa: Conversa) => {
    setConversaAtual(conversa);
    await carregarMensagens(conversa.id);
  };

  // Auto-scroll para última mensagem
  useEffect(() => {
    if (mensagensRef.current) {
      mensagensRef.current.scrollTop = mensagensRef.current.scrollHeight;
    }
  }, [mensagens]);

  // Carregar conversas quando usuário estiver logado (independente do modal)
  useEffect(() => {
    if (user) {
      carregarConversas();
      carregarOfertasNaoLidas();
    }
  }, [user]);

  // Carregar conversas ao abrir modal (para atualizar)
  useEffect(() => {
    if (isOpen && user) {
      carregarConversas();
      carregarOfertasNaoLidas();
    }
  }, [isOpen, user]);

  // Abrir chat automaticamente com professor selecionado
  useEffect(() => {
    console.log('useEffect triggered:', { isOpen, selectedProfessorId, selectedProfessorName, user: !!user });
    
    if (isOpen && selectedProfessorId && selectedProfessorName && user) {
      console.log('Abrindo chat com professor:', { selectedProfessorId, selectedProfessorName });
      
      // Buscar ou criar conversa com o professor
      const abrirChatComProfessor = async () => {
        try {
          // Primeiro, buscar usuário pelo ID
          const response = await fetch(`/backend/api/chat.php?action=buscar_usuarios&usuario_atual_id=${user.id}&termo=${encodeURIComponent(selectedProfessorName)}`);
          const data = await response.json();
          
          console.log('Resposta da busca de usuários:', data);
          
          if (data.success && data.usuarios.length > 0) {
            const professor = data.usuarios.find((u: Usuario) => u.id === selectedProfessorId);
            if (professor) {
              console.log('Professor encontrado:', professor);
              await iniciarConversaComProfessor(professor.id, professor.nome, professor.foto_perfil);
            } else {
              console.log('Professor não encontrado na lista de usuários');
              console.log('Usuários disponíveis:', data.usuarios);
            }
          } else {
            console.log('Nenhum usuário encontrado na busca');
          }
        } catch (error) {
          console.error('Erro ao abrir chat com professor:', error);
        }
      };
      
      abrirChatComProfessor();
    } else {
      console.log('Condições não atendidas:', { 
        isOpen, 
        selectedProfessorId, 
        selectedProfessorName, 
        user: !!user 
      });
    }
  }, [isOpen, selectedProfessorId, selectedProfessorName, user]);

  // Buscar usuários quando termo mudar
  useEffect(() => {
    if (termoBusca.trim()) {
      const timeoutId = setTimeout(() => {
        buscarUsuarios(termoBusca);
      }, 300);
      return () => clearTimeout(timeoutId);
    } else {
      setUsuarios([]);
    }
  }, [termoBusca]);

  // Atualização automática a cada 5 segundos (mesmo quando fechado)
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(async () => {
      // Atualizar conversas sempre
      await carregarConversas();
      
      // Atualizar ofertas não lidas sempre
      await carregarOfertasNaoLidas();
      
      // Atualizar mensagens da conversa atual apenas se o modal estiver aberto
      if (isOpen && conversaAtual) {
        await carregarMensagens(conversaAtual.id);
      }
      
      setUltimaAtualizacao(Date.now());
    }, 5000);

    return () => clearInterval(interval);
  }, [user, isOpen, conversaAtual]);

  // Notificação sonora para novas mensagens
  useEffect(() => {
    if (conversas.some(c => c.nao_lidas > 0)) {
      // Tocar som de notificação (opcional)
      // new Audio('/notification.mp3').play().catch(() => {});
    }
  }, [conversas]);

  if (!user) return null;

  const handleAbrirOfertas = (usuarioId: number, usuarioNome: string) => {
    setSelectedOfertaUser({ id: usuarioId, nome: usuarioNome });
    setOfertaModalOpen(true);
  };

  const handleFecharOfertas = () => {
    setOfertaModalOpen(false);
    setSelectedOfertaUser(null);
  };

  // Carregar contagem de ofertas não lidas
  const carregarOfertasNaoLidas = async () => {
    if (!user) return;
    
    try {
      const response = await fetch(`/backend/api/ofertas.php?action=contar_nao_lidas&usuario_id=${user.id}`);
      const data = await response.json();
      
      if (data.success) {
        setUnreadOffersCount(data.total_nao_lidas);
      }
    } catch (error) {
      console.error('Erro ao carregar ofertas não lidas:', error);
    }
  };

  // Ocultar conversa
  const ocultarConversa = async (conversaId: number, event: React.MouseEvent) => {
    event.stopPropagation(); // Evitar que o clique propague para selecionar a conversa
    
    if (!user) return;
    
    try {
      const formData = new FormData();
      formData.append('action', 'ocultar_conversa');
      formData.append('conversa_id', conversaId.toString());
      formData.append('usuario_id', user.id.toString());

      const response = await fetch('/backend/api/chat.php', {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Remover a conversa da lista local
        setConversas(prev => prev.filter(c => c.id !== conversaId));
        
        // Se a conversa atual for a que foi ocultada, limpar a seleção
        if (conversaAtual?.id === conversaId) {
          setConversaAtual(null);
          setMensagens([]);
        }
      } else {
        console.error('Erro ao ocultar conversa:', data.message);
      }
    } catch (error) {
      console.error('Erro ao ocultar conversa:', error);
    }
  };

  return (
    <div className="chat-system">
      {/* Botão para abrir chat */}
      <button 
        className="chat-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
      >
        Chat
        {conversas.some(c => c.nao_lidas > 0) && (
          <span className="chat-badge">
            {conversas.reduce((total, c) => total + c.nao_lidas, 0)}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="chat-container">
          <div className="chat-sidebar">
            <div className="chat-header">
              <h3>Conversas</h3>
              <button 
                className="new-chat-btn"
                onClick={() => setMostrarBuscaUsuarios(!mostrarBuscaUsuarios)}
              >
                +
              </button>
            </div>

            {mostrarBuscaUsuarios && (
              <div className="user-search">
                <input
                  type="text"
                  placeholder="Buscar usuários..."
                  value={termoBusca}
                  onChange={(e) => setTermoBusca(e.target.value)}
                />
                <div className="user-list">
                  {usuarios.map(usuario => (
                    <div 
                      key={usuario.id}
                      className="user-item"
                      onClick={() => iniciarConversa(usuario.id)}
                    >
                      <img 
                        src={getFotoUrl(usuario.foto_perfil)} 
                        alt={usuario.nome}
                        className="user-avatar"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/logo.png';
                        }}
                      />
                      <div className="user-info">
                        <span className="user-name">{usuario.nome}</span>
                        <span className="user-type">{usuario.tipo}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

                         <div className="conversas-list">
               {conversas.map(conversa => (
                 <div 
                   key={conversa.id}
                   className={`conversa-item ${conversaAtual?.id === conversa.id ? 'active' : ''}`}
                   onClick={() => selecionarConversa(conversa)}
                 >
                   <img 
                     src={getFotoUrl(conversa.outro_usuario_foto)} 
                     alt={conversa.outro_usuario_nome}
                     className="conversa-avatar"
                     onError={(e) => {
                       const target = e.target as HTMLImageElement;
                       target.src = '/logo.png';
                     }}
                   />
                   <div className="conversa-info">
                     <span className="conversa-nome">{conversa.outro_usuario_nome}</span>
                     <span className="conversa-ultima">
                       {conversa.ultima_mensagem || 'Nenhuma mensagem'}
                     </span>
                   </div>
                   <button
                     className="conversa-delete-btn"
                     onClick={(e) => ocultarConversa(conversa.id, e)}
                     title="Ocultar conversa"
                   >
                     ✕
                   </button>
                   {conversa.nao_lidas > 0 && (
                     <span className="nao-lidas-badge">{conversa.nao_lidas}</span>
                   )}
                 </div>
               ))}
             </div>
          </div>

          <div className="chat-main">
            {conversaAtual ? (
              <>
                <div className="chat-header">
                  <div className="chat-user-info">
                    <img 
                      src={getFotoUrl(conversaAtual.outro_usuario_foto)} 
                      alt={conversaAtual.outro_usuario_nome}
                      className="chat-user-avatar"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/logo.png';
                      }}
                    />
                    <span className="chat-user-name">{conversaAtual.outro_usuario_nome}</span>
                  </div>
                  <button
                    className="chat-oferta-btn"
                    onClick={() => handleAbrirOfertas(conversaAtual.outro_usuario_id, conversaAtual.outro_usuario_nome)}
                    title="Fazer oferta"
                  >
                    💰
                    {unreadOffersCount > 0 && (
                      <span className="oferta-notification-badge">
                        {unreadOffersCount}
                      </span>
                    )}
                  </button>
                </div>

                <div className="mensagens-container" ref={mensagensRef}>
                  {mensagens.map(mensagem => (
                    <div 
                      key={mensagem.id}
                      className={`mensagem ${mensagem.remetente_id === user.id ? 'enviada' : 'recebida'}`}
                    >
                      <div className="mensagem-conteudo">
                        {mensagem.tipo === 'texto' ? (
                          <p>{mensagem.mensagem}</p>
                        ) : mensagem.tipo === 'imagem' ? (
                          <img src={mensagem.arquivo_url} alt="Imagem" />
                        ) : (
                          <a href={mensagem.arquivo_url} target="_blank" rel="noopener noreferrer">
                            Arquivo
                          </a>
                        )}
                      </div>
                      <span className="mensagem-hora">
                        {new Date(mensagem.created_at).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mensagem-input">
                  <input
                    type="text"
                    placeholder="Digite sua mensagem..."
                    value={novaMensagem}
                    onChange={(e) => setNovaMensagem(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && novaMensagem.trim()) {
                        enviarMensagem();
                      }
                    }}
                    disabled={loading}
                  />
                  <button 
                    onClick={() => {
                      if (novaMensagem.trim()) {
                        enviarMensagem();
                      }
                    }}
                    disabled={loading || !novaMensagem.trim()}
                  >
                    {loading ? '⏳' : '📤'}
                  </button>
                </div>
              </>
            ) : (
              <div className="chat-placeholder">
                <h3>Chat</h3>
                <p>Selecione uma conversa para começar</p>
                <p>Ou clique no botão + para buscar usuários</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de Ofertas */}
      {ofertaModalOpen && selectedOfertaUser && (
        <OfertaModal
          isOpen={ofertaModalOpen}
          onClose={handleFecharOfertas}
          destinatarioId={selectedOfertaUser.id}
          destinatarioNome={selectedOfertaUser.nome}
          remetenteId={user.id}
          onOfertaCriada={() => {
            // Recarregar conversas após criar oferta
            carregarConversas();
            carregarOfertasNaoLidas();
          }}
        />
      )}
    </div>
  );
};

export default ChatSystem;
