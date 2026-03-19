/**
 * Repositório de Usuário
 * 
 * Responsável por TODAS as operações diretas com o banco de dados para usuários.
 * 
 * Padrão:
 * - Nunca retorna a coluna 'senha' (sempre excluída com attributes: { exclude: ["senha"] })
 * - Inclui relacionamentos com Endereço e Contato
 * - Métodos puros: não validam, apenas acessam o BD
 * 
 * IMPORTANTE: A senha é sensível e nunca deve ser retornada nas respostas!
 */

const { Usuario, Endereco, Contato } = require("../database/models");

/**
 * Lista todos os usuários com seus endereços e contatos
 * @returns {Promise<Array>} Usuários sem senhas, com endereços e contatos inclusos
 */
function findAll() {
  return Usuario.findAll({
    // Exclui a coluna 'senha' da resposta
    attributes: { exclude: ["senha"] },
    // Inclui dados relacionados
    include: [
      { model: Endereco, as: "enderecos" },
      { model: Contato, as: "contatos" }
    ]
  });
}

/**
 * Busca um usuário específico por ID
 * @param {number} id - ID do usuário
 * @returns {Promise<Object|null>} Usuário encontrado ou null
 */
function findById(id) {
  return Usuario.findByPk(id, {
    attributes: { exclude: ["senha"] },
    include: [
      { model: Endereco, as: "enderecos" },
      { model: Contato, as: "contatos" }
    ]
  });
}

/**
 * Cria um novo usuário
 * IMPORTANTE: Assume que a senha já foi criptografada antes de chamar este método
 * 
 * @param {Object} data - Dados do usuário (com senha já hasheada)
 * @returns {Promise<Object>} Usuário criado (inclui todos os campos, inclusive senha)
 */
function create(data) {
  return Usuario.create(data);
}

/**
 * Atualiza um usuário existente
 * 
 * @param {number} id - ID do usuário
 * @param {Object} data - Dados a atualizar
 * @returns {Promise<number>} Número de registros afetados (0 ou 1)
 */
async function update(id, data) {
  const [affected] = await Usuario.update(data, { where: { id } });
  return affected;
}

/**
 * Remove um usuário
 * 
 * @param {number} id - ID do usuário
 * @returns {Promise<number>} Número de registros removidos (0 ou 1)
 */
function remove(id) {
  return Usuario.destroy({ where: { id } });
}

/**
 * Busca um usuário pelo email
 * Retorna a senha para validação no login
 * 
 * @param {string} email - Email do usuário
 * @returns {Promise<Object|null>} Usuário encontrado (com senha) ou null
 */
function findByEmail(email) {
  return Usuario.findOne({ where: { email } });
}

module.exports = { findAll, findById, create, update, remove, findByEmail };
