const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/backend',
    createProxyMiddleware({
      target: 'http://localhost:8000',
      changeOrigin: true,
      pathRewrite: {
        '^/backend': ''
      },
      logLevel: 'debug',
      onError: (err, req, res) => {
        console.error('❌ Proxy error:', err.message);
        console.error('URL:', req.url);
        console.error('Method:', req.method);
        
        // Retornar erro mais informativo
        if (!res.headersSent) {
          res.writeHead(500, {
            'Content-Type': 'application/json',
          });
          res.end(JSON.stringify({
            success: false,
            message: 'Erro de conexão com o servidor',
            error: err.message
          }));
        }
      },
      onProxyReq: (proxyReq, req, res) => {
        console.log('📤 Proxy request:', req.method, req.url);
        
        // Log dos headers para debug
        console.log('Headers:', req.headers);
      },
      onProxyRes: (proxyRes, req, res) => {
        console.log('📥 Proxy response:', proxyRes.statusCode, req.url);
        
        // Se o status for de erro, logar mais detalhes
        if (proxyRes.statusCode >= 400) {
          console.error('❌ Erro na resposta do servidor:', proxyRes.statusCode);
          console.error('URL:', req.url);
        }
      }
    })
  );
};
