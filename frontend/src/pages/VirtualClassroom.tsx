import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './VirtualClassroom.css';

const VirtualClassroom: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{
    id: number;
    user: string;
    message: string;
    timestamp: string;
  }>>([]);
  const [newMessage, setNewMessage] = useState('');
  const [whiteboardMode, setWhiteboardMode] = useState('pen');
  const [whiteboardColor, setWhiteboardColor] = useState('#ffffff');
  const [whiteboardSize, setWhiteboardSize] = useState(2);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Simular dados da aula
    console.log('Aula ID:', id);
    
    // Simular mensagens de chat
    const mockMessages = [
      { id: 1, user: 'Professor João', message: 'Olá! Vamos começar a aula de matemática?', timestamp: '14:00' },
      { id: 2, user: 'Maria', message: 'Olá professor! Estou pronta.', timestamp: '14:01' },
      { id: 3, user: 'Professor João', message: 'Perfeito! Hoje vamos estudar álgebra.', timestamp: '14:02' }
    ];
    setChatMessages(mockMessages);
  }, [id]);

  useEffect(() => {
    // Scroll para a última mensagem do chat
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      const message = {
        id: Date.now(),
        user: 'Você',
        message: newMessage,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages([...chatMessages, message]);
      setNewMessage('');
    }
  };

  const toggleVideo = () => {
    setIsVideoEnabled(!isVideoEnabled);
  };

  const toggleAudio = () => {
    setIsAudioEnabled(!isAudioEnabled);
  };

  const toggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
  };

  const clearWhiteboard = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  const downloadWhiteboard = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.download = 'whiteboard.png';
      link.href = canvasRef.current.toDataURL();
      link.click();
    }
  };

  return (
    <div className="virtual-classroom">
      <div className="classroom-header">
        <div className="classroom-info">
          <h1>Aula de Matemática - Álgebra</h1>
          <p>Professor João Silva • Aluno Maria Santos</p>
          <div className="classroom-timer">
            <span>⏱️ 00:45:30</span>
          </div>
        </div>
        
        <div className="classroom-controls">
          <button 
            className={`control-btn ${isVideoEnabled ? 'active' : ''}`}
            onClick={toggleVideo}
          >
            {isVideoEnabled ? '📹' : '📹❌'} Vídeo
          </button>
          <button 
            className={`control-btn ${isAudioEnabled ? 'active' : ''}`}
            onClick={toggleAudio}
          >
            {isAudioEnabled ? '🎤' : '🎤❌'} Áudio
          </button>
          <button 
            className={`control-btn ${isScreenSharing ? 'active' : ''}`}
            onClick={toggleScreenShare}
          >
            🖥️ Compartilhar Tela
          </button>
          <button 
            className={`control-btn ${isRecording ? 'active' : ''}`}
            onClick={toggleRecording}
          >
            {isRecording ? '⏹️' : '🔴'} Gravar
          </button>
        </div>
      </div>

      <div className="classroom-content">
        {/* Área de Vídeo */}
        <div className="video-section">
          <div className="main-video">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={!isVideoEnabled ? 'disabled' : ''}
            >
              <source src="/sample-video.mp4" type="video/mp4" />
              Seu navegador não suporta vídeo.
            </video>
            {!isVideoEnabled && (
              <div className="video-disabled">
                <span>📹 Vídeo Desabilitado</span>
              </div>
            )}
          </div>
          
          <div className="participant-videos">
            <div className="participant-video">
              <video autoPlay muted playsInline>
                <source src="/sample-video.mp4" type="video/mp4" />
              </video>
              <span className="participant-name">Professor João</span>
            </div>
            <div className="participant-video">
              <video autoPlay muted playsInline>
                <source src="/sample-video.mp4" type="video/mp4" />
              </video>
              <span className="participant-name">Maria</span>
            </div>
          </div>
        </div>

        {/* Área de Ferramentas */}
        <div className="tools-section">
          <div className="tools-tabs">
            <button 
              className={`tab-btn ${whiteboardMode === 'pen' ? 'active' : ''}`}
              onClick={() => setWhiteboardMode('pen')}
            >
              ✏️ Caneta
            </button>
            <button 
              className={`tab-btn ${whiteboardMode === 'eraser' ? 'active' : ''}`}
              onClick={() => setWhiteboardMode('eraser')}
            >
              🧽 Apagar
            </button>
            <button 
              className={`tab-btn ${whiteboardMode === 'text' ? 'active' : ''}`}
              onClick={() => setWhiteboardMode('text')}
            >
              📝 Texto
            </button>
            <button 
              className={`tab-btn ${whiteboardMode === 'shape' ? 'active' : ''}`}
              onClick={() => setWhiteboardMode('shape')}
            >
              ⬜ Formas
            </button>
          </div>

          <div className="tools-options">
            <div className="color-picker">
              <label>Cor:</label>
              <input
                type="color"
                value={whiteboardColor}
                onChange={(e) => setWhiteboardColor(e.target.value)}
              />
            </div>
            <div className="size-picker">
              <label>Tamanho:</label>
              <input
                type="range"
                min="1"
                max="20"
                value={whiteboardSize}
                onChange={(e) => setWhiteboardSize(Number(e.target.value))}
              />
            </div>
            <button className="btn btn-secondary" onClick={clearWhiteboard}>
              🗑️ Limpar
            </button>
            <button className="btn btn-secondary" onClick={downloadWhiteboard}>
              💾 Salvar
            </button>
          </div>
        </div>

        {/* Quadro Branco */}
        <div className="whiteboard-section">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className="whiteboard-canvas"
          />
        </div>

        {/* Chat */}
        <div className="chat-section">
          <div className="chat-header">
            <h3>💬 Chat</h3>
          </div>
          
          <div className="chat-messages" ref={chatRef}>
            {chatMessages.map((message) => (
              <div key={message.id} className="chat-message">
                <div className="message-header">
                  <span className="message-user">{message.user}</span>
                  <span className="message-time">{message.timestamp}</span>
                </div>
                <div className="message-content">
                  {message.message}
                </div>
              </div>
            ))}
          </div>
          
          <form onSubmit={handleSendMessage} className="chat-input">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Digite sua mensagem..."
              className="message-input"
            />
            <button type="submit" className="btn btn-primary">
              Enviar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VirtualClassroom; 