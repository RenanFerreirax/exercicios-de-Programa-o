/**
 * Serviço de Usuário
 * 
 * Este serviço implementa a lógica de negócio para operações CRUD de usuários.
 * Responsável por:
 * - Criptografar senhas com bcrypt antes de armazenar
 * - Validar dados de entrada
 * - Delegar operações de banco de dados ao repositório
 * 
 * SEGURANÇA: As senhas nunca são retornadas nas respostas (atributo 'senha' é excluído)
 */

const bcrypt = require("bcryptjs");
const repo = require("../repositories/usuario.repository");

/**
 * Lista todos os usuários
 * 
 * O repositório automaticamente exclui o atributo 'senha' das respostas
 * 
 * @returns {Promise<Array>} Array de usuários sem as senhas
 */
function list() {
  return repo.findAll();
}

/**
 * Busca um usuário por ID
 * 
 * O repositório automaticamente exclui o atributo 'senha'
 * 
 * @param {number} id - ID do usuário
 * @returns {Promise<Object|null>} Usuário encontrado ou null
 */
function get(id) {
  return repo.findById(id);
}

/**
 * Cria um novo usuário
 * 
 * Processo:
 * 1. Recebe a senha em texto plano
 * 2. Hash da senha usando bcrypt com salt rounds de 10
 * 3. Armazena no banco de dados com a senha criptografada
 * 4. Retorna o usuário sem a senha
 * 
 * IMPORTANTE: A senha é irreversível. Só é possível verificá-la com bcrypt.compare()
 * 
 * @param {Object} payload - Dados do usuário
 * @param {string} payload.nome - Nome completo
 * @param {string} payload.email - Email único
 * @param {string} payload.senha - Senha em texto plano (será criptografada)
 * @param {string} [payload.dataNascimento] - Data de nascimento
 * @param {string} [payload.rg] - RG
 * @param {string} [payload.cpf] - CPF único
 * @returns {Promise<Object>} Usuário criado (sem a senha)
 */
async function create(payload) {
  // Criptografa a senha usando bcrypt com 10 salt rounds
  // Salt rounds = custo computacional, maior = mais seguro mas mais lento
  const senha = await bcrypt.hash(payload.senha, 10);
  
  // Cria o usuário com a senha criptografada
  const novo = await repo.create({ ...payload, senha });
  
  // Retorna o usuário sem a senha
  return repo.findById(novo.id);
}

/**
 * Atualiza um usuário existente
 * 
 * Se uma nova senha for fornecida:
 * - Criptografa a nova senha com bcrypt
 * - Armazena o novo hash no banco de dados
 * 
 * Se nenhuma senha for fornecida:
 * - Mantém a senha existente
 * 
 * @param {number} id - ID do usuário
 * @param {Object} payload - Dados a atualizar
 * @param {string} [payload.senha] - Nova senha (será criptografada se fornecida)
 * @returns {Promise<Object|null>} Usuário atualizado ou null se não encontrado
 */
async function update(id, payload) {
  const data = { ...payload };
  
  // Se uma nova senha foi fornecida, criptografa ela
  if (data.senha) {
    data.senha = await bcrypt.hash(data.senha, 10);
  }
  
  const affected = await repo.update(id, data);
  if (!affected) return null;
  
  // Retorna o usuário atualizado sem a senha
  return repo.findById(id);
}

/**
 * Remove um usuário
 * 
 * @param {number} id - ID do usuário a remover
 * @returns {Promise<boolean>} True se removido, false se não encontrado
 */
async function remove(id) {
  const affected = await repo.remove(id);
  return affected > 0;
}

module.exports = { list, get, create, update, remove };
