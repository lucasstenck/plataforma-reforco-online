import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Home.css';

const Home: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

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

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              {isAuthenticated ? (
                <>
                  <h1 className="hero-title">
                    Bem-vindo(a), {user?.nome}!
                  </h1>
                  <p className="hero-subtitle">
                    Continue sua jornada de aprendizado. Encontre professores, 
                    agende aulas e acompanhe seu progresso.
                  </p>
                  <div className="hero-buttons">
                    <Link to="/professores" className="btn btn-primary">
                      Encontrar Professores
                    </Link>
                    <Link to="/dashboard" className="btn btn-secondary">
                      Meu Dashboard
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <h1 className="hero-title">
                    Conecte-se com os Melhores Professores
                  </h1>
                  <p className="hero-subtitle">
                    Encontre professores especializados para reforço escolar online. 
                    Aprenda no seu ritmo, no conforto da sua casa.
                  </p>
                  <div className="hero-buttons">
                    <Link to="/professores" className="btn btn-primary">
                      Encontrar Professores
                    </Link>
                    <Link to="/register" className="btn btn-secondary">
                      Cadastre-se Grátis
                    </Link>
                  </div>
                </>
              )}
            </div>
            <div className="hero-image">
              {isAuthenticated && user?.foto_perfil ? (
                <img 
                  src={getFotoUrl(user.foto_perfil)} 
                  alt={`Foto de ${user.nome}`}
                  className="user-profile-hero"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/logo.png';
                  }}
                />
              ) : (
                <img src="/logo.png" alt="Plataforma de Reforço" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Por que escolher nossa plataforma?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">👨‍🏫</div>
              <h3>Professores Qualificados</h3>
              <p>Professores experientes e certificados em suas áreas de atuação.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💻</div>
              <h3>Aulas Online</h3>
              <p>Aulas em tempo real com vídeo, áudio e quadro branco interativo.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📅</div>
              <h3>Agendamento Flexível</h3>
              <p>Agende aulas no horário que melhor se adapte à sua rotina.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Acompanhamento</h3>
              <p>Acompanhe seu progresso e receba feedback personalizado.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Disciplinas Section */}
      <section className="disciplines">
        <div className="container">
          <h2 className="section-title">Disciplinas Disponíveis</h2>
          <div className="disciplines-grid">
            <div className="discipline-card">
              <h3>Matemática</h3>
              <p>Do fundamental ao superior</p>
            </div>
            <div className="discipline-card">
              <h3>Física</h3>
              <p>Ensino médio e superior</p>
            </div>
            <div className="discipline-card">
              <h3>Química</h3>
              <p>Ensino médio e superior</p>
            </div>
            <div className="discipline-card">
              <h3>História</h3>
              <p>História do Brasil e Geral</p>
            </div>
            <div className="discipline-card">
              <h3>Geografia</h3>
              <p>Geografia física e humana</p>
            </div>
            <div className="discipline-card">
              <h3>Português</h3>
              <p>Gramática e Literatura</p>
            </div>
            <div className="discipline-card">
              <h3>Inglês</h3>
              <p>Básico ao avançado</p>
            </div>
            <div className="discipline-card">
              <h3>Biologia</h3>
              <p>Ensino médio e superior</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Apenas para usuários não logados */}
      {!isAuthenticated && (
        <section className="cta">
          <div className="container">
            <div className="cta-content">
              <h2>Pronto para começar?</h2>
              <p>Junte-se a milhares de alunos que já estão aprendendo online</p>
              <Link to="/register" className="btn btn-primary">
                Começar Agora
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home; 