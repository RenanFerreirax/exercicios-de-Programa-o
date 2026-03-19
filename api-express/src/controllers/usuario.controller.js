/**
 * Controller de Usuário
 * 
 * Responsável por:
 * - Receber requisições HTTP
 * - Validar dados de entrada básica
 * - Chamar o serviço de usuário
 * - Retornar respostas formatadas
 * - Passar erros para o middleware de erro
 * 
 * A lógica de criptografia de senha está no serviço (usuario.service.js)
 */

const service = require("../services/usuario.service");

/**
 * GET /api/v1/users
 * Lista todos os usuários
 * As senhas são automaticamente excluídas das respostas
 */
async function list(req, res, next) {
  try {
    const data = await service.list();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/users/:id
 * Busca um usuário específico por ID
 * A senha não é retornada
 */
async function getById(req, res, next) {
  try {
    const { id } = req.params;
    const data = await service.get(id);
    if (!data) {
      return res.status(404).json({ message: "Usuario nao encontrado" });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/users
 * Cria um novo usuário
 * 
 * Fluxo:
 * 1. Recebe os dados do usuário (incluindo senha em texto plano)
 * 2. O serviço criptografa a senha com bcrypt
 * 3. Armazena no banco de dados
 * 4. Retorna o usuário SEM a senha
 * 
 * Requer autenticação JWT e role de 'user' ou 'admin'
 */
async function create(req, res, next) {
  try {
    const created = await service.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/v1/users/:id
 * Atualiza um usuário existente
 * 
 * Se uma nova senha for fornecida:
 * - O serviço a criptografa e armazena
 * - Retorna o usuário sem a senha
 * 
 * Requer autenticação JWT e role de 'user' ou 'admin'
 */
async function update(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await service.update(id, req.body);
    if (!updated) {
      return res.status(404).json({ message: "Usuario nao encontrado" });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/v1/users/:id
 * Remove um usuário do sistema
 * 
 * Requer autenticação JWT e role de 'admin'
 * Retorna 204 No Content se bem-sucedido
 */
async function remove(req, res, next) {
  try {
    const { id } = req.params;
    const ok = await service.remove(id);
    if (!ok) {
      return res.status(404).json({ message: "Usuario nao encontrado" });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, remove };
