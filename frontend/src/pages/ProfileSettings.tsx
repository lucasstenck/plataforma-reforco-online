import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './ProfileSettings.css';

interface ProfessorProfile {
  formacao: string;
  experiencia_anos: number;
  preco_hora: number;
  qualificacoes: string;
  biografia: string;
  disciplinas: string[];
  niveis_ensino: string[];
}

const ProfileSettings: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');
  
  // Estados para formulário de professor
  const [professorData, setProfessorData] = useState<ProfessorProfile>({
    formacao: '',
    experiencia_anos: 0,
    preco_hora: 50,
    qualificacoes: '',
    biografia: '',
    disciplinas: [],
    niveis_ensino: []
  });

  // Estados para formulário de senha
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Estados para upload de foto
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  // Listas de opções
  const disciplinas = [
    'Matemática', 'Física', 'Química', 'Biologia', 'História', 
    'Geografia', 'Português', 'Inglês', 'Espanhol', 'Filosofia', 
    'Sociologia', 'Literatura', 'Redação', 'Informática', 'Arte'
  ];

  const niveisEnsino = [
    'Ensino Fundamental I', 'Ensino Fundamental II', 'Ensino Médio',
    'Vestibular', 'ENEM', 'Concurso Público', 'Ensino Superior'
  ];

  const loadProfessorProfile = useCallback(async () => {
    try {
      console.log('Carregando perfil do professor...');
      const response = await fetch(`http://localhost:8000/api/professores.php?action=get_profile&user_id=${user?.id}`);
      const data = await response.json();
      
      console.log('Resposta da API:', data);
      
      if (data.success) {
        console.log('Perfil carregado com sucesso:', data.profile);
        setProfessorData({
          formacao: data.profile.formacao || '',
          experiencia_anos: data.profile.experiencia_anos || 0,
          preco_hora: data.profile.preco_hora || 50,
          qualificacoes: data.profile.qualificacoes || '',
          biografia: data.profile.biografia || '',
          disciplinas: data.profile.disciplinas ? data.profile.disciplinas.split(',') : [],
          niveis_ensino: data.profile.niveis_ensino ? data.profile.niveis_ensino.split(',') : []
        });
        console.log('Dados do professor atualizados no estado');
      } else {
        console.error('Erro ao carregar perfil:', data.message);
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
    }
  }, [user?.id]);

  useEffect(() => {
    console.log('=== VERIFICAÇÃO DO USUÁRIO LOGADO ===');
    console.log('User completo:', user);
    console.log('User ID:', user?.id);
    console.log('User email:', user?.email);
    console.log('User tipo:', user?.tipo);
    
    if (user?.tipo === 'professor') {
      console.log('✅ Usuário é professor, carregando perfil...');
      loadProfessorProfile();
    } else {
      console.log('❌ Usuário não é professor ou não está logado');
    }
  }, [user, loadProfessorProfile]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleUploadPhoto = async () => {
    if (!selectedFile) {
      setMessage('Selecione uma foto primeiro');
      setMessageType('error');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('foto', selectedFile);
    formData.append('user_id', user?.id?.toString() || '');

    try {
      const response = await fetch('http://localhost:8000/api/upload_foto.php', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('Foto atualizada com sucesso!');
        setMessageType('success');
        setSelectedFile(null);
        setPreviewUrl('');
        // Atualizar o contexto do usuário
        if (updateUser && user) {
          updateUser({ ...user, foto_perfil: data.foto_url });
        }
      } else {
        setMessage(data.message || 'Erro ao atualizar foto');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      setMessage('Erro ao fazer upload da foto');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async () => {
    console.log('=== INÍCIO DA ALTERAÇÃO DE SENHA (FRONTEND) ===');
    console.log('User ID:', user?.id);
    console.log('User email:', user?.email);
    console.log('Senha atual digitada:', passwordData.currentPassword);
    console.log('Nova senha digitada:', passwordData.newPassword);
    console.log('Confirmação da nova senha:', passwordData.confirmPassword);
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      console.log('❌ Erro: As senhas não coincidem');
      setMessage('As senhas não coincidem');
      setMessageType('error');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      console.log('❌ Erro: Nova senha muito curta');
      setMessage('A nova senha deve ter pelo menos 6 caracteres');
      setMessageType('error');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('action', 'update_password');
      formData.append('user_id', user?.id?.toString() || '');
      formData.append('current_password', passwordData.currentPassword);
      formData.append('new_password', passwordData.newPassword);

      console.log('📤 Dados sendo enviados para o backend:');
      console.log('- action:', 'update_password');
      console.log('- user_id:', user?.id?.toString() || '');
      console.log('- current_password:', passwordData.currentPassword);
      console.log('- new_password:', passwordData.newPassword);
      console.log('- Tamanho da senha atual:', passwordData.currentPassword.length);
      console.log('- Tamanho da nova senha:', passwordData.newPassword.length);

      const response = await fetch('http://localhost:8000/api/auth.php', {
        method: 'POST',
        body: formData
      });

      console.log('📥 Resposta do servidor:');
      console.log('- Status:', response.status);
      console.log('- Status Text:', response.statusText);

      const data = await response.json();
      console.log('📥 Dados da resposta:', data);
      
      if (data.success) {
        console.log('✅ Senha atualizada com sucesso!');
        setMessage('Senha atualizada com sucesso!');
        setMessageType('success');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        console.log('❌ Erro ao atualizar senha:', data.message);
        setMessage(data.message || 'Erro ao atualizar senha');
        setMessageType('error');
      }
    } catch (error) {
      console.error('❌ Erro ao atualizar senha:', error);
      setMessage('Erro ao atualizar senha');
      setMessageType('error');
    } finally {
      setLoading(false);
      console.log('=== FIM DA ALTERAÇÃO DE SENHA (FRONTEND) ===');
    }
  };

  const handleUpdateProfessorProfile = async () => {
    setLoading(true);
    try {
      console.log('Atualizando perfil do professor...');
      console.log('Dados a serem enviados:', professorData);
      
      const formData = new FormData();
      formData.append('action', 'update_profile');
      formData.append('user_id', user?.id?.toString() || '');
      formData.append('formacao', professorData.formacao);
      formData.append('experiencia_anos', professorData.experiencia_anos.toString());
      formData.append('preco_hora', professorData.preco_hora.toString());
      formData.append('qualificacoes', professorData.qualificacoes);
      formData.append('biografia', professorData.biografia);
      formData.append('disciplinas', professorData.disciplinas.join(','));
      formData.append('niveis_ensino', professorData.niveis_ensino.join(','));

      const response = await fetch('http://localhost:8000/api/professores.php', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      console.log('Resposta da API de atualização:', data);
      
      if (data.success) {
        setMessage('Perfil atualizado com sucesso!');
        setMessageType('success');
        
        // Recarregar os dados do perfil para atualizar a interface
        console.log('Recarregando dados do perfil...');
        await loadProfessorProfile();
        console.log('Dados recarregados com sucesso');
      } else {
        setMessage(data.message || 'Erro ao atualizar perfil');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      setMessage('Erro ao atualizar perfil');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleDisciplinaChange = (disciplina: string) => {
    setProfessorData(prev => ({
      ...prev,
      disciplinas: prev.disciplinas.includes(disciplina)
        ? prev.disciplinas.filter(d => d !== disciplina)
        : [...prev.disciplinas, disciplina]
    }));
  };

  const handleNivelEnsinoChange = (nivel: string) => {
    setProfessorData(prev => ({
      ...prev,
      niveis_ensino: prev.niveis_ensino.includes(nivel)
        ? prev.niveis_ensino.filter(n => n !== nivel)
        : [...prev.niveis_ensino, nivel]
    }));
  };

  return (
    <div className="profile-settings-page">
      <div className="container">
        <div className="profile-settings-header">
          <h1>Configurações do Perfil</h1>
          <p>Gerencie suas informações pessoais e configurações</p>
        </div>

        {message && (
          <div className={`message ${messageType}`}>
            {message}
          </div>
        )}

        <div className="profile-settings-content">
          {/* Seção de Foto */}
          <div className="settings-section">
            <h2>Foto do Perfil</h2>
            <div className="photo-upload">
              <div className="current-photo">
                <img 
                  src={user?.foto_perfil ? `http://localhost:8000/api/fotos.php?foto=${user.foto_perfil}` : '/logo.png'} 
                  alt="Foto atual" 
                />
              </div>
              <div className="upload-controls">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  id="photo-upload"
                  className="file-input"
                />
                <label htmlFor="photo-upload" className="btn btn-secondary">
                  Selecionar Nova Foto
                </label>
                {selectedFile && (
                  <div className="preview">
                    <img src={previewUrl} alt="Preview" />
                    <button 
                      onClick={handleUploadPhoto}
                      disabled={loading}
                      className="btn btn-primary"
                    >
                      {loading ? 'Enviando...' : 'Salvar Foto'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Seção de Senha */}
          <div className="settings-section">
            <h2>Alterar Senha</h2>
            <div className="password-form">
              <div className="form-group">
                <label>Senha Atual</label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                  placeholder="Digite sua senha atual"
                />
              </div>
              <div className="form-group">
                <label>Nova Senha</label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                  placeholder="Digite a nova senha"
                />
              </div>
              <div className="form-group">
                <label>Confirmar Nova Senha</label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  placeholder="Confirme a nova senha"
                />
              </div>
              <button 
                onClick={handleUpdatePassword}
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? 'Atualizando...' : 'Atualizar Senha'}
              </button>
            </div>
          </div>

          {/* Seção específica para professores */}
          {user?.tipo === 'professor' && (
            <div className="settings-section">
              <h2>Informações do Professor</h2>
              <div className="professor-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Formação</label>
                    <input
                      type="text"
                      value={professorData.formacao}
                      onChange={(e) => setProfessorData(prev => ({ ...prev, formacao: e.target.value }))}
                      placeholder="Ex: Licenciatura em Matemática"
                    />
                  </div>
                  <div className="form-group">
                    <label>Anos de Experiência</label>
                    <input
                      type="number"
                      value={professorData.experiencia_anos}
                      onChange={(e) => setProfessorData(prev => ({ ...prev, experiencia_anos: parseInt(e.target.value) || 0 }))}
                      min="0"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Preço por Hora (R$)</label>
                    <input
                      type="number"
                      value={professorData.preco_hora}
                      onChange={(e) => setProfessorData(prev => ({ ...prev, preco_hora: parseFloat(e.target.value) || 0 }))}
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Qualificações</label>
                  <textarea
                    value={professorData.qualificacoes}
                    onChange={(e) => setProfessorData(prev => ({ ...prev, qualificacoes: e.target.value }))}
                    placeholder="Descreva suas qualificações e certificações"
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label>Biografia</label>
                  <textarea
                    value={professorData.biografia}
                    onChange={(e) => setProfessorData(prev => ({ ...prev, biografia: e.target.value }))}
                    placeholder="Conte um pouco sobre você e sua experiência"
                    rows={4}
                  />
                </div>

                <div className="form-group">
                  <label>Disciplinas</label>
                  <div className="checkbox-grid">
                    {disciplinas.map(disciplina => (
                      <label key={disciplina} className="checkbox-item">
                        <input
                          type="checkbox"
                          checked={professorData.disciplinas.includes(disciplina)}
                          onChange={() => handleDisciplinaChange(disciplina)}
                        />
                        {disciplina}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Níveis de Ensino</label>
                  <div className="checkbox-grid">
                    {niveisEnsino.map(nivel => (
                      <label key={nivel} className="checkbox-item">
                        <input
                          type="checkbox"
                          checked={professorData.niveis_ensino.includes(nivel)}
                          onChange={() => handleNivelEnsinoChange(nivel)}
                        />
                        {nivel}
                      </label>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={handleUpdateProfessorProfile}
                  disabled={loading}
                  className="btn btn-primary"
                >
                  {loading ? 'Salvando...' : 'Salvar Perfil'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
