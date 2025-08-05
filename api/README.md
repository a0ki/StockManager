# API de Controle de Estoque

Backend para sistema de gerenciamento de inventário desenvolvido com Express.js, TypeScript e MongoDB.

## Funcionalidades

- Autenticação JWT com sistema de permissões
- Gestão completa de produtos, categorias e estoque
- Histórico detalhado de movimentações
- Alertas automáticos para estoque baixo
- Relatórios e estatísticas
- Rate limiting e segurança integrada

## Instalação

### Requisitos
- Node.js 18+
- MongoDB (Atlas ou local)

### Configuração

1. Instalar dependências:
```bash
cd api
npm install
```

2. Configurar variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o `.env`:
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/inventory
JWT_SECRET=sua_chave_secreta_jwt_minimo_32_caracteres
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

3. Popular banco com dados iniciais:
```bash
npm run seed
```

4. Rodar servidor:
```bash
npm run dev
```

API disponível em `http://localhost:5000`

## Endpoints Principais

### Autenticação
- `POST /auth/register` - Criar conta
- `POST /auth/login` - Fazer login
- `GET /auth/me` - Dados do usuário logado

### Produtos
- `GET /products` - Listar produtos (com filtros)
- `POST /products` - Criar produto
- `PUT /products/:id` - Atualizar produto
- `DELETE /products/:id` - Remover produto

### Categorias
- `GET /categories` - Listar categorias
- `POST /categories` - Criar categoria
- `PUT /categories/:id` - Atualizar categoria

### Movimentações
- `GET /movements` - Histórico de movimentações
- `POST /movements` - Registrar movimentação
- `GET /movements/summary` - Resumo estatístico

### Alertas
- `GET /alerts` - Listar alertas ativos
- `PUT /alerts/:id/resolve` - Resolver alerta
- `GET /alerts/summary` - Estatísticas de alertas

## Estrutura do Banco

### Products
```javascript
{
  name: "Notebook Dell",
  sku: "DELL-001",
  description: "Notebook para uso corporativo",
  categoryId: ObjectId,
  price: 2500.00,
  cost: 2000.00,
  quantity: 10,
  minStock: 5,
  barcode: "1234567890",
  status: "ativo"
}
```

### Categories
```javascript
{
  name: "Eletrônicos",
  description: "Produtos eletrônicos",
  isActive: true,
  productCount: 25  // virtual
}
```

### Stock Movements
```javascript
{
  productId: ObjectId,
  type: "entrada|saida|ajuste|transferencia",
  quantity: 5,
  previousQuantity: 10,
  newQuantity: 15,
  reason: "Compra de estoque",
  userId: ObjectId,
  createdAt: Date
}
```

### Alerts
```javascript
{
  productId: ObjectId,
  type: "estoque_baixo|estoque_critico|sem_estoque",
  message: "Produto com estoque baixo",
  currentStock: 2,
  minStock: 5,
  priority: "high|medium|low",
  resolved: false
}
```

## Sistema de Permissões

- **user**: Visualização básica
- **manager**: Pode gerenciar produtos e categorias  
- **admin**: Acesso total, incluindo usuários

## Contas de Teste

Após executar `npm run seed`:

| Email | Senha | Role |
|-------|-------|------|
| admin@example.com | password123 | admin |
| manager@example.com | password123 | manager |
| user@example.com | password123 | user |

## Deploy no Fly.io

```bash
# Instalar Fly CLI
curl -L https://fly.io/install.sh | sh

# Login
flyctl auth login

# Criar app (dentro da pasta api/)
flyctl launch --name meu-inventario-api

# Configurar variáveis de ambiente
flyctl secrets set MONGODB_URI="sua_connection_string"
flyctl secrets set JWT_SECRET="sua_chave_secreta"
flyctl secrets set NODE_ENV="production"

# Deploy
flyctl deploy

# Popular banco
flyctl ssh console -C "npm run seed"
```

### Configuração do fly.toml

O arquivo `fly.toml` será criado automaticamente, mas você pode ajustar:

```toml
app = "meu-inventario-api"
primary_region = "gru"

[build]

[http_service]
  internal_port = 5000
  force_https = true
  auto_stop_machines = true
  auto_start_machines = true

[[vm]]
  cpu_kind = "shared"
  cpus = 1
  memory_mb = 256
```

## Scripts

```bash
npm run dev      # Desenvolvimento
npm run build    # Build produção
npm start        # Servidor produção
npm run seed     # Popular dados teste
```

## Recursos Implementados

✅ CRUD completo de produtos e categorias  
✅ Controle de estoque com movimentações  
✅ Alertas automáticos para estoque baixo  
✅ Sistema de autenticação e permissões  
✅ Paginação e filtros em todas as listagens  
✅ Validação de dados e tratamento de erros  
✅ Rate limiting e segurança  
✅ Relatórios e estatísticas  

## Tecnologias

- **Express.js** - Framework web
- **TypeScript** - Tipagem estática
- **MongoDB + Mongoose** - Banco de dados
- **JWT** - Autenticação
- **bcryptjs** - Hash de senhas
- **express-validator** - Validação
- **helmet** - Segurança HTTP 