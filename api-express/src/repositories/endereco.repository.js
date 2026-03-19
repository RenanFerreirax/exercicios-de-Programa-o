/**
 * Repositório de Endereço
 * 
 * Responsável por TODAS as operações diretas com o banco de dados para endereços.
 * 
 * Padrão:
 * - Inclui dados do usuário associado (sem senha)
 * - Métodos puros: não validam, apenas acessam o BD
 */

const { Endereco, Usuario } = require("../database/models");

/**
 * Lista todos os endereços com dados do usuário
 * @returns {Promise<Array>} Endereços com usuários (sem senhas)
 */
function findAll() {
  return Endereco.findAll({
    include: [{ 
      model: Usuario, 
      as: "usuario", 
      attributes: { exclude: ["senha"] } 
    }]
  });
}

/**
 * Busca um endereço específico por ID
 * @param {number} id - ID do endereço
 * @returns {Promise<Object|null>} Endereço encontrado com usuário ou null
 */
function findById(id) {
  return Endereco.findByPk(id, {
    include: [{ 
      model: Usuario, 
      as: "usuario", 
      attributes: { exclude: ["senha"] } 
    }]
  });
}

/**
 * Cria um novo endereço
 * 
 * @param {Object} data - Dados do endereço
 * @returns {Promise<Object>} Endereço criado
 */
function create(data) {
  return Endereco.create(data);
}

/**
 * Atualiza um endereço existente
 * 
 * @param {number} id - ID do endereço
 * @param {Object} data - Dados a atualizar
 * @returns {Promise<number>} Número de registros afetados (0 ou 1)
 */
async function update(id, data) {
  const [affected] = await Endereco.update(data, { where: { id } });
  return affected;
}

/**
 * Remove um endereço
 * 
 * @param {number} id - ID do endereço
 * @returns {Promise<number>} Número de registros removidos (0 ou 1)
 */
function remove(id) {
  return Endereco.destroy({ where: { id } });
}

module.exports = { findAll, findById, create, update, remove };

