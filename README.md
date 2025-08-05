# Sistema de Controle de Estoque

Dashboard moderno para gerenciamento de inventário construído com Next.js, TypeScript e Tailwind CSS.

## ✨ Principais Recursos

- 📦 **Gestão de Produtos** - Cadastro, edição e controle de estoque
- 🏷️ **Categorias** - Organização por categorias personalizáveis  
- 📊 **Movimentações** - Histórico completo de entradas e saídas
- 🚨 **Alertas** - Notificações de estoque baixo e vencimentos
- 📈 **Relatórios** - Análises e métricas do inventário
- 🔐 **Autenticação** - Sistema seguro com diferentes níveis de acesso
- 📱 **Responsivo** - Interface adaptável para todos os dispositivos

## 🚀 Tecnologias

- **Next.js 14** - Framework React com App Router
- **TypeScript** - Tipagem estática para maior confiabilidade
- **Tailwind CSS** - Estilização moderna e responsiva
- **React Icons** - Ícones consistentes
- **JWT** - Autenticação segura

## 📦 Instalação

1. **Clone o repositório:**
```bash
git clone <repository-url>
cd DashboardTemplate
```

2. **Instale as dependências:**
```bash
npm install
```

3. **Configure as variáveis de ambiente:**
```bash
cp .env.local.example .env.local
```

Edite `.env.local` com a URL da sua API:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
# Para produção: NEXT_PUBLIC_API_URL=https://sua-api.fly.dev/api
```

4. **Inicie o desenvolvimento:**
```bash
npm run dev
```

5. **Acesse:** [http://localhost:3000](http://localhost:3000)

## 👤 Contas de Teste

| Email | Senha | Nível | Acesso |
|-------|-------|-------|--------|
| admin@example.com | password123 | Admin | Completo |
| manager@example.com | password123 | Gerente | Produtos + Relatórios |
| user@example.com | password123 | Usuário | Consulta |

## 📁 Estrutura

```
src/
├── app/                    # Páginas Next.js
│   ├── dashboard/         # Área principal do sistema
│   │   ├── products/      # Gestão de produtos
│   │   ├── categories/    # Gestão de categorias
│   │   ├── movements/     # Histórico de movimentações
│   │   ├── alerts/        # Alertas do sistema
│   │   └── reports/       # Relatórios e análises
│   ├── login/             # Autenticação
│   └── register/          # Cadastro
├── components/            # Componentes reutilizáveis
│   ├── dashboard/         # Layout do dashboard
│   ├── ui/                # Componentes base
│   └── auth/              # Formulários de login
├── lib/                   # Utilitários e API client
└── types/                 # Definições TypeScript
```

## 🎯 Funcionalidades

### Produtos
- Cadastro com código SKU, preço, custo e estoque
- Controle de estoque mínimo
- Códigos de barras
- Filtros por categoria e status

### Movimentações  
- Registro de entradas e saídas
- Histórico completo com usuário e data
- Busca por produto ou tipo de movimento

### Alertas
- Estoque baixo automático
- Produtos próximos ao vencimento
- Resolução manual de alertas

### Relatórios
- Produtos mais movimentados
- Distribuição por categorias
- Resumo de movimentações
- Métricas do dashboard

## 🛠️ Comandos

```bash
npm run dev      # Desenvolvimento
npm run build    # Build para produção  
npm run start    # Servidor de produção
npm run lint     # Verificar código
```

## 🌐 Deploy

### Frontend (Vercel)

1. Conecte seu repositório ao Vercel
2. Configure a variável:
   - `NEXT_PUBLIC_API_URL`: URL da sua API
3. Deploy automático

### Configuração de Produção

No `.env.local` de produção:
```env
NEXT_PUBLIC_API_URL=https://sua-api.fly.dev/api
```

## 🔒 Segurança

- Autenticação JWT
- Proteção de rotas por nível de acesso
- Validação de formulários
- Sanitização de dados

## 📊 Performance

- Cache inteligente de requisições API
- Debounce em buscas
- Componentes otimizados
- Carregamento lazy

---

**Sistema desenvolvido para controle eficiente de inventário** 