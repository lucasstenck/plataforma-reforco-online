<?php
session_start();

// Verificar se está logado
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    header('Location: login.php');
    exit;
}

// Incluir configuração do banco
require_once '../backend/config/database_config.php';

try {
    $pdo = new PDO(
        "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8",
        DB_USER,
        DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );

    // Estatísticas gerais
    $stats = [];
    
    // Total de usuários
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM usuarios_unificada");
    $stats['usuarios'] = $stmt->fetch()['total'];
    
    // Usuários por tipo
    $stmt = $pdo->query("SELECT tipo, COUNT(*) as total FROM usuarios_unificada GROUP BY tipo");
    $stats['usuarios_por_tipo'] = $stmt->fetchAll();
    
    // Total de conversas
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM conversas");
    $stats['conversas'] = $stmt->fetch()['total'];
    

    
    // Total de ofertas
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM ofertas");
    $stats['ofertas'] = $stmt->fetch()['total'];
    
    // Ofertas por status
    $stmt = $pdo->query("SELECT status, COUNT(*) as total FROM ofertas GROUP BY status");
    $stats['ofertas_por_status'] = $stmt->fetchAll();
    
    // Usuários ativos vs inativos
    $stmt = $pdo->query("SELECT ativo, COUNT(*) as total FROM usuarios_unificada GROUP BY ativo");
    $stats['usuarios_ativos'] = $stmt->fetchAll();

} catch (PDOException $e) {
    $error = "Erro de conexão: " . $e->getMessage();
}
?>

<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Painel Administrativo</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="admin-container">
        <!-- Header -->
        <header class="admin-header">
            <div class="header-content">
                <h1>Painel Administrativo</h1>
                <div class="header-actions">
                    <span class="welcome">Bem-vindo, Administrador</span>
                    <a href="logout.php" class="logout-btn">Sair</a>
                </div>
            </div>
        </header>

        <!-- Navigation -->
        <nav class="admin-nav">
            <ul>
                <li><a href="#dashboard" class="nav-link active" data-section="dashboard">Dashboard</a></li>
                <li><a href="#usuarios" class="nav-link" data-section="usuarios">Usuários</a></li>
                <li><a href="#conversas" class="nav-link" data-section="conversas">Conversas</a></li>
                <li><a href="#ofertas" class="nav-link" data-section="ofertas">Ofertas</a></li>
                <li><a href="#relatorios" class="nav-link" data-section="relatorios">Relatórios</a></li>
            </ul>
        </nav>

        <!-- Main Content -->
        <main class="admin-main">
            <?php if (isset($error)): ?>
                <div class="error-message"><?php echo $error; ?></div>
            <?php else: ?>
                
                <!-- Dashboard Section -->
                <section id="dashboard" class="content-section active">
                    <h2>Dashboard - Visão Geral</h2>
                    
                    <div class="stats-grid">
                        <div class="stat-card">
                            <h3>Usuários</h3>
                            <div class="stat-number"><?php echo $stats['usuarios']; ?></div>
                            <div class="stat-details">
                                <?php foreach ($stats['usuarios_por_tipo'] as $tipo): ?>
                                    <div class="stat-item">
                                        <span><?php echo ucfirst($tipo['tipo']); ?>:</span>
                                        <span><?php echo $tipo['total']; ?></span>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        </div>

                        <div class="stat-card">
                            <h3>Conversas</h3>
                            <div class="stat-number"><?php echo $stats['conversas']; ?></div>
                        </div>



                        <div class="stat-card">
                            <h3>Ofertas</h3>
                            <div class="stat-number"><?php echo $stats['ofertas']; ?></div>
                            <div class="stat-details">
                                <?php foreach ($stats['ofertas_por_status'] as $status): ?>
                                    <div class="stat-item">
                                        <span><?php echo ucfirst($status['status']); ?>:</span>
                                        <span><?php echo $status['total']; ?></span>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        </div>
                    </div>

                    <div class="quick-actions">
                        <h3>Ações Rápidas</h3>
                        <div class="action-buttons">
                            <button onclick="loadSection('usuarios')" class="action-btn">Ver Usuários</button>
                            <button onclick="loadSection('ofertas')" class="action-btn">Ver Ofertas</button>
                            <button onclick="loadSection('conversas')" class="action-btn">Ver Conversas</button>
                        </div>
                    </div>
                </section>

                <!-- Usuários Section -->
                <section id="usuarios" class="content-section">
                    <h2>Gerenciar Usuários</h2>
                    <div class="section-content">
                        <div class="loading">Carregando usuários...</div>
                    </div>
                </section>

                <!-- Conversas Section -->
                <section id="conversas" class="content-section">
                    <h2>Gerenciar Conversas</h2>
                    <div class="section-content">
                        <div class="loading">Carregando conversas...</div>
                    </div>
                </section>

                <!-- Ofertas Section -->
                <section id="ofertas" class="content-section">
                    <h2>Gerenciar Ofertas</h2>
                    <div class="section-content">
                        <div class="loading">Carregando ofertas...</div>
                    </div>
                </section>



                <!-- Relatórios Section -->
                <section id="relatorios" class="content-section">
                    <h2>Relatórios</h2>
                    <div class="section-content">
                        <div class="loading">Carregando relatórios...</div>
                    </div>
                </section>

            <?php endif; ?>
        </main>
    </div>

    <script src="script.js"></script>
</body>
</html>
