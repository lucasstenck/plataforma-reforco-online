import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import './ChatButton.css';

interface ChatButtonProps {
  ofertaId: number;
  alunoId: number;
  alunoNome: string;
  tituloOferta: string;
}

const ChatButton: React.FC<ChatButtonProps> = ({ 
  ofertaId, 
  alunoId, 
  alunoNome, 
  tituloOferta
}) => {
  const { user, isAuthenticated } = useAuth();
  const { openChatWithProfessor } = useChat();

  const handleIniciarChat = () => {
    if (!isAuthenticated) {
      // Redirecionar para login se não estiver autenticado
      window.location.href = '/login';
      return;
    }

    if (user?.tipo !== 'professor') {
      // Apenas professores podem iniciar chat com alunos
      alert('Apenas professores podem iniciar conversas com alunos.');
      return;
    }

    // Abrir o chat com o aluno usando o ChatContext
    // Note: estamos usando openChatWithProfessor mesmo para alunos
    // O nome da função é histórico, mas funciona para qualquer usuário
    openChatWithProfessor(alunoId, alunoNome);
  };

  return (
    <button 
      className="chat-button"
      onClick={handleIniciarChat}
      title={`Iniciar chat com ${alunoNome}`}
    >
      <span className="chat-icon">💬</span>
      <span className="chat-text">Enviar Mensagem</span>
    </button>
  );
};

export default ChatButton;
