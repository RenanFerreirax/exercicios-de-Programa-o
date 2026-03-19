/**
 * Controller de Contato
 * 
 * Responsável por:
 * - Receber requisições HTTP
 * - Validar dados de entrada
 * - Chamar o serviço correspondente
 * - Retornar respostas formatadas
 * - Passar erros para o middleware de erro
 */

const service = require("../services/contato.service");

/**
 * GET /api/v1/contatos
 * Lista todos os contatos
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
 * GET /api/v1/contatos/:id
 * Busca um contato específico
 */
async function getById(req, res, next) {
  try {
    const { id } = req.params;
    const data = await service.get(id);
    if (!data) {
      return res.status(404).json({ message: "Contato nao encontrado" });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/contatos
 * Cria um novo contato (telefone)
 */
async function create(req, res, next) {
  try {
    const created = await service.create(req.body);
    const data = await service.get(created.id);
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/v1/contatos/:id
 * Atualiza um contato existente
 */
async function update(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await service.update(id, req.body);
    if (!updated) {
      return res.status(404).json({ message: "Contato nao encontrado" });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/v1/contatos/:id
 * Remove um contato
 */
async function remove(req, res, next) {
  try {
    const { id } = req.params;
    const ok = await service.remove(id);
    if (!ok) {
      return res.status(404).json({ message: "Contato nao encontrado" });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, remove };

