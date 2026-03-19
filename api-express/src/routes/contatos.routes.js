const express = require("express");
const controller = require("../controllers/contato.controller");
const { authenticateToken } = require("../middlewares/authenticateToken");
const { authorizeRoles } = require("../middlewares/authorizeRoles");

const router = express.Router();

/**
 * @swagger
 * /api/v1/contatos:
 *   get:
 *     summary: Lista todos os contatos
 *     tags: [Contatos]
 *     description: Retorna uma lista de todos os contatos cadastrados no sistema com informações do usuário associado.
 *     responses:
 *       200:
 *         description: Lista de contatos retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Contato'
 *       500:
 *         description: Erro interno do servidor
 */
router.get("/", controller.list);

/**
 * @swagger
 * /api/v1/contatos/{id}:
 *   get:
 *     summary: Retorna um contato por ID
 *     tags: [Contatos]
 *     description: Busca um contato específico pelo seu ID com informações do usuário associado.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID único do contato
 *         example: 1
 *     responses:
 *       200:
 *         description: Contato encontrado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contato'
 *       404:
 *         description: Contato não encontrado
 *       500:
 *         description: Erro interno do servidor
 */
router.get("/:id", controller.getById);

/**
 * @swagger
 * /api/v1/contatos:
 *   post:
 *     summary: Cria um novo contato
 *     tags: [Contatos]
 *     description: Cria um novo contato (telefone) associado a um usuário. Requer autenticação JWT.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - idUsuario
 *               - numeroTelefone
 *             properties:
 *               idUsuario:
 *                 type: integer
 *                 description: ID do usuário proprietário do contato
 *                 example: 1
 *               numeroTelefone:
 *                 type: string
 *                 description: Número de telefone
 *                 example: '11987654321'
 *     responses:
 *       201:
 *         description: Contato criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contato'
 *       400:
 *         description: Requisição malformada ou dados inválidos
 *       401:
 *         description: Não autorizado - Token ausente ou inválido
 *       403:
 *         description: Proibido - Usuário sem permissão
 *       500:
 *         description: Erro interno do servidor
 */
router.post("/", authenticateToken, authorizeRoles(["user", "admin"]), controller.create);

/**
 * @swagger
 * /api/v1/contatos/{id}:
 *   put:
 *     summary: Atualiza um contato existente
 *     tags: [Contatos]
 *     description: Atualiza os dados de um contato. Requer autenticação JWT.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do contato a atualizar
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               numeroTelefone:
 *                 type: string
 *                 example: '11999999999'
 *     responses:
 *       200:
 *         description: Contato atualizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contato'
 *       404:
 *         description: Contato não encontrado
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
 * /api/v1/contatos/{id}:
 *   delete:
 *     summary: Remove um contato
 *     tags: [Contatos]
 *     description: Remove um contato do sistema. Requer autenticação JWT e role de admin.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do contato a remover
 *         example: 1
 *     responses:
 *       204:
 *         description: Contato removido com sucesso (sem conteúdo)
 *       404:
 *         description: Contato não encontrado
 *       401:
 *         description: Não autorizado - Token ausente ou inválido
 *       403:
 *         description: Proibido - Apenas admins podem remover contatos
 *       500:
 *         description: Erro interno do servidor
 */
router.delete("/:id", authenticateToken, authorizeRoles(["admin"]), controller.remove);

module.exports = router;
