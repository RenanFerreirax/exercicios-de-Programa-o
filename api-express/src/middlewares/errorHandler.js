/**
 * Middleware de Tratamento de Erros
 * 
 * Middleware especial que captura TODOS os erros da aplicação.
 * Deve ser o ÚLTIMO middleware registrado no app.
 * 
 * Converte erros em respostas JSON padronizadas.
 * 
 * Resposta padrão:
 * {
 *   "error": "Mensagem do erro ou 'Erro interno no servidor.'",
 *   "details": null (ou dados adicionais do erro)
 * }
 */

function errorHandler(err, req, res, next) {
  // Log do erro para debug (importante em produção)
  console.error("Erro:", err);

  // Status code padrão é 500 (erro interno)
  // Pode ser definido em err.statusCode pelos serviços/controllers
  const status = err.statusCode || 500;

  // Se for erro 500, não expõe a mensagem real (por segurança)
  // Se for outro status, retorna a mensagem do erro
  const message = status === 500 ? "Erro interno no servidor." : err.message;

  res.status(status).json({
    error: message,
    details: err.details ?? null
  });
}

module.exports = errorHandler;
