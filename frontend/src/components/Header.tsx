import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Header.css';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getFirstName = (fullName: string) => {
    return fullName.split(' ')[0];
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

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Logo Section */}
          <Link to="/" className="logo">
            <img 
              src="/logo.png" 
              alt="Plataforma de Reforço" 
              className="logo-img" 
            />
            <span className="logo-text">Plataforma de Reforço</span>
          </Link>

          {/* Navigation Section */}
          <nav className={`nav ${isMenuOpen ? 'nav-open' : ''}`}>
            {/* Authenticated User Section */}
            {isAuthenticated ? (
              <>
                {/* User Profile - Now First */}
                <div className="user-profile">
                  <img 
                    src={getFotoUrl(user!.foto_perfil || undefined)} 
                    alt={user!.nome}
                    className="user-photo"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/logo.png';
                    }}
                  />
                  <span className="user-greeting">
                    Olá, {getFirstName(user!.nome)}
                  </span>
                </div>
                
                {/* Main Navigation Links */}
                <Link to="/" className="btn btn-nav">Início</Link>
                <Link to="/professores" className="btn btn-nav">Professores</Link>
                
                {/* User Actions and Menu */}
                <div className="user-actions">
                  {user!.tipo === 'aluno' ? (
                    <Link to="/criar-oferta" className="btn btn-nav">
                      Criar uma Oferta
                    </Link>
                  ) : (
                    <Link to="/ofertas-disponiveis" className="btn btn-nav">
                      Verificar Ofertas
                    </Link>
                  )}
                  
                  <Link to="/dashboard" className="btn btn-nav">Dashboard</Link>
                  <button onClick={handleLogout} className="btn btn-nav">
                    Sair
                  </button>
                </div>
              </>
            ) : (
              /* Guest User Section */
              <>
                <Link to="/login" className="btn btn-nav">Entrar</Link>
                <Link to="/register" className="btn btn-nav">Cadastrar</Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button className="menu-toggle" onClick={toggleMenu}>
            <span className="hamburger"></span>
            <span className="hamburger"></span>
            <span className="hamburger"></span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header; 