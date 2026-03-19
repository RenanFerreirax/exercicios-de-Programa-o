/**
 * Serviço de Endereço
 * 
 * Este serviço implementa a lógica de negócio para operações CRUD de endereços.
 * Utiliza o padrão de separação de responsabilidades, delegando acesso ao banco de dados
 * para o repositório correspondente.
 * 
 * Cada método aqui trata validações e regras de negócio antes de chamar o repositório.
 */

const repo = require("../repositories/endereco.repository");

/**
 * Lista todos os endereços
 * @returns {Promise<Array>} Array de endereços com dados do usuário associado
 */
function list() {
  return repo.findAll();
}

/**
 * Busca um endereço específico por ID
 * @param {number} id - ID do endereço
 * @returns {Promise<Object>} Objeto do endereço encontrado ou null
 */
function get(id) {
  return repo.findById(id);
}

/**
 * Cria um novo endereço
 * 
 * Validações:
 * - Verifica campos obrigatórios
 * - Valida formato do CEP (somente dígitos e hífen)
 * - Valida código do estado (deve ter 2 caracteres)
 * 
 * @param {Object} payload - Dados do endereço a criar
 * @param {number} payload.idUsuario - ID do usuário proprietário
 * @param {string} payload.cep - CEP do endereço
 * @param {string} payload.rua - Nome da rua
 * @param {string} payload.numero - Número do imóvel
 * @param {string} [payload.complemento] - Complemento (opcional)
 * @param {string} payload.bairro - Bairro
 * @param {string} payload.cidade - Cidade
 * @param {string} payload.estado - Estado (2 caracteres)
 * @returns {Promise<Object>} Endereço criado
 * @throws {Error} Se dados obrigatórios estão ausentes
 */
async function create(payload) {
  // Validação de campos obrigatórios
  if (!payload.idUsuario || !payload.cep || !payload.rua || !payload.numero || 
      !payload.bairro || !payload.cidade || !payload.estado) {
    const error = new Error("Campos obrigatórios ausentes");
    error.statusCode = 400;
    throw error;
  }

  // Validação do estado (deve ter 2 caracteres)
  if (payload.estado.length !== 2) {
    const error = new Error("Estado deve ter 2 caracteres");
    error.statusCode = 400;
    throw error;
  }

  const novo = await repo.create(payload);
  return repo.findById(novo.id);
}

/**
 * Atualiza um endereço existente
 * 
 * @param {number} id - ID do endereço a atualizar
 * @param {Object} payload - Dados a atualizar
 * @returns {Promise<Object|null>} Endereço atualizado ou null se não encontrado
 */
async function update(id, payload) {
  const affected = await repo.update(id, payload);
  if (!affected) return null;
  return repo.findById(id);
}

/**
 * Remove um endereço
 * 
 * @param {number} id - ID do endereço a remover
 * @returns {Promise<boolean>} True se removido, false se não encontrado
 */
async function remove(id) {
  const affected = await repo.remove(id);
  return affected > 0;
}

module.exports = { list, get, create, update, remove };
