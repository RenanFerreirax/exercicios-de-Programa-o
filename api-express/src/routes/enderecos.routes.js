const express = require("express");
const controller = require("../controllers/endereco.controller");
const { authenticateToken } = require("../middlewares/authenticateToken");
const { authorizeRoles } = require("../middlewares/authorizeRoles");

const router = express.Router();

/**
 * @swagger
 * /api/v1/enderecos:
 *   get:
 *     summary: Lista todos os endereços
 *     tags: [Endereços]
 *     description: Retorna uma lista de todos os endereços cadastrados no sistema com informações do usuário associado.
 *     responses:
 *       200:
 *         description: Lista de endereços retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Endereco'
 *       500:
 *         description: Erro interno do servidor
 */
router.get("/", controller.list);

/**
 * @swagger
 * /api/v1/enderecos/{id}:
 *   get:
 *     summary: Retorna um endereço por ID
 *     tags: [Endereços]
 *     description: Busca um endereço específico pelo seu ID com informações do usuário associado.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID único do endereço
 *         example: 1
 *     responses:
 *       200:
 *         description: Endereço encontrado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Endereco'
 *       404:
 *         description: Endereço não encontrado
 *       500:
 *         description: Erro interno do servidor
 */
router.get("/:id", controller.getById);

/**
 * @swagger
 * /api/v1/enderecos:
 *   post:
 *     summary: Cria um novo endereço
 *     tags: [Endereços]
 *     description: Cria um novo endereço associado a um usuário. Requer autenticação JWT.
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
 *               - cep
 *               - rua
 *               - numero
 *               - bairro
 *               - cidade
 *               - estado
 *             properties:
 *               idUsuario:
 *                 type: integer
 *                 description: ID do usuário proprietário do endereço
 *                 example: 1
 *               cep:
 *                 type: string
 *                 description: CEP do endereço
 *                 example: '01310-100'
 *               rua:
 *                 type: string
 *                 description: Nome da rua
 *                 example: 'Rua Álvares Penteado'
 *               numero:
 *                 type: string
 *                 description: Número do imóvel
 *                 example: '100'
 *               complemento:
 *                 type: string
 *                 description: Complemento do endereço (opcional)
 *                 example: 'Apto 201'
 *               bairro:
 *                 type: string
 *                 description: Bairro
 *                 example: 'Centro'
 *               cidade:
 *                 type: string
 *                 description: Cidade
 *                 example: 'São Paulo'
 *               estado:
 *                 type: string
 *                 description: Estado (sigla com 2 caracteres)
 *                 example: 'SP'
 *     responses:
 *       201:
 *         description: Endereço criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Endereco'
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
 * /api/v1/enderecos/{id}:
 *   put:
 *     summary: Atualiza um endereço existente
 *     tags: [Endereços]
 *     description: Atualiza os dados de um endereço. Requer autenticação JWT.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do endereço a atualizar
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cep:
 *                 type: string
 *                 example: '01310-100'
 *               rua:
 *                 type: string
 *                 example: 'Avenida Paulista'
 *               numero:
 *                 type: string
 *                 example: '1000'
 *               complemento:
 *                 type: string
 *                 example: 'Sala 500'
 *               bairro:
 *                 type: string
 *                 example: 'Bela Vista'
 *               cidade:
 *                 type: string
 *                 example: 'São Paulo'
 *               estado:
 *                 type: string
 *                 example: 'SP'
 *     responses:
 *       200:
 *         description: Endereço atualizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Endereco'
 *       404:
 *         description: Endereço não encontrado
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
 * /api/v1/enderecos/{id}:
 *   delete:
 *     summary: Remove um endereço
 *     tags: [Endereços]
 *     description: Remove um endereço do sistema. Requer autenticação JWT e role de admin.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do endereço a remover
 *         example: 1
 *     responses:
 *       204:
 *         description: Endereço removido com sucesso (sem conteúdo)
 *       404:
 *         description: Endereço não encontrado
 *       401:
 *         description: Não autorizado - Token ausente ou inválido
 *       403:
 *         description: Proibido - Apenas admins podem remover endereços
 *       500:
 *         description: Erro interno do servidor
 */
router.delete("/:id", authenticateToken, authorizeRoles(["admin"]), controller.remove);

module.exports = router;
