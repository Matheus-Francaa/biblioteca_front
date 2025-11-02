# Sistema de Gerenciamento de Biblioteca - Frontend

Este é o frontend completo para o sistema de gerenciamento de empréstimos de livros em uma biblioteca.

## ⚡ INÍCIO RÁPIDO - Modo Desenvolvimento

**O sistema está configurado para funcionar SEM BACKEND!** 🎉

1. **Abra o arquivo `index.html`** no navegador
2. **Use qualquer email/senha para entrar**
3. **Selecione o tipo de usuário:**
   - `Bibliotecário` - para gerenciar livros e aprovar devoluções
   - `Leitor` - para visualizar livros e fazer empréstimos

> 💡 **Veja a página [instrucoes.html](instrucoes.html) para um guia visual completo!**

### 🔧 Modo Desenvolvimento vs Produção

No arquivo `js/config.js`:
- `DEV_MODE: true` ➜ Funciona sem backend (dados mockados)
- `DEV_MODE: false` ➜ Conecta com o backend real

## 🚀 Funcionalidades

### Para Bibliotecários:
- ✅ Cadastrar, atualizar e remover livros
- ✅ Aprovar devoluções solicitadas pelos leitores
- ✅ Visualizar todos os empréstimos ativos
- ✅ Gerenciar catálogo completo de livros

### Para Leitores:
- ✅ Visualizar catálogo de livros
- ✅ Buscar e filtrar livros por título, autor, categoria ou ISBN
- ✅ Solicitar empréstimos de livros
- ✅ Solicitar devoluções
- ✅ Visualizar empréstimos ativos e histórico

## 📁 Estrutura do Projeto

```
biblioteca_front/
├── index.html              # Página de login
├── cadastro.html           # Página de cadastro de usuários
├── bibliotecario.html      # Dashboard do bibliotecário
├── leitor.html            # Dashboard do leitor
├── inicio.html            # Página inicial de boas-vindas
├── instrucoes.html        # Guia de uso do sistema
├── css/
│   ├── style.css          # Estilos globais (compartilhados)
│   ├── index.css          # Estilos da página de login
│   ├── cadastro.css       # Estilos da página de cadastro
│   ├── bibliotecario.css  # Estilos do dashboard bibliotecário
│   ├── leitor.css         # Estilos do dashboard leitor
│   ├── inicio.css         # Estilos da página inicial
│   ├── instrucoes.css     # Estilos da página de instruções
│   └── README.md          # Documentação da estrutura CSS
└── js/
    ├── config.js          # Configurações da API e funções utilitárias
    ├── auth.js            # Gerenciamento de autenticação
    ├── login.js           # Lógica da página de login
    ├── cadastro.js        # Lógica da página de cadastro
    ├── bibliotecario.js   # Lógica do dashboard do bibliotecário
    └── leitor.js          # Lógica do dashboard do leitor
```

## 🔧 Configuração

### 1. Configurar URL do Backend

Abra o arquivo `js/config.js` e altere a URL do backend:

```javascript
const API_CONFIG = {
    BASE_URL: 'http://localhost:3000/api', // Altere para o endereço do seu backend
    // ...
};
```

### 2. Endpoints da API

O frontend espera que o backend forneça os seguintes endpoints:

#### Autenticação:
- `POST /api/auth/login` - Login de usuários
- `POST /api/auth/cadastro` - Cadastro de novos usuários

#### Livros:
- `GET /api/livros` - Listar todos os livros
- `GET /api/livros/:id` - Obter detalhes de um livro
- `POST /api/livros` - Criar novo livro (bibliotecário)
- `PUT /api/livros/:id` - Atualizar livro (bibliotecário)
- `DELETE /api/livros/:id` - Excluir livro (bibliotecário)

#### Empréstimos:
- `GET /api/emprestimos` - Listar todos os empréstimos (bibliotecário)
- `GET /api/emprestimos/meus` - Listar empréstimos do usuário logado (leitor)
- `GET /api/emprestimos/historico` - Histórico de empréstimos (leitor)
- `GET /api/emprestimos/devolucoes-pendentes` - Devoluções pendentes (bibliotecário)
- `POST /api/emprestimos/solicitar` - Solicitar novo empréstimo (leitor)
- `PUT /api/emprestimos/:id/solicitar-devolucao` - Solicitar devolução (leitor)
- `PUT /api/emprestimos/:id/aprovar-devolucao` - Aprovar devolução (bibliotecário)

### 3. Formato de Dados Esperado

#### Usuário:
```json
{
  "id": 1,
  "nome": "João Silva",
  "email": "joao@email.com",
  "tipo": "leitor", // ou "bibliotecario"
  "telefone": "(11) 98765-4321"
}
```

#### Livro:
```json
{
  "id": 1,
  "titulo": "Clean Code",
  "autor": "Robert C. Martin",
  "isbn": "9780132350884",
  "editora": "Prentice Hall",
  "anoPublicacao": 2008,
  "categoria": "Tecnologia",
  "quantidadeTotal": 5,
  "quantidadeDisponivel": 3,
  "localizacao": "Estante A, Prateleira 3",
  "descricao": "Um livro sobre boas práticas de programação..."
}
```

#### Empréstimo:
```json
{
  "id": 1,
  "livroId": 1,
  "leitorId": 2,
  "dataEmprestimo": "2025-11-01T00:00:00.000Z",
  "dataLimite": "2025-11-15T00:00:00.000Z",
  "dataDevolucao": null,
  "dataSolicitacaoDevolucao": null,
  "status": "ativo", // "ativo", "pendente_devolucao", "devolvido"
  "livro": { /* objeto livro */ },
  "leitor": { /* objeto usuário */ }
}
```

### 4. Autenticação

O sistema utiliza JWT (JSON Web Token) para autenticação. O backend deve retornar um token no login:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "nome": "João Silva",
    "email": "joao@email.com",
    "tipo": "leitor"
  }
}
```

O token é enviado em todas as requisições autenticadas no header:
```
Authorization: Bearer <token>
```

## 🎨 Funcionalidades da Interface

### Design Responsivo
- Interface adaptável para desktop, tablet e mobile
- Grid responsivo para exibição de livros
- Tabelas com scroll horizontal em telas pequenas

### Componentes Interativos
- Sistema de tabs para organização de conteúdo
- Modais para adicionar/editar livros e visualizar detalhes
- Alertas para feedback de ações
- Busca em tempo real com debounce
- Filtros por categoria e disponibilidade

### Indicadores Visuais
- Badges coloridos para status (disponível, indisponível, atrasado)
- Alertas para livros próximos do prazo de devolução
- Indicação visual de empréstimos atrasados
- Ícones intuitivos do Font Awesome

## 🚀 Como Usar

### 1. Abrir o Sistema

Abra o arquivo `index.html` em um navegador ou configure um servidor web local.

### 2. Fazer Login

Use as credenciais criadas no backend ou cadastre um novo usuário.

### 3. Navegar pelo Sistema

**Como Bibliotecário:**
- Gerencie livros na aba "Gerenciar Livros"
- Aprove devoluções na aba "Aprovar Devoluções"
- Visualize empréstimos ativos na aba "Empréstimos Ativos"

**Como Leitor:**
- Explore o catálogo na aba "Catálogo de Livros"
- Clique em um livro para ver detalhes e solicitar empréstimo
- Gerencie seus empréstimos na aba "Meus Empréstimos"
- Consulte o histórico na aba "Histórico"

## 🔒 Segurança

- Sistema de autenticação com JWT
- Validação de permissões por tipo de usuário
- Proteção de rotas (redirecionamento automático)
- Validação de formulários no frontend

## 🎯 Boas Práticas Implementadas

- Código modular e organizado
- Separação de responsabilidades
- Funções reutilizáveis
- Feedback visual para o usuário
- Tratamento de erros
- Loading states
- Validações de formulário
- Design responsivo
- Acessibilidade básica

## 📱 Compatibilidade

- Chrome (recomendado)
- Firefox
- Safari
- Edge
- Opera

## 🤝 Integração com Backend

Para integrar com o backend:

1. Configure a URL do backend em `js/config.js`
2. Certifique-se de que o backend implementa os endpoints listados acima
3. Configure CORS no backend para permitir requisições do frontend
4. Teste todas as funcionalidades

## 📝 Notas Importantes

- O sistema armazena o token e dados do usuário no `localStorage`
- Faça logout ao sair para limpar os dados da sessão
- Configure o prazo de empréstimo no backend (sugerido: 14 dias)
- Implemente tratamento de erros adequado no backend

## 🐛 Tratamento de Erros

O sistema inclui tratamento de erros para:
- Falhas de conexão com a API
- Erros de validação
- Sessões expiradas
- Permissões insuficientes
- Dados não encontrados

## 🎨 Personalização

Para personalizar o visual, edite as variáveis CSS em `css/style.css`:

```css
:root {
    --primary-color: #2563eb;
    --secondary-color: #64748b;
    --success-color: #10b981;
    --danger-color: #ef4444;
    /* ... */
}
```

## 📞 Suporte

Para dúvidas ou problemas, verifique:
1. Console do navegador para erros JavaScript
2. Network tab para erros de API
3. Configuração da URL do backend
4. Credenciais de login

---

Desenvolvido como projeto de sistema de biblioteca 📚
# biblioteca_front
