<?php
// Configurações do Banco de Dados
// Altere estas configurações conforme seu ambiente

$config = [
    'host' => 'localhost',
    'db_name' => 'plataforma_reforco',
    'username' => 'root',
    'password' => 'Stenck', // Senha do MySQL
    'charset' => 'utf8'
];

// Definir constantes para compatibilidade com a API de ofertas
define('DB_HOST', $config['host']);
define('DB_NAME', $config['db_name']);
define('DB_USER', $config['username']);
define('DB_PASS', $config['password']);

return $config; 