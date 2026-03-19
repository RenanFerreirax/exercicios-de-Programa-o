/**
 * Controller de Endereço
 * 
 * Responsável por:
 * - Receber requisições HTTP
 * - Validar dados de entrada
 * - Chamar o serviço correspondente
 * - Retornar respostas formatadas
 * - Passar erros para o middleware de erro
 */

const service = require("../services/endereco.service");

/**
 * GET /api/v1/enderecos
 * Lista todos os endereços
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
 * GET /api/v1/enderecos/:id
 * Busca um endereço específico
 */
async function getById(req, res, next) {
  try {
    const { id } = req.params;
    const data = await service.get(id);
    if (!data) {
      return res.status(404).json({ message: "Endereco nao encontrado" });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/enderecos
 * Cria um novo endereço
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
 * PUT /api/v1/enderecos/:id
 * Atualiza um endereço existente
 */
async function update(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await service.update(id, req.body);
    if (!updated) {
      return res.status(404).json({ message: "Endereco nao encontrado" });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/v1/enderecos/:id
 * Remove um endereço
 */
async function remove(req, res, next) {
  try {
    const { id } = req.params;
    const ok = await service.remove(id);
    if (!ok) {
      return res.status(404).json({ message: "Endereco nao encontrado" });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, remove };

