const express = require("express");
const controller = require("../controllers/usuario.controller");
const { authenticateToken } = require("../middlewares/authenticateToken");
const { authorizeRoles } = require("../middlewares/authorizeRoles");

const router = express.Router();

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     summary: Lista todos os usuários
 *     tags: [Usuários]
 *     description: Retorna uma lista de todos os usuários cadastrados no sistema. Esta rota é pública e não requer autenticação.
 *     responses:
 *       200:
 *         description: Lista de usuários retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Usuario'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/", controller.list);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   get:
 *     summary: Retorna um usuário por ID
 *     tags: [Usuários]
 *     description: Busca um usuário específico pelo seu ID. Esta rota é pública.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID único do usuário
 *         example: 1
 *     responses:
 *       200:
 *         description: Usuário encontrado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       404:
 *         description: Usuário não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: 'Usuario nao encontrado'
 *       500:
 *         description: Erro interno do servidor
 */
router.get("/:id", controller.getById);

/**
 * @swagger
 * /api/v1/users:
 *   post:
 *     summary: Cria um novo usuário
 *     tags: [Usuários]
 *     description: Cria um novo usuário no sistema. Requer autenticação JWT. A senha será armazenada com hash usando bcrypt. O email e CPF devem ser únicos.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - email
 *               - senha
 *             properties:
 *               nome:
 *                 type: string
 *                 description: Nome completo do usuário
 *                 example: 'João Silva Santos'
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email único do usuário
 *                 example: 'joao@example.com'
 *               senha:
 *                 type: string
 *                 format: password
 *                 description: Senha do usuário (será criptografada com bcrypt)
 *                 example: 'senha123'
 *               dataNascimento:
 *                 type: string
 *                 format: date
 *                 description: Data de nascimento
 *                 example: '1990-05-15'
 *               rg:
 *                 type: string
 *                 description: Número do RG
 *                 example: '123456789'
 *               cpf:
 *                 type: string
 *                 description: Número do CPF (deve ser único)
 *                 example: '12345678900'
 *     responses:
 *       201:
 *         description: Usuário criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       400:
 *         description: Requisição malformada ou dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: 'Email já existe no sistema'
 *       401:
 *         description: Não autorizado - Token ausente ou inválido
 *       403:
 *         description: Proibido - Usuário sem permissão para criar usuários
 *       500:
 *         description: Erro interno do servidor
 */
router.post("/", authenticateToken, authorizeRoles(["user", "admin"]), controller.create);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   put:
 *     summary: Atualiza um usuário existente
 *     tags: [Usuários]
 *     description: Atualiza os dados de um usuário. Requer autenticação JWT. Se a senha for enviada, será criptografada com bcrypt.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do usuário a atualizar
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *                 example: 'João Silva Santos Atualizado'
 *               email:
 *                 type: string
 *                 format: email
 *                 example: 'joao.novo@example.com'
 *               senha:
 *                 type: string
 *                 format: password
 *                 example: 'novaSenha123'
 *               dataNascimento:
 *                 type: string
 *                 format: date
 *                 example: '1990-05-15'
 *               rg:
 *                 type: string
 *                 example: '987654321'
 *               cpf:
 *                 type: string
 *                 example: '98765432100'
 *     responses:
 *       200:
 *         description: Usuário atualizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       404:
 *         description: Usuário não encontrado
 *       401:
 *         description: Não autorizado - Token ausente ou inválido
 *       403:
 *         description: Proibido - Usuário sem permissão
 *       500:
 *         description: Erro interno do servidor
 */
router.put("/:id", authenticateToken, authorizeRoles(["user", "admin"]), controller.update);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   delete:
 *     summary: Remove um usuário
 *     tags: [Usuários]
 *     description: Remove um usuário do sistema. Requer autenticação JWT e role de admin.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do usuário a remover
 *         example: 1
 *     responses:
 *       204:
 *         description: Usuário removido com sucesso (sem conteúdo)
 *       404:
 *         description: Usuário não encontrado
 *       401:
 *         description: Não autorizado - Token ausente ou inválido
 *       403:
 *         description: Proibido - Apenas admins podem remover usuários
 *       500:
 *         description: Erro interno do servidor
 */
router.delete("/:id", authenticateToken, authorizeRoles(["admin"]), controller.remove);

module.exports = router;