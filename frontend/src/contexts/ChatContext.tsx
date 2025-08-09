import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ChatContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  selectedProfessorId: number | null;
  setSelectedProfessorId: (id: number | null) => void;
  selectedProfessorName: string | null;
  setSelectedProfessorName: (name: string | null) => void;
  openChatWithProfessor: (professorId: number, professorName: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

interface ChatProviderProps {
  children: ReactNode;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProfessorId, setSelectedProfessorId] = useState<number | null>(null);
  const [selectedProfessorName, setSelectedProfessorName] = useState<string | null>(null);

  const openChatWithProfessor = (professorId: number, professorName: string) => {
    console.log('openChatWithProfessor chamado:', { professorId, professorName });
    setSelectedProfessorId(professorId);
    setSelectedProfessorName(professorName);
    setIsOpen(true);
    console.log('Estado atualizado:', { professorId, professorName, isOpen: true });
  };

  return (
    <ChatContext.Provider value={{
      isOpen,
      setIsOpen,
      selectedProfessorId,
      setSelectedProfessorId,
      selectedProfessorName,
      setSelectedProfessorName,
      openChatWithProfessor
    }}>
      {children}
    </ChatContext.Provider>
  );
};
