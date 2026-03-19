/**
 * Repositório de Contato
 * 
 * Responsável por TODAS as operações diretas com o banco de dados para contatos.
 * 
 * Padrão:
 * - Inclui dados do usuário associado (sem senha)
 * - Métodos puros: não validam, apenas acessam o BD
 */

const { Contato, Usuario } = require("../database/models");

/**
 * Lista todos os contatos com dados do usuário
 * @returns {Promise<Array>} Contatos com usuários (sem senhas)
 */
function findAll() {
  return Contato.findAll({
    include: [{ 
      model: Usuario, 
      as: "usuario", 
      attributes: { exclude: ["senha"] } 
    }]
  });
}

/**
 * Busca um contato específico por ID
 * @param {number} id - ID do contato
 * @returns {Promise<Object|null>} Contato encontrado com usuário ou null
 */
function findById(id) {
  return Contato.findByPk(id, {
    include: [{ 
      model: Usuario, 
      as: "usuario", 
      attributes: { exclude: ["senha"] } 
    }]
  });
}

/**
 * Cria um novo contato
 * 
 * @param {Object} data - Dados do contato
 * @returns {Promise<Object>} Contato criado
 */
function create(data) {
  return Contato.create(data);
}

/**
 * Atualiza um contato existente
 * 
 * @param {number} id - ID do contato
 * @param {Object} data - Dados a atualizar
 * @returns {Promise<number>} Número de registros afetados (0 ou 1)
 */
async function update(id, data) {
  const [affected] = await Contato.update(data, { where: { id } });
  return affected;
}

/**
 * Remove um contato
 * 
 * @param {number} id - ID do contato
 * @returns {Promise<number>} Número de registros removidos (0 ou 1)
 */
function remove(id) {
  return Contato.destroy({ where: { id } });
}

module.exports = { findAll, findById, create, update, remove };

