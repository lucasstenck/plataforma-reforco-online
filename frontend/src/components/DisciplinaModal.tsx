import React, { useState } from 'react';
import { disciplinasDisponiveis, getCategorias } from '../data/estados_disciplinas';
import './DisciplinaModal.css';

interface DisciplinaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDisciplina: (disciplina: string) => void;
}

interface Disciplina {
  nome: string;
  categoria: string;
}

const DisciplinaModal: React.FC<DisciplinaModalProps> = ({
  isOpen,
  onClose,
  onSelectDisciplina
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const categorias = getCategorias();

  // Filtrar disciplinas baseado na busca e categoria
  const filteredDisciplinas = disciplinasDisponiveis.filter((disciplina) => {
    const matchesSearch = disciplina.nome.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || disciplina.categoria === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSelectDisciplina = (disciplina: string) => {
    onSelectDisciplina(disciplina);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="disciplina-modal-overlay">
      <div className="disciplina-modal">
        <div className="disciplina-modal-header">
          <h2>Selecionar Disciplina</h2>
          <button onClick={onClose} className="disciplina-modal-close">
            ×
          </button>
        </div>

        <div className="disciplina-modal-content">
          {/* Barra de busca */}
          <div className="disciplina-search">
            <input
              type="text"
              placeholder="Buscar disciplina..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="disciplina-search-input"
            />
          </div>

          {/* Filtro por categoria */}
          <div className="disciplina-filter">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="disciplina-category-select"
            >
              <option value="">Todas as categorias</option>
              {categorias.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>
          </div>

          {/* Lista de disciplinas */}
          <div className="disciplina-list">
            {filteredDisciplinas.length === 0 ? (
              <div className="disciplina-empty">
                Nenhuma disciplina encontrada
              </div>
            ) : (
              <div className="disciplina-grid">
                {filteredDisciplinas.map((disciplina, index) => (
                  <button
                    key={index}
                    onClick={() => handleSelectDisciplina(disciplina.nome)}
                    className="disciplina-item"
                  >
                    <span className="disciplina-name">{disciplina.nome}</span>
                    <span className="disciplina-category">{disciplina.categoria}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisciplinaModal;
