import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './MensagensModal.css';

interface Mensagem {
  id: number;
  remetente_id: number;
  remetente_nome: string;
  remetente_foto: string;
  conteudo: string;
  timestamp: string;
  lida: boolean;
}

interface MensagensModalProps {
  isOpen: boolean;
  onClose: () => void;
  destinatario?: string;
  assunto?: string;
}

const MensagensModal: React.FC<MensagensModalProps> = ({ isOpen, onClose, destinatario, assunto }) => {
  const { user } = useAuth();
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<Mensagem | null>(null);

  useEffect(() => {
    if (isOpen) {
      carregarMensagens();
    }
  }, [isOpen]);

  const carregarMensagens = async () => {
    setLoading(true);
    try {
      // Simular carregamento de mensagens do backend
      setTimeout(() => {
        const mensagensSimuladas: Mensagem[] = [
          {
            id: 1,
            remetente_id: 101,
            remetente_nome: 'João Silva',
            remetente_foto: '/fotos/aluno-1.jpg',
            conteudo: 'Olá! Gostaria de saber mais sobre suas aulas de matemática. Você tem disponibilidade para aulas particulares?',
            timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hora atrás
            lida: false
          },
          {
            id: 2,
            remetente_id: 102,
            remetente_nome: 'Maria Santos',
            remetente_foto: '/fotos/aluno-2.jpg',
            conteudo: 'Oi! Vi seu perfil e fiquei interessada nas suas aulas de física. Você atende alunos do ensino médio?',
            timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 horas atrás
            lida: true
          },
          {
            id: 3,
            remetente_id: 103,
            remetente_nome: 'Pedro Costa',
            remetente_foto: '/fotos/aluno-3.jpg',
            conteudo: 'Bom dia! Preciso de ajuda com química para o vestibular. Você tem experiência com esse tipo de preparação?',
            timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 dia atrás
            lida: true
          },
          {
            id: 4,
            remetente_id: 104,
            remetente_nome: 'Ana Oliveira',
            remetente_foto: '/fotos/aluno-4.jpg',
            conteudo: 'Olá professor! Minha filha está com dificuldades em matemática. Você faz aulas online também?',
            timestamp: new Date(Date.now() - 172800000).toISOString(), // 2 dias atrás
            lida: false
          },
          {
            id: 5,
            remetente_id: 105,
            remetente_nome: 'Carlos Lima',
            remetente_foto: '/fotos/aluno-5.jpg',
            conteudo: 'Oi! Sou estudante de engenharia e preciso de reforço em cálculo. Você tem disponibilidade no período noturno?',
            timestamp: new Date(Date.now() - 259200000).toISOString(), // 3 dias atrás
            lida: true
          }
        ];
        
        setMensagens(mensagensSimuladas);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
      setLoading(false);
    }
  };

  const marcarComoLida = (mensagemId: number) => {
    setMensagens(prev => 
      prev.map(msg => 
        msg.id === mensagemId ? { ...msg, lida: true } : msg
      )
    );
  };

  const formatarData = (timestamp: string) => {
    const data = new Date(timestamp);
    const agora = new Date();
    const diffMs = agora.getTime() - data.getTime();
    const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHoras = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutos = Math.floor(diffMs / (1000 * 60));

    if (diffDias > 0) {
      return `${diffDias} dia${diffDias > 1 ? 's' : ''} atrás`;
    } else if (diffHoras > 0) {
      return `${diffHoras} hora${diffHoras > 1 ? 's' : ''} atrás`;
    } else if (diffMinutos > 0) {
      return `${diffMinutos} minuto${diffMinutos > 1 ? 's' : ''} atrás`;
    } else {
      return 'Agora mesmo';
    }
  };

  const getFotoUrl = (fotoPath: string) => {
    if (!fotoPath) return '/logo.png';
    if (fotoPath.startsWith('http')) return fotoPath;
    
    // Extrair apenas o nome do arquivo do caminho
    const fileName = fotoPath.split('/').pop();
    if (fileName) {
      return `/backend/api/fotos.php/${fileName}`;
    }
    
    return '/logo.png';
  };

  if (!isOpen) return null;

  return (
    <div className="mensagens-modal-overlay" onClick={onClose}>
      <div className="mensagens-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="mensagens-modal-header">
          <div className="mensagens-modal-title">
            <h3>Mensagens Recebidas</h3>
            <span className="mensagens-count">
              {mensagens.filter(m => !m.lida).length} nova{mensagens.filter(m => !m.lida).length !== 1 ? 's' : ''}
            </span>
          </div>
          <button className="mensagens-close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        {/* Lista de Mensagens */}
        <div className="mensagens-list">
          {loading ? (
            <div className="mensagens-loading">
              <div className="spinner"></div>
              <p>Carregando mensagens...</p>
            </div>
          ) : mensagens.length === 0 ? (
            <div className="mensagens-empty">
              <p>Nenhuma mensagem recebida ainda.</p>
            </div>
          ) : (
            <>
              {mensagens.map(mensagem => (
                <div 
                  key={mensagem.id} 
                  className={`mensagem-item ${!mensagem.lida ? 'nao-lida' : ''} ${selectedMessage?.id === mensagem.id ? 'selecionada' : ''}`}
                  onClick={() => {
                    setSelectedMessage(mensagem);
                    if (!mensagem.lida) {
                      marcarComoLida(mensagem.id);
                    }
                  }}
                >
                  <div className="mensagem-avatar">
                    <img 
                      src={getFotoUrl(mensagem.remetente_foto)} 
                      alt={mensagem.remetente_nome}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/logo.png';
                      }}
                    />
                    {!mensagem.lida && <div className="mensagem-indicator"></div>}
                  </div>
                  
                  <div className="mensagem-content">
                    <div className="mensagem-header">
                      <span className="mensagem-author">{mensagem.remetente_nome}</span>
                      <span className="mensagem-time">{formatarData(mensagem.timestamp)}</span>
                    </div>
                    <p className="mensagem-preview">
                      {mensagem.conteudo.length > 80 
                        ? mensagem.conteudo.substring(0, 80) + '...' 
                        : mensagem.conteudo
                      }
                    </p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Detalhes da Mensagem Selecionada */}
        {selectedMessage && (
          <div className="mensagem-details">
            <div className="mensagem-details-header">
              <div className="mensagem-details-author">
                <img 
                  src={getFotoUrl(selectedMessage.remetente_foto)} 
                  alt={selectedMessage.remetente_nome}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/logo.png';
                  }}
                />
                <div>
                  <h4>{selectedMessage.remetente_nome}</h4>
                  <span>{formatarData(selectedMessage.timestamp)}</span>
                </div>
              </div>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  // Aqui você implementaria a lógica para responder
                  alert('Funcionalidade de resposta será implementada');
                }}
              >
                Responder
              </button>
            </div>
            
            <div className="mensagem-details-content">
              <p>{selectedMessage.conteudo}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MensagensModal; 