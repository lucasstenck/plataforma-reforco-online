import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Dashboard.css';

interface Aula {
  id: number;
  titulo: string;
  professor: string;
  data: string;
  horario: string;
  status: 'agendada' | 'concluida' | 'cancelada';
}

interface Oferta {
  id: number;
  titulo: string;
  descricao: string;
  preco: number;
  disciplina: string;
  status: 'ativa' | 'inativa';
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simular carregamento de dados
    setTimeout(() => {
      if (user?.tipo === 'aluno') {
        setAulas([
          {
            id: 1,
            titulo: 'Matemática - Álgebra',
            professor: 'Prof. Silva',
            data: '2024-01-15',
            horario: '14:00',
            status: 'agendada'
          },
          {
            id: 2,
            titulo: 'Física - Mecânica',
            professor: 'Prof. Santos',
            data: '2024-01-17',
            horario: '16:00',
            status: 'concluida'
          }
        ]);
      } else {
        setOfertas([
          {
            id: 1,
            titulo: 'Aulas de Matemática',
            descricao: 'Reforço em álgebra e geometria',
            preco: 50,
            disciplina: 'Matemática',
            status: 'ativa'
          },
          {
            id: 2,
            titulo: 'Aulas de Física',
            descricao: 'Mecânica e termodinâmica',
            preco: 60,
            disciplina: 'Física',
            status: 'ativa'
          }
        ]);
      }
      setLoading(false);
    }, 1000);
  }, [user]);

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="container">
          <div className="loading">Carregando...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <h1>Dashboard</h1>
          <p>Bem-vindo(a), {user?.nome}!</p>
        </div>

        <div className="dashboard-content">
          {user?.tipo === 'aluno' ? (
            <div className="aluno-dashboard">
              <div className="dashboard-section">
                <h2>Minhas Aulas</h2>
                <div className="aulas-grid">
                  {aulas.map(aula => (
                    <div key={aula.id} className="aula-card">
                      <h3>{aula.titulo}</h3>
                      <p><strong>Professor:</strong> {aula.professor}</p>
                      <p><strong>Data:</strong> {aula.data}</p>
                      <p><strong>Horário:</strong> {aula.horario}</p>
                      <span className={`status status-${aula.status}`}>
                        {aula.status === 'agendada' ? 'Agendada' : 
                         aula.status === 'concluida' ? 'Concluída' : 'Cancelada'}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="dashboard-actions">
                  <Link to="/professores" className="btn btn-primary">
                    Encontrar Professores
                  </Link>
                  <Link to="/profile-settings" className="btn btn-profile">
                    Meu Perfil
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="professor-dashboard">
              <div className="dashboard-section">
                <h2>Minhas Ofertas</h2>
                <div className="ofertas-grid">
                  {ofertas.map(oferta => (
                    <div key={oferta.id} className="oferta-card">
                      <h3>{oferta.titulo}</h3>
                      <p>{oferta.descricao}</p>
                      <p><strong>Disciplina:</strong> {oferta.disciplina}</p>
                      <p><strong>Preço:</strong> R$ {oferta.preco}/hora</p>
                      <span className={`status status-${oferta.status}`}>
                        {oferta.status === 'ativa' ? 'Ativa' : 'Inativa'}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="dashboard-actions">
                  <Link to="/professor-dashboard" className="btn btn-primary">
                    Gerenciar Ofertas
                  </Link>
                  <Link to="/profile-settings" className="btn btn-profile">
                    Meu Perfil
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 