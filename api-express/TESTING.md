## Guia de Teste da API

Este arquivo contém exemplos práticos para testar todos os endpoints da API.

---

## 📦 Dados de Teste Pré-configurados

Antes de testar, insira um usuário admin no banco de dados:

```sql
INSERT INTO usuarios (nome, email, senha, role, createdAt, updatedAt) VALUES 
('Admin User', 'admin@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86AGR7PCOB', 'admin', NOW(), NOW());
```

**Credenciais de teste:**
- Email: `admin@example.com`
- Senha: `admin123` (hash já fornecido acima)

---

## 1️⃣ AUTENTICAÇÃO - Login

### Request
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

### Response (200 OK)
```json
{
  "tokenType": "Bearer",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwidXNlcm5hbWUiOiJBZG1pbiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTcxMDkxNzcwMiwiZXhwIjoxNzEwOTIxMzAyfQ.xxxxx",
  "expiresIn": "1h"
}
```

💾 **Salve o token para usar nos próximos testes!**

```bash
TOKEN="seu_token_aqui"
```

---

## 2️⃣ USUÁRIOS - GET (Listar Todos)

### Request (SEM autenticação)
```bash
curl -X GET http://localhost:3000/api/v1/users
```

### Response (200 OK)
```json
[
  {
    "id": 1,
    "nome": "Admin User",
    "email": "admin@example.com",
    "dataNascimento": null,
    "rg": null,
    "cpf": null,
    "role": "admin",
    "createdAt": "2024-03-19T10:30:45.000Z",
    "updatedAt": "2024-03-19T10:30:45.000Z",
    "enderecos": [],
    "contatos": []
  }
]
```

**Observações:**
- ✅ A senha NÃO é retornada
- ✅ Inclui endereços e contatos vazios
- ✅ Não requer token

---

## 3️⃣ USUÁRIOS - GET por ID

### Request
```bash
curl -X GET http://localhost:3000/api/v1/users/1
```

### Response (200 OK)
```json
{
  "id": 1,
  "nome": "Admin User",
  "email": "admin@example.com",
  "role": "admin",
  "createdAt": "2024-03-19T10:30:45.000Z",
  "updatedAt": "2024-03-19T10:30:45.000Z",
  "enderecos": [],
  "contatos": []
}
```

### Response se não existir (404 Not Found)
```json
{
  "message": "Usuario nao encontrado"
}
```

---

## 4️⃣ USUÁRIOS - POST (Criar)

### Request (COM autenticação)
```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "nome": "João Silva",
    "email": "joao@example.com",
    "senha": "minha_senha_segura_123",
    "dataNascimento": "1990-05-15",
    "rg": "123456789",
    "cpf": "12345678900",
    "role": "user"
  }'
```

### Response (201 Created)
```json
{
  "id": 2,
  "nome": "João Silva",
  "email": "joao@example.com",
  "dataNascimento": "1990-05-15",
  "rg": "123456789",
  "cpf": "12345678900",
  "role": "user",
  "createdAt": "2024-03-19T11:00:00.000Z",
  "updatedAt": "2024-03-19T11:00:00.000Z"
}
```

**Pontos Importantes:**
- ✅ Senha foi criptografada com bcrypt
- ✅ Resposta não inclui a senha
- ✅ Requer token JWT válido
- ✅ Role padrão é "user"

### Response se email já existe (400 Bad Request)
```json
{
  "error": "Sequelize validation error...",
  "details": null
}
```

---

## 5️⃣ USUÁRIOS - PUT (Atualizar)

### Request
```bash
curl -X PUT http://localhost:3000/api/v1/users/2 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "nome": "João Silva Santos",
    "email": "joao.novo@example.com"
  }'
```

### Response (200 OK)
```json
{
  "id": 2,
  "nome": "João Silva Santos",
  "email": "joao.novo@example.com",
  "dataNascimento": "1990-05-15",
  "rg": "123456789",
  "cpf": "12345678900",
  "role": "user",
  "createdAt": "2024-03-19T11:00:00.000Z",
  "updatedAt": "2024-03-19T11:30:00.000Z"
}
```

**Atualizando Senha:**
```bash
curl -X PUT http://localhost:3000/api/v1/users/2 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "senha": "nova_senha_segura_456"
  }'
```

A nova senha será automaticamente criptografada com bcrypt!

---

## 6️⃣ USUÁRIOS - DELETE (Remover)

### Request (Requer role ADMIN)
```bash
curl -X DELETE http://localhost:3000/api/v1/users/2 \
  -H "Authorization: Bearer $TOKEN"
```

### Response (204 No Content)
```
(sem corpo na resposta)
```

### Response se usuário não é admin (403 Forbidden)
```json
{
  "message": "Sem permissão."
}
```

---

## 📍 ENDEREÇOS - POST (Criar)

### Request
```bash
curl -X POST http://localhost:3000/api/v1/enderecos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "idUsuario": 1,
    "cep": "01310-100",
    "rua": "Avenida Paulista",
    "numero": "1000",
    "complemento": "Apto 501",
    "bairro": "Bela Vista",
    "cidade": "São Paulo",
    "estado": "SP"
  }'
```

### Response (201 Created)
```json
{
  "id": 1,
  "idUsuario": 1,
  "cep": "01310-100",
  "rua": "Avenida Paulista",
  "numero": "1000",
  "complemento": "Apto 501",
  "bairro": "Bela Vista",
  "cidade": "São Paulo",
  "estado": "SP",
  "createdAt": "2024-03-19T11:30:00.000Z",
  "updatedAt": "2024-03-19T11:30:00.000Z",
  "usuario": {
    "id": 1,
    "nome": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

---

## 📍 ENDEREÇOS - GET (Listar)

### Request
```bash
curl -X GET http://localhost:3000/api/v1/enderecos
```

### Response (200 OK)
```json
[
  {
    "id": 1,
    "idUsuario": 1,
    "cep": "01310-100",
    "rua": "Avenida Paulista",
    "numero": "1000",
    "complemento": "Apto 501",
    "bairro": "Bela Vista",
    "cidade": "São Paulo",
    "estado": "SP",
    "createdAt": "2024-03-19T11:30:00.000Z",
    "updatedAt": "2024-03-19T11:30:00.000Z",
    "usuario": {
      "id": 1,
      "nome": "Admin User",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
]
```

---

## 📍 ENDEREÇOS - GET por ID

### Request
```bash
curl -X GET http://localhost:3000/api/v1/enderecos/1
```

### Response (200 OK)
```json
{
  "id": 1,
  "idUsuario": 1,
  "cep": "01310-100",
  "rua": "Avenida Paulista",
  "numero": "1000",
  "complemento": "Apto 501",
  "bairro": "Bela Vista",
  "cidade": "São Paulo",
  "estado": "SP",
  "createdAt": "2024-03-19T11:30:00.000Z",
  "updatedAt": "2024-03-19T11:30:00.000Z",
  "usuario": {
    "id": 1,
    "nome": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

---

## 📍 ENDEREÇOS - PUT (Atualizar)

### Request
```bash
curl -X PUT http://localhost:3000/api/v1/enderecos/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "numero": "2000",
    "complemento": "Sala 1000"
  }'
```

### Response (200 OK)
```json
{
  "id": 1,
  "idUsuario": 1,
  "cep": "01310-100",
  "rua": "Avenida Paulista",
  "numero": "2000",
  "complemento": "Sala 1000",
  "bairro": "Bela Vista",
  "cidade": "São Paulo",
  "estado": "SP",
  "createdAt": "2024-03-19T11:30:00.000Z",
  "updatedAt": "2024-03-19T11:45:00.000Z",
  "usuario": {
    "id": 1,
    "nome": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

---

## 📍 ENDEREÇOS - DELETE (Remover)

### Request
```bash
curl -X DELETE http://localhost:3000/api/v1/enderecos/1 \
  -H "Authorization: Bearer $TOKEN"
```

### Response (204 No Content)
```
(sem corpo)
```

---

## ☎️ CONTATOS - POST (Criar)

### Request
```bash
curl -X POST http://localhost:3000/api/v1/contatos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "idUsuario": 1,
    "numeroTelefone": "11987654321"
  }'
```

### Response (201 Created)
```json
{
  "id": 1,
  "idUsuario": 1,
  "numeroTelefone": "11987654321",
  "createdAt": "2024-03-19T11:50:00.000Z",
  "updatedAt": "2024-03-19T11:50:00.000Z",
  "usuario": {
    "id": 1,
    "nome": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

---

## ☎️ CONTATOS - GET (Listar)

### Request
```bash
curl -X GET http://localhost:3000/api/v1/contatos
```

### Response (200 OK)
```json
[
  {
    "id": 1,
    "idUsuario": 1,
    "numeroTelefone": "11987654321",
    "createdAt": "2024-03-19T11:50:00.000Z",
    "updatedAt": "2024-03-19T11:50:00.000Z",
    "usuario": {
      "id": 1,
      "nome": "Admin User",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
]
```

---

## ☎️ CONTATOS - PUT (Atualizar)

### Request
```bash
curl -X PUT http://localhost:3000/api/v1/contatos/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "numeroTelefone": "11999999999"
  }'
```

### Response (200 OK)
```json
{
  "id": 1,
  "idUsuario": 1,
  "numeroTelefone": "11999999999",
  "createdAt": "2024-03-19T11:50:00.000Z",
  "updatedAt": "2024-03-19T12:00:00.000Z",
  "usuario": {
    "id": 1,
    "nome": "Admin User",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

---

## ☎️ CONTATOS - DELETE (Remover)

### Request
```bash
curl -X DELETE http://localhost:3000/api/v1/contatos/1 \
  -H "Authorization: Bearer $TOKEN"
```

### Response (204 No Content)
```
(sem corpo)
```

---

## 🚨 Testes de Erro

### Erro: Token Ausente

```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -d '{"nome":"João","email":"joao@test.com","senha":"123"}'
```

**Response (401):**
```json
{
  "message": "Token ausente."
}
```

---

### Erro: Token Inválido

```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token_invalido" \
  -d '{"nome":"João","email":"joao@test.com","senha":"123"}'
```

**Response (401):**
```json
{
  "message": "Token inválido ou expirado."
}
```

---

### Erro: Sem Permissão (Deletar sem ser admin)

```bash
# Usuário normal tenta deletar
curl -X DELETE http://localhost:3000/api/v1/users/1 \
  -H "Authorization: Bearer $TOKEN_USER"
```

**Response (403):**
```json
{
  "message": "Sem permissão."
}
```

---

### Erro: Recurso Não Encontrado

```bash
curl -X GET http://localhost:3000/api/v1/users/999
```

**Response (404):**
```json
{
  "message": "Usuario nao encontrado"
}
```

---

### Erro: Rota Não Existe

```bash
curl -X GET http://localhost:3000/api/v1/nao-existe
```

**Response (404):**
```json
{
  "error": "Rota não encontrada.",
  "path": "/api/v1/nao-existe",
  "method": "GET"
}
```

---

## 🔄 Fluxo Completo de Teste

Execute na sequência para testar toda a aplicação:

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}' \
  | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

echo "✓ Token obtido: $TOKEN"

# 2. Criar usuário
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "nome":"Maria Silva",
    "email":"maria@example.com",
    "senha":"maria123",
    "cpf":"98765432100"
  }'

# 3. Listar usuários
curl -X GET http://localhost:3000/api/v1/users

# 4. Buscar um usuário
curl -X GET http://localhost:3000/api/v1/users/2

# 5. Adicionar endereço
curl -X POST http://localhost:3000/api/v1/enderecos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "idUsuario":2,
    "cep":"12345-678",
    "rua":"Rua Teste",
    "numero":"123",
    "bairro":"Centro",
    "cidade":"São Paulo",
    "estado":"SP"
  }'

# 6. Adicionar contato
curl -X POST http://localhost:3000/api/v1/contatos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "idUsuario":2,
    "numeroTelefone":"11988888888"
  }'

# 7. Atualizar usuário
curl -X PUT http://localhost:3000/api/v1/users/2 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"nome":"Maria Silva Atualizado"}'

# 8. Deletar usuário
curl -X DELETE http://localhost:3000/api/v1/users/2 \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📝 Notas Importantes

1. **Token expira em 1h** - Faça login novamente se expirar
2. **Senhas são criptografadas** - Nunca veem a resposta sem criptografia
3. **DELETE requer admin** - Apenas usuários com role admin
4. **POST/PUT requerem token** - Não rotas GET públicas
5. **Relacionamentos são inclusos** - Usuário com endereços e contatos

Bom teste! 🎉
