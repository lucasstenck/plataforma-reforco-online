<?php
// Forçar configurações de upload
ini_set('upload_max_filesize', '1G');
ini_set('post_max_size', '1G');
ini_set('max_execution_time', 300);
ini_set('memory_limit', '1G');
ini_set('max_file_uploads', 20);
ini_set('file_uploads', 'On');

// Configurações de erro
ini_set('display_errors', 'On');
ini_set('log_errors', 'On');
ini_set('error_log', 'php_errors.log');

// Configurações de sessão
ini_set('session.gc_maxlifetime', 1440);
ini_set('session.cookie_lifetime', 0);

// Verificar se as configurações foram aplicadas
error_log("=== CONFIGURAÇÕES APLICADAS ===");
error_log("upload_max_filesize: " . ini_get('upload_max_filesize'));
error_log("post_max_size: " . ini_get('post_max_size'));
error_log("max_execution_time: " . ini_get('max_execution_time'));
error_log("memory_limit: " . ini_get('memory_limit'));
error_log("max_file_uploads: " . ini_get('max_file_uploads'));
error_log("file_uploads: " . ini_get('file_uploads'));
error_log("=== FIM DAS CONFIGURAÇÕES ===");
?>
