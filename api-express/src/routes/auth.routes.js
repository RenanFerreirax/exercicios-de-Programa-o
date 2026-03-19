const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { findByEmail } = require("../repositories/usuario.repository");

const router = express.Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Autentica um usuário e retorna um token JWT
 *     tags: [Autenticação]
 *     description: |
 *       Realiza login de um usuário usando email e senha.
 *       A senha é verificada com bcrypt.compare() contra o hash armazenado.
 *       Retorna um token JWT que deve ser usado no header Authorization das requisições protegidas.
 *       
 *       **Exemplo de uso do token:**
 *       ```
 *       Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       ```
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email registrado do usuário
 *                 example: 'joao@example.com'
 *               password:
 *                 type: string
 *                 format: password
 *                 description: Senha do usuário (em texto plano)
 *                 example: 'senha123'
 *     responses:
 *       200:
 *         description: Login bem-sucedido, retorna token JWT
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 tokenType:
 *                   type: string
 *                   example: 'Bearer'
 *                 accessToken:
 *                   type: string
 *                   description: Token JWT para usar em requisições autenticadas
 *                   example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwidXNlcm5hbWUiOiJKb8OjbyIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNjg1MzMwNDAwLCJleHAiOjE2ODUzMzQwMDB9.xyz'
 *                 expiresIn:
 *                   type: string
 *                   description: Tempo de expiração do token
 *                   example: '1h'
 *       400:
 *         description: Requisição malformada - email ou password ausente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: 'Informe email e password.'
 *       401:
 *         description: Credenciais inválidas - email não encontrado ou password incorreto
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: 'Credenciais inválidas.'
 *       500:
 *         description: Erro interno do servidor - JWT_SECRET não configurado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: 'Configuração ausente: JWT_SECRET não definido.'
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Informe email e password." });
  }

  const user = await findByEmail(email);
  if (!user) {
    return res.status(401).json({ message: "Credenciais inválidas." });
  }

  const ok = bcrypt.compareSync(password, user.senha);
  if (!ok) {
    return res.status(401).json({ message: "Credenciais inválidas." });
  }

  const payload = {
    sub: String(user.id),
    username: user.username || user.nome || user.email,
    role: user.role,
  };

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "Configuração ausente: JWT_SECRET não definido.",
    });
  }

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });

  return res.json({
    tokenType: "Bearer",
    accessToken: token,
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });
});

module.exports = router;
