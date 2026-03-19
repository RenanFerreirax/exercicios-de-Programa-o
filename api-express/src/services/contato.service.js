/**
 * @file contato.service.js
 * @description Serviço de negócio para a entidade Contato
 * 
 * Responsabilidades:
 * - Validar dados de contato (numeroTelefone)
 * - Validar relacionamento com usuário
 * - Delegar operações de banco de dados ao repositório
 * - Retornar dados formatados para o controller
 * 
 * Padrão: Service Pattern para lógica de negócio
 * 
 * @example
 * // Criar novo contato
 * const novo = await service.create({ idUsuario: 1, numeroTelefone: '11999999999' });
 * 
 * // Buscar contato
 * const contato = await service.get(1);
 * 
 * // Listar contatos do usuário
 * const contatos = await service.list(1);
 */

const repository = require('../repositories/contato.repository');

/**
 * Lista todos os contatos de um usuário específico
 * 
 * @async
 * @param {number} idUsuario - ID do usuário (FK)
 * @returns {Promise<Array>} Array de contatos
 * 
 * @throws {Error} Se usuário não existe ou não tem contatos
 * 
 * @example
 * const contatos = await service.list(1);
 * // Retorna: [
 * //   { id: 1, idUsuario: 1, numeroTelefone: '11999999999', createdAt, updatedAt },
 * //   { id: 2, idUsuario: 1, numeroTelefone: '11988888888', createdAt, updatedAt }
 * // ]
 */
async function list(idUsuario) {
  try {
    // Valida se usuário foi informado
    if (!idUsuario || idUsuario <= 0) {
      const err = new Error('ID do usuário é obrigatório e deve ser maior que 0');
      err.statusCode = 400;
      throw err;
    }

    // Busca contatos no repositório
    const contatos = await repository.findAll(idUsuario);

    // Se não encontrou, retorna array vazio em vez de erro
    // (usuário pode não ter contatos registrados)
    return contatos || [];
  } catch (error) {
    // Re-lança erros conhecidos
    if (error.statusCode) throw error;
    
    // Envolve erros desconhecidos
    const err = new Error(`Erro ao listar contatos: ${error.message}`);
    err.statusCode = 500;
    throw err;
  }
}

/**
 * Busca um contato específico por ID
 * 
 * @async
 * @param {number} id - ID do contato
 * @param {number} idUsuario - ID do usuário (validação de propriedade)
 * @returns {Promise<Object>} Objeto contato com relacionamento usuario
 * 
 * @throws {Error} Se contato não existe ou não pertence ao usuário
 * 
 * @example
 * const contato = await service.get(1, 1);
 * // Retorna: {
 * //   id: 1,
 * //   idUsuario: 1,
 * //   numeroTelefone: '11999999999',
 * //   usuario: { id: 1, nome: 'João', email: 'joao@email.com' },
 * //   createdAt,
 * //   updatedAt
 * // }
 */
async function get(id, idUsuario) {
  try {
    // Valida parâmetros
    if (!id || id <= 0) {
      const err = new Error('ID do contato é obrigatório e deve ser maior que 0');
      err.statusCode = 400;
      throw err;
    }

    if (!idUsuario || idUsuario <= 0) {
      const err = new Error('ID do usuário é obrigatório e deve ser maior que 0');
      err.statusCode = 400;
      throw err;
    }

    // Busca contato no repositório
    const contato = await repository.findById(id);

    // Valida existência
    if (!contato) {
      const err = new Error('Contato não encontrado');
      err.statusCode = 404;
      throw err;
    }

    // Valida propriedade (contato pertence ao usuário)
    if (contato.idUsuario !== idUsuario) {
      const err = new Error('Você não tem permissão para acessar este contato');
      err.statusCode = 403;
      throw err;
    }

    return contato;
  } catch (error) {
    if (error.statusCode) throw error;
    
    const err = new Error(`Erro ao buscar contato: ${error.message}`);
    err.statusCode = 500;
    throw err;
  }
}

/**
 * Cria um novo contato
 * 
 * Validações:
 * - idUsuario: obrigatório, número > 0
 * - numeroTelefone: obrigatório, formato válido (apenas números, hífen, parênteses, espaço)
 * 
 * @async
 * @param {Object} payload - Dados do contato
 * @param {number} payload.idUsuario - ID do usuário (FK)
 * @param {string} payload.numeroTelefone - Número de telefone
 * @returns {Promise<Object>} Contato criado com ID e timestamps
 * 
 * @throws {Error} Se validação falhar ou banco de dados retornar erro
 * 
 * @example
 * const novo = await service.create({
 *   idUsuario: 1,
 *   numeroTelefone: '(11) 99999-9999'
 * });
 * // Retorna: {
 * //   id: 3,
 * //   idUsuario: 1,
 * //   numeroTelefone: '(11) 99999-9999',
 * //   createdAt: '2024-03-19T10:30:00Z',
 * //   updatedAt: '2024-03-19T10:30:00Z'
 * // }
 */
async function create(payload) {
  try {
    // ==================== VALIDAÇÕES ====================

    // Validação: idUsuario obrigatório
    if (!payload.idUsuario || payload.idUsuario <= 0) {
      const err = new Error('ID do usuário é obrigatório e deve ser maior que 0');
      err.statusCode = 400;
      throw err;
    }

    // Validação: numeroTelefone obrigatório
    if (!payload.numeroTelefone || typeof payload.numeroTelefone !== 'string') {
      const err = new Error('Número de telefone é obrigatório e deve ser texto');
      err.statusCode = 400;
      throw err;
    }

    // Trim: remove espaços antes/depois
    const numeroTelefone = payload.numeroTelefone.trim();

    // Validação: comprimento mínimo (apenas números)
    if (numeroTelefone.replace(/\D/g, '').length < 10) {
      const err = new Error('Número de telefone deve conter no mínimo 10 dígitos');
      err.statusCode = 400;
      throw err;
    }

    // Validação: formato - apenas números, hífen, parênteses, espaço, +
    const regexTelefone = /^[\d\-\(\)\s\+]*$/;
    if (!regexTelefone.test(numeroTelefone)) {
      const err = new Error('Número de telefone contém caracteres inválidos');
      err.statusCode = 400;
      throw err;
    }

    // ==================== CRIAÇÃO ====================

    const contato = await repository.create({
      idUsuario: payload.idUsuario,
      numeroTelefone: numeroTelefone
    });

    // Valida resultado
    if (!contato) {
      const err = new Error('Falha ao criar contato');
      err.statusCode = 500;
      throw err;
    }

    return contato;
  } catch (error) {
    // Re-lança erros com statusCode (já validados)
    if (error.statusCode) throw error;

    // Erros de banco de dados
    if (error.name === 'SequelizeError' || error.name === 'SequelizeDatabaseError') {
      const err = new Error('Erro ao conectar com banco de dados');
      err.statusCode = 500;
      throw err;
    }

    // Erros desconhecidos
    const err = new Error(`Erro ao criar contato: ${error.message}`);
    err.statusCode = 500;
    throw err;
  }
}

/**
 * Atualiza um contato existente
 * 
 * Validações (mesmas de create):
 * - numeroTelefone: obrigatório (se fornecido), formato válido
 * 
 * @async
 * @param {number} id - ID do contato
 * @param {number} idUsuario - ID do usuário (validação de propriedade)
 * @param {Object} payload - Dados a atualizar
 * @param {string} [payload.numeroTelefone] - Novo número de telefone
 * @returns {Promise<Object>} Contato atualizado
 * 
 * @throws {Error} Se contato não existe, não pertence ao usuário, ou validação falha
 * 
 * @example
 * const atualizado = await service.update(1, 1, {
 *   numeroTelefone: '(11) 98888-8888'
 * });
 */
async function update(id, idUsuario, payload) {
  try {
    // ==================== VALIDAÇÕES DE PROPRIEDADE ====================

    // Valida IDs
    if (!id || id <= 0) {
      const err = new Error('ID do contato é obrigatório e deve ser maior que 0');
      err.statusCode = 400;
      throw err;
    }

    if (!idUsuario || idUsuario <= 0) {
      const err = new Error('ID do usuário é obrigatório e deve ser maior que 0');
      err.statusCode = 400;
      throw err;
    }

    // Busca contato existente
    const contatoExistente = await repository.findById(id);

    // Valida existência
    if (!contatoExistente) {
      const err = new Error('Contato não encontrado');
      err.statusCode = 404;
      throw err;
    }

    // Valida propriedade (contato pertence ao usuário)
    if (contatoExistente.idUsuario !== idUsuario) {
      const err = new Error('Você não tem permissão para atualizar este contato');
      err.statusCode = 403;
      throw err;
    }

    // ==================== VALIDAÇÕES DE DADOS ====================

    const dataAtualizacao = {};

    // Se numeroTelefone foi fornecido, valida
    if (payload.numeroTelefone !== undefined) {
      if (!payload.numeroTelefone || typeof payload.numeroTelefone !== 'string') {
        const err = new Error('Número de telefone deve ser texto');
        err.statusCode = 400;
        throw err;
      }

      const numeroTelefone = payload.numeroTelefone.trim();

      // Validação: comprimento mínimo
      if (numeroTelefone.replace(/\D/g, '').length < 10) {
        const err = new Error('Número de telefone deve conter no mínimo 10 dígitos');
        err.statusCode = 400;
        throw err;
      }

      // Validação: formato
      const regexTelefone = /^[\d\-\(\)\s\+]*$/;
      if (!regexTelefone.test(numeroTelefone)) {
        const err = new Error('Número de telefone contém caracteres inválidos');
        err.statusCode = 400;
        throw err;
      }

      dataAtualizacao.numeroTelefone = numeroTelefone;
    }

    // ==================== ATUALIZAÇÃO ====================

    const atualizado = await repository.update(id, dataAtualizacao);

    // Valida resultado
    if (!atualizado) {
      const err = new Error('Falha ao atualizar contato');
      err.statusCode = 500;
      throw err;
    }

    // Busca contato atualizado para retornar
    const contatoAtualizado = await repository.findById(id);

    return contatoAtualizado;
  } catch (error) {
    if (error.statusCode) throw error;

    if (error.name === 'SequelizeError' || error.name === 'SequelizeDatabaseError') {
      const err = new Error('Erro ao conectar com banco de dados');
      err.statusCode = 500;
      throw err;
    }

    const err = new Error(`Erro ao atualizar contato: ${error.message}`);
    err.statusCode = 500;
    throw err;
  }
}

/**
 * Remove um contato
 * 
 * @async
 * @param {number} id - ID do contato
 * @param {number} idUsuario - ID do usuário (validação de propriedade)
 * @returns {Promise<boolean>} true se removido com sucesso
 * 
 * @throws {Error} Se contato não existe ou não pertence ao usuário
 * 
 * @example
 * const removido = await service.remove(1, 1);
 * console.log(removido); // true
 */
async function remove(id, idUsuario) {
  try {
    // Valida IDs
    if (!id || id <= 0) {
      const err = new Error('ID do contato é obrigatório e deve ser maior que 0');
      err.statusCode = 400;
      throw err;
    }

    if (!idUsuario || idUsuario <= 0) {
      const err = new Error('ID do usuário é obrigatório e deve ser maior que 0');
      err.statusCode = 400;
      throw err;
    }

    // Busca contato existente
    const contato = await repository.findById(id);

    // Valida existência
    if (!contato) {
      const err = new Error('Contato não encontrado');
      err.statusCode = 404;
      throw err;
    }

    // Valida propriedade
    if (contato.idUsuario !== idUsuario) {
      const err = new Error('Você não tem permissão para remover este contato');
      err.statusCode = 403;
      throw err;
    }

    // Remove do repositório
    const removido = await repository.remove(id);

    return removido;
  } catch (error) {
    if (error.statusCode) throw error;

    if (error.name === 'SequelizeError' || error.name === 'SequelizeDatabaseError') {
      const err = new Error('Erro ao conectar com banco de dados');
      err.statusCode = 500;
      throw err;
    }

    const err = new Error(`Erro ao remover contato: ${error.message}`);
    err.statusCode = 500;
    throw err;
  }
}

// ==================== EXPORTS ====================

/**
 * Exporta todas as funções de serviço
 * 
 * Funções:
 * - list(idUsuario) - Lista contatos do usuário
 * - get(id, idUsuario) - Busca contato específico
 * - create(payload) - Cria novo contato
 * - update(id, idUsuario, payload) - Atualiza contato
 * - remove(id, idUsuario) - Remove contato
 */
module.exports = {
  list,
  get,
  create,
  update,
  remove
};
