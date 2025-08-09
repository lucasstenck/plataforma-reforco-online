// Navegação entre seções
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.content-section');

    // Função para mostrar seção
    function showSection(sectionId) {
        // Esconder todas as seções
        sections.forEach(section => {
            section.classList.remove('active');
        });

        // Remover classe active de todos os links
        navLinks.forEach(link => {
            link.classList.remove('active');
        });

        // Mostrar seção selecionada
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Adicionar classe active ao link
        const activeLink = document.querySelector(`[data-section="${sectionId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Carregar conteúdo da seção
        loadSectionContent(sectionId);
    }

    // Event listeners para links de navegação
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section');
            showSection(sectionId);
        });
    });

    // Função para carregar conteúdo das seções
    function loadSectionContent(sectionId) {
        const section = document.getElementById(sectionId);
        const contentDiv = section.querySelector('.section-content');

        if (contentDiv && contentDiv.innerHTML.includes('Carregando')) {
            switch(sectionId) {
                case 'usuarios':
                    loadUsuarios(contentDiv);
                    break;
                case 'conversas':
                    loadConversas(contentDiv);
                    break;
                case 'ofertas':
                    loadOfertas(contentDiv);
                    break;

                case 'relatorios':
                    loadRelatorios(contentDiv);
                    break;
            }
        }
    }

    // Função para carregar usuários
    function loadUsuarios(contentDiv) {
        fetch('api/usuarios.php')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    let html = `
                        <div class="data-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Nome</th>
                                        <th>Email</th>
                                        <th>Tipo</th>
                                        <th>Status</th>
                                        <th>Data Cadastro</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                    `;

                    data.usuarios.forEach(usuario => {
                        html += `
                            <tr>
                                <td>${usuario.id}</td>
                                <td>${usuario.nome}</td>
                                <td>${usuario.email}</td>
                                <td>${usuario.tipo}</td>
                                <td>${usuario.ativo ? 'Ativo' : 'Inativo'}</td>
                                <td>${usuario.created_at}</td>
                                <td>
                                    <button class="btn btn-secondary" onclick="toggleUsuario(${usuario.id})">
                                        ${usuario.ativo ? 'Desativar' : 'Ativar'}
                                    </button>
                                </td>
                            </tr>
                        `;
                    });

                    html += `
                                </tbody>
                            </table>
                        </div>
                    `;

                    contentDiv.innerHTML = html;
                } else {
                    contentDiv.innerHTML = '<div class="error-message">Erro ao carregar usuários</div>';
                }
            })
            .catch(error => {
                contentDiv.innerHTML = '<div class="error-message">Erro de conexão</div>';
            });
    }

    // Função para carregar conversas
    function loadConversas(contentDiv) {
        fetch('api/conversas.php')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    let html = `
                        <div class="data-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Usuário 1</th>
                                        <th>Usuário 2</th>
                                        <th>Última Mensagem</th>
                                        <th>Data</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                    `;

                    data.conversas.forEach(conversa => {
                        html += `
                            <tr>
                                <td>${conversa.id}</td>
                                <td>${conversa.usuario1_nome}</td>
                                <td>${conversa.usuario2_nome}</td>
                                <td>${conversa.ultima_mensagem || 'Nenhuma'}</td>
                                <td>${conversa.ultima_mensagem_timestamp || 'N/A'}</td>
                                <td>
                                    <button class="btn btn-secondary" onclick="verMensagens(${conversa.id})">
                                        Ver Mensagens
                                    </button>
                                </td>
                            </tr>
                        `;
                    });

                    html += `
                                </tbody>
                            </table>
                        </div>
                    `;

                    contentDiv.innerHTML = html;
                } else {
                    contentDiv.innerHTML = '<div class="error-message">Erro ao carregar conversas</div>';
                }
            })
            .catch(error => {
                contentDiv.innerHTML = '<div class="error-message">Erro de conexão</div>';
            });
    }

    // Função para carregar ofertas
    function loadOfertas(contentDiv) {
        fetch('api/ofertas.php')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    let html = `
                        <div class="data-table">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Remetente</th>
                                        <th>Destinatário</th>
                                        <th>Disciplina</th>
                                        <th>Valor</th>
                                        <th>Status</th>
                                        <th>Data</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                    `;

                    data.ofertas.forEach(oferta => {
                        html += `
                            <tr>
                                <td>${oferta.id}</td>
                                <td>${oferta.remetente_nome}</td>
                                <td>${oferta.destinatario_nome}</td>
                                <td>${oferta.disciplina}</td>
                                <td>R$ ${oferta.valor_hora}</td>
                                <td>${oferta.status}</td>
                                <td>${oferta.data_criacao}</td>
                                <td>
                                    <button class="btn btn-secondary" onclick="verOferta(${oferta.id})">
                                        Ver Detalhes
                                    </button>
                                </td>
                            </tr>
                        `;
                    });

                    html += `
                                </tbody>
                            </table>
                        </div>
                    `;

                    contentDiv.innerHTML = html;
                } else {
                    contentDiv.innerHTML = '<div class="error-message">Erro ao carregar ofertas</div>';
                }
            })
            .catch(error => {
                contentDiv.innerHTML = '<div class="error-message">Erro de conexão</div>';
            });
    }



    // Função para carregar relatórios
    function loadRelatorios(contentDiv) {
        fetch('api/relatorios.php')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    let html = `
                        <div class="stats-grid">
                            <div class="stat-card">
                                <h3>Usuários Ativos</h3>
                                <div class="stat-number">${data.stats.usuarios_ativos}</div>
                            </div>
                            <div class="stat-card">
                                <h3>Conversas Ativas</h3>
                                <div class="stat-number">${data.stats.conversas_ativas}</div>
                            </div>
                            <div class="stat-card">
                                <h3>Ofertas Pendentes</h3>
                                <div class="stat-number">${data.stats.ofertas_pendentes}</div>
                            </div>

                        </div>
                    `;

                    contentDiv.innerHTML = html;
                } else {
                    contentDiv.innerHTML = '<div class="error-message">Erro ao carregar relatórios</div>';
                }
            })
            .catch(error => {
                contentDiv.innerHTML = '<div class="error-message">Erro de conexão</div>';
            });
    }
});

// Função global para carregar seção (usada pelos botões)
function loadSection(sectionId) {
    const navLink = document.querySelector(`[data-section="${sectionId}"]`);
    if (navLink) {
        navLink.click();
    }
}

// Funções para ações específicas
function toggleUsuario(userId) {
    if (confirm('Deseja alterar o status deste usuário?')) {
        fetch('api/toggle_usuario.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user_id: userId })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Status do usuário alterado com sucesso!');
                loadSection('usuarios');
            } else {
                alert('Erro ao alterar status do usuário');
            }
        });
    }
}

function verMensagens(conversaId) {
    alert(`Visualizando mensagens da conversa ${conversaId}`);
    // Implementar modal ou nova página para ver mensagens
}

function verOferta(ofertaId) {
    alert(`Visualizando detalhes da oferta ${ofertaId}`);
    // Implementar modal ou nova página para ver oferta
}
