// Configuração da API Backend
const API_CONFIG = {
    BASE_URL: 'http://localhost:3000/api', // Altere para o endereço do seu backend
    DEV_MODE: true, // MODO DESENVOLVIMENTO: true = sem backend | false = com backend
    ENDPOINTS: {
        // Autenticação
        LOGIN: '/auth/login',
        CADASTRO: '/auth/cadastro',

        // Livros
        LIVROS: '/livros',
        LIVRO_BY_ID: (id) => `/livros/${id}`,

        // Empréstimos
        EMPRESTIMOS: '/emprestimos',
        EMPRESTIMO_BY_ID: (id) => `/emprestimos/${id}`,
        MEUS_EMPRESTIMOS: '/emprestimos/meus',
        SOLICITAR_EMPRESTIMO: '/emprestimos/solicitar',
        SOLICITAR_DEVOLUCAO: (id) => `/emprestimos/${id}/solicitar-devolucao`,
        APROVAR_DEVOLUCAO: (id) => `/emprestimos/${id}/aprovar-devolucao`,

        // Devoluções pendentes (para bibliotecário)
        DEVOLUCOES_PENDENTES: '/emprestimos/devolucoes-pendentes',

        // Histórico
        HISTORICO: '/emprestimos/historico'
    }
};

// Helper para fazer requisições HTTP
const api = {
    async request(endpoint, options = {}) {
        // Se está em modo desenvolvimento, usa dados mockados
        if (API_CONFIG.DEV_MODE) {
            return this.mockRequest(endpoint, options);
        }

        const token = localStorage.getItem('token');

        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            ...options
        };

        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Erro na requisição');
            }

            return data;
        } catch (error) {
            console.error('Erro na requisição:', error);
            throw error;
        }
    },

    // Requisições mockadas para desenvolvimento
    async mockRequest(endpoint, options = {}) {
        console.log('🔧 MODO DEV - Requisição mockada:', endpoint, options);

        // Simula delay de rede
        await new Promise(resolve => setTimeout(resolve, 300));

        // Mock de dados baseado no endpoint
        return mockAPI.handleRequest(endpoint, options);
    },

    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },

    post(endpoint, body) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    },

    put(endpoint, body) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    },

    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
};

// API Mockada para desenvolvimento (sem backend)
const mockAPI = {
    // Dados simulados
    livros: [
        {
            id: 1,
            titulo: 'Clean Code',
            autor: 'Robert C. Martin',
            isbn: '9780132350884',
            editora: 'Prentice Hall',
            anoPublicacao: 2008,
            categoria: 'Tecnologia',
            quantidadeTotal: 5,
            quantidadeDisponivel: 3,
            localizacao: 'Estante A, Prateleira 3',
            descricao: 'Um guia completo sobre boas práticas de programação e código limpo.'
        },
        {
            id: 2,
            titulo: 'O Senhor dos Anéis',
            autor: 'J.R.R. Tolkien',
            isbn: '9780544003415',
            editora: 'HarperCollins',
            anoPublicacao: 1954,
            categoria: 'Ficção',
            quantidadeTotal: 3,
            quantidadeDisponivel: 0,
            localizacao: 'Estante B, Prateleira 1',
            descricao: 'Uma épica jornada através da Terra Média.'
        },
        {
            id: 3,
            titulo: 'Design Patterns',
            autor: 'Gang of Four',
            isbn: '9780201633610',
            editora: 'Addison-Wesley',
            anoPublicacao: 1994,
            categoria: 'Tecnologia',
            quantidadeTotal: 4,
            quantidadeDisponivel: 4,
            localizacao: 'Estante A, Prateleira 5',
            descricao: 'Padrões de design reutilizáveis em programação orientada a objetos.'
        }
    ],

    emprestimos: [
        {
            id: 1,
            livroId: 1,
            leitorId: 2,
            dataEmprestimo: '2025-10-20T00:00:00.000Z',
            dataLimite: '2025-11-03T00:00:00.000Z',
            dataDevolucao: null,
            dataSolicitacaoDevolucao: null,
            status: 'ativo',
            livro: {
                id: 1,
                titulo: 'Clean Code',
                autor: 'Robert C. Martin'
            },
            leitor: {
                id: 2,
                nome: 'João Leitor',
                email: 'leitor@email.com'
            }
        }
    ],

    nextId: {
        livros: 4,
        emprestimos: 2
    },

    handleRequest(endpoint, options) {
        const method = options.method || 'GET';
        const body = options.body ? JSON.parse(options.body) : null;

        // Login
        if (endpoint === API_CONFIG.ENDPOINTS.LOGIN) {
            return {
                token: 'mock-token-' + Date.now(),
                user: {
                    id: body.tipo === 'bibliotecario' ? 1 : 2,
                    nome: body.tipo === 'bibliotecario' ? 'Admin Bibliotecário' : 'João Leitor',
                    email: body.email,
                    tipo: body.tipo
                }
            };
        }

        // Cadastro
        if (endpoint === API_CONFIG.ENDPOINTS.CADASTRO) {
            return {
                message: 'Usuário cadastrado com sucesso!',
                user: {
                    id: 3,
                    nome: body.nome,
                    email: body.email,
                    tipo: body.tipo
                }
            };
        }

        // Livros - Listar
        if (endpoint === API_CONFIG.ENDPOINTS.LIVROS && method === 'GET') {
            return { livros: this.livros };
        }

        // Livros - Criar
        if (endpoint === API_CONFIG.ENDPOINTS.LIVROS && method === 'POST') {
            const novoLivro = {
                id: this.nextId.livros++,
                ...body,
                quantidadeDisponivel: body.quantidadeTotal
            };
            this.livros.push(novoLivro);
            return novoLivro;
        }

        // Livros - Atualizar
        if (endpoint.startsWith('/livros/') && method === 'PUT') {
            const id = parseInt(endpoint.split('/')[2]);
            const index = this.livros.findIndex(l => l.id === id);
            if (index !== -1) {
                this.livros[index] = { ...this.livros[index], ...body };
                return this.livros[index];
            }
            throw new Error('Livro não encontrado');
        }

        // Livros - Deletar
        if (endpoint.startsWith('/livros/') && method === 'DELETE') {
            const id = parseInt(endpoint.split('/')[2]);
            const index = this.livros.findIndex(l => l.id === id);
            if (index !== -1) {
                this.livros.splice(index, 1);
                return { message: 'Livro excluído com sucesso' };
            }
            throw new Error('Livro não encontrado');
        }

        // Empréstimos - Listar todos
        if (endpoint === API_CONFIG.ENDPOINTS.EMPRESTIMOS) {
            return { emprestimos: this.emprestimos };
        }

        // Empréstimos - Meus empréstimos
        if (endpoint === API_CONFIG.ENDPOINTS.MEUS_EMPRESTIMOS) {
            return { emprestimos: this.emprestimos };
        }

        // Empréstimos - Devoluções pendentes
        if (endpoint === API_CONFIG.ENDPOINTS.DEVOLUCOES_PENDENTES) {
            return {
                devolucoes: this.emprestimos.filter(e => e.status === 'pendente_devolucao')
            };
        }

        // Empréstimos - Histórico
        if (endpoint === API_CONFIG.ENDPOINTS.HISTORICO) {
            return { historico: [] };
        }

        // Empréstimos - Solicitar
        if (endpoint === API_CONFIG.ENDPOINTS.SOLICITAR_EMPRESTIMO) {
            const livro = this.livros.find(l => l.id === body.livroId);
            if (!livro || livro.quantidadeDisponivel === 0) {
                throw new Error('Livro não disponível');
            }

            const novoEmprestimo = {
                id: this.nextId.emprestimos++,
                livroId: body.livroId,
                leitorId: 2,
                dataEmprestimo: new Date().toISOString(),
                dataLimite: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                dataDevolucao: null,
                dataSolicitacaoDevolucao: null,
                status: 'ativo',
                livro: {
                    id: livro.id,
                    titulo: livro.titulo,
                    autor: livro.autor
                }
            };

            this.emprestimos.push(novoEmprestimo);
            livro.quantidadeDisponivel--;
            return novoEmprestimo;
        }

        // Empréstimos - Solicitar devolução
        if (endpoint.includes('/solicitar-devolucao')) {
            const id = parseInt(endpoint.split('/')[2]);
            const emprestimo = this.emprestimos.find(e => e.id === id);
            if (emprestimo) {
                emprestimo.status = 'pendente_devolucao';
                emprestimo.dataSolicitacaoDevolucao = new Date().toISOString();
                return emprestimo;
            }
            throw new Error('Empréstimo não encontrado');
        }

        // Empréstimos - Aprovar devolução
        if (endpoint.includes('/aprovar-devolucao')) {
            const id = parseInt(endpoint.split('/')[2]);
            const emprestimo = this.emprestimos.find(e => e.id === id);
            if (emprestimo) {
                emprestimo.status = 'devolvido';
                emprestimo.dataDevolucao = new Date().toISOString();
                const livro = this.livros.find(l => l.id === emprestimo.livroId);
                if (livro) {
                    livro.quantidadeDisponivel++;
                }
                // Remove do array de ativos
                const index = this.emprestimos.findIndex(e => e.id === id);
                this.emprestimos.splice(index, 1);
                return emprestimo;
            }
            throw new Error('Empréstimo não encontrado');
        }

        return { message: 'Endpoint não implementado no mock' };
    }
};// Funções utilitárias
const utils = {
    formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR');
    },

    formatDateTime(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString('pt-BR');
    },

    calcularDiasRestantes(dataLimite) {
        const hoje = new Date();
        const limite = new Date(dataLimite);
        const diffTime = limite - hoje;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    },

    isAtrasado(dataLimite) {
        return this.calcularDiasRestantes(dataLimite) < 0;
    },

    showAlert(elementId, message, type = 'info') {
        const alertElement = document.getElementById(elementId);
        if (!alertElement) return;

        alertElement.className = `alert alert-${type}`;
        alertElement.innerHTML = `
            <i class="fas fa-${this.getAlertIcon(type)}"></i>
            ${message}
        `;
        alertElement.style.display = 'flex';

        // Auto-hide após 5 segundos para mensagens de sucesso
        if (type === 'success') {
            setTimeout(() => {
                alertElement.style.display = 'none';
            }, 5000);
        }
    },

    hideAlert(elementId) {
        const alertElement = document.getElementById(elementId);
        if (alertElement) {
            alertElement.style.display = 'none';
        }
    },

    getAlertIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    },

    showLoading(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.style.display = 'flex';
        }
    },

    hideLoading(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.style.display = 'none';
        }
    },

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};
