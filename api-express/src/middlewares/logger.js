/**
 * Middleware de Logger
 * 
 * Registra todas as requisições HTTP recebidas.
 * Formato do log:
 * [ISO_TIMESTAMP] METHOD PATH
 * 
 * Exemplo:
 * [2024-03-19T10:30:45.123Z] GET /api/v1/users
 * [2024-03-19T10:30:46.456Z] POST /api/v1/users
 * 
 * Este middleware é executado para TODAS as requisições
 * antes de serem processadas pelos controllers
 */

function logger(req, res, next) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
}

module.exports = logger;
