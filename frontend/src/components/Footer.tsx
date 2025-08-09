import React from 'react';
import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>Plataforma de Reforço Escolar</h3>
            <p>Conectando alunos a professores especializados para uma experiência de aprendizado excepcional.</p>
          </div>
          
          <div className="footer-section">
            <h4>Links Úteis</h4>
            <ul>
              <li><a href="/">Início</a></li>
              <li><a href="/professores">Professores</a></li>
              <li><a href="/login">Entrar</a></li>
              <li><a href="/register">Cadastrar</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Suporte</h4>
            <ul>
              <li><a href="/contato">Contato</a></li>
              <li><a href="/ajuda">Ajuda</a></li>
              <li><a href="/termos">Termos de Uso</a></li>
              <li><a href="/privacidade">Política de Privacidade</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Contato</h4>
            <p>Email: contato@plataforma.com</p>
            <p>Telefone: (11) 99999-9999</p>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; 2024 Plataforma de Reforço Escolar. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 