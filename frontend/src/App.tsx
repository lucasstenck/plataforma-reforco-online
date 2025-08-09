import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ChatProvider } from './contexts/ChatContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ChatSystem from './components/ChatSystem';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProfessorSearch from './pages/ProfessorSearch';
import ProfessorProfile from './pages/ProfessorProfile';
import VirtualClassroom from './pages/VirtualClassroom';
import ProfessorDashboard from './pages/ProfessorDashboard';
import CriarOferta from './pages/CriarOferta';
import OfertasDisponiveis from './pages/OfertasDisponiveis';
import DetalhesOferta from './pages/DetalhesOferta';
import ProfileSettings from './pages/ProfileSettings';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <ChatProvider>
        <Router>
          <div className="App">
            <Header />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/professor-dashboard" element={<ProfessorDashboard />} />
                <Route path="/professores" element={<ProfessorSearch />} />
                <Route path="/professor/:id" element={<ProfessorProfile />} />
                <Route path="/aula/:id" element={<VirtualClassroom />} />
                <Route path="/criar-oferta" element={<CriarOferta />} />
                <Route path="/ofertas-disponiveis" element={<OfertasDisponiveis />} />
                <Route path="/oferta/:id" element={<DetalhesOferta />} />
                <Route path="/profile-settings" element={<ProfileSettings />} />
              </Routes>
            </main>
            <Footer />
            <ChatSystem />
          </div>
        </Router>
      </ChatProvider>
    </AuthProvider>
  );
}

export default App; 