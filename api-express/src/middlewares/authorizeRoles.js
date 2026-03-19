/**
 * Middleware de Autorização de Roles
 * 
 * Verifica se o usuário autenticado tem uma das roles permitidas.
 * Deve ser usado APÓS o middleware de autenticação (authenticateToken).
 * 
 * Uso:
 * router.post('/admin', authenticateToken, authorizeRoles(['admin']), controller)
 * router.post('/edit', authenticateToken, authorizeRoles(['user', 'admin']), controller)
 * 
 * Retorna:
 * - 401: Se o usuário não está autenticado (req.user não existe)
 * - 403: Se o usuário não tem uma role permitida
 * - next: Se autorizado
 */

function authorizeRoles(...allowedRoles) {
  // Permite receber roles como array ou argumentos separados
  // authorizeRoles(['admin']) ou authorizeRoles('admin', 'moderator')
  const roles = Array.isArray(allowedRoles[0]) ? allowedRoles[0] : allowedRoles;

  return (req, res, next) => {
    // Verifica se o usuário está autenticado
    if (!req.user || !req.user.role) {
      return res.status(401).json({ message: "Não autenticado." });
    }

    // Verifica se a role do usuário está permitida
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Sem permissão." });
    }

    // Usuário tem a role necessária, continua
    return next();
  };
}

module.exports = { authorizeRoles };

