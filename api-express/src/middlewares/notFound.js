/**
 * Middleware de Rota Não Encontrada
 * 
 * Executado quando nenhuma rota anterior correspondeu à requisição.
 * Deve ser registrado como um dos ÚLTIMOS middlewares (antes do errorHandler).
 * 
 * Retorna 404 com mensagem padrão
 */

function notFound(req, res, next) {
  res.status(404).json({
    error: "Rota não encontrada.",
    path: req.path,
    method: req.method
  });
}

module.exports = notFound;
