/**
 * Middleware de Autenticação JWT
 * 
 * Valida o token JWT presente no header Authorization.
 * 
 * Formato esperado:
 * Authorization: Bearer <token_jwt>
 * 
 * Se válido:
 * - Decodifica o token
 * - Anexa os dados do token em req.user
 * - Permite a requisição prosseguir
 * 
 * Se inválido:
 * - Retorna erro 401 (Não autorizado)
 * 
 * Payload do token esperado:
 * {
 *   sub: string (ID do usuário),
 *   username: string,
 *   role: string ('user' ou 'admin'),
 *   iat: number (issued at),
 *   exp: number (expiration)
 * }
 */

const jwt = require("jsonwebtoken");

function authenticateToken(req, res, next) {
  // Extrai o header Authorization
  const authHeader = req.headers.authorization;

  // Valida presença do header
  if (!authHeader) {
    return res.status(401).json({ message: "Token ausente." });
  }

  // Separa "Bearer <token>"
  const [type, token] = authHeader.split(" ");

  // Valida formato correto
  if (type !== "Bearer" || !token) {
    return res.status(401).json({
      message: "Formato inválido. Use: Authorization: Bearer <token>"
    });
  }

  try {
    // Verifica e decodifica o token usando a chave secreta
    // Se o token estiver expirado ou inválido, jwt.verify lançará um erro
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Anexa os dados do token em req.user
    // Esses dados estão disponíveis para os controllers e próximos middlewares
    req.user = decoded; // { sub, username, role, iat, exp }
    
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Token inválido ou expirado." });
  }
}

module.exports = { authenticateToken };
