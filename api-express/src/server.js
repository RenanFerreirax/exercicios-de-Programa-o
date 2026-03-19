/**
 * Arquivo de Inicialização do Servidor
 * 
 * Este arquivo é responsável apenas por:
 * - Importar a aplicação Express (app.js)
 * - Iniciar o servidor HTTP
 * - Exibir mensagem de status
 * 
 * A configuração da aplicação fica em app.js (separação de responsabilidades)
 */

const app = require("./app");

// Porta padrão 3000 (pode ser sobrescrita por variável de ambiente PORT)
const PORT = process.env.PORT || 3000;

// Inicia o servidor
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║        API REST iniciada com sucesso!      ║
╚════════════════════════════════════════════╝

📍 Servidor: http://localhost:${PORT}
📚 Documentação Swagger: http://localhost:${PORT}/api-docs
🔐 Login: POST http://localhost:${PORT}/auth/login

Disponível em modo: ${process.env.NODE_ENV || 'development'}
  `);
});
